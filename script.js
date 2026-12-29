// PARAMÈTRES CONFIGURÉS POUR EXAUCÉ NGOKON
const FORMATEUR_WHATSAPP = "242068480983";
const NUMERO_AFFICHE = "06 848 09 83";
const NOM_COMPTE_MOMO = "Prémices";

let pendingData = null;
let previouslyFocusedElement = null;

document.getElementById("momoNumber").textContent = NUMERO_AFFICHE;
const today = new Date();
const todayValue = [
  today.getFullYear(),
  String(today.getMonth() + 1).padStart(2, "0"),
  String(today.getDate()).padStart(2, "0")
].join("-");
document.getElementById("txDate").value = todayValue;
document.getElementById("txDate").max = todayValue;
handleCategoryChange();

function copyNumber() {
  const cleanNum = NUMERO_AFFICHE.replace(/\s+/g, '');
  const onCopied = () => {
    const btn = document.getElementById("copyBtn");
    btn.textContent = "Copié !";
    btn.style.background = "#16a34a";
    setTimeout(() => {
      btn.textContent = "Copier le numéro";
      btn.style.background = "#1e3a8a";
    }, 2000);
  };

  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(cleanNum).then(onCopied).catch(() => fallbackCopy(cleanNum, onCopied));
  } else {
    fallbackCopy(cleanNum, onCopied);
  }
}

function fallbackCopy(text, onSuccess) {
  const textArea = document.createElement("textarea");
  textArea.value = text;
  textArea.setAttribute("readonly", "");
  textArea.style.position = "fixed";
  textArea.style.opacity = "0";
  document.body.appendChild(textArea);
  textArea.select();
  try {
    if (document.execCommand("copy")) onSuccess();
  } finally {
    document.body.removeChild(textArea);
  }
}

function handleCategoryChange() {
  const cat = document.getElementById("activityCategory").value;
  document.getElementById("summaryCat").textContent = cat;
  const presetBox = document.getElementById("presetBox");
  if (cat === "Formation Informatique & Programmation") {
    presetBox.style.display = "block";
  } else {
    presetBox.style.display = "none";
    document.getElementById("presetAmount").value = "";
  }
}

function applyPreset() {
  const presetSelect = document.getElementById("presetAmount");
  const selectedOption = presetSelect.options[presetSelect.selectedIndex];
  if (presetSelect.value) {
    document.getElementById("amount").value = presetSelect.value;
    document.getElementById("paymentReason").value = selectedOption.getAttribute("data-reason");
    updateSummary();
  }
}

function formatFCFA(val) {
  const num = parseInt(val, 10);
  if (isNaN(num) || num <= 0) return "0 FCFA";
  return num.toLocaleString("fr-FR") + " FCFA";
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#039;"
  })[character]);
}

function updateSummary() {
  const amountVal = document.getElementById("amount").value;
  document.getElementById("summaryAmount").textContent = formatFCFA(amountVal);
}

