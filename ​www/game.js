const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  ctx.imageSmoothingEnabled = false;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// ==========================================
// 1. PROCEDURAL PIXEL-ART SPRITE BAKER
// ==========================================
function bakeSprite(rows, palette) {
  const h = rows.length;
  const w = rows[0].length;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const ch = rows[y][x];
      if (palette[ch]) {
        g.fillStyle = palette[ch];
        g.fillRect(x, y, 1, 1);
      }
    }
  }
  return c;
}

function flipSpriteH(spriteCanvas) {
  const c = document.createElement('canvas');
  c.width = spriteCanvas.width;
  c.height = spriteCanvas.height;
  const g = c.getContext('2d');
  g.translate(c.width, 0);
  g.scale(-1, 1);
  g.drawImage(spriteCanvas, 0, 0);
  return c;
}

const PAL = {
  K: '#1e1610', // Outline gelap
  E: '#27272a', // Rambut hitam
  e: '#3f3f46', // Highlight rambut
  H: '#eab308', // Caping jerami terang
  h: '#ca8a04', // Bayangan caping
  t: '#854d0e', // Tali caping
  S: '#eab676', // Kulit sawo matang cerah
  s: '#d49a5a', // Bayangan kulit / kumis tipis
  O: '#f97316', // Kemeja kerja oranye Raka
  o: '#c2410c', // Bayangan lipatan/saku kemeja oranye
  A: '#94a3b8', // Kerah & kaos dalam abu-abu
  a: '#64748b', // Bayangan kerah abu-abu
  D: '#334155', // Celana hitam/abu gelap
  d: '#1e293b', // Bayangan celana
  N: '#78350f', // Sepatu bot cokelat
  n: '#451a03', // Sol sepatu
  P: '#f472b6', // Kerudung/baju Neng Sari
  p: '#db2777',
  W: '#f8fafc', // Putih / badge
  G: '#15803d', // Baju Kang Budi
  g: '#166534',
  R: '#ef4444', // Cabai / aksen merah
  Y: '#fde047', // Jagung / kuning cerah
  L: '#4ade80', // Daun muda
  l: '#16a34a', // Daun tua
  M: '#9a3412', // Kayu / gagang cangkul
  m: '#7c2d12',
  C: '#38bdf8', // Air / logam
  c: '#0284c7',
  Z: '#cbd5e1'  // Mata cangkul besi
};

// Potret Raka 24x24 untuk Kotak Dialog & Prolog (Sesuai Desain Gambar)
const RAKA_PORTRAIT = bakeSprite([
  '........EEEEEEEE........',
  '......EEEEEEEEEEEE......',
  '.....EEEEeeEEEEEEEE.....',
  '.....EEEEEEEEEEEEEE.....',
  '....KEEEEEEEEEEEEEEK....',
  '....KESSSSSSSSSSSSEK....',
  '....KSSKKSSSSSSKKSSK....',
  '....KSSSSSSSSSSSSSSK....',
  '....KSSSSSSssSSSSSSK....',
  '...hhKSSSSssssSSSSKhh...',
  '..hhhHKSSSSSSSSSSKHHhh..',
  '.hhhhHHKSSSSSSSSKHHHhhh.',
  '.hhhHHHHtKKKKKKtHHHHhhh.',
  '.hhAAAtKKAAAAAAKKtAAAhh.',
  '.hOOOOOtAAAAAAAAtOOOOOh.',
  '..KOOOOOtAAAAAAtOOOOOK..',
  '.KOOOOOOOtKKKKtOOOOOOOK.',
  '.KOOOWWOOOtKKtOOOOOOOOOK.',
  '.KOOooooOOOKKOOOooooOOOK.',
  'KSSoOOOOoOOKKOOoOOOOoOSSK',
  'KSSoOOOOoOOKKOOoOOOOoOSSK',
  'KSSOOOOOOOOKKOOOOOOOOOSSK',
  'KSSOOOOOOOOKKOOOOOOOOOSSK',
  'KKKKKKKKKKKKKKKKKKKKKKKKK'
], PAL);

// Sprite Raka Tampak Depan (Berdiri & Jalan)
const RAKA_DOWN_0 = bakeSprite([
  '......HHHH......',
  '....HHHHHHHH....',
  '..HHHHHHHHHHHH..',
  '.hhhhhhhhhhhhhh.',
  '...KKKKKKKKKK...',
  '...KSSSSSSSSK...',
  '...KSKSSSSKSK...',
  '...KSSSSSSSSK...',
  '....KSSssSSK....',
  '..AAKKKKKKKKAA..',
  '.KOOoOAAAAOoOOK.',
  '.KOOooOOOOooOOK.',
  '.KSOOOOOOOOOOSK.',
  '..KDDDDDDDDDDK..',
  '...KDDK..KDDK...',
  '...KNNK..KNNK...'
], PAL);

const RAKA_DOWN_1 = bakeSprite([
  '......HHHH......',
  '....HHHHHHHH....',
  '..HHHHHHHHHHHH..',
  '.hhhhhhhhhhhhhh.',
  '...KKKKKKKKKK...',
  '...KSSSSSSSSK...',
  '...KSKSSSSKSK...',
  '...KSSSSSSSSK...',
  '....KSSssSSK....',
  '..AAKKKKKKKKAA..',
  '.KOOoOAAAAOoOOK.',
  '.KOOooOOOOooOOK.',
  '.KSOOOOOOOOOOSK.',
  '..KDDDDDDDDDDK..',
  '..KDDK....KDDK..',
  '..KNNK....KNNK..'
], PAL);

