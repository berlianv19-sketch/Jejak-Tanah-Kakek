// ==========================================
// MODUL 4: MESIN RENDER UTAMA, FULLSCREEN & KAMERA ANTI-BLANK
// ==========================================
if (typeof syncPluginNPCs === 'function') {
  syncPluginNPCs();
}

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

function resizeCanvas() {
  const vv = window.visualViewport;
  canvas.width = Math.round(vv ? vv.width : window.innerWidth);
  canvas.height = Math.round(vv ? vv.height : window.innerHeight);
  ctx.imageSmoothingEnabled = false;
}
window.addEventListener('resize', resizeCanvas);
window.addEventListener('orientationchange', () => setTimeout(resizeCanvas, 150));
if (window.visualViewport) {
  window.visualViewport.addEventListener('resize', resizeCanvas);
}
resizeCanvas();

function enterFullScreen() {
  try {
    const el = document.documentElement;
    if (!document.fullscreenElement && el.requestFullscreen) {
      el.requestFullscreen().catch(() => {});
    }
    if (screen.orientation && typeof screen.orientation.lock === 'function') {
      screen.orientation.lock('landscape').catch(() => {});
    }
  } catch (e) {}
}
enterFullScreen();

const introScreen = document.getElementById('intro-screen');
if (introScreen && state.seenIntro) introScreen.classList.add('hidden');
if (typeof drawIntroPreview === 'function') drawIntroPreview();
if (typeof SPRITES !== 'undefined' && SPRITES.raka_photo) {
  SPRITES.raka_photo.onload = () => {
    if (typeof drawIntroPreview === 'function') drawIntroPreview();
  };
}

const btnStart = document.getElementById('btn-start-game');
if (btnStart) {
  btnStart.onclick = () => {
    state.seenIntro = true;
    if (introScreen) introScreen.classList.add('hidden');
    enterFullScreen();
    playSfx('pop');
    saveGame();
    showToast('Selamat datang kembali di kampung halaman, Raka!');
  };
}

const btnModalClose = document.getElementById('modal-close');
if (btnModalClose) {
  btnModalClose.onclick = () => {
    document.getElementById('modal').classList.add('hidden');
  };
}

function getRakaSprite() {
  if (typeof SPRITES === 'undefined') return null;
  if (visualPlayer.actionTimer > 0) {
    visualPlayer.actionTimer--;
    return SPRITES.raka_hoe || SPRITES.raka_down_0;
  }
  return SPRITES[`raka_${state.player.dir}_${visualPlayer.walkFrame}`] || SPRITES.raka_down_0;
}

