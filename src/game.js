// ==========================================
// MODUL 4: MESIN RENDER UTAMA, FULLSCREEN & KAMERA ANTI-BLANK
// ==========================================
if (typeof syncPluginNPCs === 'function') {
  syncPluginNPCs();
}

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Kanvas digambar pada resolusi asli layar HP supaya tajam
let VW = 0, VH = 0, RASIO = 1;
function resizeCanvas() {
  const vv = window.visualViewport;
  VW = Math.round(vv ? vv.width : window.innerWidth);
  VH = Math.round(vv ? vv.height : window.innerHeight);
  RASIO = Math.min(2, window.devicePixelRatio || 1) * (window.HEMAT || 1); // HEMAT diatur ringan.js bila HP terasa berat
  canvas.width = Math.round(VW * RASIO);
  canvas.height = Math.round(VH * RASIO);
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

const btnModalClose = document.getElementById('modal-close');
if (btnModalClose) {
  btnModalClose.onclick = () => {
    document.getElementById('modal').classList.add('hidden');
  };
}

// ==========================================
// GERAK BEBAS (tidak per petak) & ANIMASI JALAN
// ==========================================
const WALK_SPEED = 4.2; // petak per detik
const input = { x: 0, y: 0, keys: new Set() };
const gait = { dist: 0, moving: false };

function uiOpen() {
  if (window.ADEGAN && ADEGAN.kunci()) return true; // tokoh sedang berbicara
  return ['modal', 'intro-screen', 'worldmap', 'menu-utama', 'mini', 'cerita'].some(id => {
    const el = document.getElementById(id);
    return el && !el.classList.contains('hidden');
  });
}

// Boleh berdiri di (x, y)? Kalau terlanjur di dalam benda padat, boleh bergerak keluar
function canStand(x, y) {
  const n = kakiTerhalang(x, y);
  return n === 0 || n < kakiTerhalang(visualPlayer.x, visualPlayer.y);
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
  if (!len || uiOpen() || KERJA.sibuk()) { gait.dist = 0; return; }
  if (len > 1) { ix /= len; iy /= len; len = 1; }

  // arah hadap, dengan sedikit toleransi saat diagonal
  const horizontal = state.player.dir === 'left' || state.player.dir === 'right';
  if (Math.abs(ix) > Math.abs(iy) * (horizontal ? 0.8 : 1.25)) state.player.dir = ix > 0 ? 'right' : 'left';
  else state.player.dir = iy > 0 ? 'down' : 'up';

  const step = WALK_SPEED * (NAIK.aktif() ? NAIK.laju(dt) : state.bangun && state.bangun.sepatu ? 1.3 : 1) * (window.BANGUN_DESA ? BANGUN_DESA.laju() : 1) * (getActiveMap().laju || 1) * dt;
  const ox = visualPlayer.x, oy = visualPlayer.y;
  if (ix && canStand(visualPlayer.x + ix * step, visualPlayer.y)) visualPlayer.x += ix * step;
  if (iy && canStand(visualPlayer.x, visualPlayer.y + iy * step)) visualPlayer.y += iy * step;

  // tertahan sudut atau pagar miring: meluncur ke sisi yang terbuka
  if (Math.hypot(visualPlayer.x - ox, visualPlayer.y - oy) < step * 0.3) {
    const datar = Math.abs(ix) > Math.abs(iy);
    cari:
    for (const d of [0.12, 0.25, 0.4, 0.55]) for (const s of [1, -1]) {
      const gx = datar ? Math.sign(ix) * 0.14 : d * s, gy = datar ? d * s : Math.sign(iy) * 0.14;
      if (kakiTerhalang(ox + gx, oy + gy)) continue;
      const nx = ox + (datar ? 0 : s * step * 0.8), ny = oy + (datar ? s * step * 0.8 : 0);
      if (canStand(nx, ny)) { visualPlayer.x = nx; visualPlayer.y = ny; break cari; }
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

// ---------- Warga beraktivitas seperti orang desa ----------
// at: petak tujuan (dicarikan petak terdekat yang bisa diinjak), dir: arah hadap saat bekerja
const KEGIATAN = {
  desa_kakek: {
    sari: [
      { at: [19, 15], dir: 'down', teks: '🛒 Melayani warung' },
      { at: [15, 16], dir: 'left', teks: '🧹 Menyapu jalan', gerak: true },
      { at: [21, 15], dir: 'up', teks: '📦 Menata dagangan' },
      { at: [22, 17], dir: 'down', teks: '👋 Menyapa tetangga' },
      { at: [23, 15], dir: 'right', teks: '🍱 Antar bekal untuk Kang Budi' },
      { at: [17, 17], dir: 'down', teks: '💑 Jalan berdua', berdua: 'budi' }
    ],
    budi: [
      { at: [24, 15], dir: 'up', teks: '📋 Cek papan kerja' },
      { at: [27, 17], dir: 'right', teks: '🧺 Angkut hasil kebun' },
      { at: [22, 8], dir: 'up', teks: '💧 Periksa irigasi' },
      { at: [14, 18], dir: 'down', teks: '🔨 Betulkan pagar', gerak: true },
      { at: [20, 15], dir: 'left', teks: '🤝 Bantu istri di warung' },
      { at: [18, 27], dir: 'down', teks: '💑 Jalan berdua', berdua: 'sari' }
    ],
    inara: [
      { at: [9, 12], dir: 'down', teks: '🌼 Memetik bunga', gerak: true },
      { at: [17, 15], dir: 'up', teks: '🛍️ Belanja di warung' },
      { at: [10, 22], dir: 'left', teks: '🌉 Melihat sungai' },
      { at: [13, 14], dir: 'up', teks: '💬 Mampir ke tetangga' }
    ],
    kanaya: [
      { at: [7, 11], dir: 'down', teks: '🪴 Menyiram tanaman', gerak: true },
      { at: [20, 16], dir: 'up', teks: '🛍️ Belanja sayur' },
      { at: [10, 14], dir: 'left', teks: '🌊 Duduk dekat sungai' },
      { at: [18, 24], dir: 'down', teks: '🚶 Jalan santai' }
    ]
  },
  selecta_coban: {
    indah: [
      { at: [20, 9], dir: 'down', teks: '📝 Menulis catatan' },
      { at: [19, 9], dir: 'right', teks: '🌷 Merawat bunga', gerak: true },
      { at: [13, 13], dir: 'left', teks: '⛰️ Menikmati air terjun' },
      { at: [27, 13], dir: 'right', teks: '🪷 Duduk di tepi kolam' }
    ]
  },
  // kegiatan di dalam rumah mengikuti perabot tiap tahap (rumah.js)
  get interior_kakek() { return window.kegiatanRumah ? kegiatanRumah() : {}; }
};
const walkers = {};
const ARAH = [[0, -1, 'up'], [0, 1, 'down'], [-1, 0, 'left'], [1, 0, 'right']];

function walker(id) {
  const npc = state.npcs[id];
  let w = walkers[id];
  if (!w || w.map !== npc.map || Math.hypot(w.x - npc.x, w.y - npc.y) > 1.6) {
    w = walkers[id] = { map: npc.map, x: npc.x, y: npc.y, dir: 'down', path: [], no: -1, job: null, wait: 1 + Math.random() * 3, dist: 0, moving: false, waveUntil: 0 };
  }
  return w;
}

// Peta dengan jalan miring (Selecta): rute dicari per seperempat petak dan boleh serong
function ruteHalus(map, x, y, tx, ty) {
  const ada = (a, b) => map.lega.has(`${a},${b}`);
  let mulai = null, jarak = Infinity;
  for (let b = -5; b <= 5; b++) for (let a = -5; a <= 5; a++) { const d = Math.hypot(a, b), p = Math.round(x * 4) + a, q = Math.round(y * 4) + b; if (d < jarak && ada(p, q)) { jarak = d; mulai = [p, q]; } }
  if (!mulai) return [];
  const asal = new Map([[mulai.join(), null]]), antre = [mulai];
  let best = mulai;
  jarak = Infinity;
  for (let i = 0; i < antre.length; i++) {
    const [a, b] = antre[i], d = Math.hypot(tx * 4 - a, ty * 4 - b);
    if (d < jarak) { jarak = d; best = antre[i]; }
    if (d < 2) break;
    for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const n = [a + ox, b + oy], k = n.join();
      if (asal.has(k) || n[1] >= (map.height - 1) * 4 || !ada(...n) || (ox && oy && (!ada(a + ox, b) || !ada(a, b + oy)))) continue;
      asal.set(k, antre[i]);
      antre.push(n);
    }
  }
  const rute = [];
  for (let c = best; asal.get(c.join()); c = asal.get(c.join())) rute.unshift([c[0] / 4, c[1] / 4]);
  // titik-titik yang segaris digabung
  return rute.filter((p, i) => !i || i === rute.length - 1 || p[0] * 2 !== rute[i - 1][0] + rute[i + 1][0] || p[1] * 2 !== rute[i - 1][1] + rute[i + 1][1]);
}

// Cari rute ke petak yang paling dekat dengan tujuan
function cariRute(x, y, tx, ty) {
  const map = getActiveMap();
  if (map.lega) return ruteHalus(map, x, y, tx, ty);
  const exit = (cx, cy) => cx <= 0 || cy <= 0 || cx >= map.width - 1 || cy >= map.height - 1;
  const asal = new Map([[`${x},${y}`, null]]);
  const antre = [[x, y]];
  let best = [x, y], jarak = Math.hypot(tx - x, ty - y);
  for (let i = 0; i < antre.length && asal.size < 2500; i++) {
    const [cx, cy] = antre[i];
    const d = Math.hypot(tx - cx, ty - cy);
    if (d < jarak) { best = [cx, cy]; jarak = d; }
    for (const [ox, oy] of ARAH) {
      const nx = cx + ox, ny = cy + oy;
      if (asal.has(`${nx},${ny}`) || exit(nx, ny) || !bisaMelangkah(cx, cy, nx, ny)) continue;
      asal.set(`${nx},${ny}`, [cx, cy]);
      antre.push([nx, ny]);
    }
  }
  const rute = [];
  for (let c = best; asal.get(c.join()); c = asal.get(c.join())) rute.unshift(c);
  return rute;
}

function kegiatanBaru(id, npc, w) {
  const plugin = NPCS_REGISTRY[id], rumah = window.kegiatanWarga && kegiatanWarga(id, npc.map), daftar = rumah || (plugin && plugin.kegiatan && plugin.kegiatan(npc.map)) || (KEGIATAN[npc.map] || {})[id];
  if (!daftar) return;
  const malam = !rumah && (state.minutes >= 20 * 60 || state.minutes < 5 * 60);
  const hujan = state.weather === 'hujan' && !getActiveMap().dalam;
  if (malam || hujan) w.no = 0;
  else w.no = w.no < 0 ? Math.floor(Math.random() * daftar.length) : (w.no + 1 + Math.floor(Math.random() * (daftar.length - 1))) % daftar.length;
  const job = (!malam && !hujan && window.jobAcara && jobAcara(id, npc)) || daftar[w.no];
  const tujuan = job.at;
  w.path = cariRute(Math.round(w.x), Math.round(w.y), tujuan[0], tujuan[1]);
  w.job = malam ? { dir: 'down', teks: '🌙 Beristirahat' } : hujan ? { dir: 'down', teks: '☔ Berteduh' } : job;
  w.lama = 7 + Math.random() * 8;
  w.wait = w.lama;
  // suami istri: pasangannya ikut, atau pulang bersama saat malam dan hujan
  const teman = state.npcs[job.berdua];
  if (!malam && !hujan && teman && teman.map === npc.map) {
    const t = walker(job.berdua);
    t.path = cariRute(Math.round(t.x), Math.round(t.y), job.at[0] + 1, job.at[1]);
    t.job = { dir: 'left', teks: job.teks };
    w.job = { dir: 'right', teks: job.teks };
    t.wait = w.wait = w.lama + 4;
  }
  if ((malam || hujan) && id === 'budi') w.path = cariRute(Math.round(w.x), Math.round(w.y), 20, 15);
}

function updateWalkers(dt) {
  for (const id in state.npcs) {
    const npc = state.npcs[id];
    if ((npc.map || 'desa_kakek') !== state.currentMap) continue;
    npc.map = npc.map || 'desa_kakek';
    const w = walker(id);
    w.moving = false;
    if (uiOpen()) continue;

    // berhenti dan menoleh bila Raka mendekat
    const px = visualPlayer.x - w.x, py = visualPlayer.y - w.y;
    if (Math.hypot(px, py) < 1.5) {
      w.dir = Math.abs(px) > Math.abs(py) ? (px > 0 ? 'right' : 'left') : (py > 0 ? 'down' : 'up');
      w.dekat = true;
      continue;
    }
    w.dekat = false;

    const next = w.path[0];
    if (next) {
      const dx = next[0] - w.x, dy = next[1] - w.y;
      const d = Math.hypot(dx, dy);
      const step = Math.min(d, 1.5 * dt);
      if (d > 0.001) {
        w.x += dx / d * step;
        w.y += dy / d * step;
        w.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
        w.dist += step;
        w.moving = true;
      }
      if (d - step < 0.01) {
        w.path.shift();
        npc.x = next[0];
        npc.y = next[1];
        if (!w.path.length) w.dir = (w.job && w.job.dir) || w.dir;
      }
      continue;
    }

    w.wait -= dt;
    // pekerjaan yang butuh bergeser: pindah satu petak sesekali
    if (w.job && w.job.gerak && Math.random() < dt * 0.35) {
      const [ox, oy] = ARAH[Math.floor(Math.random() * 4)];
      const x = npc.x + ox, y = npc.y + oy;
      if (bisaMelangkah(npc.x, npc.y, x, y) && x > 0 && y > 0) w.path = [[x, y]];
    }
    if (w.wait <= 0) kegiatanBaru(id, npc, w);
  }
}

// Balon kegiatan di atas kepala (tampil bila Raka cukup dekat)
function drawKegiatan(w, cx, top) {
  if (!w.job || w.moving || w.path.length || w.dekat) return;
  if (Math.hypot(visualPlayer.x - w.x, visualPlayer.y - w.y) > 9) return;
  ctx.font = 'bold 9px monospace';
  ctx.textAlign = 'center';
  const lebar = ctx.measureText(w.job.teks).width + 10;
  ctx.fillStyle = 'rgba(255,248,230,0.95)';
  ctx.fillRect(cx - lebar / 2, top, lebar, 14);
  ctx.fillStyle = '#3b1d0a';
  ctx.fillText(w.job.teks, cx, top + 10);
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
    const gerak = KERJA.gambar();
    if (visualPlayer.actionTimer <= 0) visualPlayer.aksi = null;
    if (gerak) return gerak;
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
  // gambar pose bisa lebih lebar dari 100x120; kepala selalu di tengah gambar
  const lebar = img.width < 90 ? 50 : img.width / 2, tinggi = img.width < 90 ? 60 : img.height / 2;
  ctx.drawImage(img, x + 24 - lebar / 2, y + 46 + (img.bawah || 0) / 2 - tinggi, lebar, tinggi);
  ctx.restore();
  ctx.imageSmoothingEnabled = false;
}

const layarJudul = document.getElementById('intro-screen');
let lastFrame = performance.now();
let frameStep = 1; // 1 = satu frame pada 60 fps

// Warna langit berubah perlahan dari fajar sampai malam: [menit, r, g, b, pekat]
const LANGIT = [[0, 15, 23, 42, 0.46], [285, 15, 23, 42, 0.44], [330, 70, 60, 110, 0.28], [385, 255, 170, 90, 0.12], [450, 255, 190, 120, 0],
  [930, 249, 130, 40, 0], [1020, 249, 115, 22, 0.15], [1085, 190, 70, 70, 0.22], [1140, 40, 35, 80, 0.36], [1200, 15, 23, 42, 0.43], [1440, 15, 23, 42, 0.46]];
function warnaLangit(menit, kuat) {
  const i = Math.max(1, LANGIT.findIndex(l => l[0] >= menit)), a = LANGIT[i - 1], b = LANGIT[i], f = (menit - a[0]) / (b[0] - a[0]);
  const c = a.map((v, k) => v + (b[k] - v) * f);
  return c[4] * kuat < 0.01 ? null : `rgba(${c[1] | 0}, ${c[2] | 0}, ${c[3] | 0}, ${c[4] * kuat})`;
}

// ---------- Tombol tidak menutupi Raka ----------
const barAlat = document.getElementById('hotbar');
let tinggiBarKini = 0, cekBar = 0;
function tinggiBar() {
  if (performance.now() > cekBar) {
    cekBar = performance.now() + 500;
    const r = barAlat.getBoundingClientRect();
    tinggiBarKini = r.height ? Math.max(0, VH - r.top + 6) : 0;
  }
  return tinggiBarKini;
}
// bagian di bawah tepi peta diisi pantulan peta yang makin gelap
function tepiBawah(map, camX, tepi, tinggiPeta, vw, vh, isNight, tick) {
  if (map.tepiBawah) return map.tepiBawah(ctx, camX, tepi, vw, vh);
  ctx.save();
  ctx.beginPath(); ctx.rect(0, tepi, vw, vh - tepi); ctx.clip();
  ctx.translate(0, 2 * tepi); ctx.scale(1, -1);
  window.TANPA_TANDA = true;
  try { map.render(ctx, camX, tepi - tinggiPeta, state.farmPlots, isNight, tick); } finally { window.TANPA_TANDA = false; }
  ctx.restore();
  if (map.tepiTambah) map.tepiTambah(ctx, camX, tepi);
  const g = ctx.createLinearGradient(0, tepi, 0, tepi + 110);
  g.addColorStop(0, 'rgba(24,44,22,0)'); g.addColorStop(1, 'rgba(24,44,22,.9)');
  ctx.fillStyle = g; ctx.fillRect(0, tepi, vw, vh - tepi);
}
// tombol atau papan yang menutupi Raka menjadi tembus pandang (tetap bisa ditekan)
const PENUTUP_LAYAR = ['#hotbar', '.dpad', '#btn-interact', '.stat-panel', '#misi-pill', '.hud-right', '.hud-col > .sub-pill'];
let cekTembus = 0;
function tembusPandang(camX, camY, fit, skala) {
  if (performance.now() < cekTembus) return;
  cekTembus = performance.now() + 90;
  const x = (camX + visualPlayer.x * 48 + 24) * fit, y = (camY + visualPlayer.y * 48 + 44) * fit, l = 15 * skala * fit, t = 58 * skala * fit;
  for (const s of PENUTUP_LAYAR) {
    const e = document.querySelector(s);
    if (!e) continue;
    const r = e.getBoundingClientRect();
    e.classList.toggle('tembus', x + l > r.left && x - l < r.right && y > r.top && y - t < r.bottom);
  }
}

function draw() {
  const now = performance.now();
  frameStep = Math.min(3, (now - lastFrame) / 16.67);
  lastFrame = now;
  // layar judul menutupi peta: tidak perlu menggambar, hemat baterai
  if (!layarJudul.classList.contains('hidden') && !layarJudul.classList.contains('pergi')) return void requestAnimationFrame(draw);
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
    ADEGAN.perbarui(dt);
    const kamera = ADEGAN.pusat() || { x: visualPlayer.x, y: visualPlayer.y, z: 1 };

    // jarak kamera: sekitar 9 petak dari atas ke bawah, sama di semua ukuran layar
    // ruangan: hampir seluruh kamar terlihat; peta luar: kamera mengikuti Raka
    const fitScale = activeMap && activeMap.ruang ? VH / worldPxH * 1.3 : Math.max(Math.min(2.4, Math.max(0.8, VH / (9 * tileSz))) * ((activeMap && activeMap.zoom) || 1), VW / worldPxW, VH / worldPxH) * kamera.z;
    const viewW = VW / fitScale;
    const viewH = VH / fitScale;

    const rawCamX = viewW / 2 - kamera.x * tileSz - tileSz / 2;
    const rawCamY = viewH / 2 - kamera.y * tileSz - tileSz / 2;
    const minCamX = Math.min(0, viewW - worldPxW), sisaX = Math.max(0, viewW - worldPxW) / 2, sisaY = Math.max(0, viewH - worldPxH) / 2;
    // kamera boleh turun melewati tepi bawah peta setinggi bar alat, supaya Raka tidak tertutup
    const ruangBawah = tinggiBar() / fitScale;
    const minCamY = Math.min(0, viewH - ruangBawah - worldPxH);
    const halus = v => Math.round(v * fitScale * RASIO) / (fitScale * RASIO);
    const camX = halus(sisaX || Math.max(minCamX, Math.min(0, rawCamX)));
    const camY = halus(sisaY > ruangBawah / 2 ? sisaY - ruangBawah / 2 : Math.max(minCamY, Math.min(0, rawCamY)));

    const hrNum = Math.floor(state.minutes / 60);
    const isNight = hrNum >= 18 || hrNum < 5;
    const waveTick = Math.floor(Date.now() / 320);

    ctx.setTransform(RASIO, 0, 0, RASIO, 0, 0);
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = state.currentMap === 'alun_alun_batu' ? '#b59c84' : '#58b957';
    ctx.fillRect(0, 0, VW, VH);
    ctx.scale(fitScale, fitScale);

    if (activeMap && typeof activeMap.render === 'function') {
      activeMap.render(ctx, camX, camY, state.farmPlots, isNight, waveTick);
      if (!activeMap.ruang && camY + worldPxH < viewH) tepiBawah(activeMap, camX, camY + worldPxH, worldPxH, viewW, viewH, isNight, waveTick);
    } else if (typeof renderWorld === 'function') {
      renderWorld(ctx, camX, camY, state.farmPlots, isNight, waveTick);
    }

    if (window.SUASANA) SUASANA.bawah(ctx, activeMap, state.currentMap, camX, camY, viewW, viewH);

    // Kotak target, hanya muncul bila ada yang bisa dikerjakan
    const target = petakAksi();
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.75)';
    ctx.lineWidth = 2;
    if (target.aktif) {
      for (const [x, y, warna] of activeMap.sorot ? activeMap.sorot(target.x, target.y) : [[target.x, target.y, '254, 240, 138']]) {
        ctx.strokeStyle = `rgba(${warna}, 0.85)`;
        ctx.strokeRect(camX + x * tileSz + 3, camY + y * tileSz + 3, tileSz - 6, tileSz - 6);
      }
    }

    // Raka & warga, yang lebih bawah digambar di depan
    const actors = [];
    for (const id in state.npcs) {
      const npc = state.npcs[id];
      if ((npc.map || 'desa_kakek') !== state.currentMap || ADEGAN.punya(id)) continue;
      const w = walker(id);
      let img = SPRITES[id];
      if (window.ANIM && ANIM[id]) {
        // pose: reaksi sesaat, atau gaya saat sedang mengerjakan kegiatannya
        const P = ANIM[id].pose || {}, gaya = Date.now() < (w.gayaSampai || 0) ? P[w.gaya] : !w.moving && !w.path.length && !w.dekat && w.job ? P[w.job.pose] : null;
        img = gaya || (Date.now() < w.waveUntil ? ANIM[id].wave : animFrame(ANIM[id], w.dir, w.moving, w.dist));
      }
      // warga tanpa gambar langkah (Sari, Budi) diberi ayunan kecil saat berjalan
      const ayun = w.moving && !(window.ANIM && ANIM[id]) ? Math.abs(Math.sin(w.dist * 6)) * 0.08 : 0;
      actors.push({ npc, w, img, ayun, x: w.x, y: w.y });
    }
    actors.push(...ADEGAN.tokoh(ctx, camX, camY));
    if (NAIK.aktif()) actors.push({ x: visualPlayer.x, y: visualPlayer.y, draw: () => NAIK.gambar(ctx, camX, camY, dt) }); // naik.js
    else actors.push({ img: getRakaSprite(), x: visualPlayer.x, y: visualPlayer.y, moving: gait.moving, dist: gait.dist });
    // hewan & pohon milik peta ikut diurutkan supaya tumpang tindihnya benar
    if (activeMap && activeMap.actors) actors.push(...activeMap.actors(camX, camY, uiOpen()));
    if (window.LAPISAN) actors.push(...LAPISAN.actors(state.currentMap, actors, camX, camY, viewW, viewH));
    actors.sort((a, b) => a.y - b.y);

    const scale = (activeMap && activeMap.actorScale) || 1;
    for (const a of actors) a.draw ? a.draw() : drawActor(a.img, camX + a.x * tileSz, camY + (a.y - (a.ayun || 0)) * tileSz, a.npc && !(window.ANIM && ANIM[Object.keys(state.npcs).find(k => state.npcs[k] === a.npc)]) ? scale * 0.88 : scale);

    for (const { npc, w, x, y } of actors) {
      if (!npc) continue;
      const nx = camX + x * tileSz;
      const ny = camY + y * tileSz - (scale - 1) * 58;
      ctx.fillStyle = 'rgba(30, 16, 6, 0.85)';
      const lebarTag = npc.tag ? Math.max(40, npc.tag.length * 5.6 + 10) : 44;
      ctx.fillRect(nx + tileSz / 2 - lebarTag / 2, ny - 29, lebarTag, 13);
      ctx.fillStyle = npc.tagColor || '#fde047';
      ctx.font = 'bold 9px monospace';
      ctx.textAlign = 'center';
      const label = npc.married ? `${npc.tag || npc.name.toUpperCase()}♥` : (npc.tag || npc.name.toUpperCase());
      ctx.fillText(label, nx + tileSz / 2, ny - 19);
      drawKegiatan(w, nx + tileSz / 2, ny - 43);
    }

    if (window.SUASANA) SUASANA.atas(ctx, activeMap, state.currentMap, camX, camY, viewW, viewH);

    ADEGAN.gambar(ctx, camX, camY, fitScale, scale);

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
      ctx.font = `bold ${Math.round(11 / ((activeMap && activeMap.zoom) || 1))}px monospace`;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#1e1610';
      ctx.fillText(ft.text, camX + ft.x + 1, camY + ft.y + 1);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, camX + ft.x, camY + ft.y);
      if (ft.life <= 0) floatingTexts.splice(i, 1);
    }

    ctx.restore();

    const langit = activeMap && activeMap.tanpaLangit ? null : warnaLangit(state.minutes, activeMap && activeMap.dalam ? 0.4 : 1);
    tembusPandang(camX, camY, fitScale, scale);
    SUASANA.langit(ctx, activeMap, state.currentMap, langit, camX, camY, fitScale, VW, VH);
    if (activeMap && activeMap.tirai) { ctx.setTransform(RASIO, 0, 0, RASIO, 0, 0); activeMap.tirai(ctx, VW, VH, camX, camY, fitScale); }
    if (window.TUJUAN) TUJUAN.gambar(ctx, VW, VH, camX, camY, fitScale); // tujuan.js
    ADEGAN.tirai(ctx, VW, VH, dt, camX, camY, fitScale);
  } catch (err) {
    ctx.restore();
    ctx.setTransform(RASIO, 0, 0, RASIO, 0, 0);
    ctx.fillStyle = '#1b261d';
    ctx.fillRect(0, 0, VW, VH);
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
  if (ADEGAN.maju()) return;
  if (['menu-utama', 'mini'].some(id => { const el = document.getElementById(id); return el && !el.classList.contains('hidden'); })) return;
  if (KERJA.sibuk()) return; // selesaikan dulu gerakan sebelumnya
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
      if (w && !(ANIM[best] && ANIM[best].pose)) w.waveUntil = Date.now() + 2500;
      return checkFaint();
    }
  }
  const peta = getActiveMap();
  if (!uiOpen() && peta.sapa && (peta.sapa(true) || (!petakAksi().aktif && peta.sapa()))) return;
  handleInteract();
}

document.querySelectorAll('.slot').forEach(slot => {
  slot.onclick = () => {
    const i = Number(slot.dataset.tool);
    if (i === currentToolIndex && TOOLS[i].id === 'seed') {
      const punya = Object.keys(CROPS_DB).filter(k => state.inventory.seeds[k] > 0);
      const order = punya.length ? punya : Object.keys(CROPS_DB);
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
    do currentToolIndex = (currentToolIndex + 1) % TOOLS.length; while (!PERKAKAS.punya(TOOLS[currentToolIndex].id));
    updateHUD();
  }
});

// simpanan lama bisa menaruh Raka di dalam benda padat
amankanPosisi();
if (window.rapikanWarga) rapikanWarga();
if (typeof updateHUD === 'function') updateHUD();
draw();
