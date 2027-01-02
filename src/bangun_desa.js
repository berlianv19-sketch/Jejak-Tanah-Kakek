// ==========================================
// BANGUN DESA BERSAMA: uang hasil kebun dipakai membangun desa, petanya ikut berubah
// Dibuka dari Papan Kerja atau Menu, tab Bangun. Mulai musim kedua kontrak, atau setelah cerita tamat.
// ==========================================
window.BANGUN_DESA = (function () {
  const D = state.desa = state.desa || {};
  const PROYEK = {
    gapura: { emoji: '⛩️', nama: 'Gapura Desa', harga: 200000, hari: 1, gb: 'gapura', ket: 'Gerbang di jalan masuk dari Selecta.', guna: 'Wisatawan memberi sumbangan Rp 10.000 tiap pagi.' },
    lampu: { emoji: '🏮', nama: 'Lampu Jalan', harga: 300000, hari: 1, gb: 'lampu', ket: 'Sepuluh lampu di sepanjang jalan desa.', guna: 'Jalan jadi nyaman: Raka bergerak 10% lebih cepat di desa.' },
    kebun: { emoji: '🍎', nama: 'Kebun Apel Warga', harga: 450000, hari: 2, gb: 'pohonapel', ket: 'Enam pohon apel di lahan kosong dekat kolam.', guna: 'Warga menitipkan 3 apel untuk Raka tiap pagi.' },
    taman: { emoji: '🏡', nama: 'Taman Sungai', harga: 600000, hari: 2, gb: 'gazebo', ket: 'Gazebo, ayunan, dan bunga di tepi sungai.', guna: 'Sekali sehari Raka bisa beristirahat (+35 ⚡).' },
    kios: { emoji: '🏪', nama: 'Kios Tani', harga: 750000, hari: 2, gb: 'kios', ket: 'Kios hasil bumi di pinggir jalan utama.', guna: 'Jual hasil kebun 10% lebih mahal dan langsung dibayar.' }
  };
  const jadi = k => !!D[k] && state.day >= D[k] + PROYEK[k].hari, dikerjakan = k => !!D[k] && !jadi(k);
  const jumlah = () => Object.keys(PROYEK).filter(jadi).length;
  const terbuka = () => !!(state.cerita && (state.cerita.tamat || (window.CERITA && CERITA.hari() >= 29)));

  function mulai(k) {
    const p = PROYEK[k];
    if (Object.keys(PROYEK).some(dikerjakan)) return showToast('Warga masih mengerjakan satu proyek. Tunggu sampai selesai, ya.');
    buy(p.harga, `Gotong royong ${p.nama} dimulai! Selesai dalam ${p.hari} hari.`, () => { D[k] = state.day; playSfx('hoe'); });
  }
  function isi(w) {
    w.appendChild(elemen('h4', '', `🏘️ Bangun Desa Bersama (${jumlah()}/${Object.keys(PROYEK).length})`));
    if (!terbuka()) { w.appendChild(elemen('div', '', 'Terbuka mulai musim kedua kontrak Pak Hendra, saat warga mulai percaya pada Raka.')); return; }
    for (const k in PROYEK) {
      const p = PROYEK[k], sudah = jadi(k), jalan = dikerjakan(k);
      w.appendChild(elemen('div', 'mu-kartu', null, elemen('div', '', null, elemen('b', '', `${p.emoji} ${p.nama}`), elemen('small', '', `${p.ket} ${p.guna}`)),
        tombolMenu(sudah ? '✔ Sudah jadi' : jalan ? `🔨 ${D[k] + p.hari - state.day} hari lagi` : rupiah(p.harga), () => { mulai(k); segarkanMenu(); }, '', sudah || jalan || state.money < p.harga)));
    }
  }

  function bukaKios() {
    const ada = Object.keys(ITEMS).filter(b => b !== 'boneka' && punyaBarang(b) > 0 && !PERKAKAS.terkunci(b)), harga = b => Math.round(ITEMS[b].price * 1.1 / 100) * 100;
    if (!ada.length) return openModal('Kios Tani', '"Lapaknya kosong, Mas Raka. Kalau ada panen, bawa ke sini ya!"', [], GB.potret('kios'));
    const jual = daftar => { const n = daftar.reduce((a, b) => a + harga(b) * punyaBarang(b), 0); daftar.forEach(b => { catat('setor', harga(b) * punyaBarang(b)); kurangiBarang(b, punyaBarang(b)); }); state.money += n; playSfx('coin'); showToast(`Terjual! +${rupiah(n)}, tercatat sebagai setoran koperasi.`); updateHUD(); saveGame(); closeModal(); };
    openModal('Kios Tani', 'Harganya 10% di atas koperasi dan langsung dibayar:', [
      { text: `🧺 Jual semua (+${rupiah(ada.reduce((a, b) => a + harga(b) * punyaBarang(b), 0))})`, action: () => jual(ada) },
      ...ada.slice(0, 9).map(b => ({ text: `${INFO[b][0]} ${namaBarang(b)} x${punyaBarang(b)} (+${rupiah(harga(b) * punyaBarang(b))})`, action: () => jual([b]) }))
    ], GB.potret('kios'));
  }
  const duduk = () => openModal('Taman Sungai', 'Suara air, angin, dan anak-anak yang bermain ayunan.', [{ text: '🍃 Beristirahat sebentar (30 menit, +35 ⚡)', action: () => {
    closeModal();
    if (state.daily.picked.taman) return showToast('Raka sudah beristirahat di sini hari ini.');
    state.daily.picked.taman = true;
    state.stamina = Math.min(state.maxStamina, state.stamina + 35);
    advanceTime(30);
    showToast('Badan terasa ringan lagi. +35 ⚡');
  } }], GB.potret('gazebo'));

  // anak-anak bermain ayunan di siang hari
  function ayunan(c, x, y, malam) {
    const t = performance.now() / 1000;
    for (let i = 0; i < 2; i++) {
      const a = malam ? 0 : Math.sin(t * 1.9 + i * 1.7) * 0.5, px = x - 24 + i * 46, py = y - 82, bx = px + Math.sin(a) * 52, by = py + Math.cos(a) * 52;
      c.strokeStyle = '#3d3a37'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(px - 8, py); c.lineTo(bx - 8, by); c.moveTo(px + 8, py); c.lineTo(bx + 8, by); c.stroke();
      if (!malam && state.weather !== 'hujan') {
        c.save(); c.translate(bx, by); c.rotate(-a * 0.6);
        for (const [f, k] of [[['#e5483b', '#4a7bbd'][i], () => c.roundRect(-7, -19, 14, 17, 5)], ['#e9b48a', () => c.arc(0, -25, 8, 0, 7)], ['#3a2417', () => c.ellipse(0, -28, 8.6, 6.4, 0, 3, 6.5)], [['#3b5f94', '#5b4636'][i], () => c.roundRect(-6, -4, 12, 11, 3)]]) { c.fillStyle = f; c.strokeStyle = '#2a1a12'; c.lineWidth = 1.5; c.beginPath(); k(); c.fill(); c.stroke(); }
        c.restore();
      }
      c.fillStyle = '#b9784a'; c.strokeStyle = '#2a1a12'; c.lineWidth = 1.5; c.beginPath(); c.rect(bx - 12, by - 1, 24, 5); c.fill(); c.stroke();
    }
  }
  const LAMPU = [[16.25, 4.7], [20.2, 6.35], [8.6, 10.6], [18.3, 14.9], [23.1, 15.9], [28.2, 16], [17.2, 17.9], [15.95, 20.9], [19.3, 24.3], [16.95, 28.6]];

  document.addEventListener('DOMContentLoaded', () => {
    const t = (gb, x, y, k, lain = {}) => BENDA_PETA.tambah('desa_kakek', Object.assign({ gb, x, y, ada: () => jadi(k) }, lain));
    t('gapura', 15.1, 2.5, 'gapura', { padat: [190, 14], kaki: [[-76, 36, 14], [76, 36, 14]], tetap: true });
    LAMPU.forEach(([x, y]) => t('lampu', x, y, 'lampu', { padat: [12, 8], lampu: [0, -72, 150] }));
    for (const [x, y] of [[24.7, 3.5], [26.5, 3.4], [28.3, 3.5], [25.6, 5], [27.4, 5], [29.2, 5]]) t('pohonapel', x, y, 'kebun', { padat: [22, 12] });
    t('gazebo', 14.7, 27.1, 'taman', { padat: [140, 30], sapa: duduk, lampu: [0, -60, 150] });
    t('ayunan', 17, 29, 'taman', { s: 0.92, padat: [100, 8], gambar: ayunan, tetap: true });
    t('taman', 14.6, 24, 'taman', { s: 0.85, padat: [96, 14] });
    t('bangku', 16.9, 24.6, 'taman', { padat: [56, 12], sapa: duduk });
    t('kios', 22.9, 6.9, 'kios', { padat: [118, 24], sapa: bukaKios, lampu: [0, -60, 130] });
    // pagar bambu di tempat yang sedang dikerjakan
    for (const [k, x, y] of [['gapura', 15.1, 2.5], ['lampu', 18.4, 14.9], ['kebun', 27, 4.9], ['taman', 14.9, 27], ['kios', 22.9, 6.9]]) BENDA_PETA.tambah('desa_kakek', { gb: 'proyek', x, y, ada: () => dikerjakan(k), padat: [108, 14], tetap: true });

    // papan lahan kosong: proyek yang sudah boleh dibangun tapi belum dimulai
    for (const [k, x, y] of [['kebun', 27, 4.9], ['taman', 14.9, 27], ['kios', 22.9, 6.9]]) BENDA_PETA.tambah('desa_kakek', { gb: 'lahan', x, y, ada: () => !D[k] && terbuka(), padat: [92, 12], jangkau: 10, tetap: true, sapa: () => openModal(`Lahan Kosong: ${PROYEK[k].nama}`, `${PROYEK[k].ket}\n\n✨ ${PROYEK[k].guna}\n💰 ${rupiah(PROYEK[k].harga)}, selesai dalam ${PROYEK[k].hari} hari.`, [{ text: `🔨 Bangun ${PROYEK[k].nama}`, action: () => { closeModal(); mulai(k); saveGame(); } }], GB.potret(PROYEK[k].gb)) });
    const tab = TAB_MENU.bangun.isi;
    TAB_MENU.bangun.isi = w => { tab(w); isi(w); };
    const buka = window.openModal;
    window.openModal = (judul, teks, pilihan = [], potret = null, h = null) => {
      if (judul === 'Papan Kerja Harian Desa') pilihan = [...pilihan, { text: `🏘️ Bangun Desa Bersama (${jumlah()}/${Object.keys(PROYEK).length})`, action: () => { closeModal(); bukaMenu('bangun'); setTimeout(() => { const q = document.querySelector('.mu-isi'); if (q) q.scrollTop = q.scrollHeight; }, 50); } }];
      buka(judul, teks, pilihan, potret, h);
    };
    const tidur = window.sleepNextDay;
    window.sleepNextDay = pingsan => {
      const belum = Object.keys(PROYEK).filter(dikerjakan);
      tidur(pingsan);
      if (jadi('gapura')) state.money += 10000;
      if (jadi('kebun')) state.inventory.crops.apel += 3;
      belum.filter(jadi).forEach(k => {
        const p = PROYEK[k];
        for (const id in state.npcs) if ((NPCS_REGISTRY[id] ? NPCS_REGISTRY[id].defaultState.map : 'desa_kakek') === 'desa_kakek' || ['sari', 'budi'].includes(id)) state.npcs[id].hearts = Math.min(5, state.npcs[id].hearts + 1);
        antre(() => { playSfx('coin'); openModal(`${p.nama} selesai!`, `Warga bergotong royong sampai malam, dan pagi ini ${p.nama.toLowerCase()} sudah berdiri.\n\n✨ ${p.guna}\n❤️ Keakraban dengan warga desa naik 1 hati.`, [], GB.potret(p.gb)); });
      });
      saveGame(); updateHUD();
    };
  });
  return { PROYEK, jadi, jumlah, terbuka, laju: () => (state.currentMap === 'desa_kakek' && jadi('lampu') ? 1.1 : 1) };
})();
