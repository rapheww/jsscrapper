const input = document.getElementById("inp");
const button = document.getElementById("enter");
const result = document.getElementById("result");

button.addEventListener("click", async () => {
    const sku = input.value.trim();
    input.value = "";
    if (!sku) {
    result.textContent = "Merci d'entrer un SKU";
    return;
    }

    result.textContent = "Chargement...";

    try {
    const response = await fetch(`/api/product?sku=${sku}`);
    const data = await response.json();

    if (data.error) {
        result.textContent = data.error;
        return;
    }

    result.innerHTML = `
        <h2>${data.product.title}</h2>
        <p>${data.product.price}</p>
        <img src="${data.product.image}" width="200">
        <ul>
        ${data.sizes.map(s => `<li>${s.size} — ${s.level}</li>`).join("")}
        </ul>
    `;
    } catch (error) {
    result.textContent = "Erreur : " + error.message;
    }
});