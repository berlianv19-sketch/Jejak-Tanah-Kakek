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

// ==========================================
// GERAK BEBAS (tidak per petak) & ANIMASI JALAN
// ==========================================
const WALK_SPEED = 3.6; // petak per detik
const input = { x: 0, y: 0, keys: new Set() };
const gait = { dist: 0, moving: false };

function uiOpen() {
  return ['modal', 'intro-screen', 'worldmap'].some(id => {
    const el = document.getElementById(id);
    return el && !el.classList.contains('hidden');
  });
}

// Petak yang disentuh telapak kaki di posisi (x, y)
function footTiles(x, y) {
  const out = [];
  for (const dx of [-0.28, 0.28]) {
    for (const dy of [-0.18, 0.22]) out.push([Math.round(x + dx), Math.round(y + dy)]);
  }
  return out;
}

function canStand(x, y) {
  const now = footTiles(visualPlayer.x, visualPlayer.y).map(String);
  // petak yang sudah diinjak boleh, supaya tidak pernah nyangkut
  return footTiles(x, y).every(t => now.includes(String(t)) || !isTileBlocked(t[0], t[1]));
}

function updatePlayer(dt) {
  // pindah peta / teleport mengubah state.player secara langsung
  if (Math.round(visualPlayer.x) !== state.player.x || Math.round(visualPlayer.y) !== state.player.y) {
    visualPlayer.x = state.player.x;
    visualPlayer.y = state.player.y;
  }

  let ix = input.x, iy = input.y;
  const k = input.keys;
  if (k.size) {
    ix = (k.has('right') ? 1 : 0) - (k.has('left') ? 1 : 0);
    iy = (k.has('down') ? 1 : 0) - (k.has('up') ? 1 : 0);
  }
  let len = Math.hypot(ix, iy);
  gait.moving = false;
  if (!len || uiOpen()) { gait.dist = 0; return; }
  if (len > 1) { ix /= len; iy /= len; len = 1; }

  // arah hadap, dengan sedikit toleransi saat diagonal
  const horizontal = state.player.dir === 'left' || state.player.dir === 'right';
  if (Math.abs(ix) > Math.abs(iy) * (horizontal ? 0.8 : 1.25)) state.player.dir = ix > 0 ? 'right' : 'left';
  else state.player.dir = iy > 0 ? 'down' : 'up';

  const step = WALK_SPEED * dt;
  const ox = visualPlayer.x, oy = visualPlayer.y;
  if (ix && canStand(visualPlayer.x + ix * step, visualPlayer.y)) visualPlayer.x += ix * step;
  if (iy && canStand(visualPlayer.x, visualPlayer.y + iy * step)) visualPlayer.y += iy * step;

  // tersangkut di sudut: geser pelan ke tengah jalur
  if (visualPlayer.x === ox && visualPlayer.y === oy) {
    const horiz = Math.abs(ix) > Math.abs(iy);
    const lane = horiz ? Math.round(oy) - oy : Math.round(ox) - ox;
    const slide = Math.sign(lane) * Math.min(step, Math.abs(lane));
    const nx = horiz ? ox : ox + slide, ny = horiz ? oy + slide : oy;
    const ahead = horiz ? [Math.round(ox) + Math.sign(ix), Math.round(oy)] : [Math.round(ox), Math.round(oy) + Math.sign(iy)];
    if (slide && !isTileBlocked(ahead[0], ahead[1]) && canStand(nx, ny)) {
      visualPlayer.x = nx;
      visualPlayer.y = ny;
    }
  }

  const moved = Math.hypot(visualPlayer.x - ox, visualPlayer.y - oy);
  gait.moving = moved > 0.001;
  gait.dist += moved;

  const tx = Math.round(visualPlayer.x), ty = Math.round(visualPlayer.y);
  if (tx !== state.player.x || ty !== state.player.y) {
    state.player.x = tx;
    state.player.y = ty;
    const map = getActiveMap();
    if (map && typeof map.onStep === 'function') map.onStep(tx, ty);
  }
}

// ---------- Warga yang berjalan-jalan ----------
const WANDERERS = ['inara', 'indah'];
const walkers = {};

