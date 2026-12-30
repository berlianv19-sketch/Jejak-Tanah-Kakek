const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
ctx.imageSmoothingEnabled = false;

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

const TILE = 48;
const MAP_W = 24;
const MAP_H = 16;

const DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];

const CROPS_DB = {
  bayam: { name: 'Bayam Kampung', seedPrice: 5000, sellPrice: 13000, days: 2, color: '#38b000', leafColor: '#70e000' },
  cabai: { name: 'Cabai Rawit', seedPrice: 10000, sellPrice: 28000, days: 3, color: '#d90429', leafColor: '#ef233c' },
  jagung: { name: 'Jagung Manis', seedPrice: 15000, sellPrice: 42000, days: 4, color: '#ffb703', leafColor: '#fb8500' }
};

let state = JSON.parse(localStorage.getItem('jejak_tanah_kakek_save')) || {
  seenIntro: false,
  day: 1,
  minutes: 360,
  money: 35000,
  stamina: 100,
  maxStamina: 100,
  shippingBox: 0,
  player: { x: 5, y: 4, dir: 'down' },
  inventory: { bayam_seed: 3, cabai_seed: 0, jagung_seed: 0, harvest: 0, fish: 0 },
  npcs: {
    sari: { name: 'Neng Sari', hearts: 1, talkedToday: false, x: 16, y: 5, quote: '"Eh, Mas Raka ya? Cucunya Mbah Darma! Senang lihat kebun Kakek mulai dirawat lagi."' },
    budi: { name: 'Kang Budi', hearts: 1, talkedToday: false, x: 19, y: 10, quote: '"Kalau tabungan rantau mulai menipis, cek papan lowongan kerja di kota ya, Rak!"' }
  },
  farmPlots: {}
};

const introScreen = document.getElementById('intro-screen');
if (state.seenIntro) introScreen.classList.add('hidden');

document.getElementById('btn-start-game').onclick = () => {
  state.seenIntro = true;
  introScreen.classList.add('hidden');
  saveGame();
  showToast('Selamat datang di kampung halaman, Raka!');
};

const TOOLS = [
  { id: 'hoe', label: 'Cangkul Kakek' },
  { id: 'water', label: 'Gembor Air' },
  { id: 'bayam_seed', label: 'Bibit Bayam' },
  { id: 'cabai_seed', label: 'Bibit Cabai' },
  { id: 'jagung_seed', label: 'Bibit Jagung' },
  { id: 'hand', label: 'Tangan Kosong' }
];
let currentToolIndex = 0;

const mapGrid = [
  [3,3,3,0,0,0,0,0,0,0,0,2,2,0,0,0,0,0,0,0,0,0,0,0],
  [3,3,0,0,4,4,4,0,5,0,0,2,2,0,6,6,6,0,0,7,7,0,0,0],
  [3,3,0,0,4,4,4,0,0,0,0,2,2,0,6,6,6,0,0,7,7,0,0,0],
  [3,3,0,0,0,0,0,0,0,0,0,2,2,0,0,0,0,0,0,0,0,0,0,0],
  [3,3,0,0,0,0,0,0,0,0,0,2,2,2,2,2,2,2,2,2,2,0,0,0],
  [3,3,0,0,0,0,0,0,0,0,0,2,2,0,0,0,0,0,0,0,2,0,0,0],
  [3,3,0,1,1,1,1,1,1,0,0,2,2,0,0,0,0,0,0,0,2,0,0,0],
  [3,3,0,1,1,1,1,1,1,0,0,2,2,0,0,0,0,0,0,0,2,0,0,0],
  [3,3,0,1,1,1,1,1,1,0,0,2,2,0,0,0,0,0,0,0,2,0,0,0],
  [3,3,0,0,0,0,0,0,0,0,0,2,2,2,2,2,2,2,2,2,2,0,0,0],
  [3,3,0,0,0,0,0,0,0,0,0,2,2,0,0,0,0,0,0,0,0,0,0,0],
  [3,3,3,0,0,0,0,0,0,0,0,2,2,0,0,0,0,0,0,0,0,0,0,0],
  [3,3,3,3,0,0,0,0,0,0,0,2,2,0,0,0,0,0,0,0,0,0,0,0],
  [3,3,3,3,3,0,0,0,0,0,0,2,2,0,0,0,0,0,0,0,0,0,0,0],
  [3,3,3,3,3,3,0,0,0,0,0,2,2,0,0,0,0,0,0,0,0,0,0,0],
  [3,3,3,3,3,3,3,0,0,0,0,2,2,0,0,0,0,0,0,0,0,0,0,0]
];

