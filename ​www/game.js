// ==========================================
// GLOBAL PLUGIN REGISTRY (OTOMATIS MUAT KARAKTER & PETA BARU)
// ==========================================
window.GAME_PLUGINS = window.GAME_PLUGINS || { npcs: {}, maps: {} };

function registerNPC(id, config) {
  window.GAME_PLUGINS.npcs[id] = config;
}

function registerMap(id, config) {
  window.GAME_PLUGINS.maps[id] = config;
}

// Daftarkan peta utama secara default
registerMap('desa_kakek', {
  title: 'Desa Warisan Kakek',
  width: MAP_W,
  height: MAP_H,
  grid: mapGrid,
  solidTiles: [3, 4, 5, 6, 7, 8],
  render: renderWorld
});

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  ctx.imageSmoothingEnabled = false;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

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
drawIntroPreview();
if (SPRITES.raka_photo) {
  SPRITES.raka_photo.onload = drawIntroPreview;
}

let audioCtx = null;
function playSfx(type) {
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    const now = audioCtx.currentTime;

    if (type === 'hoe') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(55, now + 0.12);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);
      osc.start(now); osc.stop(now + 0.12);
    } else if (type === 'water') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(680, now + 0.14);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.14);
      osc.start(now); osc.stop(now + 0.14);
    } else if (type === 'coin') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(987, now);
      osc.frequency.setValueAtTime(1318, now + 0.07);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.22);
      osc.start(now); osc.stop(now + 0.22);
    } else if (type === 'pop') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(640, now + 0.1);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
      osc.start(now); osc.stop(now + 0.1);
    }
  } catch (e) {}
}

let state = JSON.parse(localStorage.getItem('jejak_tanah_kakek_save')) || {
  seenIntro: false,
  currentMap: 'desa_kakek',
  day: 1,
  minutes: 360,
  money: 35000,
  stamina: 100,
  maxStamina: 100,
  shippingBox: 0,
  player: { x: 5, y: 4, dir: 'down' },
  inventory: { bayam_seed: 3, cabai_seed: 0, jagung_seed: 0, harvest: 0, fish: 0 },
  npcs: {
    sari: {
      name: 'Neng Sari', tag: 'SARI', tagColor: '#fde047', map: 'desa_kakek',
      hearts: 1, talkedToday: false, x: 16, y: 5,
      quote: '"Eh, Mas Raka ya? Cucunya Mbah Darma! Gagah bener pakai kemeja oranye sama caping begitu."'
    },
    budi: {
      name: 'Kang Budi', tag: 'BUDI', tagColor: '#fde047', map: 'desa_kakek',
      hearts: 1, talkedToday: false, x: 19, y: 10,
      quote: '"Kalau tabungan merantau menipis, cek papan lowongan kerja di pinggir jalan kota ya, Rak!"'
    }
  },
  farmPlots: {}
};

if (!state.currentMap) state.currentMap = 'desa_kakek';

// Otomatis daftarkan semua karakter baru dari file plugin apa pun
for (const [id, cfg] of Object.entries(window.GAME_PLUGINS.npcs)) {
  if (!state.npcs[id]) {
    state.npcs[id] = Object.assign({
      name: id,
      tag: id.toUpperCase(),
      tagColor: '#fde047',
      map: 'desa_kakek',
      hearts: 1,
      talkedToday: false,
      x: 10,
      y: 5,
      quote: '"Halo Raka!"'
    }, cfg.defaultState);
  }
}

let visualPlayer = { x: state.player.x, y: state.player.y, walkFrame: 0, actionTimer: 0 };
let particles = [];
let floatingTexts = [];

function getActiveMap() {
  return window.GAME_PLUGINS.maps[state.currentMap] || window.GAME_PLUGINS.maps['desa_kakek'];
}