function walker(id) {
  const npc = state.npcs[id];
  let w = walkers[id];
  if (!w || w.map !== npc.map || Math.hypot(w.x - npc.x, w.y - npc.y) > 1.5) {
    w = walkers[id] = { map: npc.map, x: npc.x, y: npc.y, dir: 'down', wait: 1 + Math.random() * 2, dist: 0, moving: false, waveUntil: 0 };
  }
  return w;
}

function updateWalkers(dt) {
  for (const id of WANDERERS) {
    const npc = state.npcs[id];
    if (!npc || npc.map !== state.currentMap) continue;
    const w = walker(id);
    const dx = npc.x - w.x, dy = npc.y - w.y;
    const d = Math.hypot(dx, dy);
    w.moving = false;
    if (uiOpen()) continue;

    if (d > 0.01) {
      const step = Math.min(d, 1.3 * dt);
      w.x += dx / d * step;
      w.y += dy / d * step;
      w.dist += step;
      w.moving = true;
      continue;
    }

    // berhenti dan menoleh bila Raka dekat
    const px = visualPlayer.x - w.x, py = visualPlayer.y - w.y;
    if (Math.hypot(px, py) < 1.9) {
      w.dir = Math.abs(px) > Math.abs(py) ? (px > 0 ? 'right' : 'left') : (py > 0 ? 'down' : 'up');
      w.wait = 1.5;
      continue;
    }

    w.wait -= dt;
    if (w.wait > 0 || npc.married) continue;
    const home = NPCS_REGISTRY[id].defaultState;
    const map = getActiveMap();
    const options = [[0, -1, 'up'], [0, 1, 'down'], [-1, 0, 'left'], [1, 0, 'right']].filter(([ox, oy]) => {
      const x = npc.x + ox, y = npc.y + oy;
      return Math.abs(x - home.x) <= 2 && Math.abs(y - home.y) <= 2
        && !isTileBlocked(x, y) && map.grid[y][x] === map.grid[home.y][home.x]
        && Math.hypot(visualPlayer.x - x, visualPlayer.y - y) > 1.2;
    });
    if (!options.length) { w.wait = 2; continue; }
    // cenderung melanjutkan arah yang sama agar jalannya wajar
    const same = options.find(o => o[2] === w.dir);
    const [ox, oy, dir] = same && Math.random() < 0.6 ? same : options[Math.floor(Math.random() * options.length)];
    npc.x += ox;
    npc.y += oy;
    w.dir = dir;
    w.wait = Math.random() < 0.55 ? 0 : 1.5 + Math.random() * 3;
  }
}

// ---------- Pilih gambar sesuai gerakan ----------
function animFrame(anim, dir, moving, dist) {
  if (!moving) return anim.idle[dir];
  const seq = anim.walk[dir];
  // satu putaran (dua langkah) tiap CYCLE petak, jadi kaki seirama dengan jaraknya
  const CYCLE = 1.1;
  return seq[Math.floor(dist / CYCLE * seq.length) % seq.length];
}

function getRakaSprite() {
  if (visualPlayer.actionTimer > 0) {
    visualPlayer.actionTimer -= frameStep;
    return SPRITES.raka_hoe || SPRITES.raka_down_0;
  }
  if (window.ANIM && ANIM.raka) return animFrame(ANIM.raka, state.player.dir, gait.moving, gait.dist);
  const step = gait.moving ? Math.floor(gait.dist / 0.4) % 2 : 0;
  return SPRITES[`raka_${state.player.dir}_${step}`] || SPRITES.raka_down_0;
}