function saveGame() {
  localStorage.setItem('jejak_tanah_kakek_save', JSON.stringify(state));
}

function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(window.toastTimer);
  window.toastTimer = setTimeout(() => el.classList.add('hidden'), 2500);
}

function updateHUD() {
  const dayName = DAYS[(state.day - 1) % 7];
  document.getElementById('hud-day').textContent = `Hari ${state.day} (${dayName})`;
  const hrs = String(Math.floor(state.minutes / 60)).padStart(2, '0');
  const mins = String(state.minutes % 60).padStart(2, '0');
  document.getElementById('hud-time').textContent = `${hrs}:${mins}`;
  document.getElementById('hud-money').textContent = `Rp ${state.money.toLocaleString('id-ID')}`;
  document.getElementById('stamina-fill').style.width = `${(state.stamina / state.maxStamina) * 100}%`;

  const tool = TOOLS[currentToolIndex];
  let extra = '';
  if (tool.id.endsWith('_seed')) extra = ` (${state.inventory[tool.id]})`;
  document.getElementById('active-tool-badge').textContent = `Alat: ${tool.label}${extra}`;
}

function advanceTime(mins) {
  state.minutes += mins;
  if (state.minutes >= 1440) sleepNextDay(true);
  updateHUD();
}

function sleepNextDay(passedOut = false) {
  state.day += 1;
  state.minutes = 360;
  state.stamina = passedOut ? 60 : state.maxStamina;

  let earned = state.shippingBox;
  state.money += earned;
  state.shippingBox = 0;

  for (let key in state.farmPlots) {
    let plot = state.farmPlots[key];
    if (plot.crop && plot.watered) plot.age += 1;
    plot.watered = false;
  }

  for (let id in state.npcs) state.npcs[id].talkedToday = false;

  saveGame();
  updateHUD();
  if (passedOut) {
    showToast(`Raka pingsan kelelahan! Hasil setor: Rp ${earned.toLocaleString('id-ID')}`);
  } else {
    showToast(`Pagi hari! Uang setoran masuk: Rp ${earned.toLocaleString('id-ID')}`);
  }
}