// Sprite Raka Tampak Belakang
const RAKA_UP_0 = bakeSprite([
  '......HHHH......',
  '....HHHHHHHH....',
  '..HHHHHHHHHHHH..',
  '.hhhhhhhhhhhhhh.',
  '...KEEEEEEEEK...',
  '...KEEEEEEEEK...',
  '....KEEEEEEK....',
  '..AAKKKKKKKKAA..',
  '.KOOOOOOOOOOOOK.',
  '.KOOoOOOOOOoOOK.',
  '.KSOOOOOOOOOOSK.',
  '..KDDDDDDDDDDK..',
  '...KDDK..KDDK...',
  '...KNNK..KNNK...',
  '................',
  '................'
], PAL);

const RAKA_UP_1 = bakeSprite([
  '......HHHH......',
  '....HHHHHHHH....',
  '..HHHHHHHHHHHH..',
  '.hhhhhhhhhhhhhh.',
  '...KEEEEEEEEK...',
  '...KEEEEEEEEK...',
  '....KEEEEEEK....',
  '..AAKKKKKKKKAA..',
  '.KOOOOOOOOOOOOK.',
  '.KOOoOOOOOOoOOK.',
  '.KSOOOOOOOOOOSK.',
  '..KDDDDDDDDDDK..',
  '..KDDK....KDDK..',
  '..KNNK....KNNK..',
  '................',
  '................'
], PAL);

// Sprite Raka Tampak Samping Kiri & Kanan
const RAKA_LEFT_0 = bakeSprite([
  '.....HHHH.......',
  '...HHHHHHHH.....',
  '.HHHHHHHHHHHH...',
  'hhhhhhhhhhhhhh..',
  '....KKKKKKKK....',
  '...KSSSSSSSEK...',
  '...KSKSSSSSEK...',
  '...KSSSSSSSEK...',
  '....KSSSSSEK....',
  '....AAKKKKKK....',
  '...KOOOWWOOOK...',
  '...KOOOSSOOOK...',
  '....KOOSSOOOK...',
  '....KDDDDDDK....',
  '.....KDDDDK.....',
  '.....KNNNNK.....'
], PAL);

const RAKA_LEFT_1 = bakeSprite([
  '.....HHHH.......',
  '...HHHHHHHH.....',
  '.HHHHHHHHHHHH...',
  'hhhhhhhhhhhhhh..',
  '....KKKKKKKK....',
  '...KSSSSSSSEK...',
  '...KSKSSSSSEK...',
  '...KSSSSSSSEK...',
  '....KSSSSSEK....',
  '....AAKKKKKK....',
  '...KOOOWWOOOK...',
  '...KOOOSSOOOK...',
  '....KOOSSOOOK...',
  '....KDDDDDDK....',
  '...KDDK..KDDK...',
  '..KNNK....KNNK..'
], PAL);

// Sprite Raka Mengayun Cangkul
const RAKA_HOE = bakeSprite([
  '......HHHH......',
  '....HHHHHHHH....',
  '..HHHHHHHHHHHH..',
  '.hhhhhhhhhhhhhh.',
  '...KKKKKKKKKK...',
  '...KSSSSSSSSK...',
  '...KSKSSSSKSK...',
  '...KSSSSSSSSK...',
  '....KSSssSSK....',
  '..AAKKKKKKKKAA..',
  '.KOOoOAAAAOoOOK.',
  '.KOOooOOOOooOOK.',
  '.KSOOOOOOOOOMMM.',
  '..KDDDDDDDDDMZZ.',
  '...KDDK..KDDMZZ.',
  '...KNNK..KNNK...'
], PAL);

