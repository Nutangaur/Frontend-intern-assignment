
const API_URL = "https://fakestoreapi.com/products";

let allProducts = [];
let filteredProducts = [];

// DOM elements
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const sortFilter = document.getElementById("sortFilter");
const productGrid = document.getElementById("productGrid");
const productCount = document.getElementById("productCount");
const resetBtn = document.getElementById("resetBtn");

// Modal
const modal = document.getElementById("modal");
const modalContent = document.getElementById("modalContent");
const closeModal = document.getElementById("closeModal");

// Logging helper
function log(msg, data) {
  console.log("%c[Dashboard]", "color: #0b76d1; font-weight:700", msg, data ?? "");
}

// LOAD PRODUCTS (API then local fallback)
async function loadProducts() {
  showSkeleton();
  try {
    log("Attempting to fetch from API:", API_URL);
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error(`API returned status ${res.status}`);
    const data = await res.json();
    if (!Array.isArray(data)) throw new Error("API did not return an array");
    allProducts = data;
    log("Loaded products from API. Count:", allProducts.length);
  } catch (apiErr) {
    console.warn("API fetch failed:", apiErr);
    log("Falling back to local products.json");
    try {
      const resLocal = await fetch("products.json");
      if (!resLocal.ok) throw new Error(`Local file returned ${resLocal.status}`);
      const localData = await resLocal.json();
      if (!Array.isArray(localData)) throw new Error("Local file did not return array");
      allProducts = localData;
      log("Loaded products from local file. Count:", allProducts.length);
    } catch (localErr) {
      console.error("Local fallback also failed:", localErr);
      productGrid.innerHTML = '<div class="error">Unable to load product data (API & local fallback failed). See console for details.</div>';
      productCount.textContent = "Showing 0 products";
      return;
    }
  }

  // initial filtered list and UI
  filteredProducts = [...allProducts];
  populateCategories();
  displayProducts();
}

loadProducts();


// SKELETON
function showSkeleton(){
  productGrid.innerHTML = "";
  for(let i=0;i<8;i++){
      const div = document.createElement("div");
      div.className = "skeleton";
      productGrid.appendChild(div);
  }
}


// POPULATE CATEGORIES
function populateCategories(){

  while (categoryFilter.options.length > 1) categoryFilter.remove(1);

  const cats = [...new Set(allProducts.map(p => p.category))];
  log("Categories found:", cats);
  cats.forEach(cat => {
      const option = document.createElement("option");
      option.value = cat;
      option.textContent = cat;
      categoryFilter.appendChild(option);
  });
}


// DISPLAY PRODUCTS 
function displayProducts(){
  productGrid.innerHTML = "";

  if (!Array.isArray(filteredProducts) || filteredProducts.length === 0) {
    productGrid.innerHTML = '<div class="no-results">No products match your search/filter.</div>';
  } else {
    filteredProducts.forEach(p => {
        const card = document.createElement("div");
        card.className = "card";

        card.innerHTML = `
            <img src="${p.image}" alt="${p.title}">
            <h3 class="title">${p.title}</h3>
            <p class="price">$${p.price}</p>
        `;

        card.onclick = () => openModal(p);

        productGrid.appendChild(card);
    });
  }

  
  productCount.textContent = `Showing ${filteredProducts.length} of ${allProducts.length} products`;

  log("Rendered products:", filteredProducts.length);
}



function recomputeFilteredProducts() {
  const q = (searchInput.value || "").trim().toLowerCase();

  filteredProducts = allProducts.filter(p => {
    const matchesSearch = q === "" || (p.title && p.title.toLowerCase().includes(q)) || (p.description && p.description.toLowerCase().includes(q));
    const matchesCategory = (categoryFilter.value === "all") || (p.category === categoryFilter.value);
    return matchesSearch && matchesCategory;
  });

  if (sortFilter.value === "low") {
    filteredProducts.sort((a,b) => a.price - b.price);
  } else if (sortFilter.value === "high") {
    filteredProducts.sort((a,b) => b.price - a.price);
  }

  displayProducts();
}

// EVENT LISTENERS 
searchInput.addEventListener("input", () => recomputeFilteredProducts());
categoryFilter.addEventListener("change", () => recomputeFilteredProducts());
sortFilter.addEventListener("change", () => recomputeFilteredProducts());

// RESET
resetBtn.onclick = () => {
  searchInput.value = "";
  categoryFilter.value = "all";
  sortFilter.value = "default";
  filteredProducts = [...allProducts];
  displayProducts();
};


// MODAL
function openModal(p){
  modalContent.innerHTML = `
      <div style="display:flex; gap:20px; flex-wrap:wrap;">
          <img src="${p.image}" style="width:250px; height:250px; object-fit:contain;">
          <div>
              <h2>${p.title}</h2>
              <p><strong>Price:</strong> $${p.price}</p>
              <p><strong>Category:</strong> ${p.category}</p>
              <p>${p.description}</p>
          </div>
      </div>
  `;
  modal.classList.remove("hidden");
}

closeModal.onclick = () => modal.classList.add("hidden");
modal.onclick = (e) => { if(e.target === modal) modal.classList.add("hidden"); };

// Theme toggle
const themeToggle = document.getElementById("themeToggle");


if (localStorage.getItem("theme") === "dark") {
  document.body.classList.add("dark-theme");
  themeToggle.textContent = "☀ Light Mode";
}

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark-theme");

  if (document.body.classList.contains("dark-theme")) {
    themeToggle.textContent = "☀ Light Mode";
    localStorage.setItem("theme", "dark");
  } else {
    themeToggle.textContent = "🌙 Dark Mode";
    localStorage.setItem("theme", "light");
  }
});