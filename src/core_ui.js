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
    if (c.width !== 96) c.width = c.height = 96;
    g.clearRect(0, 0, 96, 96);
    g.imageSmoothingQuality = 'high';
    g.drawImage(window.ikonAlat ? ikonAlat(TOOLS[i].id) : SPRITES[c.dataset.sprite], 0, 0, 96, 96); // perkakas.js
    if (window.PERKAKAS) {
      const id = TOOLS[i].id, tahan = PERKAKAS.ALAT[id] && PERKAKAS.punya(id);
      slot.style.display = PERKAKAS.punya(id) ? '' : 'none';
      // garis daya tahan di bawah ikon alat
      let m = slot.querySelector('.pk-mini');
      if (tahan && !m) { m = document.createElement('div'); m.className = 'pk-mini'; m.appendChild(document.createElement('i')); slot.appendChild(m); }
      if (m) { m.style.display = tahan ? '' : 'none'; if (tahan) { m.firstChild.style.width = `${Math.max(4, PERKAKAS.sisa(id) / PERKAKAS.maks(id) * 100)}%`; m.firstChild.style.background = PERKAKAS.warnaTahan(id); } }
    }
    slot.querySelector('span').textContent = TOOLS[i].id === 'seed'
      ? `${CROPS_DB[state.selectedSeed].name.split(' ')[0]} ${state.inventory.seeds[state.selectedSeed]}`
      : TOOLS[i].label || ['Cangkul', 'Benih', 'Siram', 'Tangan'][i];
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
  if (npcTag) npcTag.textContent = (title || 'WARGA').replace(/^(Neng|Kang|Pak) /, '').split(' ')[0].toUpperCase();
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

// ---------- Alat bantu berkas karakter (angel.js, zahra.js, rafly.js, robin.js) ----------
// D: gambar diam, jalan, pose kegiatan, dan foto ekspresi
function pasangKarakter(id, D) {
  const load = src => { const i = new Image(); i.src = src; return i; };
  const cermin = img => {
    const c = document.createElement('canvas');
    c.width = 100; c.height = 120;
    img.addEventListener('load', () => { const g = c.getContext('2d'); g.translate(100, 0); g.scale(-1, 1); g.drawImage(img, 0, 0); });
    return c;
  };
  const semua = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, load(v)]));
  const sisi = load(D.idle_side), jalan = D.walk_side.map(load), foto = semua(D.foto), pose = semua(D.pose), depan = load(D.idle_down);
  window.ANIM = window.ANIM || {};
  ANIM[id] = {
    idle: { down: depan, up: load(D.idle_up), right: sisi, left: cermin(sisi) },
    walk: { down: D.walk_down.map(load), up: D.walk_up.map(load), right: jalan, left: jalan.map(cermin) },
    wave: pose.wave || depan, pose
  };
  SPRITES[id] = foto.utama;
  return { foto, pose: (nama, detik = 2.5) => { const w = walkers[id]; if (w) { w.gaya = nama; w.gayaSampai = Date.now() + detik * 1000; w.waveUntil = 0; } } };
}
function aksiNgobrol(id, warna, lalu) {
  const npc = state.npcs[id];
  return { text: '💬 Sapa & Ngobrol (+❤️)', action: () => {
    closeModal();
    if (npc.talkedToday) return showToast(`Raka sudah mengobrol lama dengan ${npc.name} hari ini.`);
    npc.talkedToday = true;
    npc.hearts = Math.min(5, npc.hearts + 1);
    playSfx('pop');
    lalu();
    spawnFloatingText(npc.x, npc.y, '+❤️ Akrab', warna);
    showToast(`Keakraban Raka & ${npc.name} meningkat (${npc.hearts}/5 ❤️)!`);
    advanceTime(20);
  } };
}
function aksiHadiah(id, warna) {
  return { text: '🎁 Beri hadiah', action: () => { giveGift(state.npcs[id], warna); closeModal(); } };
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
