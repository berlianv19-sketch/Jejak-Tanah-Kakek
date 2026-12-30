// ==========================================
// MODUL 2: PROLOG, HUD, TOAST & KOTAK DIALOG
// ==========================================
function drawIntroPreview() {
  const pc = document.getElementById('introPreviewCanvas');
  if (!pc) return;
  const pg = pc.getContext('2d');
  pg.imageSmoothingEnabled = false;
  pg.fillStyle = '#58b957';
  pg.fillRect(0, 0, 120, 72);
  pg.fillStyle = '#d99b52';
  pg.fillRect(0, 52, 120, 20);
  pg.fillStyle = '#78350f';
  pg.fillRect(6, 8, 52, 52);
  pg.fillStyle = '#bae6fd';
  pg.fillRect(9, 11, 46, 46);
  if (typeof drawRakaPortrait === 'function') {
    drawRakaPortrait(pg, 9, 11, 46, 46);
  } else if (SPRITES.raka_portrait) {
    pg.drawImage(SPRITES.raka_portrait, 9, 11, 46, 46);
  }
  pg.drawImage(SPRITES.tree, 90, 10, 26, 28);
  pg.drawImage(SPRITES.crop_jagung, 62, 36, 18, 18);
  if (SPRITES.raka_down_0) pg.drawImage(SPRITES.raka_down_0, 76, 28, 26, 26);
}

function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(window.toastTimer);
  window.toastTimer = setTimeout(() => el.classList.add('hidden'), 2600);
}

function updateHUD() {
  const dayName = DAYS[(state.day - 1) % 7];
  document.getElementById('hud-day').textContent = `Hari ${state.day} (${dayName})`;
  document.getElementById('area-pill').textContent = `📍 ${getActiveMap().title}`;

  const hrNum = Math.floor(state.minutes / 60);
  document.getElementById('hud-time').textContent = `${String(hrNum).padStart(2, '0')}:${String(state.minutes % 60).padStart(2, '0')}`;

  let phase = '☀️ Pagi';
  if (hrNum >= 11 && hrNum < 15) phase = '🌤️ Siang';
  else if (hrNum >= 15 && hrNum < 18) phase = '🌇 Sore';
  else if (hrNum >= 18 || hrNum < 5) phase = '🌙 Malam';
  document.getElementById('hud-phase').textContent = phase;

  document.getElementById('hud-money').textContent = `Rp ${state.money.toLocaleString('id-ID')}`;

  const pct = Math.max(0, (state.stamina / state.maxStamina) * 100);
  const fillEl = document.getElementById('stamina-fill');
  fillEl.style.width = `${pct}%`;
  fillEl.style.background = pct > 50 ? 'linear-gradient(180deg, #4ade80 0%, #16a34a 100%)'
    : pct > 25 ? 'linear-gradient(180deg, #facc15 0%, #ca8a04 100%)'
    : 'linear-gradient(180deg, #f87171 0%, #dc2626 100%)';
  document.getElementById('stamina-text').textContent = state.stamina;

  document.getElementById('inv-harvest').textContent = state.inventory.harvest;
  document.getElementById('inv-fish').textContent = state.inventory.fish;

  const tool = TOOLS[currentToolIndex];
  const extra = tool.id.endsWith('_seed') ? ` (${state.inventory[tool.id]})` : '';
  document.getElementById('active-tool-text').textContent = `${tool.label}${extra}`;

  const ig = document.getElementById('tool-icon-canvas').getContext('2d');
  ig.imageSmoothingEnabled = false;
  ig.clearRect(0, 0, 20, 20);
  ig.drawImage(SPRITES[tool.icon], 0, 0, 20, 20);
}

function openModal(title, desc, buttons, portraitSprite = null, hearts = 0) {
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-desc').textContent = desc;
  document.getElementById('modal-hearts').textContent = hearts > 0 ? '❤️'.repeat(hearts) + '🤍'.repeat(5 - hearts) : '';

  // Potret Raka di sisi kiri
  const rg = document.getElementById('modal-raka-portrait').getContext('2d');
  rg.imageSmoothingEnabled = false;
  rg.clearRect(0, 0, 64, 64);
  rg.fillStyle = '#bae6fd';
  rg.fillRect(0, 0, 64, 64);
  if (typeof drawRakaPortrait === 'function') {
    drawRakaPortrait(rg, 0, 0, 64, 64);
  } else if (SPRITES.raka_portrait) {
    rg.drawImage(SPRITES.raka_portrait, 2, 2, 60, 60);
  }

  // Potret lawan bicara / toko di sisi kanan
  const targetCol = document.getElementById('modal-target-col');
  const targetTag = document.getElementById('modal-target-tag');
  const pg = document.getElementById('modal-portrait').getContext('2d');
  pg.imageSmoothingEnabled = false;
  pg.clearRect(0, 0, 64, 64);

  if (portraitSprite && portraitSprite !== SPRITES.raka_portrait) {
    targetCol.classList.remove('hidden');
    targetTag.textContent = title.split(' ')[0].toUpperCase();
    pg.fillStyle = '#fef3c7';
    pg.fillRect(0, 0, 64, 64);
    if (portraitSprite instanceof HTMLImageElement) {
      pg.drawImage(portraitSprite, 0, 0, 64, 64);
    } else {
      pg.drawImage(portraitSprite, 4, 4, 56, 56);
    }
  } else {
    targetCol.classList.add('hidden');
  }

  const container = document.getElementById('modal-actions');
  container.innerHTML = '';
  buttons.forEach(b => {
    const btn = document.createElement('button');
    btn.className = 'choice-btn';
    btn.textContent = b.text;
    btn.onclick = () => { b.action(); updateHUD(); saveGame(); };
    container.appendChild(btn);
  });
  document.getElementById('modal').classList.remove('hidden');
}
