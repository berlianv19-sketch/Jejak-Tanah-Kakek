// ==========================================
// KELUARGA RAKA: lamaran di Coban Rais, pernikahan di Tanah Kakek, dan anak yang tumbuh dari bayi
// Gambarnya ada di aset_keluarga.js. Ceritanya tersimpan di state.keluarga.
// ==========================================
window.KELUARGA = (function () {
  const K = state.keluarga = state.keluarga || {}, I = () => state.npcs.inara, t0 = () => performance.now() / 1000;
  const kv = () => document.getElementById('gameCanvas').getContext('2d');
  const HARGA = 100000, CINCIN = 150000;
  // simpanan lama: sudah menikah sebelum ada pesta
  if (I() && I().married && !K.nikah) K.nikah = state.day;

  // ---------- Baju pengantin dipakai selama pesta saja ----------
  const asli = {};
  function gantiBaju(pakai) {
    for (const id of ['raka', 'inara']) {
      if (pakai && !asli[id]) { asli[id] = ANIM[id]; ANIM[id] = Object.assign({}, asli[id], GB.NIKAH[id], { wave: GB.NIKAH[id].idle.down, pose: {} }); }
      if (!pakai && asli[id]) { ANIM[id] = asli[id]; delete asli[id]; }
    }
  }
  const kelopak = (banyak = 46) => { let t = 0; return (g, W, H, dt) => { t += dt; for (let i = 0; i < banyak; i++) { const a = (i * 0.618) % 1, x = ((a * W + Math.sin(t * 1.2 + i) * 30 + t * 14) % (W + 40) + W + 40) % (W + 40) - 20, y = ((i * 0.377) % 1 * H + t * (34 + i % 5 * 9)) % (H + 30) - 15; g.save(); g.translate(x, y); g.rotate(t * 1.5 + i); g.scale(1, 0.5 + 0.5 * Math.abs(Math.sin(t * 2 + i))); g.fillStyle = ['#f58aa8', '#fff3f0', '#e5485b', '#ffc9d6'][i % 4]; g.beginPath(); g.ellipse(0, 0, 6, 3.6, 0, 0, 7); g.fill(); g.restore(); } }; };

  // ---------- Lamaran ----------
  ADEGAN.DAFTAR.lamaran = {
    peta: 'coban_rais', mulai: [21, 9],
    async main(A, o) {
      if (!o.ulang) { state.minutes = Math.max(state.minutes, 16.4 * 60); state.weather = 'cerah'; }
      A.lagu('sendu');
      await KISAH_WARGA.jalankan(A, [
        { masuk: ['inara', 19, 8, 'left'] }, { lihat: ['inara', 1.35] }, { jeda: 0.5 }, { hadap: ['raka', 'inara'] },
        ['inara', 'Jauh juga ya, Mas. Kakiku pegal, tapi... lihat itu. Indah sekali.'],
        ['raka', 'Ayo ke panggung. Dari sana kelihatan semuanya.'],
        { iring: ['inara', 17, 8] },
        { ke: { teks: 'Ajak Inara ke panggung kayu', di: [17, 8] } },
        { f: async B => { await B.jalan('inara', 16, 7); B.hadap('inara', 'raka'); B.hadap('raka', 'inara'); B.lihat('inara', 1.5); } },
        ['raka', 'Inara, lihat ukiran di pagar ini. "A plus S". Itu Kakek dan Nenek. Mereka bertemu di sini.'],
        ['inara', 'Kakek Mas Raka? Beliau tidak pernah cerita...'],
        ['raka', 'Di kertasnya Kakek menulis, ia lupa jalan pulang sejak hari itu.'],
        ['raka', 'Aku kebalikannya. Aku pulang ke desa ini karena surat. Tapi yang membuatku betah... kamu.'],
        ['inara', 'Mas...'],
        { tekan: { teks: 'Keluarkan cincin dari saku', di: [16.5, 7.4], kali: 4, suara: 'pop', ket: 'Tangan Raka gemetar. Tekan AKSI.' } }
      ]);
      let cincin = true;
      A.benda((g, cx, cy) => (cincin ? [{ y: 99, draw() { const c = kv(), x = cx + visualPlayer.x * 48 + (state.player.dir === 'left' ? 0 : 48), y = cy + visualPlayer.y * 48 + 16 + Math.sin(t0() * 3) * 2; c.save(); c.globalCompositeOperation = 'lighter'; const q = c.createRadialGradient(x, y, 1, x, y, 26); q.addColorStop(0, 'rgba(255,236,150,.8)'); q.addColorStop(1, 'rgba(255,236,150,0)'); c.fillStyle = q; c.fillRect(x - 26, y - 26, 52, 52); c.restore(); c.strokeStyle = '#7a5412'; c.lineWidth = 5.5; c.beginPath(); c.arc(x, y + 3, 7, 0, 7); c.stroke(); c.strokeStyle = '#ffd84d'; c.lineWidth = 3; c.stroke(); c.fillStyle = '#dff6ff'; c.strokeStyle = '#4a7a9a'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x - 5, y - 6); c.lineTo(x + 5, y - 6); c.lineTo(x, y); c.closePath(); c.fill(); c.stroke(); } }] : []));
      await KISAH_WARGA.jalankan(A, [
        ['raka', o.nenek ? 'Ini cincin Nenek. Kakek menitipkannya pada gunung, untuk siapa pun yang lupa jalan pulang karena seseorang.' : 'Cincin ini sederhana. Tapi setiap butir keringat untuk membelinya jujur.'],
        ['raka', 'Inara, maukah kamu menua bersamaku di Tanah Kakek?']
      ]);
      A.pose('inara', 'wave', 2); A.layar(kelopak(30)); playSfx('coin');
      await KISAH_WARGA.jalankan(A, [
        ['inara', 'Kamera selalu kubawa ke mana-mana, Mas. Supaya tidak ada yang terlewat.'],
        ['inara', 'Tapi hari ini aku mau mengingatnya dengan mata sendiri. ...Iya. Aku mau.'],
        ['raka', 'Kamu bilang iya?!'], ['inara', 'Iya! Jangan teriak, tupainya kaget!']
      ]);
      cincin = false; A.lihat('inara', 1.1); await A.jeda(1);
    },
    akhir(o) {
      if (o.ulang || K.lamar || I().married) return;
      K.lamar = state.day;
      if (o.nenek) PETUALANGAN.G.cincin = false;
      playSfx('coin');
      antre(() => openModal('Inara menerima lamaran!', `💍 Pernikahannya tiga hari lagi, di halaman Tanah Kakek.\n\nSeluruh desa sudah tahu sebelum matahari terbenam. Kang Budi yang menyebarkannya.\n\n🎯 Hari pernikahan: hari ke-${state.day + 3}`, [], SPRITES.inara_photo));
    }
  };

  // ---------- Pernikahan ----------
  const TAMU = { sari: [18, 18], budi: [25, 16], robin: [19, 16], rafly: [17, 16], kanaya: [27, 18], indah: [28, 16], angel: [16, 18], zahra: [29, 18], hendra: [30, 16] };
  ADEGAN.DAFTAR.nikah = {
    peta: 'tanah_kakek', mulai: [13, 17],
    async main(A, o) {
      if (!o.ulang) { state.minutes = 16 * 60; state.weather = 'cerah'; }
      gantiBaju(true);
      const tamu = Object.keys(TAMU).filter(id => state.npcs[id] && ANIM[id]), lilin = [];
      for (const [gb, x, y, s] of [['pelaminan', 23, 15.9, 1], ['janur', 20.2, 16.1, 1], ['janur', 25.9, 16.1, 1], ['meja', 13.4, 19.3, 1], ['meja', 32.4, 19.3, 1]]) A.benda((g, cx, cy) => [{ y: y - 0.875, draw: () => { const c = kv(); if (gb === 'janur' && x > 23) { c.save(); c.translate((cx + x * 48) * 2, 0); c.scale(-1, 1); GB.gambar(c, gb, cx + x * 48, cy + y * 48, s); c.restore(); } else GB.gambar(c, gb, cx + x * 48, cy + y * 48, s); } }]);
      A.cahaya(() => [[23 * 48, 14.5 * 48, 260], [18 * 48, 16 * 48, 170], [28 * 48, 16 * 48, 170]]);
      tamu.forEach(id => A.masuk(id, ...TAMU[id], TAMU[id][0] < 23 ? 'right' : 'left'));
      A.lagu('rumah'); A.lihat('robin', 1.5);
      if (tamu.includes('robin')) await A.jalan('robin', 15, 17);
      await KISAH_WARGA.jalankan(A, [
        { hadap: ['raka', 'robin'] }, { hadap: ['robin', 'raka'] },
        ['robin', 'Ka. Blangkonmu miring.'], ['raka', 'Dari tadi sudah kubetulkan!'], ['robin', 'Miring ke sisi yang lain.'],
        { tekan: { teks: 'Betulkan blangkon', di: [14, 17], kali: 5, suara: 'pop', beres: 'Gagah!' } },
        ['robin', 'Kakekmu pasti menangis kalau lihat ini. Sudah sana. Jangan bikin dia menunggu.'],
        { iring: ['robin', ...TAMU.robin] },
        { ke: { teks: 'Berjalanlah ke pelaminan', di: [22, 17] } },
        { f: async B => { state.player.dir = 'right'; B.lagu('sendu'); B.masuk('inara', 36, 17, 'left'); B.lihat('inara', 1.5); tamu.forEach(id => B.hadap(id, 'inara')); await B.jalan('inara', 24, 17); B.hadap('inara', 'raka'); B.hadap('raka', 'inara'); B.lihat(23, 16.4, 1.9); } },
        ['raka', '...'], ['inara', 'Mas Raka, napas.'], ['raka', 'Oh. Iya. Lupa.'],
        ['budi', 'Dulu Kakekmu yang jadi saksi waktu saya menikahi Neng Sari. Hari ini giliran saya menggantikan beliau, Rak.'],
        ['budi', 'Bagaimana para saksi? Sah?'],
        { f: async B => { tamu.forEach(id => B.pose(id, 'wave', 3)); playSfx('coin'); } },
        ['rafly', 'SAAAH!'], ['kanaya', 'Sah! Aduh, maskaraku luntur...'],
        { tekan: { teks: 'Pasangkan cincin di jari Inara', di: [22.5, 17], kali: 3, suara: 'coin', beres: 'Resmi!' } },
        { f: async B => { B.layar(kelopak(70)); B.lagu('pesta'); tamu.forEach(id => { B.hadap(id, TAMU[id][0] < 23 ? 'right' : 'left'); B.pose(id, 'wave', 4); }); B.lihat(23, 16.6, 1.5); } },
        ['inara', 'Terima kasih sudah pulang ke desa ini, Mas.'], ['raka', 'Terima kasih sudah jadi alasanku tinggal.'],
        ['sari', 'Ayo makan! Tumpengnya keburu dingin!'],
        { kerja: { teks: 'Ambilkan makanan untuk tamu', titik: [[14, 19], [17, 18], [27, 18], [31, 18]], rupa: (c, x, y, sudah) => { c.font = '24px system-ui, "Noto Color Emoji"'; c.textAlign = 'center'; c.fillText(sudah ? '😋' : '🍛', x, y - 34 + Math.sin(t0() * 3 + x) * 3); }, beres: 'Semua kenyang!' } },
        ['sari', 'Pengantin prianya mana? Sini, sini! Mau difoto!'],
        { ke: { teks: 'Kembali ke sisi Inara', di: [23, 17] } },
        { f: async B => { B.hadap('raka', 'down'); B.hadap('inara', 'down'); tamu.forEach(id => B.hadap(id, 'down')); B.lihat(23, 16.8, 1.25); B.sembunyi(true); } },
        ['angel', 'Semua lihat ke kamera! Satu... dua... BAHAGIA!'],
        { f: async B => { let k = 1; B.layar((g, W, H, dt) => { k = Math.max(0, k - dt * 1.1); g.fillStyle = `rgba(255,255,255,${k})`; g.fillRect(0, 0, W, H); }); playSfx('coin'); await B.jeda(1.6); } }
      ]);
    },
    akhir(o) {
      gantiBaju(false);
      const lalu = () => { if (o.ulang) return; openModal('Keluarga Raka', 'Malam itu lampu di rumah Kakek menyala lebih lama dari biasanya.\n\n💞 Inara sekarang tinggal di rumah Kakek\n⚡ Stamina maksimal +20\n📖 Gambar pernikahan tersimpan di Album', [], SPRITES.inara_photo); };
      if (!o.ulang) {
        K.nikah = state.day; K.pesta = true; delete K.lamar;
        const n = I(); n.married = true; n.hearts = 5; n.map = 'interior_kakek'; n.x = 8; n.y = 4; delete n.asal;
        hitungStamina(); state.minutes = Math.max(state.minutes, 18.5 * 60);
        if (state.cerita) state.cerita.lihat[20] = true;
        catat('nikah'); saveGame();
      }
      antre(() => PEMBUKA.putar(lalu, [{ scene: 20 }]));
    }
  };
  NASKAH[20] = { nama: 'Hari bahagia', teks: () => ['Di bawah pohon apel yang sama, di tanah yang hampir hilang itu, Raka menggenggam tangan Inara.', ['INARA', '"Mas, menurutmu Kakek lihat tidak?"'], ['RAKA', '"Lihat. Dari tadi apelnya jatuh satu-satu. Itu caranya tepuk tangan."'], 'Dan untuk pertama kalinya, rumah Kakek punya dua nama di kotak suratnya.'] };

  // ---------- Anak ----------
  const umur = () => (K.anak ? state.day - K.anak.lahir : 0);
  const TAHAP = [[0, 'bayi', 'Bayi baru lahir'], [7, 'rangkak', 'Bayi merangkak'], [16, 'balita', 'Balita'], [30, 'kecil', 'Anak kecil']];
  const tahap = (u = umur()) => TAHAP.filter(t => u >= t[0]).pop()[1];
  const nama = () => K.anak.nama, cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const potretAnak = n => { const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = 156; g.fillStyle = '#ffe9c4'; g.fillRect(0, 0, 156, 156); const i = GB.ANAK[n]; if (i && i.naturalWidth) { const s = Math.min(146 / i.naturalWidth, 146 / i.naturalHeight); g.imageSmoothingQuality = 'high'; g.drawImage(i, 78 - i.naturalWidth * s / 2, 151 - i.naturalHeight * s, i.naturalWidth * s, i.naturalHeight * s); } return c; };
  const wajahKini = () => potretAnak({ bayi: 'keranjang', rangkak: 'boneka', balita: 'lari', kecil: 'kecil' }[tahap()]);
  const a = { map: null, x: 0, y: 0, dir: 'down', dist: 0, path: [], sisa: 1, pose: null, sampai: 0, jejak: [] };

  function tempatAnak() {
    if (!K.anak) return null;
    const j = state.minutes / 60;
    if (K.anak.ikut && tahap() !== 'bayi' && tahap() !== 'rangkak') return state.currentMap;
    return tahap() === 'kecil' && j >= 7 && j < 17.5 && state.weather !== 'hujan' ? 'tanah_kakek' : 'interior_kakek';
  }
  const bolehBerdiri = m => [...(m.utama || [])].map(k => k.split(',').map(Number)).filter(([x, y]) => x > 0 && y > 0 && x < m.width - 1 && y < m.height - 1);
  function taruh() {
    const m = getActiveMap();
    a.map = state.currentMap; a.path = []; a.jejak = []; a.sisa = 1.5; a.pose = null;
    if (K.anak.ikut && tahap() !== 'bayi' && tahap() !== 'rangkak') { a.x = visualPlayer.x; a.y = visualPlayer.y; return; }
    let tujuan = a.map === 'tanah_kakek' ? [17, 13] : m.dekat ? m.dekat('kasur') : [5, 5];
    const calon = bolehBerdiri(m).filter(([x, y]) => { const d = Math.hypot(x - tujuan[0], y - tujuan[1]); return d >= 1.4 && d < 5 && (!m.pintu || Math.hypot(x * 48 + 24 - m.pintu[0], y * 48 + 42 - m.pintu[1]) > 60); }).sort((p, q) => Math.hypot(p[0] - tujuan[0], p[1] - tujuan[1]) - Math.hypot(q[0] - tujuan[0], q[1] - tujuan[1]));
    const jauh = calon.filter(([x, y]) => [visualPlayer, I()].every(q => !q || Math.hypot(x - q.x, y - q.y) >= 1.4));
    // jangan di pojok buntu: harus ada jalan ke tempat Raka berdiri
    const px = Math.round(visualPlayer.x), py = Math.round(visualPlayer.y), nyambung = jauh.find(c => { const r = cariRute(c[0], c[1], px, py), q = r[r.length - 1] || c; return Math.hypot(q[0] - px, q[1] - py) < 1.1; });
    [a.x, a.y] = nyambung || jauh[0] || calon[1] || calon[0] || tujuan;
  }
  function gerak(dt) {
    const T = tahap(), dx = visualPlayer.x - a.x, dy = visualPlayer.y - a.y, d = Math.hypot(dx, dy);
    a.jalan = false;
    if (a.pose && performance.now() > a.sampai) a.pose = null;
    if (T === 'bayi' || a.pose) return;
    const laju = { rangkak: 0.7, balita: 1.3, kecil: 1.9 }[T];
    if (K.anak.ikut && T !== 'rangkak') {
      // mengikuti bekas langkah Raka, jadi tidak pernah menembus benda
      const q = a.jejak[a.jejak.length - 1];
      if (!q || Math.hypot(q[0] - visualPlayer.x, q[1] - visualPlayer.y) > 0.3) a.jejak.push([visualPlayer.x, visualPlayer.y]);
      if (d > 9) { a.x = visualPlayer.x; a.y = visualPlayer.y; a.jejak = []; return; }
      let langkah = (d > 2.6 ? 5.5 : 3.1) * dt;
      while (a.jejak.length > 3 && langkah > 0) {
        const [x, y] = a.jejak[0], ux = x - a.x, uy = y - a.y, l = Math.hypot(ux, uy);
        if (l <= langkah) { a.x = x; a.y = y; a.dist += l; langkah -= l; a.jejak.shift(); a.jalan = true; if (l < 0.001) a.jalan = false; continue; }
        a.x += ux / l * langkah; a.y += uy / l * langkah; a.dist += langkah; a.jalan = true;
        a.dir = Math.abs(ux) > Math.abs(uy) ? (ux > 0 ? 'right' : 'left') : uy > 0 ? 'down' : 'up';
        break;
      }
      if (!a.jalan && d < 2) a.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
      return;
    }
    if (a.path.length) {
      const [x, y] = a.path[0], ux = x - a.x, uy = y - a.y, l = Math.hypot(ux, uy), s = Math.min(l, laju * dt);
      if (l > 0.001) { a.x += ux / l * s; a.y += uy / l * s; a.dist += s; a.jalan = true; a.dir = Math.abs(ux) > Math.abs(uy) ? (ux > 0 ? 'right' : 'left') : uy > 0 ? 'down' : 'up'; }
      if (l - s < 0.01) a.path.shift();
      return;
    }
    a.sisa -= dt;
    if (a.sisa > 0) return;
    a.sisa = 2 + Math.random() * 5;
    if (Math.random() < 0.42) { const P = { rangkak: ['boneka', 'peti', 'berdiri'], balita: ['siram', 'tepuk'], kecil: ['lompat', 'wave', 'apel', 'gembor'] }[T]; a.pose = P[Math.floor(Math.random() * P.length)]; a.sampai = performance.now() + 2600 + Math.random() * 2600; return; }
    const m = getActiveMap(), calon = bolehBerdiri(m).filter(([x, y]) => Math.hypot(x - a.x, y - a.y) < (T === 'kecil' ? 6 : 3) && (a.map !== 'tanah_kakek' || (x > 9 && x < 24 && y > 9 && y < 18)) && (!m.pintu || Math.hypot(x * 48 + 24 - m.pintu[0], y * 48 + 42 - m.pintu[1]) > 60) && Math.hypot(x - visualPlayer.x, y - visualPlayer.y) > 0.9);
    if (calon.length) { const c = calon[Math.floor(Math.random() * calon.length)]; a.path = cariRute(Math.round(a.x), Math.round(a.y), ...c).slice(0, 7); }
  }
  const BESAR = p => p === 'wave' ? GB.ANAK_BESAR.wave : GB.ANAK_BESAR.pose[p === 'gembor' ? 'siram' : p];
  function gambarAnak(c, camX, camY, skala) {
    const T = tahap(), x = camX + a.x * 48 + 24, y = camY + a.y * 48 + 44, t = t0();
    if (T === 'kecil' && !a.pose) return drawActor(animFrame(GB.ANAK_BESAR, a.dir, a.jalan, a.dist * 1.25), camX + a.x * 48, camY + a.y * 48, skala);
    if (T === 'kecil' && BESAR(a.pose)) { const x0 = camX + a.x * 48, lompat = a.pose === 'lompat' ? Math.abs(Math.sin(t * 5)) * 9 : 0; return drawActor(BESAR(a.pose), x0, camY + a.y * 48 - lompat, skala); }
    const n = a.pose || { bayi: 'keranjang', rangkak: 'rangkak', balita: a.jalan && K.anak.ikut ? 'lari' : 'jalan', kecil: 'kecil' }[T], i = GB.ANAK[n];
    if (!i || !i.naturalWidth) return;
    const s = skala * 0.5 * (T === 'bayi' ? 0.82 : 0.86), w = i.naturalWidth * s, h = i.naturalHeight * s, balik = a.dir === 'left' && !a.pose && T !== 'bayi';
    c.save();
    c.fillStyle = 'rgba(0,0,0,.27)'; c.beginPath(); c.ellipse(x, y, w * 0.38, w * 0.11, 0, 0, 7); c.fill();
    c.translate(x, y + 2);
    if (a.jalan) { c.translate(0, -Math.abs(Math.sin(a.dist * 7)) * 3 * skala); c.rotate(Math.sin(a.dist * 7) * 0.05); }
    else if (T === 'bayi') c.rotate(Math.sin(t * 1.3) * 0.03);
    else if (a.pose === 'tepuk') c.translate(0, -Math.abs(Math.sin(t * 6)) * 5);
    if (balik) c.scale(-1, 1);
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    c.drawImage(i, -w / 2, -h, w, h);
    c.restore();
    if (T === 'bayi') { c.fillStyle = 'rgba(70,80,120,.75)'; c.font = 'bold 13px monospace'; c.textAlign = 'center'; const f = (t * 0.4) % 1; c.globalAlpha = 1 - f; c.fillText('z', x + 20 + f * 12, y - h - 2 - f * 20); c.globalAlpha = 1; }
  }

  const sayang = (n, pesan, pose = { rangkak: 'berdiri', balita: 'tepuk', kecil: 'lompat' }[tahap()]) => { K.anak.sayang += n; a.pose = tahap() === 'bayi' ? null : pose; a.sampai = performance.now() + 2600; a.path = []; playSfx('coin'); spawnFloatingText(a.x, a.y - 1, `+${n} 💛`, '#fde047'); showToast(pesan); saveGame(); };
  function menuAnak() {
    const T = tahap(), A = K.anak, sudah = k => A.hari === state.day && (A.sudah || {})[k], tandai = k => { if (A.hari !== state.day) { A.hari = state.day; A.sudah = {}; } A.sudah[k] = true; };
    const p = [], aksi = (k, teks, fn) => p.push({ text: sudah(k) ? `✔ ${teks}` : teks, action: () => { closeModal(); if (sudah(k)) return showToast(`${nama()} sudah puas untuk hari ini.`); fn(); } });
    aksi('main', { bayi: '🤱 Timang sebentar', rangkak: '🧸 Bermain boneka', balita: '🙈 Bermain cilukba', kecil: '🏃 Bermain kejar-kejaran' }[T], () => { tandai('main'); advanceTime(20); sayang(1, { bayi: `${nama()} menguap kecil, lalu tidur lagi.`, rangkak: `${nama()} tertawa sampai cegukan.`, balita: `"Agi! Agi!" ${nama()} minta diulang terus.`, kecil: `${nama()} menang. Raka pura-pura kalah. Sedikit.` }[T]); });
    if (T !== 'bayi') {
      const makan = ['apel', 'stroberi', 'telur', 'susu', 'pai', 'dadar', 'sop', 'madu'].filter(b => punyaBarang(b) > 0);
      aksi('makan', `🍽️ Suapi makanan${makan.length ? ` (${namaBarang(makan[0]).toLowerCase()})` : ' (belum ada bahannya)'}`, () => { if (!makan.length) return showToast('Anak-anak suka apel, stroberi, telur, susu, atau pai.'); tandai('makan'); kurangiBarang(makan[0]); sayang(['pai', 'madu', 'sop'].includes(makan[0]) ? 2 : 1, `${nama()} makan lahap, sampai pipinya belepotan.`, 'makan'); });
    }
    if (state.minutes >= 18 * 60) aksi('dongeng', '📖 Ceritakan kisah Kakek', () => { tandai('dongeng'); advanceTime(30); sayang(1, `${nama()} tertidur tepat sebelum bagian Campuran ke-7.`, 'tepuk'); });
    if (T === 'balita' || T === 'kecil') p.push({ text: A.ikut ? '🏠 Tunggu di rumah, ya' : '🤝 Ayo ikut Ayah', action: () => { closeModal(); A.ikut = !A.ikut; a.map = null; showToast(A.ikut ? `${nama()} menggenggam jari Raka. Siap berangkat!` : `${nama()} melambaikan tangan.`); saveGame(); } });
    if (T === 'kecil') aksi('tanam', '🌱 Ajari menanam (-10 ⚡)', () => { if (!consumeStamina(10)) return; tandai('tanam'); A.tanam = (A.tanam || 0) + 1; advanceTime(30); sayang(2, `${nama()} menanam sendiri. Lurusnya lumayan!`, 'tanam'); });
    const bantu = A.sayang >= 25 && T === 'kecil' ? 'Ia menyiram 8 petak kebun tiap pagi.' : A.sayang >= 12 ? 'Ia suka menyelipkan hadiah kecil di tas Raka.' : 'Habiskan waktu bersamanya setiap hari.';
    openModal(nama(), `${TAHAP.find(t => t[1] === T)[2]}, ${umur()} hari\n💛 Kasih sayang: ${A.sayang}\n${bantu}`, p, wajahKini());
  }

  function lahir() {
    playSfx('coin');
    tanyaNama('Selamat datang, Nak', 'Subuh itu, di rumah kayu yang sama tempat Kakek menulis suratnya, terdengar tangis kecil.\n\nInara lelah, tapi tersenyum. Anak laki-laki.\n\nSiapa namanya?', 'Arya', potretAnak('keranjang'), n => {
      K.anak = { nama: n, lahir: state.day, sayang: 0 };
      a.map = null;
      catat('anak'); saveGame();
      openModal(n, `"${n}," bisik Raka.\n\nInara mengulangnya pelan, seperti mencicipi sesuatu yang manis.\n\n👶 ${n} tidur di keranjang rotan di dalam rumah. Temui dan ajak bermain setiap hari, dan ia akan tumbuh besar.`, [], potretAnak('keranjang'));
    });
  }
  const TUMBUH = {
    rangkak: ['rangkak', () => `${nama()} sudah bisa merangkak! Inara menutup semua laci. Ia membuka laci pertama lima menit kemudian.`],
    balita: ['jalan', () => `Langkah pertama! Dari Inara ke Raka, empat langkah, lalu jatuh, lalu tertawa.\n\nSekarang ${nama()} bisa ikut Raka berjalan-jalan.`],
    kecil: ['kecil', () => `${nama()} memakai jaket biru dan topi jerami kecil, persis ayahnya.\n\n"Yah, aku mau ke kebun!"\n\n🌱 ${nama()} bermain di Tanah Kakek setiap siang, dan bisa diajari menanam.`]
  };

  document.addEventListener('DOMContentLoaded', () => {
    // anak ikut digambar di semua peta
    const pasang = id => {
      const m = MAPS_REGISTRY[id]; if (!m || m.adaAnak) return;
      m.adaAnak = true;
      let dulu = performance.now();
      const aktor = m.actors, sapa = m.sapa;
      m.actors = function (camX, camY, jeda) {
        const d = aktor ? aktor.call(m, camX, camY, jeda) : [], kini = performance.now(), dt = jeda ? 0 : Math.min(0.05, (kini - dulu) / 1000);
        dulu = kini;
        if (!K.anak || ADEGAN.aktif() || tempatAnak() !== id || state.currentMap !== id || !m.utama) { if (a.map === id) a.map = null; return d; }
        if (a.map !== id) taruh();
        gerak(dt);
        if (!(K.anak.ikut && NAIK.aktif())) d.push({ y: a.y, draw: () => gambarAnak(kv(), camX, camY, m.actorScale || 1) });
        return d;
      };
      m.sapa = tepat => {
        if (K.anak && a.map === id && tempatAnak() === id && !ADEGAN.aktif() && !(K.anak.ikut && NAIK.aktif())) {
          const dx = a.x - visualPlayer.x, dy = a.y - visualPlayer.y, [fx, fy] = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[state.player.dir], l = Math.hypot(dx, dy);
          if (l < (tepat ? 1.35 : 1.5) && (!tepat || dx * fx + dy * fy > l * 0.55)) { playSfx('pop'); menuAnak(); return true; }
        }
        return sapa ? sapa.call(m, tepat) : false;
      };
    };
    setTimeout(() => Object.keys(MAPS_REGISTRY).forEach(pasang), 0);
    const ulangRumah = window.pasangRumah;
    window.pasangRumah = () => { ulangRumah(); pasang('interior_kakek'); a.map = null; };

    // dialog Inara: lamaran baru menggantikan tombol lama
    const buka = window.openModal;
    window.openModal = (judul, teks, pilihan = [], potret = null, h = null) => {
      if (/^Inara/.test(judul || '') && Array.isArray(pilihan) && !ADEGAN.aktif()) {
        const n = I();
        if (pilihan.some(p => /Lamar Inara/.test(p.text))) {
          pilihan = pilihan.filter(p => !/Lamar Inara/.test(p.text));
          if (K.lamar) { teks = `"Tinggal ${Math.max(0, K.lamar + 3 - state.day)} hari lagi, Mas. Aku deg-degan!"`; if (state.day >= K.lamar + 3) pilihan = [{ text: '💒 Mulai hari pernikahan', action: mulaiNikah }, ...pilihan]; }
          else pilihan = [{ text: '💍 Ajak Inara ke air terjun Coban Rais', action: ajak }, ...pilihan];
        } else if (n.married && !K.pesta && pilihan.some(p => /Mengobrol/.test(p.text))) pilihan = [...pilihan, { text: '💒 Rayakan pesta pernikahan bersama warga', action: () => mulaiNikah() }];
      }
      buka(judul, teks, pilihan, potret, h);
    };
    const ajak = () => {
      const nenek = !!PETUALANGAN.G.cincin;
      openModal('Sebuah cincin', `Raka ingin melamar Inara di tempat Kakek dulu bertemu Nenek.\n\n💰 Mahar ${rupiah(HARGA)}${nenek ? '\n💍 Cincin Nenek sudah ada di saku Raka.' : `\n💍 Belum punya cincin. Beli seharga ${rupiah(CINCIN)}, atau cari peti Kakek di gua Coban Rais.`}`, [
        { text: nenek ? '💍 Berangkat dengan cincin Nenek' : `💍 Beli cincin lalu berangkat (${rupiah(HARGA + CINCIN)})`, action: () => {
          const biaya = HARGA + (nenek ? 0 : CINCIN);
          closeModal();
          if (state.money < biaya) return showToast(`Tabungan belum cukup. Butuh ${rupiah(biaya)}.`);
          state.money -= biaya; updateHUD(); NAIK.turun && NAIK.turun();
          ADEGAN.mulai('lamaran', { nenek });
        } }, { text: '↩ Belum sekarang', action: () => closeModal() }], ikon('kecubung'));
    };
    const mulaiNikah = () => { closeModal(); NAIK.turun && NAIK.turun(); ADEGAN.mulai('nikah', {}); };
    const pagiNikah = () => antre(() => openModal('Hari Pernikahan!', 'Sejak subuh halaman Tanah Kakek sudah ramai. Janur dipasang, tumpeng dikukus, dan Rafly salah memakai blangkon.', [{ text: '💒 Mulai acara pernikahan', action: mulaiNikah }, { text: '⏳ Nanti, bicara dulu dengan Inara', action: () => closeModal() }], SPRITES.inara_photo));

    const tidur = window.sleepNextDay;
    window.sleepNextDay = pingsan => {
      const dulu = K.anak && tahap();
      tidur(pingsan);
      if (K.lamar && state.day >= K.lamar + 3) pagiNikah();
      const n = K.nikah ? state.day - K.nikah : 0;
      if (I() && I().married && !K.anak) {
        if (n >= 6 && !K.hamil) { K.hamil = state.day; antre(() => openModal('Inara (Istri Raka)', '"Mas... jangan kaget, ya. Kopinya taruh dulu."\n\n"Kita akan bertiga."\n\n👶 Kelahiran diperkirakan 7 hari lagi.', [], SPRITES.inara_photo)); }
        else if (K.hamil && state.day >= K.hamil + 7) antre(lahir);
      }
      if (K.anak) {
        const kini = tahap();
        if (dulu && kini !== dulu && TUMBUH[kini]) antre(() => { playSfx('coin'); openModal(`${nama()} bertambah besar!`, TUMBUH[kini][1](), [], potretAnak(TUMBUH[kini][0])); });
        else if (umur() > 0 && umur() % 28 === 0) antre(() => { K.anak.sayang += 3; openModal(`Selamat ulang tahun, ${nama()}!`, `Kue apel kecil, satu lilin, dan seluruh desa yang datang tanpa diundang.\n\n💛 Kasih sayang +3`, [], potretAnak('senang')); });
        if (K.anak.sayang >= 12 && state.day % 3 === 0) { const h = ['stroberi', 'anggrek', 'jamur', 'apel'][state.day % 4]; state.inventory.crops[h] = (state.inventory.crops[h] || 0) + 1; setTimeout(() => showToast(`💛 ${nama()} menyelipkan 1 ${namaBarang(h).toLowerCase()} ke tas Raka.`), 9000); }
        if (K.anak.sayang >= 25 && kini === 'kecil') Object.values(state.farmPlots).filter(p => p.crop && !p.watered).slice(0, 8).forEach(p => { p.watered = true; });
        if (K.anak.sayang >= 40 && kini === 'kecil' && !K.anak.surat) { K.anak.surat = true; antre(() => openModal(`Surat dari ${nama()}`, `Tulisannya miring, hurufnya besar-besar:\n\n"AYAH. KALAU AKU BESAR AKU MAU JAGA POHONNYA. AYAH JANGAN SEDIH LAGI YA. ${nama().toUpperCase()}."\n\nRaka menyimpannya di laci yang sama dengan surat Kakek.`, [], potretAnak('tanam'))); }
      }
      saveGame(); updateHUD();
    };
    const tab = TAB_MENU.warga.isi;
    TAB_MENU.warga.isi = w => {
      tab(w);
      if (!I() || !(I().married || K.lamar)) return;
      w.appendChild(elemen('h4', '', '👨‍👩‍👦 Keluarga Raka'));
      if (K.lamar) w.appendChild(elemen('div', 'mu-kartu', `💍 Pernikahan pada hari ke-${K.lamar + 3}.`));
      if (K.anak) w.appendChild(elemen('div', 'mu-kartu', null, wajahKini(), elemen('div', '', null, elemen('b', '', nama()), elemen('small', '', `${TAHAP.find(t => t[1] === tahap())[2]}, ${umur()} hari`), elemen('small', '', `💛 Kasih sayang: ${K.anak.sayang}`))));
      else if (K.hamil) w.appendChild(elemen('div', 'mu-kartu', `👶 Kelahiran sekitar ${Math.max(0, K.hamil + 7 - state.day)} hari lagi.`));
      if (K.pesta) w.appendChild(tombolMenu('▶ Kenang hari pernikahan', () => { if (ADEGAN.aktif()) return; tutupMenu(); ADEGAN.mulai('nikah', { ulang: true }); }, 'coklat'));
    };
    PRESTASI.push(['💒', 'Dua Nama di Kotak Surat', 'Menikah dengan Inara', 1, () => (I() && I().married ? 1 : 0)], ['👶', 'Ayah Raka', 'Besarkan anak sampai bisa ikut ke kebun', 30, () => umur()]);
  });
  return { K, umur, tahap, a, menuAnak, lahir, gantiBaju, potretAnak };
})();
