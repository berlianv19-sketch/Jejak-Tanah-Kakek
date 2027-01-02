// ==========================================
// ADEGAN PENUTUP: meracik Campuran ke-7 bersama warga, dan pesta malam di depan Tanah Kakek
// Mesin adegannya ada di adegan.js, jadwalnya di cerita.js.
// ==========================================
(function () {
  const T = 48, kv = () => document.getElementById('gameCanvas').getContext('2d');
  const jarak = (x, y) => Math.hypot(visualPlayer.x - x, visualPlayer.y - y);
  const acak = n => { const s = Math.sin(n * 127.1) * 43758.5; return s - Math.floor(s); };
  const mulus = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
  const det = () => performance.now() / 1000;
  const oval = (g, x, y, a, b, isi, garis, tebal = 2.5) => { g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); if (isi) { g.fillStyle = isi; g.fill(); } if (garis) { g.strokeStyle = garis; g.lineWidth = tebal; g.stroke(); } };
  const emoji = (g, e, x, y, s) => { g.save(); g.font = `${s}px system-ui, "Noto Color Emoji", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 4; g.fillText(e, x, y); g.restore(); };

  // jam dan cuaca dikembalikan setelah adegan
  const simpanWaktu = o => { if (o.jam == null) { o.jam = state.minutes; o.cuaca = state.weather; } };
  const pulihkan = o => { if (o.jam != null) { state.minutes = o.ulang ? o.jam : 6 * 60; state.weather = o.cuaca; } updateHUD(); };

  // ==========================================
  // Meracik Campuran ke-7
  // ==========================================
  const GENTONG = [22, 17], LAHAN = [24, 17];
  const PEMBAWA = ['robin', 'rafly', 'sari', 'kanaya', 'indah', 'inara'];
  const TEMPAT = { robin: [19, 16, 'down'], rafly: [18, 18, 'right'], sari: [26, 16, 'down'], kanaya: [26, 18, 'left'], indah: [21, 19, 'right'], inara: [23, 19, 'left'], budi: [28, 17, 'left'], zahra: [16, 17, 'right'] };
  const WARNA = ['#6f8fa8', '#4a4038', '#5a4026', '#8a7350', '#a08a64', '#8c6a34', '#a5582e', '#5a3317'];
  const KATA = {
    robin: 'Sekamnya kubakar sendiri semalam. Hitam semua, termasuk mukaku.',
    rafly: 'Ini sudah didiamkan 40 hari. Wanginya... ya, lumayan.',
    sari: 'Air cucian beras dari warung. Kakekmu dulu mengambilnya tiap subuh.',
    kanaya: 'Kulit telurnya sudah sehalus tepung. Sekarang bayarannya bukan permen lagi, ya!',
    indah: 'Daun dan bunga gugur dari Selecta. Tidak ada satu pun yang kupetik.',
    inara: 'Tujuh hari, Mas! Dengar, masih berbuih!'
  };

  function gentong(g, x, y, warna, aduk, kilau) {
    const t = det();
    oval(g, x, y + 21, 50, 15, 'rgba(0,0,0,.3)');
    g.lineJoin = 'round';
    g.beginPath(); g.moveTo(x - 38, y - 24); g.quadraticCurveTo(x - 50, y, x - 36, y + 20); g.quadraticCurveTo(x, y + 34, x + 36, y + 20); g.quadraticCurveTo(x + 50, y, x + 38, y - 24); g.closePath();
    const k = g.createLinearGradient(x - 46, 0, x + 46, 0); k.addColorStop(0, '#6b3f1d'); k.addColorStop(0.35, '#b97a41'); k.addColorStop(0.65, '#9a6030'); k.addColorStop(1, '#5a3317');
    g.fillStyle = k; g.fill(); g.strokeStyle = '#2b160a'; g.lineWidth = 3; g.stroke();
    g.strokeStyle = 'rgba(43,22,10,.4)'; g.lineWidth = 2;
    for (const a of [-24, -9, 9, 24]) { g.beginPath(); g.moveTo(x + a, y - 14); g.quadraticCurveTo(x + a * 1.22, y + 6, x + a * 0.95, y + 25); g.stroke(); }
    for (const b of [-5, 13]) { g.strokeStyle = '#3d4247'; g.lineWidth = 6; g.beginPath(); g.moveTo(x - 44, y + b - 4); g.quadraticCurveTo(x, y + b + 15, x + 44, y + b - 4); g.stroke(); g.strokeStyle = '#8b939a'; g.lineWidth = 2; g.stroke(); }
    oval(g, x, y - 25, 40, 16, '#8d5a2c', '#2b160a', 3);
    oval(g, x, y - 23, 33, 12, warna, '#2b160a', 2);
    g.save(); g.beginPath(); g.ellipse(x, y - 23, 32, 11, 0, 0, 7); g.clip();
    g.strokeStyle = 'rgba(255,240,205,.4)'; g.lineWidth = 2.5;
    for (let i = 0; i < 3; i++) { const p = aduk * 5 + i * 2.1; g.beginPath(); g.ellipse(x, y - 23, 8 + i * 9, 3 + i * 3.2, 0, p, p + 2.2); g.stroke(); }
    for (let i = 0; i < 6; i++) { const q = (t * 0.7 + acak(i)) % 1; oval(g, x + (acak(i + 9) - 0.5) * 50, y - 23 + (acak(i + 20) - 0.5) * 14, 3.5 * q, 2.6 * q, `rgba(255,248,225,${0.6 * (1 - q)})`); }
    g.restore();
    // pengaduk
    const a = aduk * 5, px = x + Math.cos(a) * 19, py = y - 23 + Math.sin(a) * 7;
    g.lineCap = 'round'; g.strokeStyle = '#2b160a'; g.lineWidth = 9; g.beginPath(); g.moveTo(px, py); g.lineTo(x + Math.cos(a) * 9 + 8, y - 74); g.stroke(); g.strokeStyle = '#d9a866'; g.lineWidth = 5; g.stroke();
    if (kilau > 0) {
      g.globalCompositeOperation = 'lighter';
      const c = g.createRadialGradient(x, y - 24, 4, x, y - 24, 120); c.addColorStop(0, `rgba(190,255,120,${0.3 * kilau})`); c.addColorStop(1, 'rgba(190,255,120,0)');
      g.fillStyle = c; g.fillRect(x - 120, y - 144, 240, 240);
      for (let i = 0; i < 16; i++) { const q = (t * 0.5 + acak(i + 40)) % 1; oval(g, x + (acak(i + 60) - 0.5) * 90 + Math.sin(t * 2 + i) * 6, y - 26 - q * 95, 2.6, 2.6, `rgba(220,255,150,${(1 - q) * kilau})`); }
      g.globalCompositeOperation = 'source-over';
    }
  }
  // tanah mati yang menghijau; n: 0 sampai 1
  function tanahMati(g, x, y, n) {
    oval(g, x, y + 4, 37, 18, n > 0 ? '#4a2c16' : '#a39478', '#5d4a33', 2.5);
    if (n < 0.25) { g.strokeStyle = `rgba(74,60,42,${0.85 * (1 - n * 4)})`; g.lineWidth = 1.8; for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.3; g.beginPath(); g.moveTo(x, y + 3); g.lineTo(x + Math.cos(a) * 16, y + 4 + Math.sin(a) * 6); g.lineTo(x + Math.cos(a + 0.25) * 30, y + 4 + Math.sin(a + 0.25) * 13); g.stroke(); } }
    const s = mulus(n * 1.15);
    if (!s) return;
    const u = Math.sin(det() * 1.8) * 2 * s;
    g.save(); g.translate(x, y + 5); g.scale(s, s); g.lineCap = 'round';
    g.strokeStyle = '#2b160a'; g.lineWidth = 9; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-4, -26, u, -54); g.stroke(); g.strokeStyle = '#8a5a2e'; g.lineWidth = 5; g.stroke();
    for (const [a, b, r] of [[-17, -50, 15], [17, -52, 15], [0, -66, 18], [-9, -38, 9], [11, -36, 9]]) { oval(g, a + u, b, r, r * 0.9, '#4f9a35', '#1f4717', 2.5); oval(g, a + u - r * 0.3, b - r * 0.35, r * 0.45, r * 0.35, 'rgba(190,235,120,.55)'); }
    if (n > 0.7) for (const [a, b] of [[-18, -54], [14, -60], [0, -72], [19, -46], [-4, -50]]) { for (let i = 0; i < 5; i++) oval(g, a + u + Math.cos(i * 1.26) * 3.6, b + Math.sin(i * 1.26) * 3.6, 2.7, 2.7, '#ffe3ec'); oval(g, a + u, b, 1.9, 1.9, '#f2b632'); }
    g.restore();
  }
  const BUNGA = Array.from({ length: 74 }, (_, i) => ({ x: 16.2 + acak(i) * 12, y: i % 3 ? 18 + acak(i + 200) * 1.5 : 15.15 + acak(i + 300) * 0.5, w: ['#f7d14a', '#f58aa8', '#ffffff', '#c58af0', '#f2804a'][i % 5], s: 0.8 + acak(i + 400) * 0.5 }));
  function bunga(g, x, y, warna, s) {
    g.save(); g.translate(x, y); g.scale(s, s); g.rotate(Math.sin(det() * 1.6 + x) * 0.07); g.lineCap = 'round';
    g.strokeStyle = '#2f6b22'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -12); g.moveTo(0, -3); g.lineTo(-5, -8); g.moveTo(0, -3); g.lineTo(5, -7); g.stroke();
    for (let i = 0; i < 5; i++) oval(g, Math.cos(i * 1.26) * 4, -14 + Math.sin(i * 1.26) * 4, 3.4, 3.4, warna, 'rgba(60,30,20,.45)', 0.9);
    oval(g, 0, -14, 2.2, 2.2, '#8a4b16'); g.restore();
  }

  ADEGAN.DAFTAR.racik = {
    peta: 'tanah_kakek', mulai: [20, 17],
    async main(A, opsi) {
      const R = CERITA.RESEP;
      let langkah = 0, bawa = null, aduk = 0, putar = 0, warna = WARNA[0], kilau = 0, subur = 0, percik = -9, salah = '';
      const diberi = {};
      simpanWaktu(opsi);
      state.minutes = 15.5 * 60; state.weather = 'cerah'; updateHUD();
      A.padat((x, y) => Math.hypot((x - GENTONG[0] * T - 24) / 1.1, y - GENTONG[1] * T - 38) < 32);
      for (const id in TEMPAT) A.masuk(id, ...TEMPAT[id]);
      A.benda((g, cx, cy) => {
        const c = kv(), L = [], titik = (x, y) => [cx + x * T + 24, cy + y * T + 24];
        L.push({ y: 0, draw() { tanahMati(c, ...titik(LAHAN[0], LAHAN[1] + 0.25), Math.min(subur, 0.001)); } });
        if (subur > 0) L.push({ y: LAHAN[1] + 0.05, draw() { tanahMati(c, ...titik(LAHAN[0], LAHAN[1] + 0.25), subur); } });
        L.push({ y: GENTONG[1] + 0.1, draw() { gentong(c, ...titik(GENTONG[0], GENTONG[1] + 0.15), warna, putar, kilau); } });
        PEMBAWA.forEach((id, i) => { const [x, y] = TEMPAT[id]; if (!diberi[id]) L.push({ y: y + 0.02, draw() { const p = titik(x, y); emoji(c, R[i].emoji, p[0], p[1] + 9 + Math.sin(det() * 3 + i) * 1.5, 21); } }); });
        if (bawa != null) L.push({ y: visualPlayer.y + 0.02, draw() { const p = titik(visualPlayer.x, visualPlayer.y); emoji(c, R[bawa].emoji, p[0], p[1] + (state.player.dir === 'up' ? -42 : 9), 23); } });
        const s = det() - percik;
        if (s < 0.7) L.push({ y: GENTONG[1] + 0.2, draw() { const p = titik(GENTONG[0], GENTONG[1] - 0.35); for (let i = 0; i < 12; i++) { const a = acak(i) * 6.28; oval(c, p[0] + Math.cos(a) * s * 75, p[1] - Math.sin(s / 0.7 * 3.1) * (20 + acak(i + 5) * 26) + s * 8, 3.6 * (1 - s), 3.6 * (1 - s), warna, 'rgba(0,0,0,.35)', 1); } } });
        if (subur > 0.3) BUNGA.forEach(b => { const n = mulus((subur - 0.3) * 2.6 - Math.hypot(b.x - LAHAN[0], b.y - LAHAN[1]) * 0.14); if (n > 0) L.push({ y: b.y - 0.9, draw() { bunga(c, cx + b.x * T, cy + b.y * T + 30, b.w, n * b.s); } }); });
        return L;
      });
      A.lihat(...GENTONG, 1.15);
      await A.jeda(0.6);
      await A.bicara('robin', 'Gentong Kakek sudah kami keluarkan. Semua bahan sudah ada di tangan masing-masing.');
      await A.bicara('raka', 'Urutannya ada di buku catatan. Aku bacakan, kita masukkan satu per satu.');

      for (; langkah < 6; langkah++) {
        const id = PEMBAWA[langkah], mulai = performance.now();
        // warga yang dihadapi Raka didahulukan kalau ia berdiri di antara dua orang
        const arah = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
        const nilai = q => { const [x, y] = TEMPAT[q], d = jarak(x, y), [a, b] = arah[state.player.dir]; return d - ((x - visualPlayer.x) * a + (y - visualPlayer.y) * b) / (d || 1) * 0.35 - (q === id ? 0.85 : 0); };
        const sisa = () => PEMBAWA.filter(q => !diberi[q] && jarak(...TEMPAT[q]) < 1.9).sort((a, b) => nilai(a) - nilai(b));
        salah = '';
        await A.tugas({
          teks: `Bahan ke-${langkah + 1}: siapa yang membawanya?`, dekat: 1.9, diam: true,
          sasaran: () => (sisa()[0] ? TEMPAT[sisa()[0]] : performance.now() - mulai > 9000 ? TEMPAT[id] : null),
          petunjuk: () => salah || `"${R[langkah].catatan}"`,
          aksi() { const q = sisa()[0]; if (!q) return; if (q === id) bawa = langkah; else { playSfx('hoe'); salah = `Itu ${R[PEMBAWA.indexOf(q)].bahan.toLowerCase()}, belum gilirannya. Kakek menulis: "${R[langkah].catatan}"`; } },
          cek: () => bawa != null
        });
        diberi[id] = true;
        A.hadap(id, 'raka'); A.hadap('raka', id);
        if (langkah % 2 === 0 || langkah === 5) await A.bicara(id, KATA[id]); else playSfx('pop');
        await A.tugas({
          teks: 'Tuangkan ke gentong', dekat: 1.9, diam: true, sasaran: () => GENTONG, titik: true, petunjuk: () => (jarak(...GENTONG) < 1.9 ? 'Tekan AKSI.' : `Bawa ${R[langkah].bahan.toLowerCase()} ke gentong.`),
          aksi() { bawa = null; percik = det(); warna = WARNA[langkah + 1]; playSfx('water'); },
          cek: () => bawa == null
        });
      }
      A.hadap('raka', 'inara');
      await A.bicara('inara', 'Enam sudah masuk. Yang ketujuh, Mas?');
      bawa = 6;
      await A.bicara('raka', 'Segenggam tanah dari bawah pohon apel. Tanah yang masih ingat caranya hidup.');
      await A.tugas({
        teks: 'Masukkan bahan ketujuh', dekat: 1.9, diam: true, titik: true, sasaran: () => GENTONG, petunjuk: () => (jarak(...GENTONG) < 1.9 ? 'Tekan AKSI.' : 'Kembalilah ke gentong.'),
        aksi() { bawa = null; percik = det(); warna = WARNA[7]; kilau = 0.35; playSfx('water'); }, cek: () => bawa == null
      });
      await A.bicara('budi', 'Aduk, Rak! Jangan berhenti sampai wanginya keluar!');
      let dulu = performance.now();
      await A.tugas({
        teks: 'Aduk campurannya!', dekat: 2, titik: true, beres: 'Campuran ke-7 jadi!', sasaran: () => GENTONG,
        petunjuk: () => (jarak(...GENTONG) < 2 ? `Tekan AKSI berulang-ulang. ${Math.round(Math.min(1, aduk) * 100)}%` : 'Mendekatlah ke gentong.'),
        aksi() { aduk += 0.075; playSfx(Math.round(aduk / 0.075) % 3 ? 'pop' : 'water'); },
        cek() { const k = performance.now(), d = Math.min(0.1, (k - dulu) / 1000); dulu = k; if (aduk < 1) aduk = Math.max(0, aduk - d * 0.035); const tuju = aduk * 13 * 0.35; putar += (tuju - putar) * Math.min(1, d * 7); kilau = 0.35 + Math.min(1, aduk) * 0.65; return aduk >= 1; }
      });
      A.hadap('kanaya', 'left');
      await A.bicara('kanaya', 'Wanginya... seperti habis hujan pertama.');
      await A.bicara('robin', 'Coba di petak itu. Sejak aku kecil, rumput pun tidak mau tumbuh di sana.');
      let disiram = 0;
      await A.tugas({
        teks: 'Siramkan ke tanah mati', dekat: 1.9, titik: true, diam: true, sasaran: () => LAHAN, petunjuk: () => (jarak(...LAHAN) < 1.9 ? 'Tekan AKSI.' : 'Bawa campurannya ke petak yang retak.'),
        aksi() { if (!disiram) { disiram = performance.now(); playSfx('water'); KERJA.mulai('siram', 40); } }, cek: () => disiram && performance.now() - disiram > 700
      });
      A.lihat(...LAHAN, 1.45);
      A.layar((g, VW, VH, dt) => { subur = Math.min(1, subur + dt * 0.19); });
      subur = 0.01;
      await A.jeda(1.6);
      await A.bicara('rafly', 'Eh... eh! Tanahnya bergerak!');
      A.lihat(...LAHAN, 1.05);
      await A.jeda(2.4);
      playSfx('coin');
      for (const id of ['indah', 'kanaya', 'zahra', 'budi']) A.pose(id, 'wave', 5);
      await A.bicara('sari', 'Ya Allah... Kakekmu harusnya melihat ini, Nak.');
      await A.bicara('raka', 'Beliau melihatnya, Neng. Beliau yang membagi resepnya ke kalian semua.');
      await A.bicara('budi', 'Tujuh potong untuk tujuh tangan. Supaya kita tidak ada yang jalan sendiri.');
      await A.jeda(0.8);
    },
    akhir(opsi) { pulihkan(opsi); if (!opsi.ulang) CERITA.lanjut('racik', opsi); }
  };

  // ==========================================
  // Pesta malam
  // ==========================================
  const API = [17.5, 17.3], MEJA = [26.5, 17.2];
  const TAMU = { robin: [17, 16, 'down'], rafly: [16, 18, 'right'], angel: [21, 16, 'down'], zahra: [23, 16, 'left'], budi: [25, 16, 'down'], sari: [27, 16, 'down'], kanaya: [19, 18, 'left'], indah: [24, 19, 'up'], inara: [26, 19, 'up'], hendra: [13, 17, 'right'] };
  const SAPA = {
    robin: 'Dulu kita main petak umpet di sini, Ka. Sekarang malah bikin pesta. Jangan pulang ke kota lagi, ya.',
    rafly: 'Kambingku titip salam. Serius! Dia makan rumput dari lahanmu, sekarang gemuknya minta ampun.',
    angel: 'Aku sudah memotret banyak tempat. Baru kali ini fotonya terasa seperti rumah.',
    zahra: 'Foto lama Kakekmu sudah kubingkai. Kupasang di dekat pintu, supaya beliau ikut pesta.',
    budi: 'Utang lama kami sudah lunas, Rak. Bukan pakai uang. Pakai malam seperti ini.',
    sari: 'Nasi liwetnya ambil sendiri, ya. Resep Kakekmu juga itu. Bedanya, yang ini boleh langsung disebar!',
    kanaya: 'Kuenya pakai apel kebunmu. Kalau kurang manis, itu salahmu. Hehe.',
    indah: 'Bunga Selecta tahun ini mekar lebih lama. Sepertinya kebun-kebun ikut senang.',
    inara: 'Gentongnya sudah kuisi apel lagi, Mas! Musim depan kita bikin yang lebih banyak!'
  };
  const LAMPU = []; // untaian lampu: dua baris di atas jalan
  for (const [x0, x1, y] of [[14.5, 19, 15.1], [19, 23.5, 15.1], [23.5, 28.5, 15.1]]) for (let i = 0; i <= 8; i++) LAMPU.push([x0 + (x1 - x0) * i / 8, y - 1.05 + Math.sin(i / 8 * Math.PI) * 0.5, i]);
  const TIANG = [14.5, 19, 23.5, 28.5], BOHLAM = ['#ffd75e', '#ff8a5c', '#9be36a', '#7fd0ff', '#ff9ccf'];

  function apiUnggun(g, x, y) {
    const t = det();
    oval(g, x, y + 12, 38, 14, 'rgba(0,0,0,.3)');
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28; oval(g, x + Math.cos(a) * 30, y + 9 + Math.sin(a) * 11, 8, 6, '#8b8f92', '#33373a', 2); }
    g.lineCap = 'round';
    for (const [a, b] of [[-20, 20], [20, -20]]) { g.strokeStyle = '#2b160a'; g.lineWidth = 11; g.beginPath(); g.moveTo(x + a, y + 12); g.lineTo(x + b * 0.7, y); g.stroke(); g.strokeStyle = '#8a5527'; g.lineWidth = 7; g.stroke(); }
    for (const [w, h, c, f] of [[20, 52, '#f0641e', 7], [14, 39, '#ffa52b', 9], [8, 24, '#fff0a0', 12]]) {
      const m = Math.sin(t * f) * 4, q = h * (1 + Math.sin(t * f * 1.3) * 0.1);
      g.fillStyle = c; g.beginPath(); g.moveTo(x - w, y + 4); g.bezierCurveTo(x - w * 1.1, y - q * 0.45, x - w * 0.2 + m, y - q * 0.55, x + m, y - q); g.bezierCurveTo(x + w * 0.35 + m, y - q * 0.55, x + w * 1.1, y - q * 0.4, x + w, y + 4); g.quadraticCurveTo(x, y + 13, x - w, y + 4); g.fill();
    }
    for (let i = 0; i < 9; i++) { const q = (t * 0.55 + acak(i)) % 1; oval(g, x + Math.sin(t * 2 + i * 2) * 13 + (acak(i + 7) - 0.5) * 18, y - 24 - q * 76, 1.9, 1.9, `rgba(255,190,80,${1 - q})`); }
  }
  function meja(g, x, y) {
    g.lineJoin = 'round';
    oval(g, x, y + 24, 78, 12, 'rgba(0,0,0,.28)');
    g.fillStyle = '#7a4a22'; g.strokeStyle = '#2b160a'; g.lineWidth = 2.5; for (const a of [-64, 56]) { g.fillRect(x + a, y + 2, 9, 22); g.strokeRect(x + a, y + 2, 9, 22); }
    g.beginPath(); g.roundRect(x - 74, y - 24, 148, 34, 5); g.fillStyle = '#c0392f'; g.fill(); g.stroke();
    g.beginPath(); g.moveTo(x - 74, y + 6); for (let i = 0; i < 8; i++) g.quadraticCurveTo(x - 74 + i * 18.5 + 9, y + 23, x - 74 + (i + 1) * 18.5, y + 6); g.closePath(); g.fillStyle = '#a62c26'; g.fill(); g.stroke();
    g.strokeStyle = 'rgba(255,230,190,.5)'; g.lineWidth = 2; g.strokeRect(x - 68, y - 19, 136, 23);
    // daun pisang dan hidangan
    g.fillStyle = '#4c9a3a'; g.strokeStyle = '#1f4717'; g.lineWidth = 2; g.beginPath(); g.ellipse(x - 2, y - 8, 46, 10, 0, 0, 7); g.fill(); g.stroke();
    [['🍚', -54, 23], ['🍗', -27, 20], ['🌽', -6, 20], ['🍲', 18, 23], ['🥧', 43, 21], ['🍎', 62, 15]].forEach(([e, a, s]) => emoji(g, e, x + a, y - 13, s));
  }

  ADEGAN.DAFTAR.pesta = {
    peta: 'tanah_kakek', mulai: [22, 17],
    async main(A, opsi) {
      const sudah = {}, letus = [];
      let kembang = false, lampion = 0, kilat = 0, foto = null, ambil = false, goyang = 0, tenang = false;
      simpanWaktu(opsi);
      state.minutes = 20 * 60; state.weather = 'cerah'; updateHUD();
      for (const id in TAMU) A.masuk(id, ...TAMU[id]);
      A.padat((x, y) => Math.hypot(x - API[0] * T - 24, (y - API[1] * T - 32) * 1.5) < 36 || (Math.abs(x - MEJA[0] * T - 24) < 76 && Math.abs(y - MEJA[1] * T - 26) < 20));
      A.lagu('pesta');
      A.cahaya(() => [[API[0] * T + 24, API[1] * T + 10, 210], [MEJA[0] * T + 24, MEJA[1] * T, 120], ...LAMPU.filter(l => l[2] === 2 || l[2] === 6).map(l => [l[0] * T + 24, l[1] * T + 40, 130])]);
      A.benda((g, cx, cy) => {
        const c = kv(), t = det();
        return [
          { y: API[1], draw() { apiUnggun(c, cx + API[0] * T + 24, cy + API[1] * T + 24); } },
          { y: MEJA[1], draw() { meja(c, cx + MEJA[0] * T + 24, cy + MEJA[1] * T + 24); } },
          { y: 15.35, draw() { // tiang dan untaian lampu
            for (const x of TIANG) { const X = cx + x * T + 24, Y = cy + 15.5 * T; c.fillStyle = '#7a4a22'; c.strokeStyle = '#2b160a'; c.lineWidth = 2; c.fillRect(X - 4, Y - 72, 8, 78); c.strokeRect(X - 4, Y - 72, 8, 78); }
            for (let k = 0; k < 3; k++) { c.strokeStyle = '#3a2a20'; c.lineWidth = 2; c.beginPath(); LAMPU.slice(k * 9, k * 9 + 9).forEach((l, i) => c[i ? 'lineTo' : 'moveTo'](cx + l[0] * T + 24, cy + l[1] * T + 8)); c.stroke(); }
            LAMPU.forEach((l, i) => { const X = cx + l[0] * T + 24, Y = cy + l[1] * T + 15 + Math.sin(t * 2 + i) * 1.2, w = BOHLAM[i % 5]; c.globalAlpha = 0.28 + 0.12 * Math.sin(t * 3 + i * 1.7); oval(c, X, Y, 13, 13, w); c.globalAlpha = 1; oval(c, X, Y, 5, 6.5, w, '#3a2a20', 1.5); oval(c, X - 1.5, Y - 2, 1.6, 2, 'rgba(255,255,255,.85)'); });
          } }
        ];
      });
      A.layar((g, VW, VH, dt, camX, camY, fit) => {
        // warga bergoyang dan melambai bergantian
        goyang -= dt;
        if (goyang < 0 && !tenang) { goyang = 0.7; const q = Object.keys(TAMU).filter(i => i !== 'hendra'); A.pose(q[Math.floor(Math.random() * q.length)], 'wave', 1.3); }
        // lampion terbang
        if (lampion) {
          const u = (performance.now() - lampion) / 1000;
          for (let i = 0; i < 16; i++) {
            const n = u - acak(i) * 5;
            if (n < 0) continue;
            const x = (camX + (15 + acak(i + 50) * 14) * T + Math.sin(n * 0.8 + i) * 14) * fit, y = (camY + (17.5 + acak(i + 70) * 2) * T - n * 44) * fit, s = fit * (0.9 + acak(i + 90) * 0.4);
            g.globalCompositeOperation = 'lighter'; const r = g.createRadialGradient(x, y, 1, x, y, 44 * s); r.addColorStop(0, 'rgba(255,170,70,.5)'); r.addColorStop(1, 'rgba(255,150,50,0)'); g.fillStyle = r; g.fillRect(x - 44 * s, y - 44 * s, 88 * s, 88 * s); g.globalCompositeOperation = 'source-over';
            g.beginPath(); g.moveTo(x - 8 * s, y + 11 * s); g.quadraticCurveTo(x - 15 * s, y - 10 * s, x - 7 * s, y - 14 * s); g.quadraticCurveTo(x, y - 18 * s, x + 7 * s, y - 14 * s); g.quadraticCurveTo(x + 15 * s, y - 10 * s, x + 8 * s, y + 11 * s); g.closePath();
            const w = g.createLinearGradient(0, y - 16 * s, 0, y + 11 * s); w.addColorStop(0, '#f59a3c'); w.addColorStop(1, '#ffe9a0'); g.fillStyle = w; g.fill(); g.strokeStyle = '#8a4516'; g.lineWidth = 1.5 * s; g.stroke();
          }
        }
        // kembang api
        if (kembang && letus.length < 7 && Math.random() < dt * 2.1) { letus.push({ x: VW * (0.1 + Math.random() * 0.8), y: VH * (0.14 + Math.random() * 0.34), t: 0, w: BOHLAM[Math.floor(Math.random() * 5)], n: 26 + Math.floor(Math.random() * 14), r: VH * (0.16 + Math.random() * 0.13) }); setTimeout(() => playSfx('hoe'), 650); }
        g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
        for (const l of letus) {
          l.t += dt;
          if (l.t < 0.65) { const q = l.t / 0.65; g.strokeStyle = 'rgba(255,225,160,.8)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(l.x, VH * 0.95 + (l.y - VH * 0.95) * q + 18); g.lineTo(l.x, VH * 0.95 + (l.y - VH * 0.95) * q); g.stroke(); continue; }
          const q = (l.t - 0.65) / 1.5, r = l.r * (1 - (1 - Math.min(1, q)) ** 3);
          g.globalAlpha = Math.max(0, 1 - q); g.strokeStyle = g.fillStyle = l.w; g.lineWidth = 2.6;
          for (let i = 0; i < l.n; i++) { const a = i / l.n * 6.283, k = i % 2 ? 1 : 0.62, X = l.x + Math.cos(a) * r * k, Y = l.y + Math.sin(a) * r * k + q * q * 26; g.beginPath(); g.moveTo(l.x + Math.cos(a) * r * k * 0.8, l.y + Math.sin(a) * r * k * 0.8 + q * q * 20); g.lineTo(X, Y); g.stroke(); }
          const c = g.createRadialGradient(l.x, l.y, 2, l.x, l.y, l.r * 1.5); c.addColorStop(0, l.w); c.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha *= 0.28; g.fillStyle = c; g.fillRect(l.x - l.r * 1.5, l.y - l.r * 1.5, l.r * 3, l.r * 3);
          g.globalAlpha = 1;
        }
        for (let i = letus.length; i--;) if (letus[i].t > 2.15) letus.splice(i, 1);
        g.globalCompositeOperation = 'source-over';
        // foto bersama
        if (ambil) {
          ambil = false;
          const k = g.canvas, sk = k.width / VW, w = 7.4 * T * fit, h = 4 * T * fit, x = (camX + 22.3 * T + 24) * fit - w / 2, y = (camY + 14.9 * T) * fit;
          const kx = Math.max(0, x), ky = Math.max(0, y), kw = Math.min(VW, x + w) - kx, kh = Math.min(VH, y + h) - ky;
          foto = document.createElement('canvas'); foto.width = Math.round(kw * sk); foto.height = Math.round(kh * sk);
          foto.getContext('2d').drawImage(k, kx * sk, ky * sk, kw * sk, kh * sk, 0, 0, foto.width, foto.height);
          foto.mulai = performance.now(); kilat = 1;
        }
        if (foto) {
          const u = mulus((performance.now() - foto.mulai) / 700), H = VH * 0.56, W = H * foto.width / foto.height;
          g.fillStyle = `rgba(10,6,14,${0.55 * u})`; g.fillRect(0, 0, VW, VH);
          g.save(); g.translate(VW / 2, VH * 0.49); g.rotate(-0.035); g.scale(0.7 + 0.3 * u, 0.7 + 0.3 * u); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 22;
          g.fillStyle = '#fffaf0'; g.fillRect(-W / 2 - 11, -H / 2 - 11, W + 22, H + 52); g.shadowBlur = 0;
          g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.filter = 'brightness(1.12) saturate(1.05)'; g.drawImage(foto, -W / 2, -H / 2, W, H); g.filter = 'none';
          g.fillStyle = '#4a2a14'; g.font = '700 18px "Trebuchet MS", system-ui, sans-serif'; g.textAlign = 'center'; g.fillText('Tanah Kakek, malam saat semua pulang', 0, H / 2 + 27); g.restore();
        }
        if (kilat > 0) { g.fillStyle = `rgba(255,255,255,${Math.min(1, kilat)})`; g.fillRect(0, 0, VW, VH); kilat -= dt * 1.5; }
      });

      A.lihat(...API, 1.05);
      await A.jeda(0.9);
      await A.bicara('robin', 'Nah, ini dia tuan rumahnya! Kukira ketiduran!');
      await A.bicara('sari', 'Makan dulu, Nak! Semua ini dari kebunmu dan kebun tetangga.');
      const ids = Object.keys(SAPA), perlu = 5;
      for (let n = 0; n < perlu; n++) {
        const dekatnya = () => ids.filter(i => !sudah[i]).sort((a, b) => jarak(...TAMU[a]) - jarak(...TAMU[b]))[0];
        let pilih = null;
        await A.tugas({
          teks: `Sapa warga di pesta (${n} dari ${perlu})`, dekat: 2.1, diam: true, titik: true, sasaran: () => TAMU[dekatnya()],
          petunjuk: () => (jarak(...TAMU[dekatnya()]) < 2.1 ? `Tekan AKSI untuk mengobrol dengan ${state.npcs[dekatnya()].name}.` : 'Hampiri siapa saja yang kamu mau.'),
          aksi() { pilih = dekatnya(); }, cek: () => !!pilih
        });
        sudah[pilih] = true;
        A.hadap(pilih, 'raka'); A.hadap('raka', pilih); A.lihat(pilih, 1.3);
        await A.bicara(pilih, SAPA[pilih]);
        if (pilih !== 'budi' && pilih !== 'sari') A.pose(pilih, 'wave', 1.6);
      }
      A.hadap('kanaya', 'raka');
      await A.bicara('kanaya', 'Eh... Pak Hendra dari tadi berdiri sendirian di ujung jalan.');
      let ajak = false;
      await A.tugas({ teks: 'Ajak Pak Hendra bergabung', dekat: 2, diam: true, titik: true, sasaran: () => TAMU.hendra, petunjuk: () => (jarak(...TAMU.hendra) < 2 ? 'Tekan AKSI.' : 'Ia berdiri di ujung jalan sebelah kiri.'), aksi() { ajak = true; }, cek: () => ajak });
      A.hadap('hendra', 'raka'); A.hadap('raka', 'hendra'); A.lihat('hendra', 1.35);
      A.pose('hendra', 'gugup', 8);
      await A.bicara('hendra', 'Saya hanya lewat. Saya tidak yakin mereka mau saya ada di sini.');
      await A.bicara('raka', 'Sekolah Bapak dibiayai dari tanah ini. Bapak juga warga sini.');
      A.jalan('sari', 15, 17).then(() => A.hadap('sari', 'hendra'), () => {});
      await A.jeda(0.4);
      await A.bicara('sari', 'Hendra! Piringmu sudah Neng siapkan dari tadi. Cepat, nanti dingin!');
      A.pose('hendra', 'dasi', 5);
      await A.bicara('hendra', '...Terima kasih, Neng. Sudah dua puluh tahun tidak ada yang memanggil saya begitu.');

      await A.bicara('angel', 'Semuanya kumpul! Mumpung lengkap, kita foto bersama!');
      // posisi foto: baris belakang dan baris depan
      const BARIS = { rafly: [19.3, 16], robin: [20.3, 16], budi: [21.3, 16], hendra: [22.3, 16], sari: [23.3, 16], angel: [24.3, 16], kanaya: [20.3, 17], inara: [21.3, 17], indah: [23.3, 17], zahra: [24.3, 17] };
      tenang = true;
      const kumpul = Promise.all(Object.entries(BARIS).map(async ([id, p]) => { await A.jalan(id, Math.round(p[0]), p[1]); await A.jalanLurus(id, ...p, 2.5); A.hadap(id, 'down'); }));
      kumpul.catch(() => {});
      await A.tugas({ teks: 'Berdiri di tengah untuk foto bersama', titik: true, diam: true, sasaran: () => [22.3, 17], petunjuk: () => 'Ikuti panah kuning.', cek: () => jarak(22.3, 17) < 0.75 });
      visualPlayer.x = 22.3; visualPlayer.y = 17; state.player.x = 22; state.player.y = 17; state.player.dir = 'down';
      A.lihat(22.3, 16.6, 1.5);
      A.sembunyi(true); // berkumpul rapat, namanya bertumpuk
      await kumpul;
      await A.bicara('angel', 'Lihat ke kamera! Satu... dua...');
      for (const id of ['robin', 'angel', 'zahra', 'indah', 'inara', 'sari', 'budi']) A.pose(id, 'wave', 3);
      A.pose('hendra', 'dasi', 3);
      await A.bicara('inara', 'APEEEL!');
      await A.jeda(0.25);
      ambil = true; playSfx('coin');
      await A.jeda(4.2);
      foto = null; tenang = false;

      A.lihat(22.3, 16.6, 1.0);
      await A.bicara('rafly', 'Lihat ke atas! Kembang apinya kunyalakan!');
      kembang = true; lampion = performance.now();
      await A.jeda(4);
      A.hadap('hendra', 'raka'); A.hadap('raka', 'up');
      await A.bicara('hendra', 'Besok saya mau meminjam cangkul, Mas Raka. Kebun ayah saya sudah terlalu lama menunggu.');
      await A.bicara('raka', 'Besok pagi, Pak. Kita semua ikut.');
      state.player.dir = 'down';
      await A.jeda(1.5);
      await A.bicara('raka', 'Kek... tanahnya sudah hidup lagi. Orang-orangnya juga.');
      await A.jeda(5);
    },
    akhir(opsi) { pulihkan(opsi); if (!opsi.ulang) CERITA.lanjut('pesta', opsi); }
  };
})();
