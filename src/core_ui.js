// ==========================================
// MODUL 2: ANTARMUKA HUD, DIALOG & PREVIEW
// ==========================================
let toastTimer = null;

function showToast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.add('hidden');
  }, 2800);
}

function updateHUD() {
  const dayName = DAYS[(state.day - 1) % DAYS.length] || 'Sen';
  const hudDay = document.getElementById('hud-day');
  if (hudDay) hudDay.textContent = `Hari ${state.day} (${dayName})`;

  const hr = Math.floor(state.minutes / 60);
  const mn = state.minutes % 60;
  const timeStr = `${String(hr).padStart(2, '0')}:${String(mn).padStart(2, '0')}`;
  const hudTime = document.getElementById('hud-time');
  if (hudTime) hudTime.textContent = timeStr;

  const hudPeriod = document.getElementById('hud-period');
  if (hudPeriod) {
    if (state.weather === 'hujan') hudPeriod.textContent = '🌧️ Hujan';
    else if (hr >= 5 && hr < 11) hudPeriod.textContent = '☀️ Pagi';
    else if (hr >= 11 && hr < 15) hudPeriod.textContent = '🌤️ Siang';
    else if (hr >= 15 && hr < 18) hudPeriod.textContent = '🌅 Sore';
    else hudPeriod.textContent = '🌙 Malam';
  }

  const activeMap = typeof getActiveMap === 'function' ? getActiveMap() : null;
  const hudLoc = document.getElementById('hud-location');
  if (hudLoc) {
    hudLoc.textContent = `📍 ${activeMap && activeMap.title ? activeMap.title : 'Desa Warisan Kakek (Batu)'}`;
  }

  const hudMoney = document.getElementById('hud-money');
  if (hudMoney) hudMoney.textContent = `Rp ${Number(state.money || 0).toLocaleString('id-ID')}`;

  const pct = Math.max(0, Math.min(100, Math.round((state.stamina / (state.maxStamina || 100)) * 100)));
  const fill = document.getElementById('stamina-fill');
  if (fill) {
    fill.style.width = `${pct}%`;
    if (pct <= 25) fill.style.background = 'linear-gradient(180deg, #f87171 0%, #dc2626 100%)';
    else if (pct <= 55) fill.style.background = 'linear-gradient(180deg, #facc15 0%, #ca8a04 100%)';
    else fill.style.background = 'linear-gradient(180deg, #4ade80 0%, #16a34a 100%)';
  }

  const stText = document.getElementById('stamina-text');
  if (stText) stText.textContent = `${state.stamina}`;

  const hudHarvest = document.getElementById('hud-harvest');
  if (hudHarvest) hudHarvest.textContent = `${cropTotal()}`;

  const hudFish = document.getElementById('hud-fish');
  if (hudFish) hudFish.textContent = `${state.inventory.fish || 0}`;

  // Bar alat di bawah layar
  document.querySelectorAll('.slot').forEach(slot => {
    const i = Number(slot.dataset.tool);
    slot.classList.toggle('active', i === currentToolIndex);
    const c = slot.querySelector('canvas');
    const g = c.getContext('2d');
    g.clearRect(0, 0, 16, 16);
    g.drawImage(SPRITES[c.dataset.sprite], 0, 0);
    slot.querySelector('span').textContent = TOOLS[i].id === 'seed'
      ? `${CROPS_DB[state.selectedSeed].name.split(' ')[0]} ${state.inventory.seeds[state.selectedSeed]}`
      : ['Cangkul', 'Benih', 'Siram', 'Tangan'][i];
  });
}

// Foto digambar halus, pixel art tetap tajam
function drawPortrait(id, img) {
  const c = document.getElementById(id);
  if (!c || !img) return;
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = img instanceof HTMLImageElement;
  g.imageSmoothingQuality = 'high';
  g.clearRect(0, 0, c.width, c.height);
  g.drawImage(img, 0, 0, c.width, c.height);
}

function openModal(title, text, choices = [], portraitImg = null, hearts = null) {
  const modal = document.getElementById('modal');
  if (!modal) return;

  document.getElementById('modal-title').textContent = title || 'Info';
  document.getElementById('modal-text').textContent = text || '';

  const heartsEl = document.getElementById('modal-hearts');
  if (heartsEl) {
    if (typeof hearts === 'number') {
      heartsEl.textContent = '❤️'.repeat(hearts) + '🤍'.repeat(Math.max(0, 5 - hearts));
    } else {
      heartsEl.textContent = '';
    }
  }

  drawPortrait('modal-raka-portrait', SPRITES.raka_portrait);
  const npcTag = document.getElementById('modal-npc-tag');
  if (npcTag) npcTag.textContent = (title || 'WARGA').split(' ')[0].toUpperCase();
  drawPortrait('modal-portrait', portraitImg || SPRITES.budi);

  const actionsBox = document.getElementById('modal-actions');
  actionsBox.innerHTML = '';
  (choices || []).forEach(ch => {
    const btn = document.createElement('button');
    btn.className = 'choice-btn';
    btn.textContent = ch.text;
    btn.onclick = () => {
      if (typeof ch.action === 'function') ch.action();
      checkFaint();
      saveGame();
      updateHUD();
    };
    actionsBox.appendChild(btn);
  });

  modal.classList.remove('hidden');
}

function drawIntroPreview() {
  const prev = document.getElementById('introPreviewCanvas');
  if (!prev) return;
  const pctx = prev.getContext('2d');
  pctx.imageSmoothingEnabled = false;

  pctx.fillStyle = '#7dd3fc';
  pctx.fillRect(0, 0, 150, 48);
  pctx.fillStyle = '#58b957';
  pctx.fillRect(0, 48, 150, 38);

  if (typeof GFX !== 'undefined' && typeof GFX.drawBuilding25D === 'function') {
    GFX.drawBuilding25D(pctx, 14, 14, 68, 46, {
      wallColor: '#b07844',
      roofColor: '#9a3412',
      signText: 'DESA',
      showEntranceMarker: false
    });
  }

  const rakaSpr = (typeof SPRITES !== 'undefined') ? (SPRITES.raka_down_0 || SPRITES.raka_portrait) : null;
  const face = SPRITES.raka_portrait;
  if (face instanceof HTMLImageElement) {
    pctx.imageSmoothingEnabled = true;
    pctx.drawImage(face, 82, 16, 64, 64);
  } else if (rakaSpr) {
    pctx.drawImage(rakaSpr, 96, 28, 32, 38);
  }
}
