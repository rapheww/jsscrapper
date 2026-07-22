const input = document.getElementById("inp");
const button = document.getElementById("enter");
const result = document.getElementById("result");

async function handleSearch() {
  const sku = input.value.trim();
  input.value = "";

  if (!sku) {
    result.innerHTML = `<div class="status-msg error">Invalid SKU</div>`;
    return;
  }

  result.innerHTML = `<div class="status-msg">loading...</div>`;

  try {
    const response = await fetch(`/api/product?sku=${sku}`);

    if (!response.ok) {
      result.innerHTML = `<div class="status-msg error">Invalid SKU</div>`;
      return;
    }

    const data = await response.json();

    if (data.error || !data.product) {
      result.innerHTML = `<div class="status-msg error">Invalid SKU</div>`;
      return;
    }

    result.innerHTML = buildProductCard(data);

  } catch (error) {
    result.innerHTML = `<div class="status-msg error">Failed to load data</div>`;
  }
}

button.addEventListener("click", handleSearch);

input.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    handleSearch();
  }
});

function buildProductCard(data) {
  const sizesHtml = data.sizes.map(buildSizeItem).join("");

  return `
    <h2>${data.product.title}</h2>
    <p>${data.product.price}</p>
    <img src="${data.product.image}" alt="${data.product.title}">
    <ul>${sizesHtml}</ul>
  `;
}

function buildSizeItem(s) {
  const levelClass = getLevelClass(s.level);

  return `
    <li>
      <span>US ${s.size}</span>
      <span class="stock-badge ${levelClass}">${s.level}</span>
    </li>
  `;
}

function getLevelClass(level) {
  const rawLevel = level.toLowerCase().trim();

  if (rawLevel.includes("high")) return "high";
  if (rawLevel.includes("med") || rawLevel.includes("low")) return "medium";
  if (rawLevel.includes("out") || rawLevel === "oos") return "out-of-stock";

  return "none";
}