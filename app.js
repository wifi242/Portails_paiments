// Effet lumineux interactif au survol des cartes (Canva Magic Glow)
document.querySelectorAll('.magic-card').forEach(card => {
  card.addEventListener('mousemove', e => {
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
    card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
  });
});

function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2800);
}

function toggleTrainer() {
  const panel = document.getElementById('trainerPanel');
  const icon = document.getElementById('trainerIcon');
  panel.classList.toggle('hidden');
  icon.textContent = panel.classList.contains('hidden') ? '[+]' : '[-]';
}

// Détermination recommandée de la concentration en °Bé selon l'AGL
function getRecommendedBaume(agl) {
  if (agl <= 1.0) return { be: 12, pctNaoh: 8.0 };
  if (agl <= 2.5) return { be: 16, pctNaoh: 11.0 };
  if (agl <= 4.5) return { be: 20, pctNaoh: 14.4 };
  return { be: 24, pctNaoh: 17.6 };
}

// Calcul core pour une valeur donnée
function computeMetrics(agl, mass, purity, excessPct, phosPct, earthPct, washPct, washCount, saltPct) {
  const stoichFactor = 0.1416;
  const pureNaoh = mass * (agl / 100) * stoichFactor * (1 + excessPct / 100);
  const flakeNaoh = pureNaoh / (purity / 100);

  const baumeInfo = getRecommendedBaume(agl);
  const totalLye = flakeNaoh / (baumeInfo.pctNaoh / 100);
  const waterLye = Math.max(0, totalLye - flakeNaoh);

  const phosKg = mass * (phosPct / 100);
  const earthKg = mass * (earthPct / 100);
  const singleWashL = mass * (washPct / 100);
  const totalWashL = singleWashL * washCount;
  const saltKg = singleWashL * (saltPct / 100);

  // Bilan matière industriel
  const ffaMass = mass * (agl / 100);
  const neutLoss = ffaMass * 1.75;
  const earthRetentionLoss = earthKg * 0.30;
  const totalLoss = Math.min(mass * 0.6, neutLoss + earthRetentionLoss);
  const refinedOil = Math.max(0, mass - totalLoss);
  const yieldPct = mass > 0 ? (refinedOil / mass) * 100 : 0;

  return {
    be: baumeInfo.be,
    flakeNaoh,
    waterLye,
    totalLye,
    phosKg,
    earthKg,
    singleWashL,
    totalWashL,
    saltKg,
    refinedOil,
    totalLoss,
    yieldPct
  };
}

