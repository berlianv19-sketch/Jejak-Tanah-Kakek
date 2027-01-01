// ==========================================
// MODUL 1: STATE PERMAINAN, MAP REGISTRY & PENYIMPANAN
// ==========================================
const SAVE_KEY = 'jejak_tanah_kakek_save_v2';

const MAPS_REGISTRY = {};
const NPCS_REGISTRY = {};

function registerMap(id, config) {
  MAPS_REGISTRY[id] = config;
}

function registerNPC(id, config) {
  NPCS_REGISTRY[id] = config;
}

const TOOLS = [
  { id: 'hoe', name: 'Cangkul Kakek', sprite: 'tool_hoe' },
  { id: 'seed', name: 'Kantong Benih', sprite: 'tool_seed' },
  { id: 'water', name: 'Ember Siram', sprite: 'tool_water' },
  { id: 'hand', name: 'Tangan / Pancing', sprite: 'tool_hand' }
];

let currentToolIndex = 0;
const particles = [];
const floatingTexts = [];

const defaultState = {
  seenIntro: false,
  day: 1,
  minutes: 360, // 06:00 Pagi
  money: 35000,
  stamina: 100,
  maxStamina: 100,
  currentMap: 'desa_kakek',
  selectedSeed: 'bayam',
  shippingBox: 0,
  player: {
    x: 11,
    y: 6,
    dir: 'down'
  },
  inventory: {
    seeds: {
      bayam: 3,
      cabai: 1,
      jagung: 0
    },
    crops: { bayam: 0, cabai: 0, jagung: 0, apel: 0 },
    fish: 0
  },
  weather: 'cerah',
  order: null,
  upgrades: { hoe: false, can: false },
  daily: { apples: 0, picked: {}, jobs: {} },
  farmPlots: {},
  npcs: {
    sari: {
      name: 'Neng Sari',
      tag: 'NENG SARI',
      tagColor: '#f9a8d4',
      map: 'desa_kakek',
      hearts: 1,
      talkedToday: false,
      married: false,
      x: 15,
      y: 3,
      quote: '"Pagi Raka! Kalau butuh benih tanaman atau mau jual hasil panen langsung, mampir ke Warung Pojok ya!"'
    },
    budi: {
      name: 'Kang Budi',
      tag: 'KANG BUDI',
      tagColor: '#93c5fd',
      map: 'desa_kakek',
      hearts: 1,
      talkedToday: false,
      married: false,
      x: 18,
      y: 3,
      quote: '"Semangat ngurus lahan peninggalan Kakek, Rak! Cek Papan Kerja kalau butuh tambahan uang harian."'
    }
  }
};

function loadGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return JSON.parse(JSON.stringify(defaultState));
    const parsed = JSON.parse(raw);
    const merged = Object.assign({}, JSON.parse(JSON.stringify(defaultState)), parsed);
    merged.player = Object.assign({}, defaultState.player, parsed.player || {});
    merged.inventory = Object.assign({}, defaultState.inventory, parsed.inventory || {});
    merged.inventory.seeds = Object.assign({}, defaultState.inventory.seeds, (parsed.inventory && parsed.inventory.seeds) || {});
    merged.npcs = Object.assign({}, JSON.parse(JSON.stringify(defaultState.npcs)), parsed.npcs || {});
    merged.inventory.crops = Object.assign({}, defaultState.inventory.crops, (parsed.inventory && parsed.inventory.crops) || {});
    // Simpanan versi lama: panen umum dipindah menjadi bayam
    if (merged.inventory.harvest) merged.inventory.crops.bayam += merged.inventory.harvest;
    delete merged.inventory.harvest;
    merged.upgrades = Object.assign({}, defaultState.upgrades, parsed.upgrades || {});
    merged.daily = Object.assign({ apples: 0, picked: {}, jobs: {} }, parsed.daily || {});
    return merged;
  } catch (e) {
    return JSON.parse(JSON.stringify(defaultState));
  }
}

const state = loadGame();

function cropTotal() {
  return Object.values(state.inventory.crops).reduce((a, b) => a + b, 0);
}

// Pakai 1 barang termurah (untuk hadiah & masak); null jika tas kosong
function takeOneItem() {
  const inv = state.inventory;
  const have = Object.keys(ITEMS).filter(k => inv.crops[k] > 0).sort((a, b) => ITEMS[a].price - ITEMS[b].price);
  if (inv.fish > 0 && (!have.length || FISH_PRICE <= ITEMS[have[0]].price)) { inv.fish--; return 'ikan'; }
  if (!have.length) return null;
  inv.crops[have[0]]--;
  return ITEMS[have[0]].name.toLowerCase();
}