// Digambar dengan kaki di dasar petak (naik-turun badan sudah ada di gambarnya)
// skala: di dalam rumah karakter dibuat lebih besar, telapak kaki tetap di tempat
function drawActor(img, x, y, scale = 1) {
  if (!img) return;
  ctx.save();
  ctx.translate(x + 24, y + 44);
  ctx.scale(scale, scale);
  ctx.translate(-x - 24, -y - 44);
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(x + 24, y + 44, 13, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.imageSmoothingEnabled = img.width > 60;
  ctx.drawImage(img, x - 1, y - 14, 50, 60);
  ctx.restore();
  ctx.imageSmoothingEnabled = false;
}

let lastFrame = performance.now();
let frameStep = 1; // 1 = satu frame pada 60 fps

function drawRain() {
  ctx.strokeStyle = 'rgba(186, 230, 253, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  const t = Date.now() / 2;
  for (let i = 0; i < 90; i++) {
    const x = (i * 137) % canvas.width;
    const y = (i * 89 + t) % canvas.height;
    ctx.moveTo(x, y);
    ctx.lineTo(x - 3, y + 11);
  }
  ctx.stroke();
}

function draw() {
  const now = performance.now();
  frameStep = Math.min(3, (now - lastFrame) / 16.67);
  lastFrame = now;
  try {
    const activeMap = typeof getActiveMap === 'function' ? getActiveMap() : null;
    const mapW = activeMap ? activeMap.width : (typeof MAP_W !== 'undefined' ? MAP_W : 24);
    const mapH = activeMap ? activeMap.height : (typeof MAP_H !== 'undefined' ? MAP_H : 16);
    const tileSz = typeof TILE !== 'undefined' ? TILE : 48;
    const worldPxW = mapW * tileSz;
    const worldPxH = mapH * tileSz;

    const dt = frameStep / 60;
    updatePlayer(dt);
    updateWalkers(dt);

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

    // Kotak target arah hadap (di bawah karakter)
    const target = getTargetTile();
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.75)';
    ctx.lineWidth = 2;
    ctx.strokeRect(camX + target.x * tileSz + 3, camY + target.y * tileSz + 3, tileSz - 6, tileSz - 6);

    // Raka & warga, yang lebih bawah digambar di depan
    const actors = [];
    for (const id in state.npcs) {
      const npc = state.npcs[id];
      if ((npc.map || 'desa_kakek') !== state.currentMap) continue;
      const w = WANDERERS.includes(id) ? walker(id) : null;
      let img = SPRITES[id];
      if (w && window.ANIM && ANIM[id]) {
        img = Date.now() < w.waveUntil ? ANIM[id].wave : animFrame(ANIM[id], w.dir, w.moving, w.dist);
      }
      actors.push({ npc, img, x: w ? w.x : npc.x, y: w ? w.y : npc.y, moving: !!(w && w.moving), dist: w ? w.dist : 0 });
    }
    actors.push({ img: getRakaSprite(), x: visualPlayer.x, y: visualPlayer.y, moving: gait.moving, dist: gait.dist });
    actors.sort((a, b) => a.y - b.y);

    const scale = (activeMap && activeMap.actorScale) || 1;
    for (const a of actors) drawActor(a.img, camX + a.x * tileSz, camY + a.y * tileSz, scale);

    for (const { npc, x, y } of actors) {
      if (!npc) continue;
      const nx = camX + x * tileSz;
      const ny = camY + y * tileSz - (scale - 1) * 58;
      ctx.fillStyle = 'rgba(30, 16, 6, 0.85)';
      ctx.fillRect(nx + 2, ny - 28, tileSz - 4, 12);
      ctx.fillStyle = npc.tagColor || '#fde047';
      ctx.font = 'bold 8px monospace';
      ctx.textAlign = 'center';
      const label = npc.married ? `${npc.tag || npc.name.toUpperCase()}♥` : (npc.tag || npc.name.toUpperCase());
      ctx.fillText(label, nx + tileSz / 2, ny - 19);
    }

    // Partikel & Teks Melayang
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * frameStep; p.y += p.vy * frameStep; p.vy += 0.14 * frameStep; p.life -= frameStep;
      ctx.fillStyle = p.color;
      ctx.fillRect(camX + p.x, camY + p.y, 4, 4);
      if (p.life <= 0) particles.splice(i, 1);
    }

    for (let i = floatingTexts.length - 1; i >= 0; i--) {
      const ft = floatingTexts[i];
      ft.y -= 0.6 * frameStep; ft.life -= frameStep;
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#1e1610';
      ctx.fillText(ft.text, camX + ft.x + 1, camY + ft.y + 1);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, camX + ft.x, camY + ft.y);
      if (ft.life <= 0) floatingTexts.splice(i, 1);
    }

    ctx.restore();

    if (state.weather === 'hujan' && state.currentMap !== 'interior_kakek') drawRain();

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

