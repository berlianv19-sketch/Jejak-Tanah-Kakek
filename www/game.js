const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

const TILE = 44;
const MAP_W = 24;
const MAP_H = 16;

const DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];

const CROPS_DB = {
  bayam: { name: 'Bayam Kampung', seedPrice: 5000, sellPrice: 13000, days: 2, color: '#2ec4b6' },
  cabai: { name: 'Cabai Rawit', seedPrice: 10000, sellPrice: 28000, days: 3, color: '#e71d36' },
  jagung: { name: 'Jagung Manis', seedPrice: 15000, sellPrice: 42000, days: 4, color: '#ff9f1c' }
};

// State Utama Raka
let state = JSON.parse(localStorage.getItem('jejak_tanah_kakek_save')) || {
  seenIntro: false,
  day: 1,
  minutes: 360, // 06:00 pagi
  money: 35000, // Sisa tabungan merantau Raka
  stamina: 100,
  maxStamina: 100,
  shippingBox: 0,
  player: { x: 5, y: 4, dir: 'down' },
  inventory: {
    bayam_seed: 3, // Bekal bibit peninggalan di gudang Kakek
    cabai_seed: 0,
    jagung_seed: 0,
    harvest: 0,
    fish: 0
  },
  npcs: {
    sari: {
      name: 'Neng Sari (Penjaga Warung)',
      hearts: 1,
      talkedToday: false,
      x: 16,
      y: 5,
      quote: '"Eh, Mas Raka ya? Cucunya Mbah Darma! Senang lihat kebun Kakek mulai dirawat lagi."'
    },
    budi: {
      name: 'Kang Budi (Mandor & Pengepul)',
      hearts: 1,
      talkedToday: false,
      x: 19,
      y: 10,
      quote: '"Kalau tabungan rantau mulai menipis, cek papan lowongan kerja di kota ya, Rak!"'
    }
  },
  farmPlots: {}
};

// Cek apakah prolog sudah pernah dilihat
const introScreen = document.getElementById('intro-screen');
if (state.seenIntro) {
  introScreen.classList.add('hidden');
}

document.getElementById('btn-start-game').onclick = () => {
  state.seenIntro = true;
  introScreen.classList.add('hidden');
  saveGame();
  showToast('Selamat datang kembali di kampung halaman, Raka!');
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

// Legenda Peta:
// 0: Rumput Desa, 1: Lahan Warisan Kakek, 2: Jalan Aspal Kota, 3: Sungai,
// 4: Gubuk Kakek, 5: Kotak Pengepul, 6: Warung & Toko Benih, 7: Papan Kerja Kota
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
  window.toastTimer = setTimeout(() => el.classList.add('hidden'), 2600);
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
  if (tool.id.endsWith('_seed')) {
    extra = ` (${state.inventory[tool.id]})`;
  }
  document.getElementById('active-tool-badge').textContent = `Alat: ${tool.label}${extra}`;
}