function calculate() {
  const agl = parseFloat(document.getElementById('aglInput').value) || 0;
  const mass = parseFloat(document.getElementById('massInput').value) || 0;
  const purity = parseFloat(document.getElementById('purityInput').value) || 98;
  const excessPct = parseFloat(document.getElementById('excessInput').value) || 0;
  const phosPct = parseFloat(document.getElementById('phosInput').value) || 0;
  const earthPct = parseFloat(document.getElementById('earthInput').value) || 0;
  const washPct = parseFloat(document.getElementById('washPctInput').value) || 0;
  const washCount = parseInt(document.getElementById('washCountInput').value) || 0;
  const saltPct = parseFloat(document.getElementById('saltPctInput').value) || 0;

  const res = computeMetrics(agl, mass, purity, excessPct, phosPct, earthPct, washPct, washCount, saltPct);

  // Badge & jauge acidité
  const badge = document.getElementById('acidityBadge');
  const fill = document.getElementById('acidityFill');
  fill.style.width = `${Math.min(100, (agl / 8) * 100)}%`;

  badge.className = 'badge';
  if (agl < 1.2) {
    badge.textContent = 'Acidité faible';
    badge.classList.add('low');
  } else if (agl <= 3.5) {
    badge.textContent = 'Acidité modérée';
  } else {
    badge.textContent = 'Acidité élevée';
    badge.classList.add('high');
  }

  // Mise à jour des cartes KPI
  document.getElementById('naohLabel').textContent = `🧪 Paillettes NaOH (+${excessPct} % excès)`;
  document.getElementById('naohVal').textContent = `${res.flakeNaoh.toFixed(2)} kg`;
  document.getElementById('baumeSub').textContent = `Concentration : ${res.be} °Bé`;

  document.getElementById('waterLyeVal').textContent = `${res.waterLye.toFixed(1)} L`;
  document.getElementById('totalLyeSub').textContent = `Lessive totale : ${res.totalLye.toFixed(2)} kg`;

  document.getElementById('phosVal').textContent = `${res.phosKg.toFixed(2)} kg`;
  document.getElementById('earthVal').textContent = `${res.earthKg.toFixed(2)} kg`;

  document.getElementById('washTotalVal').textContent = `${Math.round(res.totalWashL)} L`;
  document.getElementById('washDetailSub').textContent = `${washCount} lavages de ${Math.round(res.singleWashL)} L`;

  document.getElementById('saltVal').textContent = `${res.saltKg.toFixed(2)} kg`;

  document.getElementById('refinedOilVal').textContent = `${res.refinedOil.toFixed(1)} kg`;
  document.getElementById('yieldRateSub').textContent = `Rendement : ${res.yieldPct.toFixed(2)} %`;

  document.getElementById('lossVal').textContent = `${res.totalLoss.toFixed(1)} kg`;
  document.getElementById('lossDetailSub').textContent = `Soit ${(100 - res.yieldPct).toFixed(2)} % du lot`;

  // Barre bilan matière
  document.getElementById('balanceRatioText').textContent = `${res.yieldPct.toFixed(1)} % Huile | ${(100 - res.yieldPct).toFixed(1)} % Pertes`;
  document.getElementById('balanceBarFill').style.width = `${res.yieldPct}%`;

  document.getElementById('safetyText').innerHTML = `<strong>Consigne de sécurité :</strong> Toujours dissoudre les <strong>${res.flakeNaoh.toFixed(2)} kg</strong> de paillettes dans les <strong>${res.waterLye.toFixed(1)} L</strong> d'eau avant de verser dans l'huile (jamais l'inverse). L'excès de soude de <strong>${excessPct} %</strong> est déjà compté.`;

  renderQuickTable(agl, mass, purity, excessPct, phosPct, earthPct, washPct, washCount, saltPct);
}

function renderQuickTable(currentAgl, mass, purity, excessPct, phosPct, earthPct, washPct, washCount, saltPct) {
  document.getElementById('tableMassBadge').textContent = `Pour ${mass} kg d'huile`;
  const tbody = document.getElementById('quickTableBody');
  const levels = [0.5, 1.0, 1.5, 2.0, 2.5, 3.0, 4.0, 5.0];
  tbody.innerHTML = '';

  levels.forEach(lvl => {
    const m = computeMetrics(lvl, mass, purity, excessPct, phosPct, earthPct, washPct, washCount, saltPct);
    const tr = document.createElement('tr');
    if (Math.abs(lvl - currentAgl) < 0.05) tr.classList.add('active-row');
    tr.innerHTML = `
      <td><strong>${lvl.toFixed(1)} %</strong></td>
      <td>${m.be} °Bé</td>
      <td>${m.flakeNaoh.toFixed(2)} kg</td>
      <td>${m.waterLye.toFixed(1)} L</td>
      <td>${m.totalLye.toFixed(2)} kg</td>
      <td>${m.refinedOil.toFixed(1)} kg</td>
    `;
    tr.onclick = () => {
      document.getElementById('aglInput').value = lvl.toFixed(1);
      calculate();
      showToast(`AGL réglé sur ${lvl.toFixed(1)} %`);
    };
    tbody.appendChild(tr);
  });
}

function applyOilPreset() {
  const oil = document.getElementById('oilType').value;
  const presets = {
    palme: { agl: 3.5, phos: 0.12, earth: 1.5 },
    tournesol: { agl: 1.5, phos: 0.08, earth: 0.8 },
    soja: { agl: 1.2, phos: 0.15, earth: 1.0 },
    arachide: { agl: 2.0, phos: 0.10, earth: 1.0 },
    colza: { agl: 1.4, phos: 0.12, earth: 1.1 }
  };
  if (presets[oil]) {
    document.getElementById('aglInput').value = presets[oil].agl;
    document.getElementById('phosInput').value = presets[oil].phos;
    document.getElementById('earthInput').value = presets[oil].earth;
    calculate();
    showToast(`Paramètres ajustés pour l'huile de ${oil}`);
  }
}

