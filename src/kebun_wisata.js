// ==========================================
// KEBUN WISATA: Tanah Kakek dibuka untuk pengunjung. Raka mengatur harga tiket dan mempekerjakan warga.
// ==========================================
window.WISATA = (function () {
  const Q = state.wisata = state.wisata || {}, HARGA = 600000;
  const TIKET = [5000, 10000, 15000, 20000], jam = () => state.minutes / 60;
  const STAF = {
    rafly: ['🐐', 'Rafly, pemandu hewan', 25000, 'Pengunjung +35%.'],
    kanaya: ['🧁', 'Kanaya, penjaga kedai', 30000, 'Tiap pengunjung jajan Rp 6.000 di kedai.'],
    indah: ['🌷', 'Indah, perawat taman', 20000, 'Kepuasan pengunjung naik lebih cepat.']
  };
  Q.staf = Q.staf || {}; Q.tiket = Q.tiket || 10000; Q.puas = Q.puas == null ? 3 : Q.puas;
  const pohon = () => Object.values(state.farmPlots).filter(p => p.crop === 'apel' && p.age >= CROPS_DB.apel.days).length;
  const daya = () => 4 + Math.min(10, pohon()) * 0.8 + Math.min(10, (state.hewan || []).length) * 0.6 + (window.BANGUN_DESA ? BANGUN_DESA.jumlah() : 0) * 0.8 + (window.MUSEUM && MUSEUM.jumlah() >= 8 ? 2 : 0) + Math.min(10, PERKAKAS.hiasan()) * 0.4;
  // perkiraan pengunjung sehari: makin mahal makin sepi, makin puas makin ramai
  const pengunjung = (tiket = Q.tiket) => Math.max(1, Math.round(daya() * (0.55 + Q.puas * 0.16) * (Q.staf.rafly ? 1.35 : 1) * ({ 5000: 1.25, 10000: 1, 15000: 0.66, 20000: 0.4 }[tiket]) * (state.weather === 'hujan' ? 0.35 : 1)));
  const gaji = () => Object.keys(Q.staf).filter(k => Q.staf[k]).reduce((a, k) => a + STAF[k][2], 0);
  const untung = (n = pengunjung()) => n * (Q.tiket + (Q.staf.kanaya ? 6000 : 0)) - gaji();
  const buka = () => !!Q.buka && state.day > Q.buka, jamBuka = () => buka() && jam() >= 8 && jam() < 16.5;
  const bintang = n => '★'.repeat(Math.round(n)) + '☆'.repeat(5 - Math.round(n));

  const kelola = () => openModal('Loket Kebun Apel', `${bintang(Q.puas)} Kepuasan ${Q.puas.toFixed(1)}\n👥 Perkiraan hari ini: ${pengunjung()} pengunjung\n💰 Perkiraan untung: ${rupiah(untung())} per hari\n\nPohon apel dewasa (${pohon()}), hewan (${(state.hewan || []).length}), hiasan kebun, dan proyek desa membuat kebun makin menarik.`, [
    ...TIKET.map(t => ({ text: `${Q.tiket === t ? '✔' : '🎫'} Tiket ${rupiah(t)} (sekitar ${pengunjung(t)} orang)`, action: () => { Q.tiket = t; playSfx('pop'); saveGame(); kelola(); } })),
    ...Object.keys(STAF).map(k => ({ text: `${Q.staf[k] ? '✔' : STAF[k][0]} ${STAF[k][1]} (${rupiah(STAF[k][2])}/hari) ${STAF[k][3]}`, action: () => {
      if (state.npcs[k] && state.npcs[k].hearts < 3) return showToast(`${state.npcs[k].name} mau membantu kalau sudah 3 hati.`);
      Q.staf[k] = !Q.staf[k]; playSfx('pop'); saveGame(); kelola();
    } }))
  ], GB.potret('loket'));
  const bangun = () => openModal('Kebun Wisata', `"Mas, ini kebun apelnya boleh dimasuki?" Sudah tiga rombongan bertanya begitu minggu ini.\n\nRaka bisa membuka Tanah Kakek untuk pengunjung: gerbang, loket, dan kedai kecil.\n\n🏡 Biaya ${rupiah(HARGA)}, selesai besok pagi. Kebun tetap bisa dipakai bertani seperti biasa.`, [
    { text: `🔨 Bangun Kebun Wisata (${rupiah(HARGA)})`, action: () => { closeModal(); buy(HARGA, 'Gerbang kebun mulai dibangun!', () => { Q.buka = state.day; }); saveGame(); } }, { text: '↩ Nanti dulu', action: () => closeModal() }], SPRITES.raka_portrait);

  // ---------- Pengunjung minta sesuatu ----------
  const MAU = [['apel', 'Apel yang baru dipetik ada, Mas?'], ['susu', 'Katanya susu di sini segar sekali.'], ['keripik', 'Saya mau bawa oleh-oleh keripik apel.'], ['stroberi', 'Anak saya ingin stroberi.'], ['telur', 'Telur kampungnya dijual, Mas?'], ['madu', 'Ada madu asli? Yang dari hutan.'], ['anggrek', 'Bunganya boleh dibeli?'], ['pai', 'Saya dengar ada pai apel legendaris.'], ['wortel', 'Wortelnya kelihatan manis.'], ['tomat', 'Tomatnya merah sekali!']];
  const layani = (o, foto) => {
    if (o.hariWisata !== state.day) { o.hariWisata = state.day; o.mau = Math.random() < 0.7 ? MAU[Math.floor(Math.random() * MAU.length)] : null; o.sudah = false; }
    if (!o.mau || o.sudah) { o.teks = ['Udaranya segar!', 'Kebunnya rapi sekali.', 'Nanti saya ajak keluarga ke sini.', 'Domba itu melihat saya terus...', 'Foto di bawah pohon apel, yuk!'][Math.floor(Math.random() * 5)]; o.lama = 2.8; return true; }
    const [b, kata] = o.mau, harga = Math.round(ITEMS[b].price * 1.5 / 500) * 500;
    openModal(o.j.nama, `"${kata}"\n\n${INFO[b][0]} Ingin membeli 1 ${namaBarang(b)} seharga ${rupiah(harga)} (punya ${punyaBarang(b)}).`, [
      { text: `🤝 Jual (+${rupiah(harga)})`, action: () => { closeModal(); if (!punyaBarang(b)) return showToast(`${namaBarang(b)} tidak ada di tas.`); kurangiBarang(b); state.money += harga; o.sudah = true; Q.puas = Math.min(5, Q.puas + 0.08); playSfx('coin'); catat('tamu'); showToast('Pengunjung senang! Kepuasan naik.'); updateHUD(); saveGame(); } },
      { text: '🙏 Maaf, sedang habis', action: () => { closeModal(); o.sudah = true; showToast('"Tidak apa-apa, Mas. Lain kali saja."'); } }], foto);
    return true;
  };

  document.addEventListener('DOMContentLoaded', () => {
    pasangKeramaian('tanah_kakek', {
      warga: ['turis', 'bocah', 'ibu', 'backpacker', 'pelajar', 'remaja', 'bocah', 'kakek', 'turis', 'ibu', 'pelajar', 'remaja'],
      jalan: [[0, 0, 2880, 480], [0, 480, 1000, 720], [2400, 0, 2880, 1600], [0, 900, 700, 1600], [1740, 1000, 2400, 1600], [860, 980, 1740, 1600]],
      hadir: i => jamBuka() && i < Math.min(12, Math.max(3, pengunjung())) && !ADEGAN.aktif(), sapa: layani
    });
    const t = (gb, x, y, lain) => BENDA_PETA.tambah('tanah_kakek', Object.assign({ gb, x, y, ada: buka }, lain));
    t('gapkebun', 9.6, 19.7, { s: 1.05, padat: [190, 12], kaki: [[-80, 26, 12], [80, 26, 12]], tetap: true });
    t('loket', 21.2, 20.3, { s: 0.9, padat: [108, 20], sapa: kelola, lampu: [0, -50, 130] });
    t('kedai', 24.4, 20.3, { s: 0.9, padat: [108, 20], lampu: [0, -50, 130], sapa: () => openModal('Kedai Kebun', Q.staf.kanaya ? '"Selamat datang di kedai! Khusus pemilik kebun, gratis satu."' : 'Kedainya sepi. Pekerjakan Kanaya lewat loket supaya kedai ini buka.', Q.staf.kanaya ? [{ text: state.daily.picked.kedai ? '✔ Jatah hari ini sudah diambil' : '🥧 Ambil kudapan (+35 ⚡)', action: () => { closeModal(); if (state.daily.picked.kedai) return; state.daily.picked.kedai = true; state.stamina = Math.min(state.maxStamina, state.stamina + 35); playSfx('pop'); updateHUD(); showToast('Hangat dan manis! +35 ⚡'); } }] : [], GB.potret('kedai')) });
    BENDA_PETA.tambah('tanah_kakek', { gb: 'lahan', x: 21.2, y: 20.3, s: 1.15, ada: () => !Q.buka && state.day >= 10 && !ADEGAN.aktif(), padat: [100, 12], jangkau: 10, tetap: true, sapa: bangun });
    BENDA_PETA.tambah('tanah_kakek', { gb: 'proyek', x: 21.2, y: 20.3, ada: () => !!Q.buka && !buka() && !ADEGAN.aktif(), padat: [108, 14], tetap: true, sapa: () => showToast('Gerbang kebun sedang dibangun. Selesai besok pagi.') });

    const tidur = window.sleepNextDay;
    window.sleepNextDay = pingsan => {
      const ramai = buka() ? pengunjung() : 0, n = ramai ? untung(ramai) : 0;
      tidur(pingsan);
      if (ramai) {
        state.money = Math.max(0, state.money + n);
        Q.total = (Q.total || 0) + ramai; catat('uangwisata', Math.max(0, n));
        // kepuasan bergerak ke arah daya tarik kebun
        const tuju = Math.min(5, 2 + daya() / 7 + (Q.staf.indah ? 0.6 : 0) - (Q.tiket > 12000 ? 0.5 : 0));
        Q.puas += (tuju - Q.puas) * (Q.staf.indah ? 0.25 : 0.14);
        setTimeout(() => showToast(`🏡 Kebun Wisata kemarin: ${ramai} pengunjung, ${n >= 0 ? 'untung' : 'rugi'} ${rupiah(Math.abs(n))}.`), 6000);
      }
      if (Q.buka && state.day === Q.buka + 1) antre(() => openModal('Kebun Wisata dibuka!', 'Mobil pertama datang sebelum loket sempat dibuka.\n\n🎫 Atur harga tiket dan pegawai di loket\n👥 Pengunjung datang pukul 08.00 sampai 16.30\n🤝 Ajak bicara mereka. Banyak yang mau membeli hasil kebun dengan harga lebih tinggi', [], GB.potret('gapkebun')));
      saveGame(); updateHUD();
    };
    PRESTASI.push(['🏡', 'Juragan Wisata', 'Sambut 200 pengunjung di Kebun Wisata', 200, () => Q.total || 0]);
  });
  return { Q, buka, pengunjung, untung, kelola, daya };
})();