function advanceTime(mins) {
  state.minutes += mins;
  if (state.minutes >= 1440) {
    sleepNextDay(true);
  }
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
    if (plot.crop && plot.watered) {
      plot.age += 1;
    }
    plot.watered = false;
  }

  for (let id in state.npcs) {
    state.npcs[id].talkedToday = false;
  }

  saveGame();
  updateHUD();
  if (passedOut) {
    showToast(`Raka ketiduran kelelahan! Setoran kebun cair: Rp ${earned.toLocaleString('id-ID')}`);
  } else {
    showToast(`Pagi cerah di lahan Kakek! Hasil jual cair: Rp ${earned.toLocaleString('id-ID')}`);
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

function handleInteract() {
  const { x, y } = getTargetTile();
  if (x < 0 || y < 0 || x >= MAP_W || y >= MAP_H) return;

  // 1. Interaksi Warga / NPC
  for (let id in state.npcs) {
    const npc = state.npcs[id];
    if (npc.x === x && npc.y === y) {
      openModal(
        `${npc.name} (${'❤️'.repeat(npc.hearts)})`,
        npc.quote,
        [
          {
            text: 'Sapa & Ngobrol Santai (+Hubungan)',
            action: () => {
              if (!npc.talkedToday) {
                npc.talkedToday = true;
                npc.hearts = Math.min(5, npc.hearts + 1);
                advanceTime(20);
                showToast(`Keakraban Raka & ${npc.name} bertambah!`);
              } else {
                showToast('Raka sudah mengobrol dengannya hari ini.');
              }
              document.getElementById('modal').classList.add('hidden');
            }
          },
          {
            text: `Berikan Hasil Kebun / Ikan (Stok: ${state.inventory.harvest + state.inventory.fish})`,
            action: () => {
              if (state.inventory.harvest > 0) {
                state.inventory.harvest--;
                npc.hearts = Math.min(5, npc.hearts + 1);
                showToast(`${npc.name} terharu menerima panen dari kebun Kakek!`);
              } else if (state.inventory.fish > 0) {
                state.inventory.fish--;
                npc.hearts = Math.min(5, npc.hearts + 1);
                showToast(`${npc.name} senang menerima ikan tangkapan Raka!`);
              } else {
                showToast('Tas Raka belum berisi hasil panen atau ikan.');
              }
              document.getElementById('modal').classList.add('hidden');
            }
          }
        ]
      );
      return;
    }
  }

  const tile = mapGrid[y][x];

  // 2. Gubuk Peninggalan Kakek
  if (tile === 4) {
    openModal(
      'Gubuk Kayu Kakek',
      'Tempat Raka melepas lelah setelah seharian mencangkul dan bekerja di kota.',
      [
        {
          text: 'Tidur & Simpan Progres (Besok Pagi)',
          action: () => {
            document.getElementById('modal').classList.add('hidden');
            sleepNextDay(false);
          }
        }
      ]
    );
    return;
  }

  // 3. Kotak Pengepul (Shipping Bin)
  if (tile === 5) {
    openModal(
      'Kotak Setoran Pengepul',
      `Uang akan diambil pengepul & cair besok pagi: Rp ${state.shippingBox.toLocaleString('id-ID')}\nStok Panen: ${state.inventory.harvest} | Ikan: ${state.inventory.fish}`,
      [
        {
          text: 'Setor Semua Hasil Panen (Rp 16.000/ikat)',
          action: () => {
            if (state.inventory.harvest > 0) {
              state.shippingBox += state.inventory.harvest * 16000;
              state.inventory.harvest = 0;
              showToast('Hasil panen masuk ke kotak setoran!');
            } else {
              showToast('Tidak ada hasil panen di tas Raka.');
            }
            document.getElementById('modal').classList.add('hidden');
          }
        },
        {
          text: 'Setor Semua Ikan Sungai (Rp 11.000/ekor)',
          action: () => {
            if (state.inventory.fish > 0) {
              state.shippingBox += state.inventory.fish * 11000;
              state.inventory.fish = 0;
              showToast('Ikan sungai masuk ke kotak setoran!');
            } else {
              showToast('Tidak ada ikan di tas Raka.');
            }
            document.getElementById('modal').classList.add('hidden');
          }
        }
      ]
    );
    return;
  }

  // 4. Warung Neng Sari & Toko Benih
  if (tile === 6) {
    openModal('Warung Pojok & Toko Benih', 'Beli bibit tanaman baru atau pesan makanan hangat untuk tenaga Raka.', [
      {
        text: 'Beli Bibit Bayam (Rp 5.000)',
        action: () => {
          if (state.money >= 5000) {
            state.money -= 5000;
            state.inventory.bayam_seed++;
            showToast('Membeli 1 Bibit Bayam');
          } else showToast('Uang Raka tidak cukup!');
        }
      },
      {
        text: 'Beli Bibit Cabai Rawit (Rp 10.000)',
        action: () => {
          if (state.money >= 10000) {
            state.money -= 10000;
            state.inventory.cabai_seed++;
            showToast('Membeli 1 Bibit Cabai Rawit');
          } else showToast('Uang Raka tidak cukup!');
        }
      },
      {
        text: 'Beli Bibit Jagung Manis (Rp 15.000)',
        action: () => {
          if (state.money >= 15000) {
            state.money -= 15000;
            state.inventory.jagung_seed++;
            showToast('Membeli 1 Bibit Jagung Manis');
          } else showToast('Uang Raka tidak cukup!');
        }
      },
      {
        text: 'Makan Nasi Pecel Warung (+55 Stamina | Rp 10.000)',
        action: () => {
          if (state.money >= 10000) {
            state.money -= 10000;
            state.stamina = Math.min(state.maxStamina, state.stamina + 55);
            showToast('Mantap! Tenaga Raka pulih +55');
          } else showToast('Uang Raka tidak cukup!');
        }
      }
    ]);
    return;
  }

  // 5. Papan Kerja Serabutan Kota
  if (tile === 7) {
    openModal('Papan Lowongan Kerja Harian', 'Manfaatkan pengalaman merantau Raka untuk mencari upah tunai cepat!', [
      {
        text: 'Jaga Parkir & Angkut Barang (-25 Stamina, 2 Jam -> +Rp 25.000)',
        action: () => {
          if (state.stamina >= 25) {
            state.stamina -= 25;
            state.money += 25000;
            advanceTime(120);
            showToast('Upah cair! Raka mendapat Rp 25.000');
            document.getElementById('modal').classList.add('hidden');
          } else showToast('Raka terlalu lelah untuk bekerja!');
        }
      },
      {
        text: 'Kurir Antar Paket Kota (-40 Stamina, 3 Jam -> +Rp 45.000)',
        action: () => {
          if (state.stamina >= 40) {
            state.stamina -= 40;
            state.money += 45000;
            advanceTime(180);
            showToast('Semua paket terkirim! Dapat Rp 45.000');
            document.getElementById('modal').classList.add('hidden');
          } else showToast('Raka terlalu lelah untuk bekerja!');
        }
      }
    ]);
    return;
  }

  // 6. Sungai Desa
  if (tile === 3) {
    if (state.stamina < 10) {
      showToast('Raka terlalu lelah untuk memancing!');
      return;
    }
    state.stamina -= 10;
    advanceTime(30);
    if (Math.random() > 0.35) {
      state.inventory.fish++;
      showToast('Strike! Raka mendapatkan 1 Ikan Sungai!');
    } else {
      showToast('Umpan dimakan ikan kecil, lepas...');
    }
    updateHUD();
    saveGame();
    return;
  }

  // 7. Lahan Warisan Kakek
  if (tile === 1) {
    const key = `${x},${y}`;
    let plot = state.farmPlots[key] || { tilled: false, watered: false, crop: null, age: 0 };
    const tool = TOOLS[currentToolIndex].id;

    if (plot.crop && plot.age >= CROPS_DB[plot.crop].days) {
      state.inventory.harvest++;
      showToast(`Panen ${CROPS_DB[plot.crop].name} berhasil! (+1 Hasil Panen)`);
      state.farmPlots[key] = { tilled: true, watered: false, crop: null, age: 0 };
      advanceTime(10);
      saveGame();
      return;
    }

    if (tool === 'hoe') {
      if (state.stamina < 5) return showToast('Tenaga Raka habis!');
      state.stamina -= 5;
      plot.tilled = true;
      advanceTime(10);
      showToast('Tanah warisan Kakek dicangkul.');
    } else if (tool === 'water') {
      if (!plot.tilled) return showToast('Cangkul tanahnya dulu!');
      if (state.stamina < 5) return showToast('Tenaga Raka habis!');
      state.stamina -= 5;
      plot.watered = true;
      advanceTime(10);
      showToast('Tanaman disiram air.');
    } else if (tool.endsWith('_seed')) {
      const cropKey = tool.replace('_seed', '');
      if (!plot.tilled) return showToast('Tanah harus dicangkul dulu!');
      if (plot.crop) return showToast('Sudah ada tanaman di petak ini.');
      if (state.inventory[tool] <= 0) return showToast('Stok bibit habis! Beli di Warung.');
      state.inventory[tool]--;
      plot.crop = cropKey;
      plot.age = 0;
      advanceTime(10);
      showToast(`Raka menanam ${CROPS_DB[cropKey].name}.`);
    } else {
      showToast('Pilih Cangkul, Bibit, atau Gembor untuk mengolah lahan.');
    }

    state.farmPlots[key] = plot;
    updateHUD();
    saveGame();
  }
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const camX = Math.floor(canvas.width / 2 - state.player.x * TILE - TILE / 2);
  const camY = Math.floor(canvas.height / 2 - state.player.y * TILE - TILE / 2);

  for (let y = 0; y < MAP_H; y++) {
    for (let x = 0; x < MAP_W; x++) {
      const px = camX + x * TILE;
      const py = camY + y * TILE;
      const t = mapGrid[y][x];

      if (t === 0) ctx.fillStyle = '#52b788';
      else if (t === 1) ctx.fillStyle = '#b08968';
      else if (t === 2) ctx.fillStyle = '#adb5bd';
      else if (t === 3) ctx.fillStyle = '#48cae4';
      else if (t === 4) ctx.fillStyle = '#bc6c25';
      else if (t === 5) ctx.fillStyle = '#f4a261';
      else if (t === 6) ctx.fillStyle = '#e63946';
      else if (t === 7) ctx.fillStyle = '#457b9d';

      ctx.fillRect(px, py, TILE, TILE);
      ctx.strokeStyle = 'rgba(0,0,0,0.08)';
      ctx.strokeRect(px, py, TILE, TILE);

      if (t === 1) {
        const plot = state.farmPlots[`${x},${y}`];
        if (plot && plot.tilled) {
          ctx.fillStyle = plot.watered ? '#4a2c18' : '#7f4f24';
          ctx.fillRect(px + 4, py + 4, TILE - 8, TILE - 8);
          if (plot.crop) {
            const info = CROPS_DB[plot.crop];
            const isReady = plot.age >= info.days;
            ctx.fillStyle = isReady ? info.color : '#80ed99';
            const size = isReady ? 22 : 12;
            ctx.beginPath();
            ctx.arc(px + TILE / 2, py + TILE / 2, size / 2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      ctx.fillStyle = '#fff';
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      if (t === 4 && x === 5 && y === 1) ctx.fillText('GUBUK KAKEK', px + TILE / 2, py + 26);
      if (t === 5) ctx.fillText('SETOR', px + TILE / 2, py + 26);
      if (t === 6 && x === 15 && y === 1) ctx.fillText('WARUNG', px + TILE / 2, py + 26);
      if (t === 7 && x === 19 && y === 1) ctx.fillText('KERJA KOTA', px + 40, py + 26);
    }
  }

  // Gambar Warga (NPC)
  for (let id in state.npcs) {
    const npc = state.npcs[id];
    const nx = camX + npc.x * TILE;
    const ny = camY + npc.y * TILE;
    ctx.fillStyle = id === 'sari' ? '#ff70a6' : '#ffd166';
    ctx.fillRect(nx + 8, ny + 6, TILE - 16, TILE - 12);
    ctx.fillStyle = '#fff';
    ctx.font = '10px sans-serif';
    ctx.fillText(id.toUpperCase(), nx + TILE / 2, ny - 3);
  }

  // Gambar Raka
  const plX = camX + state.player.x * TILE;
  const plY = camY + state.player.y * TILE;
  ctx.fillStyle = '#3a86ff';
  ctx.fillRect(plX + 8, plY + 6, TILE - 16, TILE - 12);
  ctx.fillStyle = '#d4a373'; // Topi jerami peninggalan Kakek
  ctx.fillRect(plX + 6, plY + 4, TILE - 12, 8);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 10px sans-serif';
  ctx.fillText('RAKA', plX + TILE / 2, plY - 3);

  // Kotak Target Aksi
  const target = getTargetTile();
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 2;
  ctx.strokeRect(camX + target.x * TILE + 2, camY + target.y * TILE + 2, TILE - 4, TILE - 4);
  ctx.lineWidth = 1;

  requestAnimationFrame(draw);
}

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

updateHUD();
draw();