function movePlayer(dir) {
  if (!document.getElementById('modal').classList.contains('hidden')) return;
  if (!introScreen.classList.contains('hidden')) return;

  state.player.dir = dir;
  let nx = state.player.x;
  let ny = state.player.y;
  if (dir === 'up') ny--;
  if (dir === 'down') ny++;
  if (dir === 'left') nx--;
  if (dir === 'right') nx++;

  if (nx < 0 || ny < 0 || nx >= MAP_W || ny >= MAP_H) return;
  const tile = mapGrid[ny][nx];
  if ([3, 4, 5, 6, 7].includes(tile)) return;

  for (let id in state.npcs) {
    if (state.npcs[id].x === nx && state.npcs[id].y === ny) return;
  }

  state.player.x = nx;
  state.player.y = ny;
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

function openModal(title, desc, buttons) {
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-desc').textContent = desc;
  const container = document.getElementById('modal-actions');
  container.innerHTML = '';
  buttons.forEach(b => {
    const btn = document.createElement('button');
    btn.className = 'choice-btn';
    btn.textContent = b.text;
    btn.onclick = () => {
      b.action();
      updateHUD();
      saveGame();
    };
    container.appendChild(btn);
  });
  document.getElementById('modal').classList.remove('hidden');
}

document.getElementById('modal-close').onclick = () => {
  document.getElementById('modal').classList.add('hidden');
};

// --- FUNGSI DRAW PIXEL ART ---

// Gambar Pohon Pisang & Kelapa
function drawPixelTree(ctx, x, y) {
  ctx.fillStyle = '#1e3f20';
  ctx.fillRect(x + 18, y + 14, 12, 30);
  ctx.fillStyle = '#7a431d';
  ctx.fillRect(x + 21, y + 22, 6, 22);

  ctx.fillStyle = '#2d6a4f';
  ctx.fillRect(x + 10, y + 6, 28, 10);
  ctx.fillRect(x + 4, y + 10, 40, 6);
  ctx.fillStyle = '#52b788';
  ctx.fillRect(x + 12, y + 4, 24, 6);
  ctx.fillStyle = '#95d5b2';
  ctx.fillRect(x + 18, y + 2, 12, 4);
}

// Gambar Gubuk Kakek (Genteng Merah Bata, Dinding Kayu)
function drawPixelHouse(ctx, x, y, w, h) {
  // Dinding Kayu
  ctx.fillStyle = '#854d0e';
  ctx.fillRect(x, y + 16, w, h - 16);
  ctx.fillStyle = '#542d0a';
  for (let i = y + 18; i < y + h; i += 6) {
    ctx.fillRect(x, i, w, 2);
  }

  // Pintu & Jendela
  ctx.fillStyle = '#3f2305';
  ctx.fillRect(x + 18, y + 28, 16, 20);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(x + 44, y + 24, 14, 12);
  ctx.fillStyle = '#64748b';
  ctx.fillRect(x + 45, y + 25, 5, 10);
  ctx.fillRect(x + 52, y + 25, 5, 10);

  // Atap Genteng
  ctx.fillStyle = '#92400e';
  ctx.beginPath();
  ctx.moveTo(x - 4, y + 18);
  ctx.lineTo(x + w / 2, y);
  ctx.lineTo(x + w + 4, y + 18);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#b45309';
  for (let i = y + 4; i < y + 18; i += 3) {
    ctx.fillRect(x + (i - y) * 1.5, i, w - (i - y) * 3, 2);
  }
}

// Gambar Warung Neng Sari (Citampi Style)
function drawPixelWarung(ctx, x, y, w, h) {
  ctx.fillStyle = '#78350f';
  ctx.fillRect(x, y + 14, w, h - 14);

  // Meja Warung & Jajanan
  ctx.fillStyle = '#451a03';
  ctx.fillRect(x + 4, y + 28, w - 8, 18);

  // Banner "WARUNG"
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(x + 6, y + 16, w - 12, 8);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x + 12, y + 18, w - 24, 4);

  // Jajanan sachet gantung
  ctx.fillStyle = '#eab308';
  ctx.fillRect(x + 10, y + 25, 4, 6);
  ctx.fillStyle = '#22c55e';
  ctx.fillRect(x + 18, y + 25, 4, 6);
  ctx.fillStyle = '#3b82f6';
  ctx.fillRect(x + 26, y + 25, 4, 6);

  // Atap Seng/Terpal
  ctx.fillStyle = '#475569';
  ctx.fillRect(x - 2, y, w + 4, 14);
  ctx.fillStyle = '#64748b';
  ctx.fillRect(x, y + 2, w, 4);
}