function makeOrder() {
  const ids = ['bayam', 'cabai', 'jagung', 'ikan'];
  const id = ids[Math.floor(Math.random() * ids.length)];
  const qty = 1 + Math.floor(Math.random() * 3);
  const price = id === 'ikan' ? FISH_PRICE : ITEMS[id].price;
  return { id, qty, reward: Math.round(qty * price * 1.5), done: false };
}
if (!state.order) state.order = makeOrder();

function waterAllPlots() {
  for (const key in state.farmPlots) state.farmPlots[key].watered = true;
}

const visualPlayer = {
  x: state.player.x,
  y: state.player.y,
  walkFrame: 0,
  actionTimer: 0
};

function saveGame() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch (e) {}
}

function syncPluginNPCs() {
  for (const id in NPCS_REGISTRY) {
    const plugin = NPCS_REGISTRY[id];
    if (!state.npcs[id]) {
      state.npcs[id] = JSON.parse(JSON.stringify(plugin.defaultState));
    } else {
      state.npcs[id] = Object.assign({}, JSON.parse(JSON.stringify(plugin.defaultState)), state.npcs[id]);
    }
  }
}

function getActiveMap() {
  return MAPS_REGISTRY[state.currentMap] || MAPS_REGISTRY.desa_kakek;
}

function switchMap(targetMapId, spawnX, spawnY) {
  if (!MAPS_REGISTRY[targetMapId]) return;
  particles.length = 0;
  floatingTexts.length = 0;
  state.currentMap = targetMapId;
  state.player.x = spawnX;
  state.player.y = spawnY;
  visualPlayer.x = spawnX;
  visualPlayer.y = spawnY;
  if (typeof amankanPosisi === 'function') amankanPosisi();
  saveGame();
  if (typeof updateHUD === 'function') updateHUD();
}

// ==========================================
// AUDIO EFEK RETRO (WEB AUDIO API)
// ==========================================
let audioCtx = null;
function playSfx(type) {
  try {
    if (!audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) audioCtx = new AudioContext();
    }
    if (!audioCtx) return;
    if (audioCtx.state === 'suspended') audioCtx.resume();

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);

    const now = audioCtx.currentTime;
    if (type === 'coin') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(987.77, now);
      osc.frequency.setValueAtTime(1318.51, now + 0.08);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      osc.start(now);
      osc.stop(now + 0.25);
    } else if (type === 'hoe') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.exponentialRampToValueAtTime(65, now + 0.12);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc.start(now);
      osc.stop(now + 0.12);
    } else if (type === 'water') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(680, now + 0.15);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      osc.start(now);
      osc.stop(now + 0.15);
    } else {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(760, now + 0.09);
      gain.gain.setValueAtTime(0.07, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      osc.start(now);
      osc.stop(now + 0.09);
    }
  } catch (e) {}
}

// ==========================================
// EFEK VISUAL PARTIKEL & TEKS MELAYANG
// ==========================================
function spawnParticles(tileX, tileY, color = '#fde047', count = 10) {
  const cx = tileX * TILE + TILE / 2;
  const cy = tileY * TILE + TILE / 2;
  for (let i = 0; i < count; i++) {
    particles.push({
      x: cx,
      y: cy,
      vx: (Math.random() - 0.5) * 3.4,
      vy: -1.5 - Math.random() * 2.2,
      color,
      life: 24 + Math.floor(Math.random() * 12)
    });
  }
}

function spawnFloatingText(tileX, tileY, text, color = '#fde047') {
  floatingTexts.push({
    x: tileX * TILE + TILE / 2,
    y: tileY * TILE + 8,
    text,
    color,
    life: 48
  });
}

// ==========================================
// SISTEM WAKTU, HARI BARU & SIKLUS TANAMAN
// ==========================================
function advanceTime(mins) {
  state.minutes += mins;
  if (state.minutes >= 1440) {
    sleepNextDay(false);
    return;
  }
  if (typeof updateHUD === 'function') updateHUD();
}

