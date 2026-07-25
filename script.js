/* ===========================
   TIZI-SHOP - PAGE DE PAIEMENT
   Validation + soumission
=========================== */

// ⚠️ Remplacez par le numéro WhatsApp du commerce (format international, sans "+" ni espaces)
const BUSINESS_WHATSAPP_NUMBER = "+213551452370";

const PHONE_REGEX = /^0(5|6|7)[0-9]{8}$/; // format algérien : 05/06/07 + 8 chiffres

const form = document.getElementById("orderForm");
const submitBtn = document.getElementById("submitBtn");
const formStatus = document.getElementById("formStatus");
const wilayaSelect = document.getElementById("wilaya");
const communeSelect = document.getElementById("commune");

const WILAYA_LABELS = {
  deliveryMethod: { home: "إلى المنزل", office: "إلى المكتب" },
};

/**
 * Lit les infos du produit choisi transmises depuis la page d'accueil
 * via les paramètres d'URL (ex: checkout.html?productName=...&productPrice=...).
 * Renvoie null si aucun produit n'a été sélectionné (accès direct à la page).
 */
function getSelectedProductFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const name = params.get("productName");

  if (!name) return null;

  return {
    id: params.get("productId") || "",
    name,
    price: params.get("productPrice") || "",
    image: params.get("productImage") || "",
  };
}

/**
 * Affiche la carte de résumé du produit si un produit a été transmis.
 */
function displayProductSummary(product) {
  if (!product) return;

  const summarySection = document.getElementById("productSummary");
  document.getElementById("summaryImage").src = product.image;
  document.getElementById("summaryImage").alt = product.name;
  document.getElementById("summaryName").textContent = product.name;
  document.getElementById("summaryPrice").textContent = product.price
    ? `${Number(product.price).toLocaleString("fr-FR")} دج`
    : "";

  summarySection.hidden = false;
}

const selectedProduct = getSelectedProductFromUrl();
displayProductSummary(selectedProduct);

/**
 * Remplit la liste des 69 wilayas au chargement de la page.
 * Chaque option affiche le code à côté du nom (ex: "16 - الجزائر").
 */
function populateWilayas() {
  ALGERIA_WILAYAS.forEach((wilaya) => {
    const option = document.createElement("option");
    option.value = wilaya.code;
    option.textContent = `${wilaya.code} - ${wilaya.name}`;
    wilayaSelect.appendChild(option);
  });
}

/**
 * Remplit la liste des communes selon la wilaya choisie.
 * Désactive le champ tant qu'aucune wilaya n'est sélectionnée.
 */
function populateCommunes(wilayaCode) {
  communeSelect.innerHTML = "";

  const wilaya = ALGERIA_WILAYAS.find((w) => w.code === wilayaCode);

  if (!wilaya) {
    communeSelect.disabled = true;
    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.disabled = true;
    placeholder.selected = true;
    placeholder.textContent = "اختر الولاية أولاً";
    communeSelect.appendChild(placeholder);
    return;
  }

  communeSelect.disabled = false;
  const placeholder = document.createElement("option");
  placeholder.value = "";
  placeholder.disabled = true;
  placeholder.selected = true;
  placeholder.textContent = "اختر البلدية";
  communeSelect.appendChild(placeholder);

  wilaya.communes.forEach((commune) => {
    const option = document.createElement("option");
    option.value = commune;
    option.textContent = commune;
    communeSelect.appendChild(option);
  });
}

wilayaSelect.addEventListener("change", (event) => {
  populateCommunes(event.target.value);
  setFieldError("commune", "");
});

populateWilayas();

/**
 * Affiche ou efface un message d'erreur sous un champ.
 */
function setFieldError(fieldId, message) {
  const input = document.getElementById(fieldId);
  const errorEl = document.getElementById(`${fieldId}-error`);

  if (message) {
    input.classList.add("invalid");
    if (errorEl) errorEl.textContent = message;
  } else {
    input.classList.remove("invalid");
    if (errorEl) errorEl.textContent = "";
  }
}

/**
 * Valide un numéro de téléphone algérien. Le champ vide est autorisé
 * seulement si `required` est faux.
 */