// 1. OUVERTURE DE L'ALERTE RÉSUMÉ AVANT ENVOI
function openReviewModal(e) {
  e.preventDefault();
  const form = document.getElementById("paymentForm");
  if (!form.reportValidity()) return;

  const fullName = document.getElementById("fullName").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const email = document.getElementById("email").value.trim();
  const city = document.getElementById("city").value.trim();
  const category = document.getElementById("activityCategory").value;
  const amountFormatted = formatFCFA(document.getElementById("amount").value);
  const paymentType = document.getElementById("paymentType").value;
  const reason = document.getElementById("paymentReason").value.trim();
  const operator = document.getElementById("operator").value;
  const txDate = document.getElementById("txDate").value;
  const senderNumber = document.getElementById("senderNumber").value.trim() || phone;
  const txId = document.getElementById("txId").value.trim().toUpperCase();
  const refDossier = "PAY-" + Math.floor(100000 + Math.random() * 900000);

  if (!/^[A-Za-z0-9]+$/.test(txId.replace(/[_-]/g, ""))) {
    const txIdField = document.getElementById("txId");
    txIdField.setCustomValidity("Utilisez uniquement des lettres, chiffres, tirets ou underscores.");
    txIdField.reportValidity();
    txIdField.setCustomValidity("");
    return;
  }

  if (txDate > todayValue) {
    document.getElementById("txDate").setCustomValidity("La date ne peut pas être postérieure à aujourd'hui.");
    document.getElementById("txDate").reportValidity();
    document.getElementById("txDate").setCustomValidity("");
    return;
  }

  pendingData = {
    fullName,
    phone,
    email,
    city,
    category,
    amountFormatted,
    paymentType,
    reason,
    operator,
    txDate,
    senderNumber,
    txId,
    refDossier
  };

  const items = [
    { key: "Client / Apprenant", val: fullName },
    { key: "WhatsApp / Ville", val: `${phone} (${city})` },
    { key: "E-mail de suivi", val: email },
    { key: "Activité", val: category },
    { key: "Nature", val: paymentType },
    { key: "Montant déclaré", val: amountFormatted, highlight: true },
    { key: "Raison", val: reason },
    { key: "Opérateur & Compte", val: `${operator} -> ${NOM_COMPTE_MOMO}` },
    { key: "ID Transaction", val: txId, highlight: true },
    { key: "Date du transfert", val: txDate }
  ];

  const reviewList = document.getElementById("reviewList");
  reviewList.innerHTML = items.map(item => `
    <div class="review-item">
      <span class="review-key">${escapeHTML(item.key)} :</span>
      <span class="review-val ${item.highlight ? 'highlight' : ''}">${escapeHTML(item.val)}</span>
    </div>
  `).join("");

  previouslyFocusedElement = document.activeElement;
  document.getElementById("reviewModal").style.display = "flex";
  document.body.classList.add("modal-open");
  document.getElementById("confirmSendBtn").focus();
}

function closeReviewModal() {
  document.getElementById("reviewModal").style.display = "none";
  document.body.classList.remove("modal-open");
  if (previouslyFocusedElement) previouslyFocusedElement.focus();
}

// 2. CONFIRMATION -> ANIMATION DE 3 SECONDES -> ENVOI WHATSAPP
function confirmAndSend() {
  if (!pendingData) return;
  const confirmButton = document.getElementById("confirmSendBtn");
  confirmButton.disabled = true;
  confirmButton.textContent = "Préparation...";

  closeReviewModal();

  // Afficher l'animation de 3 secondes
  const successOverlay = document.getElementById("successOverlay");
  const progressBar = document.getElementById("progressBar");

  successOverlay.style.display = "flex";
  progressBar.classList.remove("animate-3s");
  void progressBar.offsetWidth; // Reset animation CSS
  progressBar.classList.add("animate-3s");

  const d = pendingData;
  const message =
    `*DÉCLARATION DE PAIEMENT (${d.refDossier})*\n` +
    `========================================\n` +
    `• *Client / Apprenant :* ${d.fullName}\n` +
    `• *WhatsApp :* ${d.phone} (${d.city})\n` +
    `• *E-mail :* ${d.email}\n` +
    `• *Activité :* ${d.category}\n` +
    `• *Nature :* ${d.paymentType}\n` +
    `• *Montant envoyé :* *${d.amountFormatted}*\n` +
    `• *Raison du paiement :* ${d.reason}\n` +
    `----------------------------------------\n` +
    `• *Opérateur :* ${d.operator} -> Compte *${NOM_COMPTE_MOMO}*\n` +
    `• *N° Expéditeur :* ${d.senderNumber}\n` +
    `• *Date du dépôt :* ${d.txDate}\n` +
    `• *ID Transaction :* *${d.txId}*\n` +
    `========================================\n` +
    `Merci de vérifier cet ID et de valider mon règlement.`;

  const whatsappUrl = `https://wa.me/${FORMATEUR_WHATSAPP}?text=${encodeURIComponent(message)}`;
  const whatsappWindow = window.open("", "_blank");

  // Attendre exactement 3 secondes pendant l'animation avant de lancer WhatsApp
  setTimeout(() => {
    if (whatsappWindow) {
      whatsappWindow.location.href = whatsappUrl;
    } else {
      window.location.href = whatsappUrl;
    }
    successOverlay.style.display = "none";
    confirmButton.disabled = false;
    confirmButton.textContent = "Confirmer et Envoyer";
  }, 3000);
}

document.getElementById("reviewModal").addEventListener("click", (event) => {
  if (event.target === event.currentTarget) closeReviewModal();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && document.getElementById("reviewModal").style.display === "flex") {
    closeReviewModal();
  }
});
