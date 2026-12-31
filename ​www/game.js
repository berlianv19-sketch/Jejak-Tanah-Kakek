// ==========================================
// MODUL 4: MESIN RENDER UTAMA & KONTROL SENTUH (LANDSCAPE)
// ==========================================
syncPluginNPCs();

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  ctx.imageSmoothingEnabled = false;
}
window.addEventListener('resize', resizeCanvas);
window.addEventListener('orientationchange', () => setTimeout(resizeCanvas, 120));
resizeCanvas();

// Kunci orientasi ke Landscape jika didukung WebView
if (screen.orientation && typeof screen.orientation.lock === 'function') {
  screen.orientation.lock('landscape').catch(() => {});
}

const introScreen = document.getElementById('intro-screen');
if (state.seenIntro) introScreen.classList.add('hidden');
drawIntroPreview();
if (SPRITES.raka_photo) {
  SPRITES.raka_photo.onload = drawIntroPreview;
}

document.getElementById('btn-start-game').onclick = () => {
  state.seenIntro = true;
  introScreen.classList.add('hidden');
  if (screen.orientation && typeof screen.orientation.lock === 'function') {
    screen.orientation.lock('landscape').catch(() => {});
  }
  playSfx('pop');
  saveGame();
  showToast('Selamat datang kembali di kampung halaman, Raka!');
};

document.getElementById('modal-close').onclick = () => {
  document.getElementById('modal').classList.add('hidden');
};

function getRakaSprite() {
  if (visualPlayer.actionTimer > 0) {
    visualPlayer.actionTimer--;
    return SPRITES.raka_hoe;
  }
  return SPRITES[`raka_${state.player.dir}_${visualPlayer.walkFrame}`] || SPRITES.raka_down_0;
}

function draw() {
  try {
    const activeMap = getActiveMap();
    visualPlayer.x += (state.player.x - visualPlayer.x) * 0.28;
    visualPlayer.y += (state.player.y - visualPlayer.y) * 0.28;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const camX = Math.floor(canvas.width / 2 - visualPlayer.x * TILE - TILE / 2);
    const camY = Math.floor(canvas.height / 2 - visualPlayer.y * TILE - TILE / 2);
    const hrNum = Math.floor(state.minutes / 60);
    const isNight = hrNum >= 18 || hrNum < 5;
    const waveTick = Math.floor(Date.now() / 320);

    if (activeMap && typeof activeMap.render === 'function') {
      activeMap.render(ctx, camX, camY, state.farmPlots, isNight, waveTick);
    }

    // Render Semua NPC di Peta Aktif
    for (let id in state.npcs) {
      const npc = state.npcs[id];
      if ((npc.map || 'desa_kakek') !== state.currentMap) continue;

      const nx = camX + npc.x * TILE;
      const ny = camY + npc.y * TILE;
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.beginPath();
      ctx.ellipse(nx + 24, ny + 44, 12, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      if (SPRITES[id]) ctx.drawImage(SPRITES[id], nx + 4, ny + 3, 40, 42);
      ctx.fillStyle = 'rgba(30, 16, 6, 0.82)';
      ctx.fillRect(nx + 3, ny - 10, TILE - 6, 12);
      ctx.fillStyle = npc.tagColor || '#fde047';
      ctx.font = 'bold 8px monospace';
      ctx.textAlign = 'center';
      const label = npc.married ? `${npc.tag || npc.name.toUpperCase()}♥` : (npc.tag || npc.name.toUpperCase());
      ctx.fillText(label, nx + TILE / 2, ny - 1);
    }

    // Render Raka (Menapak tanah & tanpa label nama di atas kepala)
    const plX = camX + visualPlayer.x * TILE;
    const plY = camY + visualPlayer.y * TILE;
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(plX + 24, plY + 44, 13, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    if (getRakaSprite()) {
      ctx.drawImage(getRakaSprite(), plX + 3, plY + 2, 42, 44);
    }

    // Kotak target arah hadap
    const target = getTargetTile();
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.9)';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(camX + target.x * TILE + 3, camY + target.y * TILE + 3, TILE - 6, TILE - 6);

    // Partikel & Teks Melayang
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx; p.y += p.vy; p.vy += 0.14; p.life--;
      ctx.fillStyle = p.color;
      ctx.fillRect(camX + p.x, camY + p.y, 4, 4);
      if (p.life <= 0) particles.splice(i, 1);
    }

    for (let i = floatingTexts.length - 1; i >= 0; i--) {
      const ft = floatingTexts[i];
      ft.y -= 0.6; ft.life--;
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#1e1610';
      ctx.fillText(ft.text, camX + ft.x + 1, camY + ft.y + 1);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, camX + ft.x, camY + ft.y);
      if (ft.life <= 0) floatingTexts.splice(i, 1);
    }

    // Pencahayaan Sore & Malam
    if (hrNum >= 15 && hrNum < 18) {
      ctx.fillStyle = 'rgba(249, 115, 22, 0.14)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    } else if (isNight) {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.42)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
  } catch (err) {
    ctx.fillStyle = '#1b261d';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#fde047';
    ctx.font = '12px monospace';
    ctx.fillText('Render error: ' + err.message, 16, 130);
  }

  requestAnimationFrame(draw);
}

// Kontrol Sentuh & Keyboard
let holdInterval = null;
document.querySelectorAll('.dpad-btn').forEach(btn => {
  const startMove = e => {
    e.preventDefault();
    movePlayer(btn.dataset.dir);
    clearInterval(holdInterval);
    holdInterval = setInterval(() => movePlayer(btn.dataset.dir), 165);
  };
  const stopMove = () => clearInterval(holdInterval);
  btn.addEventListener('touchstart', startMove);
  btn.addEventListener('touchend', stopMove);
  btn.addEventListener('touchcancel', stopMove);
  btn.addEventListener('mousedown', startMove);
  btn.addEventListener('mouseup', stopMove);
  btn.addEventListener('mouseleave', stopMove);
});

document.getElementById('btn-tool').onclick = () => {
  currentToolIndex = (currentToolIndex + 1) % TOOLS.length;
  playSfx('pop');
  updateHUD();
};
document.getElementById('btn-interact').onclick = handleInteract;

window.addEventListener('keydown', e => {
  if (e.key === 'ArrowUp' || e.key === 'w') movePlayer('up');
  if (e.key === 'ArrowDown' || e.key === 's') movePlayer('down');
  if (e.key === 'ArrowLeft' || e.key === 'a') movePlayer('left');
  if (e.key === 'ArrowRight' || e.key === 'd') movePlayer('right');
  if (e.key === ' ' || e.key === 'Enter') handleInteract();
  if (e.key === 'q') { currentToolIndex = (currentToolIndex + 1) % TOOLS.length; updateHUD(); }
});

updateHUD();
draw();