const SPRITES = {
  raka_portrait: RAKA_PORTRAIT,
  raka_down_0: RAKA_DOWN_0,
  raka_down_1: RAKA_DOWN_1,
  raka_up_0: RAKA_UP_0,
  raka_up_1: RAKA_UP_1,
  raka_left_0: RAKA_LEFT_0,
  raka_left_1: RAKA_LEFT_1,
  raka_right_0: flipSpriteH(RAKA_LEFT_0),
  raka_right_1: flipSpriteH(RAKA_LEFT_1),
  raka_hoe: RAKA_HOE,
  sari: bakeSprite([
    '.....PPPPPP.....',
    '....PPPPPPPP....',
    '...PPSSSSSSPP...',
    '...PPSKSSKSPP...',
    '...PPSSSSSSPP...',
    '....PPssssPP....',
    '...pppppppppp...',
    '..KppppppppppK..',
    '..KSppWWWWppSK..',
    '..KSKpWWWWpKSK..',
    '....pppppppp....',
    '....pppppppp....',
    '....pppppppp....',
    '.....KK..KK.....',
    '.....nn..nn.....',
    '................'
  ], PAL),
  budi: bakeSprite([
    '.....AAAAAA.....',
    '....ASSSSSSA....',
    '....KSKSSKSK....',
    '....KSSSSSSK....',
    '.....KssssK.....',
    '...OOOOOOOOOO...',
    '..KGGGGGGGGGGK..',
    '..KSgGGGGGGgSK..',
    '..KSKGGGGGGKSK..',
    '....DDDDDDDD....',
    '....DDDDDDDD....',
    '....DDK..KDD....',
    '....nnK..Knn....',
    '................',
    '................',
    '................'
  ], PAL),
  tree: bakeSprite([
    '.....lLLLLl.....',
    '...lLLLLLLLLl...',
    '..lLLLlLLlLLLl..',
    '.lLLLLLLLLLLLLl.',
    '.lLLlLLLLLLlLLl.',
    '..llLLLLLLLLll..',
    '...llllllllll...',
    '.....llMMll.....',
    '......KMMK......',
    '......KMmK......',
    '......KMMK......',
    '......KMmK......',
    '......KMMK......',
    '.....KMMMMK.....',
    '....KmmMMmmK....',
    '................'
  ], PAL),
  crop_sprout: bakeSprite([
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '......LL.LL.....',
    '.....LLLLLLL....',
    '......lLLLl.....',
    '.......ll.......',
    '.......ll.......',
    '................',
    '................',
    '................',
    '................'
  ], PAL),
  crop_bayam: bakeSprite([
    '................',
    '................',
    '....LL....LL....',
    '...LLLL..LLLL...',
    '..LLLLLLLLLLLL..',
    '..lLLLLLLLLLLl..',
    '...lLLlLLlLLl...',
    '....llLLLLll....',
    '.....lLLLLl.....',
    '......llll......',
    '.......ll.......',
    '................',
    '................',
    '................',
    '................',
    '................'
  ], PAL),
  crop_cabai: bakeSprite([
    '................',
    '......llll......',
    '....llllllll....',
    '...lLLlLLlLLl...',
    '..lLRRlLLlRRll..',
    '..lLRRlLLlRRll..',
    '...llRllllRll...',
    '....llLLLLll....',
    '.....lLRRl......',
    '......llR.......',
    '.......ll.......',
    '................',
    '................',
    '................',
    '................',
    '................'
  ], PAL),
  crop_jagung: bakeSprite([
    '.......LL.......',
    '......LLLL......',
    '.....lYYYYl.....',
    '....LlYYYYlL....',
    '...LLlYYYYlLL...',
    '...LLlYYYYlLL...',
    '....LlYYYYlL....',
    '.....llllll.....',
    '....LLlLLlLL....',
    '.....llLLll.....',
    '.......ll.......',
    '.......ll.......',
    '................',
    '................',
    '................',
    '................'
  ], PAL),
  tool_hoe: bakeSprite([
    '..........ZZZZ..',
    '.........ZZZZZ..',
    '........ZZZ..Z..',
    '.......MM.......',
    '......MM........',
    '.....MM.........',
    '....MM..........',
    '...MM...........',
    '..MM............',
    '.MM.............',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................'
  ], PAL),
  tool_water: bakeSprite([
    '................',
    '......KKKK......',
    '.....KCCCCK.....',
    '....KCccccCK....',
    '...KCccccccCK...',
    '..CCccccccccCK..',
    '.CC.KccccccCK...',
    '....KccccccCK...',
    '.....KKKKKKK....',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................'
  ], PAL),
  tool_seed: bakeSprite([
    '................',
    '....KKKKKKKK....',
    '...KYYYYYYYYK...',
    '...KYllllllYK...',
    '...KYlLLLLlYK...',
    '...KYlLLLLlYK...',
    '...KYllllllYK...',
    '...KYYYYYYYYK...',
    '....KKKKKKKK....',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................'
  ], PAL),
  tool_hand: bakeSprite([
    '................',
    '.....SS..SS.....',
    '....SSSSSSSS....',
    '....SSSSSSSS....',
    '...SSSSSSSSSS...',
    '....SSSSSSSS....',
    '.....SSSSSS.....',
    '......ssss......',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................'
  ], PAL)
};

// Render preview karakter Raka & desa di layar prolog
function drawIntroPreview() {
  const pc = document.getElementById('introPreviewCanvas');
  if (!pc) return;
  const pg = pc.getContext('2d');
  pg.imageSmoothingEnabled = false;
  pg.fillStyle = '#58b957';
  pg.fillRect(0, 0, 120, 72);
  pg.fillStyle = '#d99b52';
  pg.fillRect(0, 52, 120, 20);
  // Bingkai potret Raka di kiri
  pg.fillStyle = '#78350f';
  pg.fillRect(8, 10, 44, 44);
  pg.fillStyle = '#bae6fd';
  pg.fillRect(11, 13, 38, 38);
  pg.drawImage(SPRITES.raka_portrait, 12, 14, 36, 36);
  // Sprite Raka berdiri di kanan
  pg.drawImage(SPRITES.tree, 88, 10, 28, 30);
  pg.drawImage(SPRITES.crop_jagung, 56, 36, 18, 18);
  pg.drawImage(SPRITES.raka_down_0, 72, 30, 26, 26);
}
drawIntroPreview();

// ==========================================
// 2. RETRO CHIPTUNE SOUND EFFECTS (WEB AUDIO)
// ==========================================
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

// ==========================================
// 3. GAME STATE & PETA DESA-KOTA
// ==========================================
const TILE = 48;
const MAP_W = 24;
const MAP_H = 16;
const DAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

const CROPS_DB = {
  bayam: { name: 'Bayam Kampung', seedPrice: 5000, sellPrice: 16000, days: 2, sprite: 'crop_bayam' },
  cabai: { name: 'Cabai Rawit', seedPrice: 10000, sellPrice: 28000, days: 3, sprite: 'crop_cabai' },
  jagung: { name: 'Jagung Manis', seedPrice: 15000, sellPrice: 42000, days: 4, sprite: 'crop_jagung' }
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
    sari: {
      name: 'Neng Sari',
      hearts: 1,
      talkedToday: false,
      x: 16,
      y: 5,
      quote: '"Eh, Mas Raka ya? Cucunya Mbah Darma! Gagah bener pakai kemeja oranye sama caping begitu."'
    },
    budi: {
      name: 'Kang Budi',
      hearts: 1,
      talkedToday: false,
      x: 19,
      y: 10,
      quote: '"Kalau tabungan merantau menipis, cek papan lowongan kerja di pinggir jalan kota ya, Rak!"'
    }
  },
  farmPlots: {}
};