function validatePhone(fieldId, required) {
  const value = document.getElementById(fieldId).value.trim();

  if (!value) {
    setFieldError(fieldId, required ? "الرقم مطلوب" : "");
    return !required;
  }

  const isValid = PHONE_REGEX.test(value);
  setFieldError(fieldId, isValid ? "" : "رقم غير صالح (مثال: 0555123456)");
  return isValid;
}

/**
 * Valide un champ texte simple (non vide).
 */
function validateRequiredText(fieldId, message) {
  const input = document.getElementById(fieldId);
  const isValid = input.value.trim().length > 0;
  setFieldError(fieldId, isValid ? "" : message);
  return isValid;
}

/**
 * Valide un <select> (valeur non vide) et affiche un message d'erreur.
 */
function validateSelect(fieldId, message) {
  const input = document.getElementById(fieldId);
  const isValid = input.value.trim().length > 0;
  setFieldError(fieldId, isValid ? "" : message);
  return isValid;
}

/**
 * Valide l'ensemble du formulaire et renvoie true/false.
 */
function validateForm() {
  const validName = validateRequiredText("customerName", "الاسم مطلوب");
  const validPhone1 = validatePhone("phone1", true);
  const validPhone2 = validatePhone("phone2", false);
  const validAddress = validateRequiredText("address", "العنوان مطلوب");
  const validMethod = validateSelect("deliveryMethod", "اختر طريقة التوصيل");
  const validWilaya = validateSelect("wilaya", "اختر الولاية");
  const validCommune = validateSelect("commune", "اختر البلدية");

  return (
    validName &&
    validPhone1 &&
    validPhone2 &&
    validAddress &&
    validMethod &&
    validWilaya &&
    validCommune
  );
}

/**
 * Construit le message récapitulatif envoyé au commerce.
 */
function buildOrderMessage(data) {
  const lines = ["🛍️ *طلب جديد - Tizi-Shop*", ""];

  if (selectedProduct) {
    lines.push(
      `🧾 المنتج: ${selectedProduct.name}`,
      `💰 السعر: ${Number(selectedProduct.price).toLocaleString("fr-FR")} دج`,
      ""
    );
  }

  lines.push(`👤 الاسم: ${data.customerName}`, `📞 الهاتف: ${data.phone1}`);

  if (data.phone2) lines.push(`📞 هاتف إضافي: ${data.phone2}`);
  if (data.note) lines.push(`📝 ملاحظة: ${data.note}`);

  const wilaya = ALGERIA_WILAYAS.find((w) => w.code === data.wilaya);
  const wilayaLabel = wilaya ? `${wilaya.code} - ${wilaya.name}` : data.wilaya;

  lines.push(
    "",
    `🚚 التوصيل: ${WILAYA_LABELS.deliveryMethod[data.deliveryMethod] || data.deliveryMethod}`,
    `📍 الولاية: ${wilayaLabel}`,
    `🏘️ البلدية: ${data.commune}`,
    `🏠 العنوان: ${data.address}`
  );

  return lines.join("\n");
}

function setLoading(isLoading) {
  submitBtn.disabled = isLoading;
  submitBtn.querySelector(".btn-content").innerHTML = isLoading
    ? '<i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i> جاري الإرسال...'
    : '<i class="fa-solid fa-paper-plane" aria-hidden="true"></i> إرسال الطلب';
}

function showStatus(message, type) {
  formStatus.textContent = message;
  formStatus.className = `form-status ${type}`;
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  showStatus("", "");

  if (!validateForm()) {
    showStatus("يرجى تصحيح الحقول المظللة بالأحمر", "error");
    return;
  }

  const data = Object.fromEntries(new FormData(form).entries());

  setLoading(true);

  // Simule un court délai réseau avant l'ouverture de WhatsApp,
  // pour donner un retour visuel clair à l'utilisateur.
  setTimeout(() => {
    const message = encodeURIComponent(buildOrderMessage(data));
    const whatsappUrl = `https://wa.me/${BUSINESS_WHATSAPP_NUMBER}?text=${message}`;

    window.open(whatsappUrl, "_blank");

    setLoading(false);
    showStatus("تم تجهيز طلبك، أكمل الإرسال عبر واتساب ✅", "success");
    form.reset();
  }, 600);
});
