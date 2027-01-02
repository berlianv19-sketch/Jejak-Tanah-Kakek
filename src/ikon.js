// ==========================================
// IKON & KETERANGAN BARANG (digambar langsung, tanpa file gambar)
// ==========================================
(function () {
  const G = '#3b1d0a';
  // gambar pada bidang 48x48
  const alat = g => ({
    isi(warna, buat, tebal = 2.2) { g.beginPath(); buat(g); g.fillStyle = warna; g.fill(); if (tebal) { g.strokeStyle = G; g.lineWidth = tebal; g.lineJoin = g.lineCap = 'round'; g.stroke(); } },
    garis(warna, tebal, ...titik) { g.beginPath(); titik.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.strokeStyle = warna; g.lineWidth = tebal; g.lineCap = g.lineJoin = 'round'; g.stroke(); },
    bulat(warna, x, y, a, b = a, tebal = 2.2, putar = 0) { this.isi(warna, c => c.ellipse(x, y, a, b, putar, 0, 7), tebal); },
    daun(warna, x, y, p, sudut) { g.save(); g.translate(x, y); g.rotate(sudut); this.isi(warna, c => { c.moveTo(0, 0); c.quadraticCurveTo(p * 0.55, -p * 0.5, p, 0); c.quadraticCurveTo(p * 0.55, p * 0.5, 0, 0); }, 1.8); this.garis('rgba(255,255,255,.35)', 1.2, [3, 0], [p - 4, 0]); g.restore(); },
    piring() { this.bulat('#f5efe2', 24, 33, 20, 9); this.bulat('#dfe8ee', 24, 32, 14, 5.5, 1); },
    botol(tutup, cairan) { this.isi('#eef6fb', c => c.roundRect(14, 14, 20, 28, 5)); this.isi(cairan, c => c.roundRect(16, 23, 16, 17, 3), 0); this.isi(tutup, c => c.roundRect(16, 7, 16, 8, 2)); this.garis('#fff', 2, [18, 18], [18, 34]); },
    kantong(warna) { this.isi('#d9ab6b', c => { c.moveTo(13, 16); c.lineTo(35, 16); c.quadraticCurveTo(42, 30, 37, 42); c.lineTo(11, 42); c.quadraticCurveTo(6, 30, 13, 16); }); this.isi('#c08f4e', c => c.roundRect(12, 10, 24, 8, 3)); this.garis('#b91c1c', 2.5, [12, 17], [36, 17]); this.bulat('#f8ecd0', 24, 30, 8.5, 8.5, 1.5); warna(this); }
  });
  const LUKIS = {
    bayam(a) { for (const [x, y, s] of [[24, 40, -2.5], [24, 40, -0.65], [24, 38, -2.05], [24, 38, -1.1], [24, 38, -1.57]]) a.daun('#3f9a3f', x, y, 27, s); a.isi('#b9414a', c => c.roundRect(20, 35, 8, 8, 2)); },
    cabai(a) { for (const d of [0, 9]) { a.isi(d ? '#e23b2e' : '#c62420', c => { c.moveTo(12 + d, 12); c.quadraticCurveTo(28 + d, 14, 32 + d * 0.5, 42); c.quadraticCurveTo(12 + d, 34, 12 + d, 12); }); a.garis('#3f8a34', 4, [14 + d, 13], [13 + d, 6]); } },
    jagung(a) { a.bulat('#f5c52c', 24, 22, 9, 17); for (let y = 10; y < 36; y += 5) for (let x = 18; x < 32; x += 5) a.bulat('#ffe27a', x, y, 1.5, 1.5, 0); a.daun('#56a643', 23, 43, 28, -2.35); a.daun('#3f8a34', 25, 43, 28, -0.8); },
    apel(a) { a.bulat('#d5281f', 18, 28, 12, 14); a.bulat('#d5281f', 30, 28, 12, 14); a.bulat('#d5281f', 24, 28, 12, 12, 0); a.bulat('#ff9a86', 15, 22, 3, 4.5, 0, 0.5); a.garis(G, 3, [24, 17], [26, 7]); a.daun('#4fa544', 26, 11, 14, -0.4); },
    kubis(a) { a.bulat('#3f8a3a', 24, 26, 18, 16); for (const [x, y, s] of [[13, 24, 0.5], [35, 24, -0.5], [24, 35, 0]]) a.bulat('#5aa84a', x, y, 9, 7, 1.6, s); a.bulat('#a6d45f', 24, 22, 9, 8, 1.6); a.garis('#e4f5b4', 1.6, [24, 28], [24, 17]); },
    wortel(a) { for (const s of [-2.2, -1.57, -0.95]) a.daun('#4fa544', 24, 17, 15, s); a.isi('#f28c28', c => { c.moveTo(13, 19); c.quadraticCurveTo(24, 12, 35, 19); c.quadraticCurveTo(32, 36, 24, 46); c.quadraticCurveTo(16, 36, 13, 19); }); a.garis('#b85f10', 1.8, [17, 25], [23, 26]); a.garis('#b85f10', 1.8, [31, 31], [26, 32]); },
    tomat(a) { a.bulat('#dc2f22', 24, 28, 17, 15); a.bulat('#ff9a86', 16, 23, 3.5, 5, 0, 0.5); for (const s of [-2.9, -2.2, -1.57, -0.9, -0.2]) a.daun('#4fa544', 24, 16, 11, s); },
    lobak(a) { for (const s of [-2.3, -1.57, -0.85]) a.daun('#56a643', 24, 18, 16, s); a.isi('#fbf1e4', c => { c.moveTo(12, 21); c.quadraticCurveTo(24, 13, 36, 21); c.quadraticCurveTo(36, 36, 24, 46); c.quadraticCurveTo(12, 36, 12, 21); }); a.garis('#d9c5ac', 1.8, [18, 28], [26, 29]); },
    bit(a) { for (const s of [-2.2, -1.57, -0.95]) a.daun('#4f9a3c', 24, 20, 17, s); a.bulat('#a3264f', 24, 30, 14, 13); a.bulat('#d96a8f', 18, 26, 3, 4, 0, 0.5); a.garis(G, 2.2, [24, 43], [25, 47]); },
    buncis(a) { for (const d of [0, 9, 18]) { a.isi(d === 9 ? '#6cbb4e' : '#4f9f3d', c => { c.moveTo(8 + d, 9); c.quadraticCurveTo(24 + d, 20, 16 + d, 42); c.quadraticCurveTo(6 + d, 28, 8 + d, 9); }); for (const y of [19, 26, 33]) a.bulat('#a6d977', 14.5 + d, y, 1.8, 1.8, 0); } },
    ikan(a) { a.isi('#4f9ecb', c => { c.moveTo(34, 24); c.lineTo(46, 13); c.lineTo(44, 24); c.lineTo(46, 36); c.closePath(); }); a.bulat('#6fb9e0', 21, 24, 18, 11); a.bulat('#d6eefa', 20, 29, 13, 5, 0); a.bulat('#fff', 11, 21, 3.4, 3.4, 1.5); a.bulat(G, 10.5, 21, 1.4, 1.4, 0); a.garis('#33779c', 2, [20, 18], [23, 24], [20, 30]); },
    telur(a) { a.bulat('#f3d9b4', 17, 28, 10, 13, 2.2, -0.2); a.bulat('#fbeedd', 31, 29, 10, 13, 2.2, 0.2); a.bulat('#fff', 28, 23, 2.5, 4, 0); },
    susu(a) { a.botol('#3b82c4', '#fff'); },
    susukambing(a) { a.botol('#5aa84a', '#fff8e0'); },
    wol(a) { a.bulat('#f7f1e6', 24, 25, 17, 16); for (const r of [13, 8]) { a.garis('#cbbfa8', 2, ...[...Array(9)].map((_, i) => [24 + Math.cos(i * 0.5 + r) * r, 25 + Math.sin(i * 0.5 + r) * r])); } a.garis('#f7f1e6', 4, [36, 36], [44, 42]); },
    pupuk(a) { a.isi('#8b97a3', c => { c.moveTo(9, 18); c.lineTo(39, 18); c.lineTo(35, 43); c.lineTo(13, 43); c.closePath(); }); a.bulat('#6b4423', 24, 18, 15, 7); a.bulat('#4c2e16', 20, 16, 4, 2.5, 0); a.daun('#4fa544', 25, 15, 13, -1.2); },
    b_bayam(a) { a.kantong(k => k.daun('#3f9a3f', 20, 34, 11, -0.9)); },
    b_cabai(a) { a.kantong(k => { k.garis('#d5281f', 5, [21, 26], [27, 34]); k.garis('#3f8a34', 2.5, [21, 25], [19, 23]); }); },
    b_jagung(a) { a.kantong(k => { k.bulat('#f5c52c', 24, 30, 3.5, 6, 1.2); }); },
    b_apel(a) { a.kantong(k => { k.bulat('#d5281f', 24, 31, 5, 5, 1.2); k.garis(G, 1.5, [24, 26], [25, 23]); }); },
    b_kubis(a) { a.kantong(k => { k.bulat('#5aa84a', 24, 30, 5.5, 5, 1.2); k.bulat('#a6d45f', 24, 29, 2.6, 2.4, 0); }); },
    b_wortel(a) { a.kantong(k => { k.garis('#f28c28', 5, [24, 28], [24, 34]); k.garis('#3f8a34', 2, [22, 24], [24, 27], [26, 24]); }); },
    b_tomat(a) { a.kantong(k => { k.bulat('#dc2f22', 24, 31, 5, 4.6, 1.2); k.garis('#3f8a34', 2, [21, 26], [27, 26]); }); },
    b_lobak(a) { a.kantong(k => { k.bulat('#fff', 24, 32, 3.6, 5, 1.2); k.garis('#3f8a34', 2, [22, 24], [24, 27], [26, 24]); }); },
    b_bit(a) { a.kantong(k => { k.bulat('#a3264f', 24, 32, 4.6, 4.2, 1.2); k.garis('#3f8a34', 2, [22, 24], [24, 27], [26, 24]); }); },
    b_buncis(a) { a.kantong(k => { k.garis('#4f9f3d', 3.5, [20, 26], [22, 34]); k.garis('#6cbb4e', 3.5, [26, 25], [27, 34]); }); },
    keripik(a) { a.isi('#e9c46a', c => { c.moveTo(11, 12); c.lineTo(37, 12); c.lineTo(40, 43); c.lineTo(8, 43); c.closePath(); }); a.isi('#c0392b', c => c.rect(10, 20, 28, 15), 1.5); a.bulat('#fff3d6', 24, 27.5, 6, 5, 1.2); a.bulat('#d5281f', 24, 28, 3, 3, 0); for (const [x, y] of [[15, 9], [25, 7], [33, 10]]) a.bulat('#f6d98b', x, y, 5, 3.5, 1.6, 0.4); },
    sariapel(a) { a.botol('#c0392b', '#e0a53a'); a.bulat('#d5281f', 24, 32, 5, 5, 1.2); a.daun('#4fa544', 24, 27, 7, -0.6); },
    sopsayur(a) { LUKIS.sop(a); a.bulat('#f28c28', 21, 21, 3, 2, 0); a.daun('#4fa544', 26, 23, 9, -0.3); },
    tv(a) { a.garis(G, 2.5, [17, 4], [24, 13], [32, 4]); a.isi('#7c4a24', c => c.roundRect(5, 12, 38, 29, 5)); a.isi('#9fd8ec', c => c.roundRect(9, 16, 23, 21, 4)); a.bulat('#f5c52c', 20, 25, 5, 5, 0); a.bulat('#f5e6c8', 37, 21, 2.6, 2.6, 1.2); a.bulat('#f5e6c8', 37, 30, 2.6, 2.6, 1.2); a.garis(G, 3, [13, 42], [11, 46]); a.garis(G, 3, [35, 42], [37, 46]); },
    rumah(a) { a.isi('#f3dfb8', c => c.rect(10, 22, 28, 21)); a.isi('#c9452f', c => { c.moveTo(24, 5); c.lineTo(45, 24); c.lineTo(3, 24); c.closePath(); }); a.isi('#7c4a24', c => c.rect(20, 29, 8, 14)); a.isi('#9fd8ec', c => c.rect(31, 27, 5, 6), 1.5); },
    tumis(a) { a.piring(); for (const [x, y, s] of [[14, 30, 0], [22, 32, -0.5], [30, 30, -2.6], [26, 27, -0.1], [20, 26, -0.8]]) a.daun('#3f9a3f', x, y, 14, s); },
    pecel(a) { a.piring(); a.daun('#3f9a3f', 12, 30, 15, -0.5); a.daun('#56a643', 36, 30, 15, -2.6); a.bulat('#a7632b', 24, 27, 9, 6); a.garis('#d5281f', 3, [19, 25], [25, 23]); a.bulat('#e0a158', 28, 27, 2, 1.5, 0); },
    jagungbakar(a) { a.garis('#b98a52', 4, [24, 46], [24, 34]); a.bulat('#dd9a1e', 24, 21, 9, 17); for (const [x, y] of [[20, 12], [27, 16], [21, 21], [28, 25], [22, 30], [25, 9]]) a.bulat('#6b3a10', x, y, 2.4, 1.6, 0); },
    ikanbakar(a) { a.piring(); a.isi('#8a4a1c', c => { c.moveTo(33, 26); c.lineTo(43, 19); c.lineTo(42, 32); c.closePath(); }); a.bulat('#a85f27', 21, 26, 15, 8); for (const x of [14, 20, 26]) a.garis('#4c260c', 2, [x, 20], [x + 3, 31]); a.bulat('#d5281f', 33, 35, 4, 2.5, 1); },
    dadar(a) { a.piring(); a.bulat('#f6c944', 24, 28, 15, 8); a.bulat('#ffe38a', 21, 26, 7, 3, 0); for (const [x, y] of [[28, 30], [17, 30], [31, 26]]) a.bulat('#4fa544', x, y, 1.6, 1.2, 0); },
    bakwan(a) { a.piring(); for (const [x, y] of [[15, 28], [32, 28], [24, 23]]) { a.bulat('#d98b2b', x, y, 8, 6.5); a.bulat('#f5c52c', x - 2, y - 1, 1.7, 1.5, 0); a.bulat('#56a643', x + 3, y + 1, 1.7, 1.2, 0); } },
    sop(a) { a.isi('#c9523a', c => { c.moveTo(6, 23); c.lineTo(42, 23); c.quadraticCurveTo(39, 42, 24, 42); c.quadraticCurveTo(9, 42, 6, 23); }); a.bulat('#f7dd8b', 24, 23, 18, 7); for (const [x, y] of [[17, 22], [25, 25], [31, 21]]) a.bulat('#f5b81c', x, y, 2.4, 1.8, 0); for (const x of [17, 25, 33]) a.garis('rgba(255,255,255,.9)', 2, [x, 13], [x + 2, 9], [x, 5]); },
    pai(a) { a.isi('#d99a4b', c => { c.moveTo(5, 27); c.lineTo(43, 27); c.lineTo(37, 41); c.lineTo(11, 41); c.closePath(); }); a.bulat('#eab765', 24, 26, 20, 9); for (const [p, q] of [[[12, 24], [30, 33]], [[20, 18], [38, 28]], [[36, 22], [18, 33]], [[28, 18], [9, 27]]]) a.garis('#b9702a', 2.5, p, q); a.bulat('#d5281f', 24, 16, 5, 5, 1.8); },
    ketan(a) { a.piring(); a.bulat('#fffaf0', 24, 25, 12, 8); a.bulat('#f6e3a8', 24, 21, 8, 4, 0); for (const [x, y] of [[19, 22], [25, 20], [29, 23]]) a.bulat('#e0a53a', x, y, 1.6, 1.3, 0); },
    stroberi(a) { a.isi('#e0303a', c => { c.moveTo(11, 17); c.quadraticCurveTo(24, 9, 37, 17); c.quadraticCurveTo(37, 34, 24, 44); c.quadraticCurveTo(11, 34, 11, 17); }); for (const [x, y] of [[18, 21], [27, 20], [32, 25], [22, 28], [29, 32], [24, 37]]) a.bulat('#ffe38a', x, y, 1.4, 1.8, 0); for (const s of [-2.7, -1.57, -0.45]) a.daun('#4fa544', 24, 14, 12, s); },
    kopi(a) { a.isi('#fff8eb', c => { c.moveTo(9, 20); c.lineTo(34, 20); c.lineTo(31, 41); c.lineTo(12, 41); c.closePath(); }); a.garis(G, 3, [35, 24], [41, 26], [40, 33], [33, 35]); a.bulat('#4c260c', 21.5, 20, 12.5, 4); for (const x of [16, 24]) a.garis('rgba(160,140,120,.8)', 2.2, [x, 14], [x + 3, 9], [x, 4]); },
    pisgor(a) { a.piring(); for (const [x, y] of [[17, 29], [31, 29], [24, 22]]) { a.isi('#dd9a3a', c => { c.moveTo(x - 10, y + 3); c.quadraticCurveTo(x, y - 10, x + 10, y - 1); c.quadraticCurveTo(x + 3, y + 8, x - 10, y + 3); }); a.garis('#b9702a', 1.6, [x - 4, y + 1], [x + 4, y - 2]); } },
    surat(a) { a.isi('#f8e7c0', c => c.roundRect(5, 11, 38, 27, 3)); a.garis(G, 2, [6, 13], [24, 27], [42, 13]); a.bulat('#b91c1c', 24, 27, 5, 5, 1.8); },
    tas(a) { a.garis('#7c4a24', 5, [15, 17], [17, 7], [31, 7], [33, 17]); a.isi('#b9743a', c => c.roundRect(7, 14, 34, 29, 8)); a.isi('#d59554', c => c.roundRect(7, 14, 34, 15, 7)); a.isi('#f5c52c', c => c.roundRect(20, 25, 8, 8, 2)); },
    tenda(a) { a.isi('#e5483b', c => { c.moveTo(24, 6); c.lineTo(45, 24); c.lineTo(3, 24); c.closePath(); }); a.isi('#fff3d6', c => { c.moveTo(24, 6); c.lineTo(31, 24); c.lineTo(17, 24); c.closePath(); }, 0); a.isi('#e9cf9d', c => c.rect(8, 24, 32, 18)); a.isi('#7c4a24', c => c.rect(18, 28, 12, 14)); }
  };
  const simpan = {};
  window.ikon = nama => {
    if (!simpan[nama]) {
      const c = simpan[nama] = document.createElement('canvas');
      c.width = c.height = 144;
      const g = c.getContext('2d');
      g.scale(3, 3);
      const foto = window.GAMBAR_IKON && GAMBAR_IKON[nama];
      if (foto) { const pasang = () => { g.clearRect(0, 0, 48, 48); g.imageSmoothingQuality = 'high'; g.drawImage(foto, 0, 0, 48, 48); }; if (foto.complete && foto.naturalWidth) pasang(); else foto.addEventListener('load', pasang); }
      else if (!LUKIS[nama] && window.INFO && INFO[nama]) { g.font = '33px system-ui, "Noto Color Emoji", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(INFO[nama][0], 24, 26); }
      else (LUKIS[nama] || LUKIS.tas)(alat(g));
    }
    return simpan[nama];
  };
  // salinan ikon untuk ditempel di halaman
  window.ikonEl = nama => {
    const a = ikon(nama), c = document.createElement('canvas');
    c.width = c.height = 144;
    const salin = () => c.getContext('2d').drawImage(a, 0, 0), foto = window.GAMBAR_IKON && GAMBAR_IKON[nama];
    salin();
    if (foto && !foto.complete) foto.addEventListener('load', salin);
    return c;
  };

  // keterangan, emoji, dan tenaga bila dimakan langsung
  window.INFO = {
    bayam: ['🥬', 'Sayur daun segar. Bisa ditumis atau dijadikan pecel.', 5],
    cabai: ['🌶️', 'Pedasnya nendang. Bahan sambal dan pecel.', 2],
    jagung: ['🌽', 'Manis dan padat. Enak dibakar.', 10],
    lobak: ['🥣', 'Lobak putih yang renyah. Bahan sop sayur.', 5],
    wortel: ['🥕', 'Wortel Batu yang manis. Bahan sop sayur.', 8],
    bit: ['🍠', 'Umbi merah yang cantik dan manis.', 8],
    kubis: ['🥬', 'Kubis dataran tinggi. Bahan sop sayur.', 6],
    buncis: ['🫛', 'Buncis muda yang renyah.', 6],
    tomat: ['🍅', 'Tomat merah segar, enak dimakan langsung.', 12],
    apel: ['🍎', 'Apel Batu yang renyah, bahan pai apel.', 12],
    ikan: ['🐟', 'Ikan segar hasil memancing. Dimasak dulu, ya.', 0],
    telur: ['🥚', 'Telur ayam kampung.', 6],
    susu: ['🥛', 'Susu sapi segar dari kandang.', 20],
    susukambing: ['🥛', 'Susu kambing yang gurih.', 18],
    wol: ['🧶', 'Wol lembut dari domba. Warga suka menerimanya.', 0],
    pupuk: ['🪣', 'Sebar ke lahan: 3 tanaman yang belum matang tumbuh 1 hari lebih cepat.', 0]
  };
  // kesukaan warga: dua barang favorit dan satu yang tidak disukai
  window.SUKA = {
    sari: [['jagung', 'pai'], 'pupuk'], budi: [['ikanbakar', 'cabai'], 'wol'], hendra: [['kopi', 'apel'], 'pupuk'], inara: [['apel', 'bakwan'], 'pupuk'],
    indah: [['susu', 'sop', 'wortel'], 'cabai'], kanaya: [['wol', 'pecel', 'tomat'], 'pupuk'],
    angel: [['apel', 'keripik', 'ketan'], 'pupuk'], zahra: [['ketan', 'stroberi'], 'cabai'], rafly: [['susu', 'pisgor'], 'ikan'], robin: [['kopi', 'pisgor'], 'bit']
  };
})();