// Gambar Raka (Pemain)
function drawPlayerRaka(ctx, px, py, dir) {
  // Kaki
  ctx.fillStyle = '#1e3a8a';
  ctx.fillRect(px + 14, py + 34, 6, 10);
  ctx.fillRect(px + 24, py + 34, 6, 10);
  ctx.fillStyle = '#78350f'; // Sepatu bot
  ctx.fillRect(px + 13, py + 41, 8, 3);
  ctx.fillRect(px + 23, py + 41, 8, 3);

  // Badan & Kaos
  ctx.fillStyle = '#dc2626'; // Kaos Merah Raka
  ctx.fillRect(px + 12, py + 18, 20, 16);
  ctx.fillStyle = '#f97316'; // Tas selempang
  ctx.fillRect(px + 15, py + 20, 14, 4);

  // Kepala & Wajah
  ctx.fillStyle = '#fed7aa';
  ctx.fillRect(px + 16, py + 10, 12, 10);

  // Mata & Rambut
  ctx.fillStyle = '#1e1b4b';
  if (dir === 'down') {
    ctx.fillRect(px + 18, py + 13, 2, 2);
    ctx.fillRect(px + 24, py + 13, 2, 2);
  } else if (dir === 'left') {
    ctx.fillRect(px + 17, py + 13, 2, 2);
  } else if (dir === 'right') {
    ctx.fillRect(px + 25, py + 13, 2, 2);
  }

  // Topi Caping Jerami Kakek
  ctx.fillStyle = '#d97706';
  ctx.beginPath();
  ctx.moveTo(px + 6, py + 12);
  ctx.lineTo(px + 22, py + 3);
  ctx.lineTo(px + 38, py + 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(px + 10, py + 10, 24, 2);
}

// Gambar NPC
function drawNPC(ctx, px, py, type) {
  // Badan
  ctx.fillStyle = type === 'sari' ? '#db2777' : '#047857'; // Sari pink, Budi hijau sarung
  ctx.fillRect(px + 12, py + 18, 20, 18);
  ctx.fillStyle = '#fbcfe8';
  if (type === 'sari') {
    ctx.fillStyle = '#fce7f3'; // Kerudung Sari
    ctx.fillRect(px + 14, py + 6, 16, 12);
    ctx.fillStyle = '#f472b6';
    ctx.fillRect(px + 12, py + 4, 20, 4);
  } else {
    ctx.fillStyle = '#fed7aa'; // Kepala Budi
    ctx.fillRect(px + 16, py + 8, 12, 10);
    ctx.fillStyle = '#4b5563'; // Rambut beruban
    ctx.fillRect(px + 15, py + 6, 14, 4);
    ctx.fillStyle = '#ea580c'; // Handuk sarung leher
    ctx.fillRect(px + 14, py + 18, 16, 4);
  }
}

// Main Render Loop
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const camX = Math.floor(canvas.width / 2 - state.player.x * TILE - TILE / 2);
  const camY = Math.floor(canvas.height / 2 - state.player.y * TILE - TILE / 2);

  for (let y = 0; y < MAP_H; y++) {
    for (let x = 0; x < MAP_W; x++) {
      const px = camX + x * TILE;
      const py = camY + y * TILE;
      const t = mapGrid[y][x];

      // 1. Ubin Dasar (Tekstur Piksel)
      if (t === 0) { // Rumput Desa
        ctx.fillStyle = '#4ade80';
        ctx.fillRect(px, py, TILE, TILE);
        ctx.fillStyle = '#22c55e'; // Detil rumput liar
        ctx.fillRect(px + 6, py + 8, 3, 2);
        ctx.fillRect(px + 24, py + 20, 4, 2);
        ctx.fillRect(px + 34, py + 10, 3, 2);
        ctx.fillRect(px + 12, py + 34, 4, 2);
      } else if (t === 1) { // Lahan Kebun
        ctx.fillStyle = '#78350f';
        ctx.fillRect(px, py, TILE, TILE);
        ctx.fillStyle = '#451a03';
        ctx.fillRect(px + 2, py + 2, TILE - 4, TILE - 4);
      } else if (t === 2) { // Jalan Tanah/Aspal
        ctx.fillStyle = '#d97706';
        ctx.fillRect(px, py, TILE, TILE);
        ctx.fillStyle = '#b45309';
        ctx.fillRect(px + 4, py + 14, 4, 4);
        ctx.fillRect(px + 28, py + 26, 6, 4);
      } else if (t === 3) { // Sungai Berarus
        ctx.fillStyle = '#0284c7';
        ctx.fillRect(px, py, TILE, TILE);
        // Arus Piksel Air
        ctx.fillStyle = '#38bdf8';
        const waveShift = Math.floor((Date.now() / 240) % 8);
        ctx.fillRect(px + waveShift, py + 12, 12, 2);
        ctx.fillRect(px + ((waveShift + 16) % TILE), py + 28, 16, 2);
      } else {
        // Background dasar bangunan
        ctx.fillStyle = '#4ade80';
        ctx.fillRect(px, py, TILE, TILE);
      }

      // 2. Petak Tanaman
      if (t === 1) {
        const plot = state.farmPlots[`${x},${y}`];
        if (plot && plot.tilled) {
          ctx.fillStyle = plot.watered ? '#2d1502' : '#542d0a';
          ctx.fillRect(px + 4, py + 4, TILE - 8, TILE - 8);
          if (plot.crop) {
            const info = CROPS_DB[plot.crop];
            const isReady = plot.age >= info.days;
            // Gambar dedaunan bertingkat
            ctx.fillStyle = info.leafColor;
            ctx.fillRect(px + 16, py + 16, 16, 16);
            ctx.fillStyle = info.color;
            ctx.fillRect(px + 20, py + 20, 8, 8);
            if (isReady) {
              ctx.fillStyle = '#fef08a';
              ctx.fillRect(px + 22, py + 12, 4, 4);
              ctx.fillRect(px + 20, py + 22, 4, 4);
            }
          }
        }
      }

      // 3. Bangunan & Objek Khusus
      if (t === 4 && x === 4 && y === 1) drawPixelHouse(ctx, px, py, TILE * 3, TILE * 2);
      if (t === 5) { // Kotak Setoran
        ctx.fillStyle = '#b45309';
        ctx.fillRect(px + 6, py + 12, TILE - 12, TILE - 16);
        ctx.fillStyle = '#d97706';
        ctx.fillRect(px + 8, py + 14, TILE - 16, TILE - 20);
        ctx.fillStyle = '#78350f';
        ctx.fillRect(px + 12, py + 20, 10, 3);
      }
      if (t === 6 && x === 14 && y === 1) drawPixelWarung(ctx, px, py, TILE * 3, TILE * 2);
      if (t === 7 && x === 19 && y === 1) { // Papan Kerja
        ctx.fillStyle = '#78350f';
        ctx.fillRect(px + 4, py + 6, TILE * 2 - 8, TILE * 2 - 16);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(px + 8, py + 10, TILE * 2 - 16, TILE * 2 - 24);
        ctx.fillStyle = '#3b1c0a';
        ctx.fillRect(px + 16, py + 14, 14, 2);
        ctx.fillRect(px + 16, py + 20, 20, 2);
        ctx.fillRect(px + 16, py + 26, 16, 2);
      }
    }
  }

  // 4. Render NPC
  for (let id in state.npcs) {
    const npc = state.npcs[id];
    const nx = camX + npc.x * TILE;
    const ny = camY + npc.y * TILE;
    drawNPC(ctx, nx, ny, id);
    // Label Mini NPC
    ctx.fillStyle = '#181425';
    ctx.fillRect(nx + 2, ny - 12, TILE - 4, 10);
    ctx.fillStyle = '#ffd166';
    ctx.font = '5px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(id === 'sari' ? 'SARI' : 'BUDI', nx + TILE / 2, ny - 5);
  }

  // 5. Render Pemain (Raka)
  const plX = camX + state.player.x * TILE;
  const plY = camY + state.player.y * TILE;
  drawPlayerRaka(ctx, plX, plY, state.player.dir);

  // Label RAKA
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.fillRect(plX + 4, plY - 14, TILE - 8, 10);
  ctx.fillStyle = '#fff';
  ctx.font = '5px "Press Start 2P", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('RAKA', plX + TILE / 2, plY - 7);

  // Target Aksi
  const target = getTargetTile();
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 3;
  ctx.strokeRect(camX + target.x * TILE + 2, camY + target.y * TILE + 2, TILE - 4, TILE - 4);

  requestAnimationFrame(draw);
}