function switchMap(mapId, spawnX, spawnY) {
  if (!window.GAME_PLUGINS.maps[mapId]) return;
  state.currentMap = mapId;
  state.player.x = spawnX;
  state.player.y = spawnY;
  visualPlayer.x = spawnX;
  visualPlayer.y = spawnY;
  document.getElementById('area-pill').textContent = `📍 ${getActiveMap().title}`;
  saveGame();
}

function spawnParticles(tx, ty, color, count = 8) {
  for (let i = 0; i < count; i++) {
    particles.push({
      x: tx * TILE + TILE / 2, y: ty * TILE + TILE / 2,
      vx: (Math.random() - 0.5) * 3.2, vy: -Math.random() * 2.5 - 0.5,
      life: 24 + Math.random() * 10, color
    });
  }
}

function spawnFloatingText(tx, ty, text, color = '#fef08a') {
  floatingTexts.push({ x: tx * TILE + TILE / 2, y: ty * TILE, text, color, life: 48 });
}

const introScreen = document.getElementById('intro-screen');
if (state.seenIntro) introScreen.classList.add('hidden');

document.getElementById('btn-start-game').onclick = () => {
  state.seenIntro = true;
  introScreen.classList.add('hidden');
  playSfx('pop');
  saveGame();
  showToast('Selamat datang kembali di kampung halaman, Raka!');
};

const TOOLS = [
  { id: 'hoe', label: 'Cangkul Kakek', icon: 'tool_hoe' },
  { id: 'water', label: 'Gembor Air', icon: 'tool_water' },
  { id: 'bayam_seed', label: 'Bibit Bayam', icon: 'tool_seed' },
  { id: 'cabai_seed', label: 'Bibit Cabai', icon: 'tool_seed' },
  { id: 'jagung_seed', label: 'Bibit Jagung', icon: 'tool_seed' },
  { id: 'hand', label: 'Tangan Kosong', icon: 'tool_hand' }
];
let currentToolIndex = 0;