function sleepNextDay(isFainted = false) {
  state.day += 1;
  state.minutes = 360; // Reset ke 06:00 Pagi
  // pingsan atau begadang di luar: bangun di samping kasur, bukan di tengah jalan
  if (state.currentMap !== 'interior_kakek') {
    closeModal();
    switchMap('interior_kakek', 5, 5);
    state.player.x = visualPlayer.x = 5;
    state.player.y = visualPlayer.y = 5;
    state.player.dir = 'down';
  }

  let bonusNote = '';
  for (const id in state.npcs) {
    state.npcs[id].talkedToday = false;
    state.npcs[id].giftedToday = false;
    if (NPCS_REGISTRY[id] && typeof NPCS_REGISTRY[id].onNewDay === 'function') {
      const note = NPCS_REGISTRY[id].onNewDay(state, state.npcs[id]);
      if (note) bonusNote = ' ' + note;
    }
  }

  state.stamina = isFainted ? Math.floor(state.maxStamina * 0.65) : state.maxStamina;

  // Pertumbuhan tanaman pada petak yang disiram
  for (const key in state.farmPlots) {
    const plot = state.farmPlots[key];
    if (plot && plot.crop && plot.watered) {
      plot.age = (plot.age || 0) + 1;
    }
    if (plot) {
      plot.watered = false;
    }
  }

  // Cuaca, pesanan & batas harian baru
  state.weather = Math.random() < 0.25 ? 'hujan' : 'cerah';
  if (state.weather === 'hujan') waterAllPlots();
  state.order = makeOrder();
  state.daily = { apples: 0, picked: {}, jobs: {} };

  // Pencairan uang kotak setoran hasil tani
  let incomeMsg = '';
  if (state.shippingBox > 0) {
    const earned = state.shippingBox;
    state.money += earned;
    state.shippingBox = 0;
    incomeMsg = ` Setoran panen cair +Rp ${earned.toLocaleString('id-ID')}!`;
    playSfx('coin');
  }

  saveGame();
  if (typeof updateHUD === 'function') updateHUD();
  if (typeof showToast === 'function') {
    const prefix = isFainted ? 'Raka kelelahan dan terbangun pagi hari!' : `Hari ke-${state.day} dimulai!`;
    const rain = state.weather === 'hujan' ? ' 🌧️ Hujan: lahan tersiram.' : '';
    showToast(`${prefix}${incomeMsg}${bonusNote}${rain}`);
  }
}

// ==========================================
// PENDAFTARAN PETA DESA KAKEK & INTERIOR RUMAH KAKEK
// ==========================================
registerMap('desa_kakek', {
  title: 'Desa Warisan Kakek (Batu)',
  width: MAP_W,
  height: MAP_H,
  grid: mapGrid,
  solidTiles: [3, 4, 5, 6, 7, 8],
  render: renderWorld,
  onStep(nx, ny) {
    if (ny === 0 && (nx === 11 || nx === 12)) {
      if (MAPS_REGISTRY.selecta_coban) {
        switchMap('selecta_coban', nx, 14);
        showToast('Tiba di Lembah Selecta & Air Terjun Coban Rais!');
      } else {
        showToast('Jalur menuju Selecta & Coban Rais.');
      }
    }
    if (nx === 23 && (ny === 4 || ny === 5)) {
      if (MAPS_REGISTRY.alun_alun_batu) {
        switchMap('alun_alun_batu', 1, ny + 2);
        showToast('Tiba di Alun-Alun Kota Wisata Batu!');
      }
    }
    if (ny === 15 && (nx === 11 || nx === 12)) {
      if (MAPS_REGISTRY.jatim_park_bns) {
        switchMap('jatim_park_bns', nx, 1);
        showToast('Tiba di Kawasan Jatim Park & BNS!');
      }
    }
  }
});

registerMap('interior_kakek', {
  title: 'Dalam Gubuk Kakek',
  width: 14,
  height: 8,
  grid: interiorGrid,
  solidTiles: [4, 5, 6, 7, 8, 9],
  render: renderInteriorKakek,
  onStep(nx, ny) {
    if (nx === 2 && ny === 6) {
      switchMap('desa_kakek', 5, 3);
      showToast('Keluar ke halaman Gubuk Kakek.');
    }
  },
  onInteract(tile, x, y, gameState) {
    if (tile === 4) {
      openModal('Kasur Kayu Kakek', 'Tidur untuk memulihkan stamina penuh dan mencairkan kotak setoran besok pagi.', [
        {
          text: '🛏️ Tidur Sampai Besok Pagi & Simpan',
          action: () => {
            closeModal();
            sleepNextDay(false);
          }
        }
      ], SPRITES.raka_portrait);
      return true;
    }
    if (tile === 9) {
      openModal('Kompor Dapur Kakek', 'Olah 1 hasil panen atau ikan menjadi hidangan hangat (+75 Stamina):', [
        {
          text: '🍲 Masak (-1 bahan, +75 ⚡)',
          action: () => {
            if (gameState.stamina >= gameState.maxStamina) showToast('Stamina masih penuh.');
            else if (takeOneItem()) {
              gameState.stamina = Math.min(gameState.maxStamina, gameState.stamina + 75);
              playSfx('pop');
              spawnFloatingText(gameState.player.x, gameState.player.y, '+75 ⚡', '#4ade80');
              showToast('Masakan hangat siap! Stamina pulih.');
            } else showToast('Butuh minimal 1 hasil panen atau ikan.');
            closeModal();
          }
        }
      ], SPRITES.raka_portrait);
      return true;
    }
    if (tile === 5 || tile === 7) {
      showToast('Kulkas dan air pegunungan bersih siap digunakan!');
      return true;
    }
    return false;
  }
});