// Event Kontrol Sentuh & Keyboard
document.querySelectorAll('.dpad-btn').forEach(btn => {
  btn.addEventListener('touchstart', e => {
    e.preventDefault();
    movePlayer(btn.dataset.dir);
  });
  btn.addEventListener('mousedown', () => movePlayer(btn.dataset.dir));
});

document.getElementById('btn-tool').onclick = () => {
  currentToolIndex = (currentToolIndex + 1) % TOOLS.length;
  updateHUD();
};

document.getElementById('btn-interact').onclick = handleInteract;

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

function handleInteract() {
  const { x, y } = getTargetTile();
  if (x < 0 || y < 0 || x >= MAP_W || y >= MAP_H) return;

  for (let id in state.npcs) {
    const npc = state.npcs[id];
    if (npc.x === x && npc.y === y) {
      openModal(
        `${npc.name} (${'❤️'.repeat(npc.hearts)})`,
        npc.quote,
        [
          {
            text: 'Sapa & Ngobrol (+Hubungan)',
            action: () => {
              if (!npc.talkedToday) {
                npc.talkedToday = true;
                npc.hearts = Math.min(5, npc.hearts + 1);
                advanceTime(20);
                showToast(`Keakraban Raka & ${npc.name} bertambah!`);
              } else showToast('Raka sudah mengobrol dengannya hari ini.');
              document.getElementById('modal').classList.add('hidden');
            }
          },
          {
            text: `Beri Panenan / Ikan (Stok: ${state.inventory.harvest + state.inventory.fish})`,
            action: () => {
              if (state.inventory.harvest > 0) {
                state.inventory.harvest--;
                npc.hearts = Math.min(5, npc.hearts + 1);
                showToast(`${npc.name} senang menerima hasil panen kebun Kakek!`);
              } else if (state.inventory.fish > 0) {
                state.inventory.fish--;
                npc.hearts = Math.min(5, npc.hearts + 1);
                showToast(`${npc.name} senang menerima ikan segar!`);
              } else showToast('Tas Raka belum berisi hasil panen atau ikan.');
              document.getElementById('modal').classList.add('hidden');
            }
          }
        ]
      );
      return;
    }
  }

  const tile = mapGrid[y][x];

  if (tile === 4) {
    openModal('Gubuk Kayu Kakek', 'Gubuk warisan tempat Raka istirahat.', [
      { text: 'Tidur & Simpan Progres', action: () => { document.getElementById('modal').classList.add('hidden'); sleepNextDay(false); } }
    ]);
    return;
  }

  if (tile === 5) {
    openModal('Kotak Setoran Pengepul', `Uang cair besok pagi: Rp ${state.shippingBox.toLocaleString('id-ID')}\nStok Panen: ${state.inventory.harvest} | Ikan: ${state.inventory.fish}`, [
      {
        text: 'Setor Semua Hasil Panen (Rp 16.000/ikat)',
        action: () => {
          if (state.inventory.harvest > 0) {
            state.shippingBox += state.inventory.harvest * 16000;
            state.inventory.harvest = 0;
            showToast('Panenan masuk ke kotak setoran!');
          } else showToast('Tidak ada panenan di tas.');
          document.getElementById('modal').classList.add('hidden');
        }
      },
      {
        text: 'Setor Semua Ikan Sungai (Rp 11.000/ekor)',
        action: () => {
          if (state.inventory.fish > 0) {
            state.shippingBox += state.inventory.fish * 11000;
            state.inventory.fish = 0;
            showToast('Ikan masuk ke kotak setoran!');
          } else showToast('Tidak ada ikan di tas.');
          document.getElementById('modal').classList.add('hidden');
        }
      }
    ]);
    return;
  }

  if (tile === 6) {
    openModal('Warung Pojok Neng Sari', 'Beli bibit atau makan nasi pecel untuk memulihkan tenaga.', [
      { text: 'Beli Bibit Bayam (Rp 5.000)', action: () => { if (state.money >= 5000) { state.money -= 5000; state.inventory.bayam_seed++; showToast('Beli 1 Bibit Bayam'); } else showToast('Uang tidak cukup!'); } },
      { text: 'Beli Bibit Cabai (Rp 10.000)', action: () => { if (state.money >= 10000) { state.money -= 10000; state.inventory.cabai_seed++; showToast('Beli 1 Bibit Cabai Rawit'); } else showToast('Uang tidak cukup!'); } },
      { text: 'Beli Bibit Jagung (Rp 15.000)', action: () => { if (state.money >= 15000) { state.money -= 15000; state.inventory.jagung_seed++; showToast('Beli 1 Bibit Jagung Manis'); } else showToast('Uang tidak cukup!'); } },
      { text: 'Makan Nasi Pecel (+55 Stamina | Rp 10.000)', action: () => { if (state.money >= 10000) { state.money -= 10000; state.stamina = Math.min(state.maxStamina, state.stamina + 55); showToast('Tenaga Raka pulih +55'); } else showToast('Uang tidak cukup!'); } }
    ]);
    return;
  }

  if (tile === 7) {
    openModal('Papan Lowongan Kerja', 'Upah kerja tunai harian di kota:', [
      { text: 'Jaga Parkir (-25 Stamina, 2 Jam -> +Rp 25.000)', action: () => { if (state.stamina >= 25) { state.stamina -= 25; state.money += 25000; advanceTime(120); showToast('Kerja parkir selesai! +Rp 25.000'); document.getElementById('modal').classList.add('hidden'); } else showToast('Terlalu lelah!'); } },
      { text: 'Kurir Paket (-40 Stamina, 3 Jam -> +Rp 45.000)', action: () => { if (state.stamina >= 40) { state.stamina -= 40; state.money += 45000; advanceTime(180); showToast('Paket terkirim! +Rp 45.000'); document.getElementById('modal').classList.add('hidden'); } else showToast('Terlalu lelah!'); } }
    ]);
    return;
  }

  if (tile === 3) {
    if (state.stamina < 10) { showToast('Raka terlalu lelah memancing!'); return; }
    state.stamina -= 10; advanceTime(30);
    if (Math.random() > 0.35) { state.inventory.fish++; showToast('Strike! Dapat 1 Ikan Sungai!'); }
    else showToast('Umpan dimakan ikan kecil...');
    updateHUD(); saveGame();
    return;
  }

  if (tile === 1) {
    const key = `${x},${y}`;
    let plot = state.farmPlots[key] || { tilled: false, watered: false, crop: null, age: 0 };
    const tool = TOOLS[currentToolIndex].id;

    if (plot.crop && plot.age >= CROPS_DB[plot.crop].days) {
      state.inventory.harvest++;
      showToast(`Panen ${CROPS_DB[plot.crop].name}!`);
      state.farmPlots[key] = { tilled: true, watered: false, crop: null, age: 0 };
      advanceTime(10); saveGame();
      return;
    }

    if (tool === 'hoe') {
      if (state.stamina < 5) return showToast('Tenaga habis!');
      state.stamina -= 5; plot.tilled = true; advanceTime(10); showToast('Tanah dicangkul.');
    } else if (tool === 'water') {
      if (!plot.tilled) return showToast('Cangkul dulu!');
      if (state.stamina < 5) return showToast('Tenaga habis!');
      state.stamina -= 5; plot.watered = true; advanceTime(10); showToast('Disiram air.');
    } else if (tool.endsWith('_seed')) {
      const cropKey = tool.replace('_seed', '');
      if (!plot.tilled) return showToast('Cangkul dulu!');
      if (plot.crop) return showToast('Sudah ditanami.');
      if (state.inventory[tool] <= 0) return showToast('Stok bibit habis!');
      state.inventory[tool]--; plot.crop = cropKey; plot.age = 0; advanceTime(10); showToast(`Menanam ${CROPS_DB[cropKey].name}.`);
    } else showToast('Pilih alat di daftar alat.');

    state.farmPlots[key] = plot;
    updateHUD(); saveGame();
  }
}

updateHUD();
draw();
