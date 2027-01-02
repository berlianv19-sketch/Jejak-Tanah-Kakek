// ==========================================
// ADEGAN DI DALAM GAME: tokoh berjalan, berbicara lewat balon, dan memberi tugas kepada pemain
// Tokoh adegan terpisah dari warga biasa, jadi jadwal warga tidak terganggu.
// ==========================================
window.ADEGAN = (function () {
  const gaya = document.createElement('style');
  gaya.textContent = `
#adegan { position:absolute; inset:0; z-index:22; pointer-events:none; }
#adegan.hidden { display:none; }
#adegan.kunci { pointer-events:auto; }
#adegan::before, #adegan::after { content:''; position:absolute; left:0; right:0; height:0; background:#140c08; transition:height .45s; }
#adegan::before { top:0; } #adegan::after { bottom:0; }
#adegan.kunci::before, #adegan.kunci::after { height:26px; }
#ad-balon { position:absolute; left:0; top:0; max-width:min(330px,60vw); padding:7px 13px 9px; background:#fff8e6; border:3px solid #6b3f1d; border-radius:13px; color:#3b1d0a; font:700 14px/1.38 'Trebuchet MS',system-ui,sans-serif; box-shadow:0 3px 0 rgba(0,0,0,.28); }
#ad-balon.hidden, #ad-tugas.hidden { display:none; }
#ad-balon * { font-family:inherit; }
#ad-balon b { display:block; font-size:11px; letter-spacing:.05em; color:#b4531a; }
#ad-balon .belum { visibility:hidden; }
#ad-balon i { position:absolute; left:var(--ekor,50%); bottom:-10px; width:15px; height:15px; margin-left:-8px; background:#fff8e6; border:solid #6b3f1d; border-width:0 3px 3px 0; transform:rotate(45deg); }
#ad-balon u { position:absolute; right:9px; bottom:1px; font-size:11px; text-decoration:none; color:#b4531a; opacity:0; } #ad-balon.siap u { opacity:1; animation:ad-naik .8s infinite; }
@keyframes ad-naik { 50% { transform:translateY(3px); } }
#ad-tugas { position:absolute; left:50%; top:8px; transform:translateX(-50%); display:flex; align-items:center; gap:8px; max-width:48vw; padding:6px 14px; background:#f6e3bd; border:3px solid #6b3f1d; border-radius:10px; color:#3b1d0a; font:800 13px/1.3 'Trebuchet MS',system-ui,sans-serif; box-shadow:0 3px 0 rgba(0,0,0,.3); }
#ad-tugas * { font-family:inherit; } #ad-tugas small { display:block; font-weight:600; font-size:11px; color:#6b3f1d; }
#ad-tugas.beres { background:#c9efb4; border-color:#2f7d32; }
#ad-lewati { position:absolute; right:max(12px,env(safe-area-inset-right)); top:34px; min-height:38px; padding:0 14px; border-radius:19px; border:2px solid rgba(255,246,223,.6); background:rgba(20,14,18,.66); color:#fff6df; font:700 13px 'Trebuchet MS',system-ui,sans-serif; display:none; }
#adegan.kunci #ad-lewati { display:block; pointer-events:auto; }
.adegan-kunci #hud, .adegan-kunci #controls { opacity:0; pointer-events:none !important; transition:opacity .3s; } .adegan-kunci #controls * { pointer-events:none !important; }
.adegan-aktif #misi-pill, .adegan-aktif #toast { display:none !important; }
.ad-sorot { outline:3px solid #facc15 !important; outline-offset:2px; animation:ad-sorot .8s infinite; } @keyframes ad-sorot { 50% { outline-color:rgba(250,204,21,.15); } }`;
  document.head.appendChild(gaya);
  const wadah = document.getElementById('game-container');
  const el = (tag, id, teks) => { const e = document.createElement(tag); if (id) e.id = id; if (teks) e.textContent = teks; return e; };
  const layar = el('div', 'adegan'), balon = el('div', 'ad-balon'), tugasEl = el('div', 'ad-tugas'), lewati = el('button', 'ad-lewati', 'Lewati ⏭');
  layar.className = balon.className = tugasEl.className = 'hidden';
  layar.append(balon, tugasEl, lewati);
  wadah.appendChild(layar);

  const DAFTAR = {}, BATAL = Symbol('batal');
  let lampu = null, halang = null, laguKini = null, tanpaNama = false, hiasan = [], tirai = [], aktif = null, kunci = false, tokoh = [], bicara = null, tugas = null, tunggu = [], fokus = null, dekat = 1, kam = null, kini = 0;
  const raka = { id: 'raka', get x() { return visualPlayer.x; }, get y() { return visualPlayer.y; } };
  const cari = id => (id === 'raka' ? raka : tokoh.find(t => t.id === id));
  const arah = (dx, dy) => (Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up');
  const janji = mulai => new Promise((ya, tidak) => { const t = { tidak }; tunggu.push(t); mulai(v => { tunggu = tunggu.filter(q => q !== t); ya(v); }); });
  function setKunci(v) {
    kunci = v;
    layar.classList.toggle('kunci', v);
    wadah.classList.toggle('adegan-kunci', v);
    if (v && typeof releaseStick === 'function') releaseStick();
  }

  // ---------- Perintah yang dipakai di dalam adegan ----------
  const A = {
    masuk(id, x, y, dir = 'down') { tokoh.push({ id, x, y, dir, path: [], dist: 0, laju: 2.7 }); },
    // kendaraan atau benda bergerak: gambarnya menghadap kanan
    masukBenda(id, x, y, rupa) { tokoh.push({ id, x, y, dir: 'left', path: [], dist: 0, laju: 6, rupa }); },
    jalanLurus(id, x, y, laju = 6) { const t = cari(id); if (!t) return Promise.resolve(); t.laju = laju; t.path = [[x, y]]; return janji(selesai => { t.sampaiTujuan = selesai; }); },
    benda(f) { hiasan.push(f); }, // f(ctx, camX, camY) -> [{ y, draw }]
    layar(f) { tirai.push(f); },  // f(ctx, lebar, tinggi, detik): digambar di atas segalanya
    cahaya(f) { lampu = f; },     // f() -> [[x, y, jari]] dalam piksel peta
    padat(f) { halang = f; },     // f(px, py) -> true bila tidak bisa dilewati
    lagu(nama) { laguKini = nama; },
    sembunyi(v) { tanpaNama = v; }, // nama tokoh disembunyikan, misalnya saat berfoto
    keluar(id) { tokoh = tokoh.filter(t => t.id !== id); },
    hadap(id, ke) {
      const t = cari(id), k = typeof ke === 'string' && cari(ke), d = k ? arah(k.x - t.x, k.y - t.y) : ke;
      if (id === 'raka') state.player.dir = d; else t.dir = d;
    },
    pose(id, nama, detik = 2) { const t = cari(id); if (t && t !== raka) { t.pose = nama; t.sampai = performance.now() + detik * 1000; } },
    jalan(id, x, y) {
      const t = cari(id);
      if (!t || t === raka) return Promise.resolve();
      const rute = cariRute(Math.round(t.x), Math.round(t.y), x, y) || [];
      t.path = rute.length ? rute.map(p => [...p]) : [[x, y]];
      return janji(selesai => { t.sampaiTujuan = selesai; });
    },
    lihat(x, y, perbesar = 1.3) { fokus = x == null ? null : typeof x === 'string' ? { ikut: x, perbesar: y || 1.3 } : { x, y, perbesar }; },
    jeda: detik => janji(selesai => setTimeout(selesai, detik * 1000)),
    bicara(id, isi) {
      const nama = id === 'raka' ? 'RAKA' : (state.npcs[id] ? state.npcs[id].name : id).toUpperCase();
      balon.innerHTML = '';
      const a = el('span'), c = el('span', '', isi);
      c.className = 'belum';
      balon.append(el('b', '', nama), a, c, el('i'), el('u', '', '▼'));
      balon.classList.remove('hidden', 'siap');
      playSfx('pop');
      return janji(selesai => { bicara = { id, isi, a, c, mulai: performance.now(), penuh: false, selesai() { bicara = null; balon.classList.add('hidden'); selesai(); } }; });
    },
    // pemain bergerak sendiri sampai cek() bernilai benar
    async tugas(o) {
      setKunci(false);
      tugas = o;
      tugasEl.classList.remove('hidden', 'beres');
      tulisTugas();
      await janji(selesai => { o.selesai = selesai; });
      tugas = null;
      sorotTombol();
      if (o.diam) { tugasEl.classList.add('hidden'); return setKunci(true); }
      tugasEl.classList.add('beres');
      tugasEl.innerHTML = '';
      tugasEl.append(el('span', '', '✔'), el('span', '', o.beres || 'Bagus!'));
      playSfx('coin');
      await A.jeda(1.1);
      tugasEl.classList.add('hidden');
      setKunci(true);
    }
  };
  let tulisanKini = '';
  function tulisTugas() {
    const p = tugas.petunjuk ? tugas.petunjuk() : '', kunciTeks = tugas.teks + p;
    if (kunciTeks === tulisanKini && tugasEl.childElementCount) return;
    tulisanKini = kunciTeks;
    tugasEl.innerHTML = '';
    const isi = el('span', '', `Misi: ${tugas.teks}`);
    if (p) isi.append(el('small', '', p));
    tugasEl.append(el('span', '', '📋'), isi);
  }
  function sorotTombol(...pilih) {
    document.querySelectorAll('.ad-sorot').forEach(e => { if (!pilih.includes(e)) e.classList.remove('ad-sorot'); });
    pilih.forEach(e => e && e.classList.add('ad-sorot'));
  }

  // ---------- Dijalankan tiap bingkai dari game.js ----------
  function perbarui(dt) {
    if (!aktif) return;
    kini += dt;
    for (const t of tokoh) {
      t.moving = false;
      const n = t.path[0];
      if (!n) { if (t.rupa) { t.v = 0; t.a = (t.a || 0) * 0.9; } continue; }
      const dx = n[0] - t.x, dy = n[1] - t.y, d = Math.hypot(dx, dy), sisa = t.path.slice(1).reduce((j, q, i) => j + Math.hypot(q[0] - t.path[i][0], q[1] - t.path[i][1]), d);
      // kendaraan menambah laju dan mengerem perlahan
      if (t.rupa) { const v0 = t.v == null ? t.laju : t.v, v = Math.max(0.25, Math.min(t.laju, v0 + 2.6 * dt, Math.sqrt(2 * 2.6 * sisa))); t.a = (v - v0) / (dt || 1); t.v = v; }
      const s = Math.min(d, (t.rupa ? t.v : t.laju) * dt);
      if (d > 0.001) { t.x += dx / d * s; t.y += dy / d * s; t.dir = arah(dx, dy); t.dist += s; t.moving = true; }
      if (d - s < 0.01) { t.path.shift(); if (!t.path.length && t.sampaiTujuan) { const f = t.sampaiTujuan; t.sampaiTujuan = null; f(); } }
    }
    if (bicara && !bicara.penuh) {
      const n = Math.floor((performance.now() - bicara.mulai) / 1000 * 38);
      if (n >= bicara.isi.length) { bicara.penuh = true; balon.classList.add('siap'); }
      bicara.a.textContent = bicara.isi.slice(0, n); bicara.c.textContent = bicara.isi.slice(n);
    }
    if (tugas && !document.querySelector('#modal:not(.hidden), #menu-utama:not(.hidden)')) {
      if (state.currentMap !== aktif.peta) { tugasEl.innerHTML = ''; tulisanKini = ''; tugasEl.append(el('span', '', '📋'), el('span', '', aktif.id === 'sambut' ? 'Robin menunggu di lahan. Keluar dan kembali ke Tanah Kakek.' : 'Warga menunggu. Kembalilah ke Tanah Kakek.')); return sorotTombol(); }
      if (tugas.cek()) { const f = tugas.selesai; if (f) { tugas.selesai = null; f(); } return; }
      tulisTugas();
      const i = tugas.alat ? TOOLS.findIndex(q => q.id === tugas.alat) : -1, salah = i >= 0 && currentToolIndex !== i;
      const s = tugas.sasaran && tugas.sasaran(), siap = s && Math.hypot(s[0] - raka.x, s[1] - raka.y) < (tugas.dekat || 1.9);
      sorotTombol(salah ? document.querySelectorAll('.slot')[i] : siap && (tugas.alat || tugas.aksi) ? document.getElementById('btn-interact') : null);
    }
  }
  // petak tugas dipilih otomatis bila Raka sudah dekat, jadi tidak perlu berdiri tepat
  function sasaran() {
    const s = tugas && tugas.alat && diPeta() && tugas.sasaran();
    if (!s || Math.hypot(s[0] - raka.x, s[1] - raka.y) >= 1.9) return null;
    if (Math.hypot(s[0] - raka.x, s[1] - raka.y) > 0.6 && !gait.moving) state.player.dir = arah(s[0] - raka.x, s[1] - raka.y);
    return { x: s[0], y: s[1] };
  }
  const diPeta = () => aktif && state.currentMap === aktif.peta;
  const pusat = () => {
    const f = diPeta() && fokus, p = f && (f.ikut ? cari(f.ikut) : f), dulu = kam || { x: raka.x, y: raka.y, z: 1 };
    const tuju = p && kunci ? { x: (p.x + raka.x) / 2, y: (p.y + raka.y) / 2, z: f.perbesar } : { x: raka.x, y: raka.y, z: 1 };
    if (!aktif && (!kam || Math.hypot(kam.x - raka.x, kam.y - raka.y) + Math.abs(kam.z - 1) * 4 < 0.05)) { kam = null; return null; }
    const k = Math.min(1, frameStep * 0.055);
    return (kam = { x: dulu.x + (tuju.x - dulu.x) * k, y: dulu.y + (tuju.y - dulu.y) * k, z: dulu.z + (tuju.z - dulu.z) * k });
  };
  function gambarTokoh(t) {
    const N = ANIM[t.id], P = t.pose && performance.now() < t.sampai && !t.moving && ((N.pose || {})[t.pose] || (t.pose === 'wave' && N.wave));
    return P || animFrame(N, t.dir, t.moving, t.dist);
  }
  function gambarBenda(g, t, camX, camY) {
    if (t.rupa.jenis) return KENDARAAN.gambar(g, camX + t.x * 48 + 24, camY + t.y * 48 + 46, { jenis: t.rupa.jenis, hx: t.dir === 'left' ? -1 : 1, hy: 0, p: t.dist * 48, v: (t.v || 0) * 48, a: (t.a || 0) * 48, skala: t.rupa.skala, rem: (t.a || 0) < -0.5 || !t.v, no: 1 });
    const im = t.rupa.img, w = t.rupa.lebar, x = camX + t.x * 48 + 24, y = camY + t.y * 48 + 46 + (t.moving ? Math.sin(kini * 24) * 0.9 : 0);
    if (!im || !im.naturalWidth) return;
    const h = w * im.naturalHeight / im.naturalWidth;
    g.save();
    g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(x, y - 6, w * 0.47, h * 0.13, 0, 0, 7); g.fill();
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    g.translate(x, y); if (t.dir === 'left') g.scale(-1, 1);
    g.drawImage(im, -w / 2, -h, w, h);
    g.restore();
  }
  function gambar(g, camX, camY, fit, skala) {
    if (!diPeta()) { balon.style.visibility = 'hidden'; return; }
    const z = 1 / fit, T = 48, px = t => camX + t.x * T + 24, atas = t => camY + t.y * T + 46 - 60 * skala;
    g.save();
    g.textAlign = 'center'; g.lineJoin = 'round';
    for (const t of tokoh) {
      if (t.rupa || tanpaNama) continue;
      const n = (state.npcs[t.id] ? state.npcs[t.id].name : t.id).toUpperCase();
      g.font = `800 ${13 * z}px "Trebuchet MS", system-ui, sans-serif`;
      g.strokeStyle = '#2b160a'; g.lineWidth = 4 * z; g.strokeText(n, px(t), atas(t) - 3 * z); g.fillStyle = '#fff'; g.fillText(n, px(t), atas(t) - 3 * z);
    }
    if (tugas) {
      const s = tugas.sasaran && tugas.sasaran(), lompat = Math.abs(Math.sin(kini * 4)) * 7 * z;
      if (s) {
        const x = camX + s[0] * T + 24, y = camY + s[1] * T;
        if (!tugas.titik) { g.strokeStyle = `rgba(250,204,21,${0.6 + 0.4 * Math.sin(kini * 5)})`; g.lineWidth = 3 * z; g.strokeRect(x - 22, y + 2, 44, 44); }
        const dekatSekali = Math.hypot(s[0] - raka.x, s[1] - raka.y) < 1.9; // panah tidak menutupi Raka
        g.fillStyle = '#facc15'; g.strokeStyle = '#3b1d0a'; g.lineWidth = 2.5 * z;
        const b = y - 2 * z - lompat - (tugas.titik ? 46 * skala : 0), q = 11 * z;
        if (!dekatSekali || tugas.titik) { g.beginPath(); g.moveTo(x, b); g.lineTo(x - q, b - q); g.lineTo(x - q * 0.45, b - q); g.lineTo(x - q * 0.45, b - q * 2); g.lineTo(x + q * 0.45, b - q * 2); g.lineTo(x + q * 0.45, b - q); g.lineTo(x + q, b - q); g.closePath(); g.fill(); g.stroke(); }
      }
      // balon alat di atas kepala Raka
      if (tugas.alat && visualPlayer.actionTimer <= 0) {
        const x = px(raka), y = atas(raka) - 8 * z, w = 19 * z;
        g.fillStyle = '#fff8e6'; g.strokeStyle = '#6b3f1d'; g.lineWidth = 2.5 * z;
        g.beginPath(); g.roundRect(x - w, y - w * 2, w * 2, w * 2, 6 * z); g.fill(); g.stroke();
        g.beginPath(); g.moveTo(x - 6 * z, y - 1 * z); g.lineTo(x, y + 7 * z); g.lineTo(x + 6 * z, y - 1 * z); g.fill(); g.stroke();
        g.fillRect(x - 5 * z, y - 4 * z, 10 * z, 4 * z);
        g.imageSmoothingEnabled = false;
        const sp = SPRITES[TOOLS.find(q => q.id === tugas.alat).sprite];
        if (sp) g.drawImage(sp, x - w * 0.8, y - w * 1.8, w * 1.6, w * 1.6);
      }
    }
    g.restore();
    balon.style.visibility = '';
    if (bicara) {
      const t = cari(bicara.id), x = px(t) * fit, y = atas(t) * fit - (t === raka ? 6 : 20), L = balon.offsetWidth, H = balon.offsetHeight, at = Math.max(30, y - H - 12), kiri = Math.max(10, Math.min(VW - L - (at < 78 ? 122 : 10), x - L / 2));
      balon.style.transform = `translate(${kiri}px, ${at}px)`;
      balon.style.setProperty('--ekor', `${Math.max(22, Math.min(L - 22, x - kiri))}px`);
    }
  }

  // ---------- Mulai, maju, dan selesai ----------
  function bersih() {
    aktif = null; bicara = null; tugas = null; tokoh = []; hiasan = []; tirai = []; lampu = halang = laguKini = null; tanpaNama = false; fokus = null; tulisanKini = '';
    setKunci(false);
    sorotTombol();
    balon.classList.add('hidden'); tugasEl.classList.add('hidden'); layar.classList.add('hidden');
    wadah.classList.remove('adegan-aktif');
    delete state.adegan; delete state.adeganOpsi;
    saveGame(); updateHUD();
  }
  async function mulai(id, opsi = (state.adegan === id && state.adeganOpsi) || {}) {
    const d = DAFTAR[id];
    if (!d || aktif) return;
    aktif = { id, peta: d.peta };
    state.adegan = opsi.ulang ? undefined : id; // kalau game ditutup di tengah adegan, adegan diulang dari awal
    state.adeganOpsi = opsi;
    kini = 0; tokoh = []; hiasan = []; tirai = [];
    if (state.currentMap !== d.peta || d.mulai) switchMap(d.peta, ...d.mulai);
    layar.classList.remove('hidden');
    wadah.classList.add('adegan-aktif');
    setKunci(true);
    try { await d.main(A, opsi); } catch (e) { if (e !== BATAL) console.error(e); }
    if (d.akhir) d.akhir(opsi);
    bersih();
  }
  function batal() { const t = tunggu; tunggu = []; t.forEach(q => q.tidak(BATAL)); }
  function maju() {
    if (!kunci) { // tugas dengan aksi sendiri, misalnya memasang terpal
      const s = tugas && tugas.aksi && tugas.sasaran && diPeta() && tugas.sasaran();
      if (!s || Math.hypot(s[0] - raka.x, s[1] - raka.y) >= (tugas.dekat || 1.9)) return false;
      tugas.aksi();
      return true;
    }
    if (bicara) { if (bicara.penuh) bicara.selesai(); else bicara.mulai = -1e9; }
    return true;
  }
  layar.addEventListener('pointerdown', e => { if (kunci && e.target !== lewati) { e.preventDefault(); maju(); } });
  lewati.onclick = batal;

  return {
    DAFTAR, sasaran, sasaranTugas: () => tugas && tugas.sasaran && tugas.sasaran(), mulai, maju, batal, perbarui, gambar, pusat,
    aktif: () => !!aktif, kunci: () => kunci,
    // digambar di layar, di atas peta (kilat, kabut)
    tirai(g, ...a) { if (diPeta()) tirai.forEach(f => f(g, ...a)); },
    cahaya: () => (lampu && diPeta() ? lampu() : []),
    padat: (px, py) => !!(halang && diPeta() && halang(px, py)),
    lagu: () => laguKini,
    punya: id => !!aktif && tokoh.some(t => t.id === id), // warga aslinya disembunyikan dulu
    tokoh: (g, camX, camY) => (diPeta() ? [...hiasan.flatMap(f => f(g, camX, camY)), ...tokoh.map(t => (t.rupa ? { y: t.y, draw: () => gambarBenda(g, t, camX, camY) } : { img: gambarTokoh(t), x: t.x, y: t.y }))] : [])
  };
})();

// ---------- Scene 7 di dalam game: Robin menyambut dan mengajari Raka bertani ----------
ADEGAN.DAFTAR.sambut = {
  peta: 'tanah_kakek', mulai: [11, 14],
  async main(A, { ulang }) {
    const petak = () => state.farmPlots, st = k => (state.stat && state.stat[k]) || 0;
    const LAHAN = [5, 21];
    let pilihan = LAHAN; // petak yang sedang dikerjakan
    const terdekat = syarat => Object.keys(petak()).filter(k => syarat(petak()[k])).map(k => k.split(',').map(Number)).sort((a, b) => Math.hypot(a[0] - visualPlayer.x, a[1] - visualPlayer.y) - Math.hypot(b[0] - visualPlayer.x, b[1] - visualPlayer.y))[0];
    if (petak()[LAHAN.join()]) for (let x = 3; x < 14; x++) if (!petak()[`${x},21`]) { pilihan = [x, 21]; break; }
    const jarak = (x, y) => Math.hypot(visualPlayer.x - x, visualPlayer.y - y);
    const dekati = () => (jarak(...pilihan) < 1.9 ? 'Tekan AKSI.' : 'Berjalanlah ke petak yang ditandai.');
    const pegang = (alat, nama) => () => (TOOLS[currentToolIndex].id !== alat ? `Pilih ${nama} di bawah.` : dekati());

    state.player.dir = 'down';
    A.masuk('robin', 2, 17, 'right');
    A.lihat('robin', 1.35);
    await A.jeda(0.5);
    await A.jalan('robin', 8, 14);
    A.hadap('raka', 'robin'); A.hadap('robin', 'raka');
    await A.bicara('robin', 'Sudah kenalan lagi sama udara sini? Dinginnya belum berubah, kan?');
    await A.bicara('raka', 'Lahannya yang berubah, Bin. Dulu hijau semua.');
    A.pose('robin', 'biru', 3);
    await A.bicara('robin', 'Makanya jangan dipandangi saja. Ikut aku, kita mulai dari satu petak.');
    A.jalan('robin', pilihan[0] - 2, 20).then(() => A.hadap('robin', 'right'), () => {});
    await A.tugas({ teks: 'Ikuti Robin ke lahan', titik: true, sasaran: () => [pilihan[0], 20], petunjuk: () => 'Geser tombol arah untuk berjalan.', cek: () => jarak(pilihan[0], 20) < 1.7, beres: 'Sampai!' });

    A.hadap('robin', 'raka'); A.hadap('raka', 'robin');
    await A.bicara('robin', 'Pegang cangkulnya. Ayunkan dari bahu, jangan dari punggung.');
    const gembur = () => Object.values(petak()).filter(p => p.tilled).length, awal = gembur();
    await A.tugas({ teks: 'Cangkul petak tanah pertama', alat: 'hoe', sasaran: () => pilihan, petunjuk: pegang('hoe', 'Cangkul'), cek: () => gembur() > awal && visualPlayer.actionTimer <= 0, beres: 'Tanahnya gembur!' });
    pilihan = terdekat(p => p.tilled && !p.crop && !p.akar) || pilihan;
    A.hadap('robin', 'raka'); A.pose('robin', 'paku', 1.6);
    await A.bicara('robin', 'Tuh, kan! Tanganmu masih ingat. Sekarang masukkan benihnya.');

    if (!Object.keys(CROPS_DB).some(k => k !== 'apel' && state.inventory.seeds[k] > 0)) state.inventory.seeds.bayam = 1;
    if (state.selectedSeed === 'apel' || !(state.inventory.seeds[state.selectedSeed] > 0)) state.selectedSeed = Object.keys(CROPS_DB).find(k => k !== 'apel' && state.inventory.seeds[k] > 0);
    const tanam = st('tanam');
    await A.tugas({ teks: 'Tanam benih pertama', alat: 'seed', sasaran: () => pilihan, petunjuk: pegang('seed', 'Benih'), cek: () => st('tanam') > tanam && visualPlayer.actionTimer <= 0, beres: 'Benih tertanam!' });
    pilihan = terdekat(p => p.crop && !p.watered) || pilihan;
    A.hadap('robin', 'raka');
    await A.bicara('robin', 'Terakhir, siram. Kakekmu selalu bilang, tanaman itu minum dulu baru bekerja.');
    await A.tugas({ teks: 'Siram tanamanmu', alat: 'water', sasaran: () => pilihan, petunjuk: pegang('water', 'Siram'), cek: () => Object.values(petak()).some(p => p.crop && p.watered) && visualPlayer.actionTimer <= 0, beres: 'Selesai! Besok ia mulai tumbuh.' });

    // Rafly lewat dan ikut menyapa
    A.masuk('rafly', 22, 17, 'left');
    A.lihat('rafly', 1.25);
    const datang = A.jalan('rafly', Math.min(13, Math.round(visualPlayer.x) + 3), 20);
    await A.bicara('rafly', 'Woi! Itu beneran Raka?!');
    await datang;
    A.hadap('raka', 'rafly'); A.hadap('rafly', 'raka'); A.hadap('robin', 'rafly');
    await A.bicara('raka', 'Rafly! Kamu masih bau kandang!');
    A.pose('rafly', 'tawar', 3);
    await A.bicara('rafly', 'Haha! Itu bau rezeki. Kandang Kakekmu kosong, kan? Kalau mau anak ayam, cari aku di Desa.');
    A.lihat('robin', 1.3);
    A.hadap('robin', 'raka'); A.hadap('raka', 'robin');
    await A.bicara('robin', 'Panennya nanti masukkan ke kotak setoran di depan rumah. Uangnya cair besok pagi.');
    if (!ulang) { A.pose('robin', 'pikul', 2.5); await A.bicara('robin', 'Ini, sedikit benih bayam buat modal. Jangan ditolak!'); }
    await A.bicara('raka', 'Terima kasih, Bin. Aku kira aku bakal sendirian di sini.');
    await A.bicara('robin', 'Sendirian? Di desa ini? Susah, Ka.');
    A.lihat('robin', 1.1);
    await Promise.all([A.jalan('robin', 2, 17), A.jalan('rafly', 20, 17)]);
  },
  akhir({ ulang }) {
    if (ulang || state.sudahSambut) return;
    state.sudahSambut = true;
    state.inventory.seeds.bayam += 2;
    state.npcs.robin.hearts = Math.min(5, state.npcs.robin.hearts + 1);
    setTimeout(() => showToast('+2 benih bayam, dan keakraban dengan Robin naik 1 hati!'), 200);
  }
};