function draw() {
  try {
    const activeMap = typeof getActiveMap === 'function' ? getActiveMap() : null;
    const mapW = activeMap ? activeMap.width : (typeof MAP_W !== 'undefined' ? MAP_W : 24);
    const mapH = activeMap ? activeMap.height : (typeof MAP_H !== 'undefined' ? MAP_H : 16);
    const tileSz = typeof TILE !== 'undefined' ? TILE : 48;
    const worldPxW = mapW * tileSz;
    const worldPxH = mapH * tileSz;

    visualPlayer.x += (state.player.x - visualPlayer.x) * 0.28;
    visualPlayer.y += (state.player.y - visualPlayer.y) * 0.28;

    const fitScale = Math.max(1, canvas.width / worldPxW, canvas.height / worldPxH);
    const viewW = canvas.width / fitScale;
    const viewH = canvas.height / fitScale;

    const rawCamX = viewW / 2 - visualPlayer.x * tileSz - tileSz / 2;
    const rawCamY = viewH / 2 - visualPlayer.y * tileSz - tileSz / 2;
    const minCamX = Math.min(0, viewW - worldPxW);
    const minCamY = Math.min(0, viewH - worldPxH);
    const camX = Math.round(Math.max(minCamX, Math.min(0, rawCamX)));
    const camY = Math.round(Math.max(minCamY, Math.min(0, rawCamY)));

    const hrNum = Math.floor(state.minutes / 60);
    const isNight = hrNum >= 18 || hrNum < 5;
    const waveTick = Math.floor(Date.now() / 320);

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = state.currentMap === 'alun_alun_batu' ? '#b59c84' : '#58b957';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.scale(fitScale, fitScale);

    if (activeMap && typeof activeMap.render === 'function') {
      activeMap.render(ctx, camX, camY, state.farmPlots, isNight, waveTick);
    } else if (typeof renderWorld === 'function') {
      renderWorld(ctx, camX, camY, state.farmPlots, isNight, waveTick);
    }

    // Render Semua NPC di Peta Aktif
    for (const id in state.npcs) {
      const npc = state.npcs[id];
      if ((npc.map || 'desa_kakek') !== state.currentMap) continue;

      const nx = camX + npc.x * tileSz;
      const ny = camY + npc.y * tileSz;
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.beginPath();
      ctx.ellipse(nx + 24, ny + 44, 13, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
      if (typeof SPRITES !== 'undefined' && SPRITES[id]) {
        ctx.drawImage(SPRITES[id], nx + 4, ny - 2, 40, 48);
      }

      ctx.fillStyle = 'rgba(30, 16, 6, 0.85)';
      ctx.fillRect(nx + 2, ny - 15, tileSz - 4, 12);
      ctx.fillStyle = npc.tagColor || '#fde047';
      ctx.font = 'bold 8px monospace';
      ctx.textAlign = 'center';
      const label = npc.married ? `${npc.tag || npc.name.toUpperCase()}♥` : (npc.tag || npc.name.toUpperCase());
      ctx.fillText(label, nx + tileSz / 2, ny - 6);
    }

    // Render Raka
    const plX = camX + visualPlayer.x * tileSz;
    const plY = camY + visualPlayer.y * tileSz;
    ctx.fillStyle = 'rgba(0,0,0,0.32)';
    ctx.beginPath();
    ctx.ellipse(plX + 24, plY + 44, 13, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    const rakaImg = getRakaSprite();
    if (rakaImg) {
      ctx.drawImage(rakaImg, plX + 4, plY - 2, 40, 48);
    }

    // Kotak target arah hadap
    if (typeof getTargetTile === 'function') {
      const target = getTargetTile();
      ctx.strokeStyle = 'rgba(254, 240, 138, 0.9)';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(camX + target.x * tileSz + 3, camY + target.y * tileSz + 3, tileSz - 6, tileSz - 6);
    }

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

    ctx.restore();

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
    enterFullScreen();
    if (typeof movePlayer === 'function') movePlayer(btn.dataset.dir);
    clearInterval(holdInterval);
    holdInterval = setInterval(() => {
      if (typeof movePlayer === 'function') movePlayer(btn.dataset.dir);
    }, 165);
  };
  const stopMove = () => clearInterval(holdInterval);
  btn.addEventListener('touchstart', startMove);
  btn.addEventListener('touchend', stopMove);
  btn.addEventListener('touchcancel', stopMove);
  btn.addEventListener('mousedown', startMove);
  btn.addEventListener('mouseup', stopMove);
  btn.addEventListener('mouseleave', stopMove);
});

const btnTool = document.getElementById('btn-tool');
if (btnTool) {
  btnTool.onclick = () => {
    enterFullScreen();
    currentToolIndex = (currentToolIndex + 1) % TOOLS.length;
    playSfx('pop');
    updateHUD();
  };
}

const btnInteract = document.getElementById('btn-interact');
if (btnInteract) {
  btnInteract.onclick = () => {
    enterFullScreen();
    if (typeof handleInteract === 'function') handleInteract();
  };
}

window.addEventListener('keydown', e => {
  if (e.key === 'ArrowUp' || e.key === 'w') movePlayer('up');
  if (e.key === 'ArrowDown' || e.key === 's') movePlayer('down');
  if (e.key === 'ArrowLeft' || e.key === 'a') movePlayer('left');
  if (e.key === 'ArrowRight' || e.key === 'd') movePlayer('right');
  if (e.key === ' ' || e.key === 'Enter') handleInteract();
  if (e.key === 'q') {
    currentToolIndex = (currentToolIndex + 1) % TOOLS.length;
    updateHUD();
  }
});

if (typeof updateHUD === 'function') updateHUD();
draw();