let visualPlayer = { x: state.player.x, y: state.player.y, walkFrame: 0, actionTimer: 0 };
let particles = [];
let floatingTexts = [];

function spawnParticles(tx, ty, color, count = 8) {
  for (let i = 0; i < count; i++) {
    particles.push({
      x: tx * TILE + TILE / 2,
      y: ty * TILE + TILE / 2,
      vx: (Math.random() - 0.5) * 3.2,
      vy: -Math.random() * 2.5 - 0.5,
      life: 24 + Math.random() * 10,
      color
    });
  }
}

function spawnFloatingText(tx, ty, text, color = '#fef08a') {
  floatingTexts.push({
    x: tx * TILE + TILE / 2,
    y: ty * TILE,
    text,
    color,
    life: 48
  });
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

// 0: Rumput, 1: Lahan Kebun, 2: Jalan Tanah/Kota, 3: Sungai,
// 4: Gubuk Kakek, 5: Kotak Setoran, 6: Warung Neng Sari, 7: Papan Kerja,
// 8: Pohon Desa, 9: Jembatan Kayu
const mapGrid = [
  [3,3,3,8,0,0,0,0,0,8,0,2,2,0,8,0,0,0,8,0,0,0,8,0],
  [3,3,0,0,4,4,4,0,5,0,0,2,2,0,6,6,6,0,0,7,7,0,0,0],
  [3,3,0,0,4,4,4,0,0,0,0,2,2,0,6,6,6,0,0,7,7,0,0,0],
  [3,3,0,0,0,0,0,0,0,0,0,2,2,0,0,0,0,0,0,0,0,0,0,8],
  [3,3,0,0,0,0,0,0,0,0,0,2,2,2,2,2,2,2,2,2,2,0,0,0],
  [3,3,0,0,0,0,0,0,0,0,0,2,2,0,0,0,0,0,0,0,2,0,0,0],
  [3,3,0,1,1,1,1,1,1,0,0,2,2,0,0,0,0,0,0,0,2,0,8,0],
  [3,3,0,1,1,1,1,1,1,0,0,2,2,0,0,0,0,0,0,0,2,0,0,0],
  [3,3,0,1,1,1,1,1,1,0,0,2,2,0,0,0,0,0,0,0,2,0,0,0],
  [3,3,0,0,0,0,0,0,0,0,0,2,2,2,2,2,2,2,2,2,2,0,0,0],
  [3,3,0,0,0,0,0,0,0,8,0,2,2,0,0,0,0,0,0,0,0,0,0,0],
  [3,3,3,0,0,0,0,0,0,0,0,2,2,0,0,8,0,0,0,0,0,8,0,0],
  [3,3,3,3,9,9,0,0,0,0,0,2,2,0,0,0,0,0,0,0,0,0,0,0],
  [3,3,3,3,3,3,0,0,8,0,0,2,2,0,0,0,0,0,0,0,0,0,0,0],
  [3,3,3,3,3,3,3,0,0,0,0,2,2,0,0,0,0,8,0,0,0,0,0,0],
  [3,3,3,3,3,3,3,8,0,0,0,2,2,0,0,0,0,0,0,0,0,0,0,0]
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

  const hrNum = Math.floor(state.minutes / 60);
  const hrs = String(hrNum).padStart(2, '0');
  const mins = String(state.minutes % 60).padStart(2, '0');
  document.getElementById('hud-time').textContent = `${hrs}:${mins}`;

  let phase = '☀️ Pagi';
  if (hrNum >= 11 && hrNum < 15) phase = '🌤️ Siang';
  else if (hrNum >= 15 && hrNum < 18) phase = '🌇 Sore';
  else if (hrNum >= 18 || hrNum < 5) phase = '🌙 Malam';
  document.getElementById('hud-phase').textContent = phase;

  document.getElementById('hud-money').textContent = `Rp ${state.money.toLocaleString('id-ID')}`;

  const pct = Math.max(0, (state.stamina / state.maxStamina) * 100);
  const fillEl = document.getElementById('stamina-fill');
  fillEl.style.width = `${pct}%`;
  fillEl.style.background = pct > 50
    ? 'linear-gradient(180deg, #4ade80 0%, #16a34a 100%)'
    : pct > 25
      ? 'linear-gradient(180deg, #facc15 0%, #ca8a04 100%)'
      : 'linear-gradient(180deg, #f87171 0%, #dc2626 100%)';
  document.getElementById('stamina-text').textContent = state.stamina;

  document.getElementById('inv-harvest').textContent = state.inventory.harvest;
  document.getElementById('inv-fish').textContent = state.inventory.fish;

  const tool = TOOLS[currentToolIndex];
  let extra = '';
  if (tool.id.endsWith('_seed')) extra = ` (${state.inventory[tool.id]})`;
  document.getElementById('active-tool-text').textContent = `${tool.label}${extra}`;

  const iconCanvas = document.getElementById('tool-icon-canvas');
  const ig = iconCanvas.getContext('2d');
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
  if (earned > 0) playSfx('coin');
  if (passedOut) {
    showToast(`Raka ketiduran kelelahan! Setoran cair: Rp ${earned.toLocaleString('id-ID')}`);
  } else {
    showToast(`Pagi cerah di lahan Kakek! Hasil setor: Rp ${earned.toLocaleString('id-ID')}`);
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
  if ([3, 4, 5, 6, 7, 8].includes(tile)) return;

  for (let id in state.npcs) {
    if (state.npcs[id].x === nx && state.npcs[id].y === ny) return;
  }

  state.player.x = nx;
  state.player.y = ny;
  visualPlayer.walkFrame = (visualPlayer.walkFrame + 1) % 2;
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

  const pCanvas = document.getElementById('modal-portrait');
  const pg = pCanvas.getContext('2d');
  pg.imageSmoothingEnabled = false;
  pg.clearRect(0, 0, 48, 48);
  pg.fillStyle = '#bae6fd';
  pg.fillRect(0, 0, 48, 48);
  pg.drawImage(portraitSprite || SPRITES.raka_portrait, 2, 2, 44, 44);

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

// ==========================================
// 4. INTERAKSI DUNIA GAME
// ==========================================
function handleInteract() {
  const { x, y } = getTargetTile();
  if (x < 0 || y < 0 || x >= MAP_W || y >= MAP_H) return;

  for (let id in state.npcs) {
    const npc = state.npcs[id];
    if (npc.x === x && npc.y === y) {
      playSfx('pop');
      openModal(
        npc.name,
        npc.quote,
        [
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
        ],
        SPRITES[id],
        npc.hearts
      );
      return;
    }
  }

  const tile = mapGrid[y][x];

  if (tile === 4) {
    openModal('Gubuk Kayu Kakek', 'Tempat Raka beristirahat memulihkan stamina dan mencairkan uang kotak setoran besok pagi.', [
      {
        text: '🛏️ Tidur Sampai Besok Pagi & Simpan',
        action: () => {
          document.getElementById('modal').classList.add('hidden');
          sleepNextDay(false);
        }
      }
    ], SPRITES.raka_portrait);
    return;
  }

  if (tile === 5) {
    openModal(
      'Kotak Setoran Pengepul',
      `Tersimpan untuk cair besok pagi: Rp ${state.shippingBox.toLocaleString('id-ID')}\nHasil Panen: ${state.inventory.harvest} | Ikan Sungai: ${state.inventory.fish}`,
      [
        {
          text: '🌾 Setor Semua Hasil Panen (Rp 16.000/ikat)',
          action: () => {
            if (state.inventory.harvest > 0) {
              const val = state.inventory.harvest * 16000;
              state.shippingBox += val;
              state.inventory.harvest = 0;
              playSfx('coin');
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
              state.shippingBox += val;
              state.inventory.fish = 0;
              playSfx('coin');
              spawnFloatingText(x, y, `+Rp ${val.toLocaleString('id-ID')}`);
              showToast('Ikan masuk ke kotak setoran!');
            } else showToast('Tidak ada ikan di tas.');
            document.getElementById('modal').classList.add('hidden');
          }
        }
      ],
      SPRITES.raka_portrait
    );
    return;
  }

  if (tile === 6) {
    openModal('Warung Pojok Neng Sari', 'Beli benih tanaman baru atau makan nasi pecel hangat untuk tenaga Raka.', [
      {
        text: '🌱 Beli Bibit Bayam (Rp 5.000)',
        action: () => {
          if (state.money >= 5000) {
            state.money -= 5000; state.inventory.bayam_seed++; playSfx('coin');
            showToast('Membeli 1 Bibit Bayam');
          } else showToast('Uang Raka tidak cukup!');
        }
      },
      {
        text: '🌶️ Beli Bibit Cabai Rawit (Rp 10.000)',
        action: () => {
          if (state.money >= 10000) {
            state.money -= 10000; state.inventory.cabai_seed++; playSfx('coin');
            showToast('Membeli 1 Bibit Cabai Rawit');
          } else showToast('Uang Raka tidak cukup!');
        }
      },
      {
        text: '🌽 Beli Bibit Jagung Manis (Rp 15.000)',
        action: () => {
          if (state.money >= 15000) {
            state.money -= 15000; state.inventory.jagung_seed++; playSfx('coin');
            showToast('Membeli 1 Bibit Jagung Manis');
          } else showToast('Uang Raka tidak cukup!');
        }
      },
      {
        text: '🍛 Makan Nasi Pecel (+55 Stamina | Rp 10.000)',
        action: () => {
          if (state.money >= 10000) {
            state.money -= 10000;
            state.stamina = Math.min(state.maxStamina, state.stamina + 55);
            playSfx('pop');
            spawnFloatingText(state.player.x, state.player.y, '+55 ⚡', '#4ade80');
            showToast('Tenaga Raka pulih +55!');
          } else showToast('Uang Raka tidak cukup!');
        }
      }
    ], SPRITES.sari);
    return;
  }

  if (tile === 7) {
    openModal('Papan Lowongan Kerja Kota', 'Ambil kerja harian untuk mendapatkan upah tunai cepat:', [
      {
        text: '🅿️ Jaga Parkir & Angkut (-25 ⚡, 2 Jam -> +Rp 25.000)',
        action: () => {
          if (state.stamina >= 25) {
            state.stamina -= 25; state.money += 25000; advanceTime(120);
            playSfx('coin');
            spawnFloatingText(state.player.x, state.player.y, '+Rp 25.000');
            showToast('Upah cair! Raka mendapat Rp 25.000');
            document.getElementById('modal').classList.add('hidden');
          } else showToast('Raka terlalu lelah untuk bekerja!');
        }
      },
      {
        text: '📦 Kurir Paket Keliling (-40 ⚡, 3 Jam -> +Rp 45.000)',
        action: () => {
          if (state.stamina >= 40) {
            state.stamina -= 40; state.money += 45000; advanceTime(180);
            playSfx('coin');
            spawnFloatingText(state.player.x, state.player.y, '+Rp 45.000');
            showToast('Semua paket terkirim! +Rp 45.000');
            document.getElementById('modal').classList.add('hidden');
          } else showToast('Raka terlalu lelah untuk bekerja!');
        }
      }
    ], SPRITES.budi);
    return;
  }

  if (tile === 3) {
    if (state.stamina < 10) return showToast('Raka terlalu lelah memancing!');
    state.stamina -= 10;
    advanceTime(30);
    playSfx('water');
    spawnParticles(x, y, '#7dd3fc', 10);
    if (Math.random() > 0.35) {
      state.inventory.fish++;
      spawnFloatingText(x, y, '+1 Ikan', '#38bdf8');
      showToast('Strike! Dapat 1 Ikan Sungai!');
    } else showToast('Umpan disambar ikan kecil, lepas...');
    updateHUD();
    saveGame();
    return;
  }

  if (tile === 1) {
    const key = `${x},${y}`;
    let plot = state.farmPlots[key] || { tilled: false, watered: false, crop: null, age: 0 };
    const tool = TOOLS[currentToolIndex].id;

    if (plot.crop && plot.age >= CROPS_DB[plot.crop].days) {
      state.inventory.harvest++;
      playSfx('coin');
      spawnParticles(x, y, '#fde047', 12);
      spawnFloatingText(x, y, `+1 ${CROPS_DB[plot.crop].name}`);
      showToast(`Panen ${CROPS_DB[plot.crop].name} berhasil!`);
      state.farmPlots[key] = { tilled: true, watered: false, crop: null, age: 0 };
      advanceTime(10);
      updateHUD();
      saveGame();
      return;
    }

    if (tool === 'hoe') {
      if (state.stamina < 5) return showToast('Tenaga Raka habis!');
      state.stamina -= 5;
      plot.tilled = true;
      visualPlayer.actionTimer = 14;
      playSfx('hoe');
      spawnParticles(x, y, '#92400e', 8);
      advanceTime(10);
      showToast('Tanah dicangkul.');
    } else if (tool === 'water') {
      if (!plot.tilled) return showToast('Cangkul tanahnya dulu!');
      if (state.stamina < 5) return showToast('Tenaga Raka habis!');
      state.stamina -= 5;
      plot.watered = true;
      playSfx('water');
      spawnParticles(x, y, '#38bdf8', 10);
      advanceTime(10);
      showToast('Tanaman disiram air.');
    } else if (tool.endsWith('_seed')) {
      const cropKey = tool.replace('_seed', '');
      if (!plot.tilled) return showToast('Cangkul tanahnya dulu!');
      if (plot.crop) return showToast('Sudah ada tanaman di petak ini.');
      if (state.inventory[tool] <= 0) return showToast('Stok bibit habis! Beli di Warung.');
      state.inventory[tool]--;
      plot.crop = cropKey;
      plot.age = 0;
      playSfx('pop');
      spawnParticles(x, y, '#4ade80', 8);
      advanceTime(10);
      showToast(`Menanam ${CROPS_DB[cropKey].name}.`);
    } else {
      showToast('Pilih Cangkul, Bibit, atau Gembor di tombol Ganti Alat.');
    }

    state.farmPlots[key] = plot;
    updateHUD();
    saveGame();
  }
}

// ==========================================
// 5. RENDER ENGINE 2D BERTEKSTUR & ATMOSFER
// ==========================================
function drawFarmHouse(px, py, w, h, isNight) {
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fillRect(px + 4, py + h - 4, w - 4, 8);

  ctx.fillStyle = '#9a5b25';
  ctx.fillRect(px + 6, py + 34, w - 12, h - 36);
  ctx.fillStyle = '#713f12';
  for (let y = py + 38; y < py + h - 2; y += 8) {
    ctx.fillRect(px + 6, y, w - 12, 2);
  }
  ctx.fillStyle = '#451a03';
  ctx.fillRect(px + 6, py + 34, 5, h - 36);
  ctx.fillRect(px + w - 11, py + 34, 5, h - 36);

  ctx.fillStyle = '#422006';
  ctx.fillRect(px + 24, py + 52, 24, 42);
  ctx.fillStyle = '#78350f';
  ctx.fillRect(px + 27, py + 55, 18, 39);
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(px + 40, py + 74, 3, 3);

  ctx.fillStyle = '#422006';
  ctx.fillRect(px + 66, py + 52, 34, 24);
  ctx.fillStyle = isNight ? '#fde047' : '#bae6fd';
  ctx.fillRect(px + 69, py + 55, 12, 18);
  ctx.fillRect(px + 85, py + 55, 12, 18);

  ctx.fillStyle = '#7c2d12';
  ctx.fillRect(px, py + 12, w, 26);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(px + 4, py + 6, w - 8, 28);
  ctx.fillStyle = '#d97706';
  for (let row = 0; row < 4; row++) {
    for (let col = 6; col < w - 12; col += 12) {
      ctx.fillRect(px + col + (row % 2) * 4, py + 8 + row * 6, 8, 4);
    }
  }
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(px + 8, py + 4, w - 16, 4);

  ctx.fillStyle = '#451a03';
  ctx.fillRect(px + 34, py + 36, 76, 13);
  ctx.fillStyle = '#fef3c7';
  ctx.font = 'bold 9px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('GUBUK KAKEK', px + 72, py + 45);
}

function drawWarungSari(px, py, w, h, isNight) {
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fillRect(px + 4, py + h - 4, w - 4, 8);

  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(px + 6, py + 32, w - 12, h - 34);
  ctx.fillStyle = '#92400e';
  ctx.fillRect(px + 6, py + 62, w - 12, 32);

  ctx.fillStyle = '#b45309';
  ctx.fillRect(px + 10, py + 58, w - 20, 6);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(px + 94, py + 46, 12, 12);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(px + 110, py + 48, 10, 10);

  const colors = ['#ef4444', '#facc15', '#22c55e', '#3b82f6', '#ec4899'];
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = colors[i];
    ctx.fillRect(px + 18 + i * 13, py + 40, 8, 11);
  }

  ctx.fillStyle = '#991b1b';
  ctx.fillRect(px + 2, py + 6, w - 4, 22);
  for (let x = px + 4; x < px + w - 8; x += 16) {
    ctx.fillStyle = ((x / 16) % 2 === 0) ? '#dc2626' : '#f8fafc';
    ctx.fillRect(x, py + 24, 16, 10);
  }

  ctx.fillStyle = '#1e3a8a';
  ctx.fillRect(px + 24, py + 10, 96, 13);
  ctx.fillStyle = '#fde047';
  ctx.font = 'bold 9px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('WARUNG POJOK', px + 72, py + 19);

  if (isNight) {
    ctx.fillStyle = 'rgba(253, 224, 71, 0.25)';
    ctx.beginPath();
    ctx.arc(px + 72, py + 48, 36, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawJobBoard(px, py) {
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.fillRect(px + 10, py + 76, 76, 8);
  ctx.fillStyle = '#451a03';
  ctx.fillRect(px + 18, py + 26, 8, 54);
  ctx.fillRect(px + 70, py + 26, 8, 54);
  ctx.fillStyle = '#92400e';
  ctx.fillRect(px + 10, py + 18, 76, 44);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(px + 14, py + 22, 68, 36);
  ctx.fillStyle = '#fffbeb';
  ctx.fillRect(px + 20, py + 27, 16, 20);
  ctx.fillRect(px + 42, py + 29, 16, 18);
  ctx.fillRect(px + 62, py + 26, 14, 21);
  ctx.fillStyle = '#451a03';
  ctx.fillRect(px + 20, py + 10, 56, 11);
  ctx.fillStyle = '#fde047';
  ctx.font = 'bold 8px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('PAPAN KERJA', px + 48, py + 18);
}

function getRakaSprite() {
  if (visualPlayer.actionTimer > 0) {
    visualPlayer.actionTimer--;
    return SPRITES.raka_hoe;
  }
  const d = state.player.dir;
  const f = visualPlayer.walkFrame;
  return SPRITES[`raka_${d}_${f}`] || SPRITES.raka_down_0;
}

function draw() {
  visualPlayer.x += (state.player.x - visualPlayer.x) * 0.28;
  visualPlayer.y += (state.player.y - visualPlayer.y) * 0.28;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const camX = Math.floor(canvas.width / 2 - visualPlayer.x * TILE - TILE / 2);
  const camY = Math.floor(canvas.height / 2 - visualPlayer.y * TILE - TILE / 2);
  const hrNum = Math.floor(state.minutes / 60);
  const isNight = hrNum >= 18 || hrNum < 5;
  const waveTick = Math.floor(Date.now() / 320);

  // 1. Render Terrain & Ubin Tanah
  for (let y = 0; y < MAP_H; y++) {
    for (let x = 0; x < MAP_W; x++) {
      const px = camX + x * TILE;
      const py = camY + y * TILE;
      const t = mapGrid[y][x];

      if (t === 3) {
        ctx.fillStyle = '#0ea5e9';
        ctx.fillRect(px, py, TILE, TILE);
        ctx.fillStyle = '#38bdf8';
        const shift = ((waveTick + x + y) % 4) * 10;
        ctx.fillRect(px + shift, py + 14, 14, 3);
        ctx.fillRect(px + ((shift + 20) % 36), py + 32, 12, 3);
        if (x + 1 < MAP_W && mapGrid[y][x + 1] !== 3) {
          ctx.fillStyle = '#bae6fd';
          ctx.fillRect(px + TILE - 5, py, 3, TILE);
          ctx.fillStyle = '#eab308';
          ctx.fillRect(px + TILE - 2, py, 2, TILE);
        }
      } else if (t === 9) {
        ctx.fillStyle = '#0ea5e9';
        ctx.fillRect(px, py, TILE, TILE);
        ctx.fillStyle = '#78350f';
        ctx.fillRect(px, py + 6, TILE, TILE - 12);
        ctx.fillStyle = '#b45309';
        for (let bx = px + 3; bx < px + TILE; bx += 9) {
          ctx.fillRect(bx, py + 8, 6, TILE - 16);
        }
      } else if (t === 2) {
        ctx.fillStyle = '#d99b52';
        ctx.fillRect(px, py, TILE, TILE);
        ctx.fillStyle = '#c2833c';
        ctx.fillRect(px + ((x * 13 + y * 7) % 32), py + ((x * 5 + y * 11) % 32), 5, 4);
        ctx.fillStyle = '#e6b273';
        ctx.fillRect(px + ((x * 19 + y * 3) % 34), py + ((x * 9 + y * 17) % 34), 4, 3);
      } else {
        ctx.fillStyle = '#58b957';
        ctx.fillRect(px, py, TILE, TILE);
        ctx.fillStyle = '#47a346';
        ctx.fillRect(px + 8, py + 10, 4, 3);
        ctx.fillRect(px + 30, py + 28, 4, 3);
        ctx.fillStyle = '#7cd47b';
        ctx.fillRect(px + 22, py + 12, 3, 2);

        if (t === 1) {
          ctx.fillStyle = '#854d0e';
          ctx.fillRect(px + 2, py + 2, TILE - 4, TILE - 4);
          const plot = state.farmPlots[`${x},${y}`];
          if (plot && plot.tilled) {
            ctx.fillStyle = plot.watered ? '#3b1d0a' : '#6f3b18';
            ctx.fillRect(px + 5, py + 5, TILE - 10, TILE - 10);
            ctx.fillStyle = plot.watered ? '#291205' : '#52290e';
            ctx.fillRect(px + 8, py + 12, TILE - 16, 3);
            ctx.fillRect(px + 8, py + 24, TILE - 16, 3);
            ctx.fillRect(px + 8, py + 36, TILE - 16, 3);

            if (plot.crop) {
              const info = CROPS_DB[plot.crop];
              const isReady = plot.age >= info.days;
              const spr = isReady ? SPRITES[info.sprite] : SPRITES.crop_sprout;
              ctx.drawImage(spr, px + 6, py + 4, 36, 36);
              if (isReady) {
                ctx.fillStyle = '#fef08a';
                const sparkleY = (waveTick % 2) * 2;
                ctx.fillRect(px + 34, py + 8 + sparkleY, 4, 4);
              }
            }
          }
        }
      }
    }
  }

  // 2. Render Pohon, Kotak Setoran & Bangunan
  for (let y = 0; y < MAP_H; y++) {
    for (let x = 0; x < MAP_W; x++) {
      const px = camX + x * TILE;
      const py = camY + y * TILE;
      const t = mapGrid[y][x];

      if (t === 8) {
        ctx.fillStyle = 'rgba(0,0,0,0.2)';
        ctx.beginPath();
        ctx.ellipse(px + 24, py + 42, 14, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.drawImage(SPRITES.tree, px, py - 8, 48, 52);
      }
      if (t === 5) {
        ctx.fillStyle = '#78350f';
        ctx.fillRect(px + 6, py + 14, TILE - 12, TILE - 16);
        ctx.fillStyle = '#d97706';
        ctx.fillRect(px + 8, py + 12, TILE - 16, 12);
        ctx.fillStyle = '#fef3c7';
        ctx.font = 'bold 8px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('SETOR', px + TILE / 2, py + 34);
      }
      if (t === 4 && x === 4 && y === 1) drawFarmHouse(px, py, TILE * 3, TILE * 2, isNight);
      if (t === 6 && x === 14 && y === 1) drawWarungSari(px, py, TILE * 3, TILE * 2, isNight);
      if (t === 7 && x === 19 && y === 1) drawJobBoard(px, py);
    }
  }

  // 3. Render Warga (NPC)
  for (let id in state.npcs) {
    const npc = state.npcs[id];
    const nx = camX + npc.x * TILE;
    const ny = camY + npc.y * TILE;
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.ellipse(nx + 24, ny + 43, 12, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.drawImage(SPRITES[id], nx + 4, ny + 2, 40, 42);

    ctx.fillStyle = 'rgba(30, 16, 6, 0.82)';
    ctx.fillRect(nx + 4, ny - 11, TILE - 8, 12);
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 8px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(id === 'sari' ? 'SARI' : 'BUDI', nx + TILE / 2, ny - 2);
  }

  // 4. Render Karakter Utama Raka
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

  // 5. Kotak Target Aksi
  const target = getTargetTile();
  ctx.strokeStyle = 'rgba(254, 240, 138, 0.9)';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(camX + target.x * TILE + 3, camY + target.y * TILE + 3, TILE - 6, TILE - 6);

  // 6. Partikel & Teks Melayang
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.14;
    p.life--;
    ctx.fillStyle = p.color;
    ctx.fillRect(camX + p.x, camY + p.y, 4, 4);
    if (p.life <= 0) particles.splice(i, 1);
  }

  for (let i = floatingTexts.length - 1; i >= 0; i--) {
    const ft = floatingTexts[i];
    ft.y -= 0.6;
    ft.life--;
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#1e1610';
    ctx.fillText(ft.text, camX + ft.x + 1, camY + ft.y + 1);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, camX + ft.x, camY + ft.y);
    if (ft.life <= 0) floatingTexts.splice(i, 1);
  }

  // 7. Tint Pencahayaan Sore / Malam Hari
  if (hrNum >= 15 && hrNum < 18) {
    ctx.fillStyle = 'rgba(249, 115, 22, 0.14)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  } else if (isNight) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.42)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  requestAnimationFrame(draw);
}

// ==========================================
// 6. KONTROL SENTUH (HOLD-TO-WALK) & KEYBOARD
// ==========================================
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
  if (e.key === 'q') {
    currentToolIndex = (currentToolIndex + 1) % TOOLS.length;
    updateHUD();
  }
});

updateHUD();
draw();
