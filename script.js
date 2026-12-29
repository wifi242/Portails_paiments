// PARAMÈTRES CONFIGURÉS POUR EXAUCÉ NGOKON
const FORMATEUR_WHATSAPP = "242068480983";
const NUMERO_AFFICHE = "06 848 09 83";
const NOM_COMPTE_MOMO = "Prémices";

let pendingData = null;

document.getElementById("momoNumber").textContent = NUMERO_AFFICHE;
document.getElementById("txDate").valueAsDate = new Date();

function copyNumber() {
  const cleanNum = NUMERO_AFFICHE.replace(/\s+/g, '');
  navigator.clipboard.writeText(cleanNum).then(() => {
    const btn = document.getElementById("copyBtn");
    btn.textContent = "Copié !";
    btn.style.background = "#16a34a";
    setTimeout(() => {
      btn.textContent = "Copier le numéro";
      btn.style.background = "#1e3a8a";
    }, 2000);
  });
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

function updateSummary() {
  const amountVal = document.getElementById("amount").value;
  document.getElementById("summaryAmount").textContent = formatFCFA(amountVal);
}

// 1. OUVERTURE DE L'ALERTE RÉSUMÉ AVANT ENVOI
function openReviewModal(e) {
  e.preventDefault();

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
    { key: "E-mail de notification", val: email },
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
      <span class="review-key">${item.key} :</span>
      <span class="review-val ${item.highlight ? 'highlight' : ''}">${item.val}</span>
    </div>
  `).join("");

  document.getElementById("reviewModal").style.display = "flex";
}

function closeReviewModal() {
  document.getElementById("reviewModal").style.display = "none";
}

// 2. CONFIRMATION -> ANIMATION DE 3 SECONDES -> ENVOI WHATSAPP
function confirmAndSend() {
  if (!pendingData) return;

  closeReviewModal();

  // Afficher l'animation de 3 secondes
  const successOverlay = document.getElementById("successOverlay");
  const progressBar = document.getElementById("progressBar");
  document.getElementById("notifiedEmail").textContent = pendingData.email;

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

  // Attendre exactement 3 secondes pendant l'animation avant de lancer WhatsApp
  setTimeout(() => {
    window.open(whatsappUrl, "_blank");
    successOverlay.style.display = "none";
  }, 3000);
}