function saveGame() {
  localStorage.setItem('jejak_tanah_kakek_save', JSON.stringify(state));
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

function advanceTime(mins) {
  state.minutes += mins;
  if (state.minutes >= 1440) sleepNextDay(true);
  updateHUD();
}

function sleepNextDay(passedOut = false) {
  state.day += 1;
  state.minutes = 360;
  state.maxStamina = 100;

  let morningMessage = '';
  for (const [id, cfg] of Object.entries(window.GAME_PLUGINS.npcs)) {
    if (typeof cfg.onNewDay === 'function') {
      const msg = cfg.onNewDay(state, state.npcs[id]);
      if (msg) morningMessage = msg;
    }
  }

  state.stamina = passedOut ? 60 : state.maxStamina;
  const earned = state.shippingBox;
  state.money += earned;
  state.shippingBox = 0;

  for (let key in state.farmPlots) {
    const plot = state.farmPlots[key];
    if (plot.crop && plot.watered) plot.age += 1;
    plot.watered = false;
  }
  for (let id in state.npcs) state.npcs[id].talkedToday = false;

  saveGame();
  updateHUD();
  if (earned > 0) playSfx('coin');
  if (passedOut) {
    showToast(`Raka ketiduran kelelahan! Setoran cair: Rp ${earned.toLocaleString('id-ID')}`);
  } else if (morningMessage) {
    showToast(`${morningMessage} | Setor: Rp ${earned.toLocaleString('id-ID')}`);
  } else {
    showToast(`Pagi cerah di lahan Kakek! Hasil setor: Rp ${earned.toLocaleString('id-ID')}`);
  }
}

function movePlayer(dir) {
  if (!document.getElementById('modal').classList.contains('hidden')) return;
  if (!introScreen.classList.contains('hidden')) return;

  const activeMap = getActiveMap();
  state.player.dir = dir;
  let nx = state.player.x;
  let ny = state.player.y;
  if (dir === 'up') ny--;
  if (dir === 'down') ny++;
  if (dir === 'left') nx--;
  if (dir === 'right') nx++;

  if (nx < 0 || ny < 0 || nx >= activeMap.width || ny >= activeMap.height) return;
  if (activeMap.solidTiles.includes(activeMap.grid[ny][nx])) return;

  for (let id in state.npcs) {
    const npc = state.npcs[id];
    if ((npc.map || 'desa_kakek') === state.currentMap && npc.x === nx && npc.y === ny) return;
  }

  state.player.x = nx;
  state.player.y = ny;
  visualPlayer.walkFrame = (visualPlayer.walkFrame + 1) % 2;

  if (typeof activeMap.onStep === 'function') {
    activeMap.onStep(nx, ny, state);
  }
}

function getTargetTile() {
  let tx = state.player.x;
  let ty = state.player.y;
  if (state.player.dir === 'up') ty--;
  if (state.player.dir === 'down') ty++;
  if (state.player.dir === 'left') tx--;
  if (state.player.dir === 'right') tx++;
  return { x: tx, y: ty };
}

function openModal(title, desc, buttons, portraitSprite = null, hearts = 0) {
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-desc').textContent = desc;
  document.getElementById('modal-hearts').textContent = hearts > 0 ? '❤️'.repeat(hearts) + '🤍'.repeat(5 - hearts) : '';

  // 1. Selalu gambar foto/potret Raka di sisi kiri pada setiap obrolan & transaksi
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

  // 2. Gambar potret lawan bicara / penjaga toko di sisi kanan (otomatis dukung foto PNG maupun pixel art)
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
    const isPhoto = portraitSprite instanceof HTMLImageElement;
    if (isPhoto) {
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

document.getElementById('modal-close').onclick = () => {
  document.getElementById('modal').classList.add('hidden');
};

function handleInteract() {
  const activeMap = getActiveMap();
  const { x, y } = getTargetTile();
  if (x < 0 || y < 0 || x >= activeMap.width || y >= activeMap.height) return;

  // 1. Interaksi dengan Semua NPC (Bawaan maupun Karakter Baru)
  for (let id in state.npcs) {
    const npc = state.npcs[id];
    if ((npc.map || 'desa_kakek') === state.currentMap && npc.x === x && npc.y === y) {
      playSfx('pop');
      const pluginCfg = window.GAME_PLUGINS.npcs[id];
      if (pluginCfg && typeof pluginCfg.getDialog === 'function') {
        const d = pluginCfg.getDialog(state, npc);
        openModal(d.title, d.quote, d.actions, d.portrait, d.hearts);
        return;
      }

      // Otomatis pilih foto PNG (<id>_photo) jika tersedia, atau fallback ke pixel-art
      const npcPhoto = SPRITES[`${id}_photo`];
      const activeNpcPortrait = (npcPhoto && npcPhoto.complete && npcPhoto.naturalWidth > 0)
        ? npcPhoto
        : (SPRITES[`${id}_portrait`] || SPRITES[id]);

      openModal(npc.name, npc.quote, [
        {
          text: '💬 Sapa & Ngobrol Santai (+Hubungan)',
          action: () => {
            if (!npc.talkedToday) {
              npc.talkedToday = true;
              npc.hearts = Math.min(5, npc.hearts + 1);
              advanceTime(20);
              playSfx('pop');
              spawnFloatingText(npc.x, npc.y, '+❤️ Akrab', '#f472b6');
              showToast(`Keakraban Raka & ${npc.name} bertambah!`);
            } else showToast('Raka sudah mengobrol dengannya hari ini.');
            document.getElementById('modal').classList.add('hidden');
          }
        },
        {
          text: `🎁 Beri Panen / Ikan (Stok: ${state.inventory.harvest + state.inventory.fish})`,
          action: () => {
            if (state.inventory.harvest > 0) {
              state.inventory.harvest--;
              npc.hearts = Math.min(5, npc.hearts + 1);
              playSfx('coin');
              spawnFloatingText(npc.x, npc.y, '+❤️ Senang', '#f472b6');
              showToast(`${npc.name} senang menerima panen kebun Kakek!`);
            } else if (state.inventory.fish > 0) {
              state.inventory.fish--;
              npc.hearts = Math.min(5, npc.hearts + 1);
              playSfx('coin');
              spawnFloatingText(npc.x, npc.y, '+❤️ Senang', '#f472b6');
              showToast(`${npc.name} senang menerima ikan segar!`);
            } else showToast('Tas Raka belum berisi hasil panen atau ikan.');
            document.getElementById('modal').classList.add('hidden');
          }
        }
      ], activeNpcPortrait, npc.hearts);
      return;
    }
  }

  const tile = activeMap.grid[y][x];

  // 2. Interaksi Peta Tambahan (Jika Ada)
  if (typeof activeMap.onInteract === 'function') {
    if (activeMap.onInteract(tile, x, y, state)) return;
  }

  // 3. Interaksi Bangunan & Lahan Desa
  if (tile === 4) {
    openModal('Gubuk Kayu Kakek', 'Tempat Raka beristirahat memulihkan stamina dan mencairkan uang kotak setoran besok pagi.', [
      { text: '🛏️ Tidur Sampai Besok Pagi & Simpan', action: () => { document.getElementById('modal').classList.add('hidden'); sleepNextDay(false); } }
    ], SPRITES.raka_portrait);
    return;
  }
  if (tile === 5) {
    openModal('Kotak Setoran Pengepul', `Tersimpan untuk cair besok pagi: Rp ${state.shippingBox.toLocaleString('id-ID')}\nHasil Panen: ${state.inventory.harvest} | Ikan Sungai: ${state.inventory.fish}`, [
      {
        text: '🌾 Setor Semua Hasil Panen (Rp 16.000/ikat)',
        action: () => {
          if (state.inventory.harvest > 0) {
            const val = state.inventory.harvest * 16000;
            state.shippingBox += val; state.inventory.harvest = 0; playSfx('coin');
            spawnFloatingText(x, y, `+Rp ${val.toLocaleString('id-ID')}`);
            showToast('Hasil panen masuk ke kotak setoran!');
          } else showToast('Tidak ada hasil panen di tas.');
          document.getElementById('modal').classList.add('hidden');
        }
      },
      {
        text: '🐟 Setor Semua Ikan Sungai (Rp 11.000/ekor)',
        action: () => {
          if (state.inventory.fish > 0) {
            const val = state.inventory.fish * 11000;
            state.shippingBox += val; state.inventory.fish = 0; playSfx('coin');
            spawnFloatingText(x, y, `+Rp ${val.toLocaleString('id-ID')}`);
            showToast('Ikan masuk ke kotak setoran!');
          } else showToast('Tidak ada ikan di tas.');
          document.getElementById('modal').classList.add('hidden');
        }
      }
    ], SPRITES.raka_portrait);
    return;
  }
  if (tile === 6) {
    openModal('Warung Pojok Neng Sari', 'Beli benih tanaman baru atau makan nasi pecel hangat untuk tenaga Raka.', [
      { text: '🌱 Beli Bibit Bayam (Rp 5.000)', action: () => { if (state.money >= 5000) { state.money -= 5000; state.inventory.bayam_seed++; playSfx('coin'); showToast('Membeli 1 Bibit Bayam'); } else showToast('Uang Raka tidak cukup!'); } },
      { text: '🌶️ Beli Bibit Cabai Rawit (Rp 10.000)', action: () => { if (state.money >= 10000) { state.money -= 10000; state.inventory.cabai_seed++; playSfx('coin'); showToast('Membeli 1 Bibit Cabai Rawit'); } else showToast('Uang Raka tidak cukup!'); } },
      { text: '🌽 Beli Bibit Jagung Manis (Rp 15.000)', action: () => { if (state.money >= 15000) { state.money -= 15000; state.inventory.jagung_seed++; playSfx('coin'); showToast('Membeli 1 Bibit Jagung Manis'); } else showToast('Uang Raka tidak cukup!'); } },
      { text: '🍛 Makan Nasi Pecel (+55 Stamina | Rp 10.000)', action: () => { if (state.money >= 10000) { state.money -= 10000; state.stamina = Math.min(state.maxStamina, state.stamina + 55); playSfx('pop'); spawnFloatingText(state.player.x, state.player.y, '+55 ⚡', '#4ade80'); showToast('Tenaga Raka pulih +55!'); } else showToast('Uang Raka tidak cukup!'); } }
    ], SPRITES.sari);
    return;
  }
  if (tile === 7) {
    openModal('Papan Lowongan Kerja Kota', 'Ambil kerja harian untuk mendapatkan upah tunai cepat:', [
      { text: '🅿️ Jaga Parkir & Angkut (-25 ⚡, 2 Jam -> +Rp 25.000)', action: () => { if (state.stamina >= 25) { state.stamina -= 25; state.money += 25000; advanceTime(120); playSfx('coin'); spawnFloatingText(state.player.x, state.player.y, '+Rp 25.000'); showToast('Upah cair! Raka mendapat Rp 25.000'); document.getElementById('modal').classList.add('hidden'); } else showToast('Raka terlalu lelah untuk bekerja!'); } },
      { text: '📦 Kurir Paket Keliling (-40 ⚡, 3 Jam -> +Rp 45.000)', action: () => { if (state.stamina >= 40) { state.stamina -= 40; state.money += 45000; advanceTime(180); playSfx('coin'); spawnFloatingText(state.player.x, state.player.y, '+Rp 45.000'); showToast('Semua paket terkirim! +Rp 45.000'); document.getElementById('modal').classList.add('hidden'); } else showToast('Raka terlalu lelah untuk bekerja!'); } }
    ], SPRITES.budi);
    return;
  }
  if (tile === 3) {
    if (state.stamina < 10) return showToast('Raka terlalu lelah memancing!');
    state.stamina -= 10; advanceTime(30); playSfx('water'); spawnParticles(x, y, '#7dd3fc', 10);
    if (Math.random() > 0.35) { state.inventory.fish++; spawnFloatingText(x, y, '+1 Ikan', '#38bdf8'); showToast('Strike! Dapat 1 Ikan Sungai!'); }
    else showToast('Umpan disambar ikan kecil, lepas...');
    updateHUD(); saveGame();
    return;
  }
  if (tile === 1) {
    const key = `${x},${y}`;
    let plot = state.farmPlots[key] || { tilled: false, watered: false, crop: null, age: 0 };
    const tool = TOOLS[currentToolIndex].id;

    if (plot.crop && plot.age >= CROPS_DB[plot.crop].days) {
      state.inventory.harvest++; playSfx('coin'); spawnParticles(x, y, '#fde047', 12);
      spawnFloatingText(x, y, `+1 ${CROPS_DB[plot.crop].name}`);
      showToast(`Panen ${CROPS_DB[plot.crop].name} berhasil!`);
      state.farmPlots[key] = { tilled: true, watered: false, crop: null, age: 0 };
      advanceTime(10); updateHUD(); saveGame();
      return;
    }

    if (tool === 'hoe') {
      if (state.stamina < 5) return showToast('Tenaga Raka habis!');
      state.stamina -= 5; plot.tilled = true; visualPlayer.actionTimer = 14; playSfx('hoe');
      spawnParticles(x, y, '#92400e', 8); advanceTime(10); showToast('Tanah dicangkul.');
    } else if (tool === 'water') {
      if (!plot.tilled) return showToast('Cangkul tanahnya dulu!');
      if (state.stamina < 5) return showToast('Tenaga Raka habis!');
      state.stamina -= 5; plot.watered = true; playSfx('water');
      spawnParticles(x, y, '#38bdf8', 10); advanceTime(10); showToast('Tanaman disiram air.');
    } else if (tool.endsWith('_seed')) {
      const cropKey = tool.replace('_seed', '');
      if (!plot.tilled) return showToast('Cangkul tanahnya dulu!');
      if (plot.crop) return showToast('Sudah ada tanaman di petak ini.');
      if (state.inventory[tool] <= 0) return showToast('Stok bibit habis! Beli di Warung.');
      state.inventory[tool]--; plot.crop = cropKey; plot.age = 0; playSfx('pop');
      spawnParticles(x, y, '#4ade80', 8); advanceTime(10); showToast(`Menanam ${CROPS_DB[cropKey].name}.`);
    } else showToast('Pilih Cangkul, Bibit, atau Gembor di tombol Ganti Alat.');

    state.farmPlots[key] = plot; updateHUD(); saveGame();
  }
}

function getRakaSprite() {
  if (visualPlayer.actionTimer > 0) {
    visualPlayer.actionTimer--;
    return SPRITES.raka_hoe;
  }
  return SPRITES[`raka_${state.player.dir}_${visualPlayer.walkFrame}`] || SPRITES.raka_down_0;
}

function draw() {
  const activeMap = getActiveMap();
  visualPlayer.x += (state.player.x - visualPlayer.x) * 0.28;
  visualPlayer.y += (state.player.y - visualPlayer.y) * 0.28;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const camX = Math.floor(canvas.width / 2 - visualPlayer.x * TILE - TILE / 2);
  const camY = Math.floor(canvas.height / 2 - visualPlayer.y * TILE - TILE / 2);
  const hrNum = Math.floor(state.minutes / 60);
  const isNight = hrNum >= 18 || hrNum < 5;
  const waveTick = Math.floor(Date.now() / 320);

  activeMap.render(ctx, camX, camY, state.farmPlots, isNight, waveTick);

  // Render Semua NPC di Peta Aktif
  for (let id in state.npcs) {
    const npc = state.npcs[id];
    if ((npc.map || 'desa_kakek') !== state.currentMap) continue;

    const nx = camX + npc.x * TILE;
    const ny = camY + npc.y * TILE;
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.ellipse(nx + 24, ny + 43, 12, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    if (SPRITES[id]) ctx.drawImage(SPRITES[id], nx + 4, ny + 2, 40, 42);
    ctx.fillStyle = 'rgba(30, 16, 6, 0.82)';
    ctx.fillRect(nx + 3, ny - 11, TILE - 6, 12);
    ctx.fillStyle = npc.tagColor || '#fde047';
    ctx.font = 'bold 8px monospace';
    ctx.textAlign = 'center';
    const label = npc.married ? `${npc.tag || npc.name.toUpperCase()}♥` : (npc.tag || npc.name.toUpperCase());
    ctx.fillText(label, nx + TILE / 2, ny - 2);
  }

  // Render Raka
  const plX = camX + visualPlayer.x * TILE;
  const plY = camY + visualPlayer.y * TILE;
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(plX + 24, plY + 43, 13, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.drawImage(getRakaSprite(), plX + 3, plY + 1, 42, 44);
  ctx.fillStyle = 'rgba(30, 16, 6, 0.85)';
  ctx.fillRect(plX + 6, plY - 12, TILE - 12, 12);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 8px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('RAKA', plX + TILE / 2, plY - 3);

  const target = getTargetTile();
  ctx.strokeStyle = 'rgba(254, 240, 138, 0.9)';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(camX + target.x * TILE + 3, camY + target.y * TILE + 3, TILE - 6, TILE - 6);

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

  if (hrNum >= 15 && hrNum < 18) {
    ctx.fillStyle = 'rgba(249, 115, 22, 0.14)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  } else if (isNight) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.42)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  requestAnimationFrame(draw);
}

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
