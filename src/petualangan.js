// ==========================================
// PETUALANGAN GUNUNG: hasil hutan, jejak Kakek muda, teka-teki gua, dan tambang tua
// Petanya ada di map_hutan.js.
// ==========================================
window.PETUALANGAN = (function () {
  const G = state.gunung = Object.assign({ jejak: {}, nyala: {}, urut: [] }, state.gunung || {});
  const rp = n => `Rp ${n.toLocaleString('id-ID')}`;

  // ---------- Barang baru ----------
  const BARANG = {
    jamur: ['Jamur Hutan', 9000, '🍄', 'Jamur segar dari Coban Rais. Enak ditumis atau dibuat sup.', 12],
    madu: ['Madu Hutan', 32000, '🍯', 'Madu lebah liar yang kental dan harum.', 40],
    anggrek: ['Anggrek Gunung', 20000, '🌸', 'Anggrek liar yang hanya tumbuh di dekat air terjun.', 0],
    kayu: ['Kayu Pinus', 5000, '🪵', 'Kayu jatuh dari hutan. Berguna untuk membangun.', 0],
    kuarsa: ['Batu Kuarsa', 14000, '🤍', 'Batu bening dari dinding gua.', 0],
    akik: ['Batu Akik', 28000, '🟠', 'Batu jingga yang mengilap setelah digosok.', 0],
    kecubung: ['Kecubung', 52000, '💜', 'Batu ungu yang dicari kolektor.', 0],
    batubulan: ['Batu Bulan', 120000, '🌙', 'Batu langka yang berpendar biru di tempat gelap.', 0],
    airsumber: ['Air Sumber Gua', 3000, '💧', 'Air dari mata air di dalam gua. Dingin dan hidup.', 8]
  };
  for (const k in BARANG) {
    const [nama, harga, emoji, ket, tenaga] = BARANG[k];
    ITEMS[k] = { name: nama, price: harga, masakan: k === 'airsumber' || k === 'kayu' };
    INFO[k] = [emoji, ket, tenaga];
    state.inventory.crops[k] = state.inventory.crops[k] || 0;
  }
  for (const [id, b] of [['indah', 'anggrek'], ['inara', 'anggrek'], ['zahra', 'madu'], ['budi', 'madu'], ['hendra', 'akik'], ['angel', 'kuarsa'], ['robin', 'kayu'], ['kanaya', 'kecubung'], ['sari', 'jamur'], ['rafly', 'madu']]) if (SUKA[id]) SUKA[id][0].push(b);
  const MASAK = { supjamur: { nama: 'Sup Jamur Hutan', bahan: { jamur: 2, wortel: 1 }, harga: 62000, tenaga: 80, emoji: '🍲' }, wedangmadu: { nama: 'Wedang Jahe Madu', bahan: { madu: 1 }, harga: 46000, tenaga: 90, emoji: '🫖' }, satejamur: { nama: 'Sate Jamur', bahan: { jamur: 3, cabai: 1 }, harga: 78000, tenaga: 95, emoji: '🍢', istimewa: true } };
  document.addEventListener('DOMContentLoaded', () => {
    for (const k in MASAK) {
      const r = RESEP[k] = MASAK[k];
      ITEMS[k] = { name: r.nama, price: r.harga, masakan: true };
      INFO[k] = [r.emoji, `Masakan rumah. Bahan: ${Object.entries(r.bahan).map(([b, n]) => `${n} ${ITEMS[b].name.toLowerCase()}`).join(' + ')}.`, r.tenaga];
      state.inventory.crops[k] = state.inventory.crops[k] || 0;
    }
  });

  // ---------- Gambar benda yang bisa diambil ----------
  const O = '#2a1a12';
  const isi = (c, f, buat, t = 1.6) => { c.beginPath(); buat(); c.fillStyle = f; c.fill(); if (t) { c.strokeStyle = O; c.lineWidth = t; c.lineJoin = 'round'; c.stroke(); } };
  const bayang = (c, x, y, r) => { c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(x, y, r, r * 0.32, 0, 0, 7); c.fill(); };
  const kilau = (c, x, y, t, w = '255,246,190') => { const f = Math.max(0, Math.sin(t * 2.2 + x)); c.fillStyle = `rgba(${w},${f})`; c.fillRect(x - f * 5, y - 0.9, f * 10, 1.8); c.fillRect(x - 0.9, y - f * 5, 1.8, f * 10); };
  const t0 = () => performance.now() / 1000;
  const RUPA = {
    jamur(c, x, y) { bayang(c, x, y, 13); for (const [a, b, r] of [[-7, 0, 5.5], [5, 1, 7.5], [-1, -7, 5]]) { isi(c, '#f5ead2', () => c.roundRect(x + a - r * 0.35, y + b - r * 1.5, r * 0.7, r * 1.5, 2)); isi(c, '#c8512e', () => { c.arc(x + a, y + b - r * 1.4, r, Math.PI, 0); c.closePath(); }); c.fillStyle = '#ffe9c9'; for (const q of [-0.4, 0.25]) c.fillRect(x + a + r * q, y + b - r * 2, 2, 2); } kilau(c, x + 9, y - 18, t0()); },
    kayu(c, x, y) { bayang(c, x, y, 20); for (const [a, b] of [[-3, 0], [5, -7]]) { isi(c, '#9a6234', () => c.roundRect(x + a - 17, y + b - 9, 31, 9, 4)); isi(c, '#e0b27a', () => c.ellipse(x + a + 14, y + b - 4.5, 3.4, 4.5, 0, 0, 7)); c.strokeStyle = '#9a6234'; c.lineWidth = 1; c.beginPath(); c.arc(x + a + 14, y + b - 4.5, 1.6, 0, 7); c.stroke(); } kilau(c, x + 6, y - 20, t0()); },
    anggrek(c, x, y) { bayang(c, x, y, 11); c.strokeStyle = '#3f7a2c'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - 4, y - 16, x + 4, y - 30); c.stroke(); for (const s of [-1, 1]) isi(c, '#5a9a3a', () => c.ellipse(x + s * 8, y - 3, 9, 3.2, s * -0.5, 0, 7), 1.2); for (const [a, b] of [[4, -30], [-3, -22], [5, -17]]) { for (let i = 0; i < 5; i++) isi(c, '#f6a6d6', () => c.arc(x + a + Math.cos(i * 1.256 - 1.57) * 4, y + b + Math.sin(i * 1.256 - 1.57) * 4, 3.2, 0, 7), 0.8); isi(c, '#ffe36b', () => c.arc(x + a, y + b, 2, 0, 7), 0.6); } kilau(c, x + 12, y - 32, t0()); },
    madu(c, x, y) { const g = Math.sin(t0() * 1.4) * 1.5; c.strokeStyle = O; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y - 62); c.lineTo(x + g, y - 50); c.stroke(); for (const [b, r] of [[-44, 9], [-35, 12], [-26, 10], [-19, 6]]) isi(c, b === -35 ? '#e8a93a' : '#d9952b', () => c.ellipse(x + g, y + b, r, 6, 0, 0, 7)); isi(c, '#4a2a10', () => c.ellipse(x + g, y - 27, 3, 2.6, 0, 0, 7), 0); for (let i = 0; i < 4; i++) { const t = t0() * 2.4 + i * 1.6; c.fillStyle = i % 2 ? '#3b2410' : '#f2c12e'; c.fillRect(x + Math.cos(t) * 19, y - 34 + Math.sin(t * 1.7) * 13, 3, 2.4); } },
    batu(c, x, y) { const w = ['#7fb6e6', '#effaff']; c.save(); c.translate(x, y); c.scale(1.45, 1.45); c.translate(-x, -y); bayang(c, x, y, 15); isi(c, '#8d8792', () => { c.moveTo(x - 15, y); c.lineTo(x - 12, y - 12); c.lineTo(x - 1, y - 18); c.lineTo(x + 12, y - 12); c.lineTo(x + 16, y); c.closePath(); }); for (const [a, b, r] of [[-5, -9, 4.5], [5, -7, 5], [1, -14, 3.6]]) { isi(c, w[0], () => { c.moveTo(x + a, y + b - r); c.lineTo(x + a + r * 0.8, y + b); c.lineTo(x + a, y + b + r); c.lineTo(x + a - r * 0.8, y + b); c.closePath(); }, 1); c.fillStyle = w[1]; c.fillRect(x + a - 1, y + b - r * 0.5, 1.8, r * 0.8); } kilau(c, x + 4, y - 18, t0(), '200,240,255'); c.restore(); },
    catatan(c, x, y) { const n = Math.sin(t0() * 2.6) * 3; c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(x, y - 22 + n, 1, x, y - 22 + n, 30); g.addColorStop(0, 'rgba(255,226,120,.55)'); g.addColorStop(1, 'rgba(255,226,120,0)'); c.fillStyle = g; c.fillRect(x - 32, y - 56, 64, 64); c.restore(); c.save(); c.translate(x, y - 22 + n); c.rotate(-0.15); isi(c, '#f6e3b4', () => c.roundRect(-9, -11, 18, 22, 2)); c.strokeStyle = '#8a6a3a'; c.lineWidth = 1.1; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-6, -6 + i * 4.4); c.lineTo(6 - i % 2 * 3, -6 + i * 4.4); c.stroke(); } c.restore(); }
  };

  // ---------- Hasil hutan: tempatnya berganti tiap hari ----------
  const acak = n => { const s = Math.sin(n * 91.7 + state.day * 47.3) * 43758.5453; return s - Math.floor(s); };
  const TITIK = { coban_rais: [['jamur', 4.9, 13.7], ['jamur', 11.6, 16.2], ['jamur', 22.4, 8.7], ['jamur', 28.3, 8.1], ['jamur', 19.9, 13], ['jamur', 28.2, 11.3], ['jamur', 9.2, 17.3], ['kayu', 10.9, 12.7], ['kayu', 6.3, 13.3], ['kayu', 25.3, 10.4], ['kayu', 29.2, 15], ['kayu', 24.6, 4.8], ['kayu', 13.2, 15.3], ['anggrek', 1.7, 14.5], ['anggrek', 29.3, 8.3], ['anggrek', 25.1, 3.9], ['anggrek', 18, 8.4]],
    gua_kakek: [['batu', 14.3, 11.4], ['batu', 22.6, 11.9], ['batu', 17.6, 10.1], ['batu', 20.6, 14.9], ['batu', 15.9, 12], ['batu', 24.2, 14.2], ['batu', 20.6, 11], ['batu', 9, 9.9]] };
  const ada = (peta, i) => { const k = `${peta}${i}`; return !state.daily.picked[k] && acak(i * 3 + (peta === 'gua_kakek' ? 200 : 0)) < (peta === 'gua_kakek' ? 0.72 : 0.58); };
  const beri = (b, n, pesan) => {
    state.inventory.crops[b] += n;
    (state.koleksi = state.koleksi || {})[b] = true;
    playSfx('coin');
    spawnFloatingText(visualPlayer.x, visualPlayer.y - 1, `+${n} ${ITEMS[b].name}`, '#fde047');
    showToast(pesan || `Dapat ${n} ${ITEMS[b].name}.`);
  };
  function ambil(jenis, kunci) {
    if (visualPlayer.actionTimer > 0) return;
    if (jenis === 'batu') {
      if (!PERKAKAS.punya('beliung')) return showToast(G.beliung ? 'Batunya keras. Raka butuh beliung. Buat di Meja Kerja, Tanah Kakek.' : 'Batunya keras. Raka butuh beliung. Ada satu di dekat peti kayu, atau buat di Meja Kerja.');
      if (!consumeStamina(10)) return;
      const lv = PERKAKAS.tingkat('beliung');
      PERKAKAS.pegang('beliung');
      PERKAKAS.pakai('beliung');
      KERJA.mulai('tambang', 46, lv); playSfx('hoe');
      const q = Math.random(), b = q < 0.5 ? 'kuarsa' : q < 0.82 ? 'akik' : q < 0.97 ? 'kecubung' : 'batubulan';
      setTimeout(() => { beri(b, 1); const e = Math.random() < 0.04 + lv * 0.04 ? 'bijihemas' : Math.random() < 0.3 + lv * 0.15 ? 'besi' : null; if (e) { state.inventory.crops[e]++; showToast(`Dapat 1 ${ITEMS[b].name} dan 1 ${ITEMS[e].name}!`); } updateHUD(); saveGame(); }, 600);
    } else {
      if (!consumeStamina(jenis === 'kayu' ? 6 : 4)) return;
      KERJA.mulai('tanam', 40);
      beri(jenis, jenis === 'anggrek' ? 1 : 1 + (Math.random() < 0.45));
    }
    state.daily.picked[kunci] = true;
    catat('hutan');
    advanceTime(10);
    saveGame();
  }
  function sarang() {
    if (state.daily.picked.madu) return showToast('Lebahnya sedang mengisi sarang lagi. Besok kembali, ya.');
    const dapat = pesan => { state.daily.picked.madu = true; catat('hutan'); beri('madu', 1, pesan); advanceTime(20); };
    openModal('Sarang Lebah', 'Sarang lebah liar tergantung rendah. Madunya banyak, tapi penjaganya juga banyak.', [
      { text: `🔥 Usir dengan asap kayu (1 kayu, punya ${punyaBarang('kayu')})`, action: () => { closeModal(); if (!punyaBarang('kayu')) return showToast('Raka tidak membawa kayu.'); kurangiBarang('kayu'); dapat('Lebahnya pergi pelan-pelan. Dapat 1 madu!'); } },
      { text: '🤫 Ambil pelan-pelan (-10 ⚡)', action: () => { closeModal(); if (!consumeStamina(10)) return; if (Math.random() < 0.55) return dapat('Berhasil! Dapat 1 madu.'); state.daily.picked.madu = true; state.stamina = Math.max(1, state.stamina - 15); playSfx('hoe'); updateHUD(); showToast('Aduh! Disengat lebah. Stamina -15.'); } }
    ], ikon('madu'));
  }

  // ---------- Jejak Kakek muda ----------
  const JEJAK = [
    { di: [16.6, 7.5], nama: 'Ukiran di pagar panggung', isi: '"A + S. Di sini aku melihatmu pertama kali, dan lupa jalan pulang."\n\nDi bawahnya ada tulisan kecil:\n"Kalau tersesat di gua, nyalakan LENTERA lebih dulu. Tanpa api kecil, gua tidak mau bicara."' },
    { di: [7.6, 17.2], nama: 'Kertas di balik batang kayu', isi: '"Hari ketiga di hutan. Kata orang aku gila mencari air. Biar saja."\n\n"Sesudah api, carilah jamur yang SEWARNA SENJA."' },
    { di: [3.3, 13.9], nama: 'Goresan di tiang gazebo', isi: '"Hujan semalaman. Aku berteduh dan menulis nama anakku kelak. Belum punya anak, tapi sudah punya namanya."\n\n"Setelah senja datang langit. Cari jamur yang SEWARNA LANGIT."' },
    { di: [28.6, 8.4], nama: 'Bungkusan di dalam tunggul', isi: '"Siapa pun yang menemukan ini, bawalah lenteraku. Jalan setapak di atas menuju gua."\n\n"Yang terakhir adalah KRISTAL yang tidur di sudut paling gelap. Kalau semuanya menyala, tempat itu akan memperlihatkan dirinya."\n\n🏮 Raka mendapat Lentera Tua milik Kakek!' }
  ];
  const jumlahJejak = () => JEJAK.filter((j, i) => G.jejak[i]).length;
  function baca(i) {
    const baru = !G.jejak[i];
    G.jejak[i] = G.jejak[i] || state.day;
    if (i === 3) G.lentera = true;
    if (baru) { catat('jejak'); playSfx('coin'); saveGame(); }
    openModal(JEJAK[i].nama, `${JEJAK[i].isi}\n\n📜 Jejak Kakek muda: ${jumlahJejak()} dari 4`, [], ikon('surat'));
  }
  const papanPeta = () => openModal('Peta Hutan Coban Rais', `${G.mulai ? '' : 'Di pojok papan ada coretan tangan yang Raka kenal betul. Tulisan Kakek.\n\n"Empat jejak kutinggalkan di hutan ini. Kumpulkan, lalu naiklah."\n\n'}🎯 Cari 4 jejak Kakek muda yang bercahaya di hutan (${jumlahJejak()}/4).\n⛰️ Jalan tangga di atas: gua\n➡️ Jalan kanan bawah: Selecta\n➡️ Jalan kanan atas: desa tetangga`, [], ikon('surat'), (G.mulai = true, null));
  const keGua = () => {
    if (!G.lentera) { mundur(25.5, 3); return showToast('Gelap sekali di dalam. Raka butuh lentera. Cari jejak Kakek di hutan dulu.'); }
    switchMap('gua_kakek', 2, 16);
    showToast('Masuk ke gua. Lentera Kakek menyala kecil di tangan Raka.');
  };
  const keSumber = () => {
    if (!sumberDibuka()) { mundur(29.3, 11); return showToast('Jalan ini menuju desa tetangga, tapi tertutup semak dan longsoran.'); }
    switchMap('sumber_wangi', 28, 10);
    showToast('Tiba di Desa Sumber Wangi.');
  };
  // kembali ke titik jalan terdekat, supaya tidak pernah terjepit di batu
  const mundur = (x, y) => { let j = 1e9; for (const k of getActiveMap().lega || []) { const [a, b] = k.split(',').map(v => v / 4), d = Math.hypot(a - x, b - y); if (d < j) { j = d; visualPlayer.x = a; visualPlayer.y = b; } } state.player.x = Math.round(visualPlayer.x); state.player.y = Math.round(visualPlayer.y); if (typeof releaseStick === 'function') releaseStick(); };
  const sumberDibuka = () => !!(state.babak2 && state.babak2.t >= 1), sumberSehat = () => !!(state.babak2 && state.babak2.sehat);

  // ---------- Teka-teki gua ----------
  const URUTAN = ['lentera', 'jingga', 'biru', 'kristal'], NAMA = { lentera: 'Lentera tua menyala.', jingga: 'Jamur sewarna senja berpendar.', biru: 'Jamur sewarna langit ikut berpendar.', kristal: 'Kristal di sudut gua terbangun!' };
  function nyalakan(k) {
    if (G.terbuka) return showToast('Cahayanya tenang dan hangat.');
    if (G.nyala[k]) return showToast('Yang ini sudah menyala.');
    const n = URUTAN.filter(q => G.nyala[q]).length;
    G.nyala[k] = true;
    playSfx('pop');
    if (URUTAN[n] !== k) {
      showToast('Semua cahaya padam lagi. Urutannya salah. Baca lagi catatan Kakek di Menu, tab Catatan.');
      setTimeout(() => { G.nyala = {}; playSfx('hoe'); saveGame(); }, 700);
      return;
    }
    if (n < 3) { showToast(NAMA[k]); return saveGame(); }
    G.terbuka = true;
    saveGame();
    playSfx('coin');
    antre(() => openModal('Gua ini bernapas', 'Keempat cahaya saling menyahut, dan ceruk di atas tangga batu perlahan terang.\n\nSebuah peti tua sudah menunggu di sana, terbuka.', [], ikon('surat')));
  }
  function bukaPeti() {
    if (!G.terbuka) return showToast('Ceruk ini terlalu gelap. Raka tidak bisa melihat apa pun.');
    if (G.peti) return openModal('Peti Kakek', 'Peti itu sekarang kosong, tapi entah kenapa tidak terasa sepi.', [], ikon('surat'));
    G.peti = state.day; G.cincin = true;
    state.money += 200000;
    state.inventory.crops.kecubung += 2;
    catat('jejak');
    playSfx('coin');
    updateHUD(); saveGame();
    openModal('Surat untuk yang menemukanku', '"Namaku Arya. Umurku dua puluh dua, dan aku baru saja melamar gadis yang kutemui di air terjun. Dia bilang ya."\n\n"Cincin cadangan ini kutitipkan pada gunung. Untuk anakku, atau cucuku, kalau kelak ia juga lupa jalan pulang karena seseorang."\n\n💍 Cincin Nenek\n💰 Rp 200.000\n💜 2 Kecubung', [
      { text: '📜 Balik kertasnya', action: () => openModal('Di balik surat', 'Ada gambar peta yang belum selesai: sebuah gua, garis biru yang terputus, lalu nama sebuah desa.\n\n"SUMBER WANGI. Maafkan aku. Aku belum bisa membawa airnya pulang."\n\nRaka belum pernah mendengar nama desa itu dari Kakek.', [], ikon('surat')) }
    ], ikon('surat'));
  }
  function jembatan() {
    if (G.jembatan) return;
    const n = punyaBarang('kayu');
    openModal('Papan yang putus', `Jembatan papan ini putus di tengah. Airnya dalam dan dingin.\n\n🪵 Butuh 4 kayu pinus (punya ${n}). Kayu bisa dipungut di hutan Coban Rais.`, [{ text: '🔨 Perbaiki jembatan (4 kayu, -15 ⚡)', action: () => {
      closeModal();
      if (n < 4) return showToast(`Kayunya baru ${n} dari 4.`);
      if (!consumeStamina(15)) return;
      kurangiBarang('kayu', 4);
      G.jembatan = true;
      KERJA.mulai('cangkul', 60, PERKAKAS.tingkat('hoe')); playSfx('hoe');
      const m = MAPS_REGISTRY.gua_kakek; m.utama = m.hitungUtama();
      advanceTime(30); saveGame();
      showToast('Jembatannya kokoh lagi. Raka bisa menyeberang!');
    } }], ikon('kayu'));
  }
  const air = () => {
    if (state.daily.picked.airsumber >= 3) return showToast('Kendinya sudah penuh. Cukup untuk hari ini.');
    state.daily.picked.airsumber = (state.daily.picked.airsumber || 0) + 1;
    beri('airsumber', 1, `Mengisi kendi dengan air sumber (${state.daily.picked.airsumber}/3 hari ini).`);
  };

  // ---------- Tambang tua: menambang mengikuti irama ----------
  const tambang = () => {
    if (!PERKAKAS.punya('beliung')) return showToast('Terowongan tambang tua. Raka butuh beliung untuk menambang.');
    openModal('Tambang Tua', 'Terowongan lama peninggalan zaman Belanda. Dindingnya masih menyimpan batu mulia.', [{ text: '⛏️ Mulai menambang (-20 ⚡, 1 jam)', action: () => {
      closeModal();
      if (state.daily.picked.tambang) return showToast('Lengan Raka masih pegal. Besok lagi.');
      if (!consumeStamina(20)) return;
      state.daily.picked.tambang = true;
      bekal = PERKAKAS.tingkat('beliung');
      PERKAKAS.pegang('beliung'); PERKAKAS.pakai('beliung', 3);
      advanceTime(60);
      main();
    } }], ikon('kecubung'));
  };
  let bekal = 1; // tingkat beliung saat mulai menambang
  const main = () => permainanMini('Tambang Tua', 'Tekan PUKUL saat cahaya melewati batu berkilau. Lima ayunan!', '⛏️ PUKUL!', (g, selesai, pesan) => {
    const B = ['kuarsa', 'akik', 'kuarsa', 'kecubung', 'akik', 'batubulan', 'kuarsa'].map((b, i) => ({ b, x: 130 + i * 157, ada: true })), W = { kuarsa: ['#dfe7f2', '#fff'], akik: ['#f08a32', '#ffd39a'], kecubung: ['#9a5bd6', '#e0c2ff'], batubulan: ['#6fc3ff', '#eaffff'] };
    for (let i = B.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [B[i].b, B[j].b] = [B[j].b, B[i].b]; }
    let t = 0, sisa = 5, guncang = 0, hasil = {}, usai = 0;
    const letak = () => 600 + Math.sin(t * (1.5 + (5 - sisa) * 0.28)) * 540;
    return {
      tekan() {
        if (!sisa || guncang > 0.1) return;
        sisa--; guncang = 0.35;
        const q = B.find(k => k.ada && Math.abs(k.x - letak()) < (k.b === 'batubulan' ? 24 : 40));
        playSfx(q ? 'coin' : 'hoe');
        if (q) { q.ada = false; hasil[q.b] = (hasil[q.b] || 0) + 1; pesan(`Dapat ${ITEMS[q.b].name}!`); } else pesan('Hanya kerikil...');
      },
      gambar(dt) {
        t += dt; guncang = Math.max(0, guncang - dt);
        g.save(); g.translate(Math.sin(t * 60) * guncang * 14, 0);
        g.fillStyle = '#2b2630'; g.fillRect(-20, 0, 1240, 400);
        for (let i = 0; i < 46; i++) { const x = (i * 173) % 1240 - 20, y = (i * 97) % 400; g.fillStyle = i % 3 ? '#3a333f' : '#463d47'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 70, y - 16); g.lineTo(x + 96, y + 34); g.lineTo(x + 20, y + 52); g.fill(); }
        g.fillStyle = '#6b4526'; for (const x of [0, 1160]) g.fillRect(x, 0, 40, 400); g.fillRect(0, 0, 1200, 34);
        for (const k of B) {
          g.fillStyle = '#544b55'; g.strokeStyle = '#17131a'; g.lineWidth = 5; g.beginPath(); g.moveTo(k.x - 62, 300); g.lineTo(k.x - 48, 190); g.lineTo(k.x, 150); g.lineTo(k.x + 50, 196); g.lineTo(k.x + 62, 300); g.closePath(); g.fill(); g.stroke();
          if (!k.ada) { g.fillStyle = '#17131a'; g.beginPath(); g.ellipse(k.x, 232, 30, 38, 0, 0, 7); g.fill(); continue; }
          const [a, b] = W[k.b], r = k.b === 'batubulan' ? 20 : 27;
          g.fillStyle = a; g.beginPath(); g.moveTo(k.x, 232 - r * 1.4); g.lineTo(k.x + r, 232); g.lineTo(k.x, 232 + r * 1.4); g.lineTo(k.x - r, 232); g.closePath(); g.fill(); g.stroke();
          g.fillStyle = b; g.beginPath(); g.moveTo(k.x - 4, 232 - r); g.lineTo(k.x + 6, 232 - r * 0.4); g.lineTo(k.x - 8, 232 + 4); g.fill();
        }
        const x = letak(), s = g.createRadialGradient(x, 230, 8, x, 230, 120); s.addColorStop(0, 'rgba(255,224,130,.6)'); s.addColorStop(1, 'rgba(255,200,90,0)'); g.fillStyle = s; g.fillRect(x - 120, 60, 240, 320);
        g.strokeStyle = '#ffe27a'; g.lineWidth = 6; g.beginPath(); g.moveTo(x, 320); g.lineTo(x, 356); g.stroke(); g.beginPath(); g.moveTo(x, 306); g.lineTo(x - 13, 326); g.lineTo(x + 13, 326); g.fillStyle = '#ffe27a'; g.fill();
        g.restore();
        g.fillStyle = '#fff3d6'; g.font = 'bold 34px monospace'; g.textAlign = 'left'; g.fillText(`Ayunan: ${'⛏️'.repeat(sisa)}`, 56, 82);
        if (!sisa && (usai += dt) > 1.1 && usai < 90) {
          usai = 99;
          const d = Object.entries(hasil);
          d.forEach(([b, n]) => { state.inventory.crops[b] += n; (state.koleksi = state.koleksi || {})[b] = true; });
          const besi = 1 + bekal, emas = Math.random() < 0.25 + bekal * 0.15 ? 1 : 0;
          state.inventory.crops.besi += besi; d.push(['besi', besi]);
          if (emas) { state.inventory.crops.bijihemas++; d.push(['bijihemas', 1]); }
          selesai(d.length ? `Hasil tambang: ${d.map(([b, n]) => `${n} ${ITEMS[b].name}`).join(', ')}.` : 'Kali ini belum beruntung. Besok coba lagi!');
          saveGame();
        }
      }
    };
  });

  document.addEventListener('DOMContentLoaded', () => {
    const t = (peta, x, y, gambar, sapa, lain = {}) => BENDA_PETA.tambah(peta, Object.assign({ x, y, gambar, sapa }, lain)), tanpa = () => {};
    for (const peta in TITIK) TITIK[peta].forEach(([jenis, x, y], i) => t(peta, x, y, RUPA[jenis], () => ambil(jenis, `${peta}${i}`), { biasa: true, ada: () => !ADEGAN.aktif() && ada(peta, i) }));
    JEJAK.forEach((j, i) => t('coban_rais', ...j.di, RUPA.catatan, () => baca(i), { ada: () => !G.jejak[i] }));
    t('coban_rais', 5.6, 13.1, RUPA.madu, sarang, { ada: () => !state.daily.picked.madu });
    t('coban_rais', 26.9, 11.6, tanpa, papanPeta);
    t('coban_rais', 2.8, 15.6, tanpa, () => { if (state.daily.picked.kemah) return showToast('Api unggunnya masih hangat.'); state.daily.picked.kemah = true; state.stamina = Math.min(state.maxStamina, state.stamina + 25); advanceTime(20); showToast('Duduk sebentar di dekat api unggun. +25 ⚡'); });
    t('gua_kakek', 11.2, 9.3, tanpa, () => nyalakan('lentera'), { jangkau: 18 });
    t('gua_kakek', 15, 8.7, tanpa, () => nyalakan('jingga'), { jangkau: 18 });
    t('gua_kakek', 18.1, 14.5, tanpa, () => nyalakan('biru'), { jangkau: 18 });
    t('gua_kakek', 26.8, 14.2, tanpa, () => nyalakan('kristal'), { jangkau: 18 });
    t('gua_kakek', 12.8, 9.1, tanpa, () => { G.beliung = true; playSfx('coin'); if (!PERKAKAS.punya('beliung')) { PERKAKAS.beri('beliung', 1); showToast('⛏️ Beliung tua ini masih tajam. Sekarang Raka bisa memecah batu!'); } else { state.inventory.crops.batangbesi++; showToast('Raka sudah punya beliung. Besi dari beliung tua ini dibawa pulang: +1 Batang Besi.'); } saveGame(); }, { jangkau: 12, ada: () => !G.beliung });
    t('gua_kakek', 18.9, 8, (c, x, y) => { if (G.terbuka && !G.peti) RUPA.catatan(c, x + 8, y - 30); }, bukaPeti, { jangkau: 14 });
    t('gua_kakek', 27.2, 11.3, tanpa, tambang);
    t('gua_kakek', 10.2, 13.4, tanpa, jembatan, { ada: () => !G.jembatan });
    t('gua_kakek', 13, 12.9, tanpa, air, { ada: () => G.jembatan });

    // Angel dan Zahra memotret air terjun setiap empat hari sekali
    KEGIATAN.coban_rais = { angel: [{ at: [18, 8], dir: 'left', teks: '📸 Memotret air terjun' }, { at: [20, 9], dir: 'down', teks: '🎞️ Melihat hasil foto' }, { at: [23, 10], dir: 'right', teks: '🦋 Mengejar kupu-kupu', gerak: true }], zahra: [{ at: [19, 8], dir: 'up', teks: '🎨 Membuat sketsa' }, { at: [21, 9], dir: 'left', teks: '🌿 Menikmati udara' }, { at: [25, 7], dir: 'down', teks: '🐿️ Memperhatikan tupai' }] };
    const tidur = window.sleepNextDay;
    window.sleepNextDay = pingsan => {
      tidur(pingsan);
      for (const [id, x] of [['angel', 18], ['zahra', 20]]) {
        const n = state.npcs[id]; if (!n) continue;
        const bawaan = NPCS_REGISTRY[id].defaultState, kunjungan = state.day % 4 === 2 && state.weather !== 'hujan', dari = n.asal || [n.map];
        const ke = kunjungan ? ['coban_rais', x, 8] : dari[0] === 'coban_rais' ? [bawaan.map, bawaan.x, bawaan.y] : null;
        if (!ke) continue;
        if (n.asal) n.asal = ke; else [n.map, n.x, n.y] = ke;
      }
    };
    const tab = TAB_MENU.catatan.isi;
    TAB_MENU.catatan.isi = w => {
      tab(w);
      if (!G.mulai && !jumlahJejak()) return;
      w.appendChild(elemen('h4', '', `⛰️ Jejak Kakek Muda (${jumlahJejak() + (G.peti ? 1 : 0)}/5)`));
      JEJAK.forEach((j, i) => w.appendChild(G.jejak[i] ? elemen('div', 'mu-kartu', `📜 ${j.nama}: ${j.isi.split('\n\n').slice(0, 2).join(' ')}`) : elemen('div', '', '❓ Jejak belum ditemukan')));
      w.appendChild(elemen('div', '', G.peti ? '✔ Peti Kakek di dalam gua sudah dibuka.' : jumlahJejak() === 4 ? '🎯 Naiklah ke gua dan nyalakan empat cahaya sesuai urutan catatan.' : '🎯 Cari kertas bercahaya di Hutan Coban Rais.'));
    };
    PRESTASI.push(['⛰️', 'Anak Gunung', 'Ambil 40 hasil hutan dan gua', 40, () => (state.stat || {}).hutan || 0], ['💍', 'Rahasia Kakek Muda', 'Buka peti di dalam gua', 1, () => (G.peti ? 1 : 0)]);

    // jalan kiri Selecta menuju hutan
    const S = MAPS_REGISTRY.selecta_coban, langkah = S.onStep;
    S.onStep = function (x, y) {
      if (x <= 0 && y >= 22 && y <= 28) { switchMap('coban_rais', 30, 14); showToast('Masuk ke Hutan Coban Rais. Udaranya dingin dan wangi pinus.'); if (!G.mulai) antre(() => showToast('Ada papan peta di dekat persimpangan. Coba dibaca.')); return; }
      return langkah.call(S, x, y);
    };
    segarkanSumber();
    LATAR.sumber_wangi.addEventListener && LATAR.sumber_wangi.addEventListener('load', segarkanSumber);
    setTimeout(segarkanSumber, 1500);
  });
  return { G, gua: () => G, RUPA, TITIK, JEJAK, keGua, keSumber, sumberSehat, sumberDibuka, jumlahJejak, acak, beri };
})();