// Kontrol Sentuh: tombol arah bekerja seperti joystick (bisa serong)
const dpad = document.querySelector('.dpad');
const dpadButtons = [...document.querySelectorAll('.dpad-btn')];
let dpadPointer = null;

function steer(e) {
  const r = dpad.getBoundingClientRect();
  const dx = e.clientX - (r.left + r.width / 2);
  const dy = e.clientY - (r.top + r.height / 2);
  const len = Math.hypot(dx, dy);
  input.x = len > 9 ? dx / len : 0;
  input.y = len > 9 ? dy / len : 0;
  // hampir lurus dianggap lurus
  if (Math.abs(input.x) < 0.38) { input.x = 0; input.y = Math.sign(input.y); }
  if (Math.abs(input.y) < 0.38) { input.y = 0; input.x = Math.sign(input.x); }
  const on = { left: input.x < 0, right: input.x > 0, up: input.y < 0, down: input.y > 0 };
  dpadButtons.forEach(b => b.classList.toggle('pressed', on[b.dataset.dir]));
}

function releaseStick() {
  dpadPointer = null;
  input.x = input.y = 0;
  input.keys.clear();
  dpadButtons.forEach(b => b.classList.remove('pressed'));
}

dpad.style.touchAction = 'none';
dpad.addEventListener('pointerdown', e => {
  e.preventDefault();
  enterFullScreen();
  dpadPointer = e.pointerId;
  dpad.setPointerCapture(e.pointerId);
  steer(e);
});
dpad.addEventListener('pointermove', e => { if (e.pointerId === dpadPointer) steer(e); });
['pointerup', 'pointercancel', 'lostpointercapture'].forEach(type =>
  dpad.addEventListener(type, e => { if (e.pointerId === dpadPointer) releaseStick(); }));
window.addEventListener('blur', releaseStick);
document.addEventListener('visibilitychange', releaseStick);

// Aksi: warga di depan Raka bisa disapa walau posisinya tidak pas satu petak
function pressAction() {
  if (!uiOpen()) {
    const face = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[state.player.dir];
    let best = null, bestDist = 1.45;
    for (const id in state.npcs) {
      const npc = state.npcs[id];
      if ((npc.map || 'desa_kakek') !== state.currentMap) continue;
      const w = walkers[id];
      const dx = (w ? w.x : npc.x) - visualPlayer.x, dy = (w ? w.y : npc.y) - visualPlayer.y;
      const d = Math.hypot(dx, dy);
      if (d < bestDist && dx * face[0] + dy * face[1] > 0.3) { best = id; bestDist = d; }
    }
    if (best) {
      interactWithNPC(best);
      const w = walkers[best];
      if (w) w.waveUntil = Date.now() + 2500;
      return checkFaint();
    }
  }
  handleInteract();
}

document.querySelectorAll('.slot').forEach(slot => {
  slot.onclick = () => {
    const i = Number(slot.dataset.tool);
    if (i === currentToolIndex && TOOLS[i].id === 'seed') {
      const order = Object.keys(CROPS_DB);
      state.selectedSeed = order[(order.indexOf(state.selectedSeed) + 1) % order.length];
    }
    currentToolIndex = i;
    playSfx('pop');
    updateHUD();
  };
});

const btnInteract = document.getElementById('btn-interact');
if (btnInteract) {
  btnInteract.onclick = () => {
    enterFullScreen();
    pressAction();
  };
}

const KEY_DIR = { ArrowUp: 'up', w: 'up', ArrowDown: 'down', s: 'down', ArrowLeft: 'left', a: 'left', ArrowRight: 'right', d: 'right' };
window.addEventListener('keyup', e => input.keys.delete(KEY_DIR[e.key]));
window.addEventListener('keydown', e => {
  if (KEY_DIR[e.key]) input.keys.add(KEY_DIR[e.key]);
  if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); pressAction(); }
  if (e.key === 'q') {
    currentToolIndex = (currentToolIndex + 1) % TOOLS.length;
    updateHUD();
  }
});

if (typeof updateHUD === 'function') updateHUD();
draw();
