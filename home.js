/* ===========================
   TIZI-SHOP
   Rendu du catalogue + navigation vers le checkout
=========================== */

const productsGrid = document.getElementById("productsGrid");

/**
 * Formate un prix en dinars algériens (ex: 4 500 دج).
 */
function formatPrice(price) {
  return `${price.toLocaleString("fr-FR")} دج`;
}

/**
 * Construit l'URL de la page de paiement avec les infos du produit choisi
 * transmises en paramètres d'URL (pas de backend nécessaire).
 */
function buildCheckoutUrl(product) {
  const params = new URLSearchParams({
    productId: product.id,
    productName: product.name,
    productPrice: product.price,
    productImage: product.image,
  });
  return `checkout.html?${params.toString()}`;
}

/**
 * Crée la carte HTML d'un produit.
 */
function createProductCard(product) {
  const card = document.createElement("article");
  card.className = "product-card";

  card.innerHTML = `
    <div class="product-image-wrap">
      ${product.badge ? `<span class="product-badge">${product.badge}</span>` : ""}
      <img src="${product.image}" alt="${product.name}" class="product-image" loading="lazy">
    </div>
    <div class="product-info">
      <h3 class="product-name">${product.name}</h3>
      <span class="price-tag">${formatPrice(product.price)}</span>
      <a href="${buildCheckoutUrl(product)}" class="buy-btn">
        <i class="fa-solid fa-cart-shopping" aria-hidden="true"></i>
        اشتري الآن
      </a>
    </div>
  `;

  return card;
}

function renderProducts() {
  PRODUCTS.forEach((product) => {
    productsGrid.appendChild(createProductCard(product));
  });
}

renderProducts();
