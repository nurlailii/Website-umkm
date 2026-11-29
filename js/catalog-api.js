const DATA_URL = "data/products.json";

const catalogStatus = document.querySelector("#catalog-status");
const produkGrid = document.querySelector("#produk-dinamis");
const produkRingkasan = document.querySelector("#produk-ringkasan");
const produkUnggulan = document.querySelector("#produk-unggulan");
const tombolFilter = document.querySelectorAll("[data-filter]");

let products = [];
let activeCategory = "Semua";

function formatRupiah(nilai) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(nilai);
}

function setStatus(state, message) {
  if (!catalogStatus) return;
  catalogStatus.className = "catalog-status";
  if (state) {
    catalogStatus.classList.add(state);
  }
  catalogStatus.textContent = message;
}

function createEmptyState(kategori) {
  const box = document.createElement("p");
  box.className = "empty-state";
  const infoKategori =
    kategori && kategori !== "Semua" ? ` pada kategori ${kategori}` : "";
  box.textContent = `Belum ada produk${infoKategori}.`;
  return box;
}

function getStockStatus(stok) {
  if (stok <= 0) {
    return { label: "Habis", className: "warning" };
  }

  if (stok <= 5) {
    return { label: "Stok terbatas", className: "warning" };
  }

  return { label: "Tersedia", className: "" };
}

function createProductCard(product) {
  const card = document.createElement("article");
  card.className = "product-card";

  if (product.featured) {
    const badge = document.createElement("span");
    badge.className = "product-badge";
    badge.textContent = "Produk Unggulan";
    card.append(badge);
  }

  const title = document.createElement("h3");
  title.textContent = product.name;

  const category = document.createElement("p");
  category.className = "category-note";
  category.textContent = product.category;

  const description = document.createElement("p");
  description.textContent = product.description;

  const price = document.createElement("p");
  price.className = "price";
  price.textContent = formatRupiah(product.price);

  const stockInfo = getStockStatus(product.stock);
  const stock = document.createElement("span");
  stock.className = "stock-badge";
  if (stockInfo.className) {
    stock.classList.add(stockInfo.className);
  }
  stock.textContent = stockInfo.label;

  const hideButton = document.createElement("button");
  hideButton.type = "button";
  hideButton.className = "ghost-button";
  hideButton.textContent = "Sembunyikan";
  hideButton.addEventListener("click", () => {
    card.remove();
    if (produkRingkasan) {
      produkRingkasan.textContent = "Satu kartu disembunyikan dari tampilan sementara.";
    }
  });

  card.append(title, category, description, price, stock, hideButton);
  return card;
}

function updateFeatured(items) {
  if (!produkUnggulan) return;
  const featuredItems = items.filter((item) => item.featured);
  if (featuredItems.length === 0) {
    produkUnggulan.textContent = "Produk unggulan: belum ada.";
    return;
  }
  const names = featuredItems.map((item) => item.name).join(", ");
  produkUnggulan.textContent = `Produk unggulan: ${names}`;
}

function renderProducts(items) {
  if (!produkGrid) return;
  produkGrid.replaceChildren();

  if (items.length === 0) {
    produkGrid.append(createEmptyState(activeCategory));
    if (produkRingkasan) {
      produkRingkasan.textContent = "0 produk ditemukan.";
    }
    updateFeatured([]);
    setStatus("empty", "Request berhasil, tetapi data kosong.");
    return;
  }

  items.forEach((product) => {
    produkGrid.append(createProductCard(product));
  });

  if (produkRingkasan) {
    produkRingkasan.textContent = `${items.length} produk ditampilkan.`;
  }
  updateFeatured(items);
  setStatus("success", `${items.length} produk berhasil dimuat.`);
}

async function loadProducts() {
  try {
    setStatus("loading", "Memuat data produk...");

    const response = await fetch(DATA_URL);
    if (!response.ok) {
      throw new Error(`HTTP status ${response.status}`);
    }

    const data = await response.json();
    if (!Array.isArray(data)) {
      throw new Error("Format JSON harus berupa array");
    }

    products = data;
    renderProducts(products);
  } catch (error) {
    if (produkGrid) {
      produkGrid.replaceChildren();
    }
    if (produkRingkasan) {
      produkRingkasan.textContent = "Data produk gagal dimuat.";
    }
    if (produkUnggulan) {
      produkUnggulan.textContent = "Produk unggulan tidak tersedia.";
    }
    setStatus("error", `Gagal memuat produk: ${error.message}`);
  }
}

function applyFilter(category) {
  activeCategory = category;
  const filtered =
    category === "Semua"
      ? products
      : products.filter(
          (item) => item.category.toLowerCase() === category.toLowerCase()
        );

  renderProducts(filtered);
}

tombolFilter.forEach((btn) => {
  btn.addEventListener("click", () => {
    activeCategory = btn.dataset.filter || "Semua";
    tombolFilter.forEach((el) => el.classList.toggle("is-active", el === btn));

    if (activeCategory === "Semua") {
      renderProducts(products);
      return;
    }

    const filtered = products.filter(
      (item) => item.category.toLowerCase() === activeCategory.toLowerCase()
    );
    renderProducts(filtered);
  });
});

loadProducts();