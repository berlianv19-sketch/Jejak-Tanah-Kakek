// ==========================================
// MODUL 1: DATA GAME, SUARA, WAKTU & REGISTRY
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
  title: 'Desa Warisan Kakek (Batu)',
  width: MAP_W,
  height: MAP_H,
  grid: mapGrid,
  solidTiles: [3, 4, 5, 6, 7, 8],
  render: renderWorld,
  onStep(nx, ny) {
    // Gerbang Utara -> Lembah Selecta & Air Terjun Coban Rais
    if (ny === 0 && (nx === 11 || nx === 12)) {
      switchMap('selecta_coban', nx, 14);
      showToast('Tiba di Lembah Selecta & Air Terjun Coban Rais!');
    }
    // Gerbang Timur -> Alun-Alun Kota Wisata Batu
    if (nx === 23 && (ny === 4 || ny === 5)) {
      switchMap('alun_alun_batu', 1, ny + 2);
      showToast('Tiba di Alun-Alun Kota Wisata Batu!');
    }
    // Gerbang Selatan -> Kawasan Jatim Park & BNS
    if (ny === 15 && (nx === 11 || nx === 12)) {
      switchMap('jatim_park_bns', nx, 1);
      showToast('Tiba di Kawasan Jatim Park & BNS!');
    }
  }
});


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

function syncPluginNPCs() {
  for (const [id, cfg] of Object.entries(window.GAME_PLUGINS.npcs)) {
    try {
      if (!state.npcs[id]) {
        state.npcs[id] = Object.assign({
          name: id, tag: id.toUpperCase(), tagColor: '#fde047',
          map: 'desa_kakek', hearts: 1, talkedToday: false,
          x: 10, y: 5, quote: '"Halo Raka!"'
        }, cfg.defaultState || {});
      }
    } catch (err) {
      console.error('Plugin NPC gagal dimuat:', id, err);
    }
  }
}

let visualPlayer = { x: state.player.x, y: state.player.y, walkFrame: 0, actionTimer: 0 };
let particles = [];
let floatingTexts = [];

function saveGame() {
  localStorage.setItem('jejak_tanah_kakek_save', JSON.stringify(state));
}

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

function advanceTime(mins) {
  state.minutes += mins;
  if (state.minutes >= 1440) {
    sleepNextDay(true);
    return;
  }
  if (typeof updateHUD === 'function') updateHUD();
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
  if (typeof updateHUD === 'function') updateHUD();
  if (earned > 0) playSfx('coin');
  if (passedOut) {
    showToast(`Raka ketiduran kelelahan! Setoran cair: Rp ${earned.toLocaleString('id-ID')}`);
  } else if (morningMessage) {
    showToast(`${morningMessage} | Setor: Rp ${earned.toLocaleString('id-ID')}`);
  } else {
    showToast(`Pagi cerah di lahan Kakek! Hasil setor: Rp ${earned.toLocaleString('id-ID')}`);
  }
}