function resetDefaults() {
  document.getElementById('oilType').value = 'palme';
  document.getElementById('aglInput').value = 2.0;
  document.getElementById('massInput').value = 1200;
  document.getElementById('purityInput').value = 98;
  document.getElementById('excessInput').value = 10;
  document.getElementById('phosInput').value = 0.10;
  document.getElementById('earthInput').value = 1.0;
  document.getElementById('washPctInput').value = 10;
  document.getElementById('washCountInput').value = 3;
  document.getElementById('saltPctInput').value = 5;
  calculate();
  showToast('Valeurs standard restaurées');
}

// Gestion de l'historique local
function saveBatch() {
  const agl = parseFloat(document.getElementById('aglInput').value) || 0;
  const mass = parseFloat(document.getElementById('massInput').value) || 0;
  const purity = parseFloat(document.getElementById('purityInput').value) || 98;
  const excessPct = parseFloat(document.getElementById('excessInput').value) || 0;
  const phosPct = parseFloat(document.getElementById('phosInput').value) || 0;
  const earthPct = parseFloat(document.getElementById('earthInput').value) || 0;
  const washPct = parseFloat(document.getElementById('washPctInput').value) || 0;
  const washCount = parseInt(document.getElementById('washCountInput').value) || 0;
  const saltPct = parseFloat(document.getElementById('saltPctInput').value) || 0;

  const res = computeMetrics(agl, mass, purity, excessPct, phosPct, earthPct, washPct, washCount, saltPct);
  const oilSelect = document.getElementById('oilType');
  const entry = {
    date: new Date().toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }),
    ref: document.getElementById('batchRef').value || 'Sans réf.',
    oil: oilSelect.options[oilSelect.selectedIndex].text,
    mass: mass.toFixed(0),
    agl: agl.toFixed(1),
    naoh: res.flakeNaoh.toFixed(2),
    yieldPct: res.yieldPct.toFixed(2)
  };

  const history = JSON.parse(localStorage.getItem('raffinage_history') || '[]');
  history.unshift(entry);
  localStorage.setItem('raffinage_history', JSON.stringify(history.slice(0, 20)));
  renderHistory();
  showToast('Lot sauvegardé dans le journal !');
}

function renderHistory() {
  const history = JSON.parse(localStorage.getItem('raffinage_history') || '[]');
  const tbody = document.getElementById('historyTableBody');
  if (history.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7">Aucun lot enregistré pour le moment. Cliquez sur « Enregistrer le lot ».</td></tr>';
    return;
  }
  tbody.innerHTML = history.map(item => `
    <tr>
      <td>${item.date}</td>
      <td><strong>${item.ref}</strong></td>
      <td>${item.oil}</td>
      <td>${item.mass} kg</td>
      <td>${item.agl} %</td>
      <td>${item.naoh} kg</td>
      <td>${item.yieldPct} %</td>
    </tr>
  `).join('');
}

function clearHistory() {
  localStorage.removeItem('raffinage_history');
  renderHistory();
  showToast('Historique effacé');
}

function exportCSV() {
  const history = JSON.parse(localStorage.getItem('raffinage_history') || '[]');
  if (history.length === 0) {
    showToast("Enregistrez au moins un lot avant d'exporter.");
    return;
  }
  const headers = ['Date', 'Lot', 'Huile', 'Masse (kg)', 'AGL (%)', 'NaOH (kg)', 'Rendement (%)'];
  const rows = history.map(h => [h.date, h.ref, h.oil, h.mass, h.agl, h.naoh, h.yieldPct].join(';'));
  const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(';'), ...rows].join('\n');
  const link = document.createElement('a');
  link.setAttribute('href', encodeURI(csvContent));
  link.setAttribute('download', 'journal_raffinage_pro.csv');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  showToast('Fichier CSV téléchargé !');
}

// Initialisation
calculate();
renderHistory();
