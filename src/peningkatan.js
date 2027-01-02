// ==========================================
// PENINGKATAN: rumah, kandang, lahan, dan perlengkapan
// ==========================================
(function () {
  state.bangun = state.bangun || {};
  const B = {
    sepatu: ['👟', 'Sepatu Lari', 150000, 'Raka berjalan 30% lebih cepat di semua tempat.'],
    irigasi: ['💧', 'Irigasi Kebun', 350000, 'Semua tanaman tersiram sendiri tiap pagi.']
  };
  const ALAT = { hoe: ['⛏️', 'Cangkul Besi', 150000, 'Mencangkul hanya memakai setengah stamina. Tahan 140 kali pakai.'], water: ['🚿', 'Gembor Besi', 120000, 'Sekali siram mengenai 3 petak. Tahan 170 kali pakai.'] };

  window.hitungStamina = () => {
    const maks = 100 + (Object.values(state.npcs).some(n => n.married) ? 20 : 0) + (state.rumah - 1) * 20 + (state.warisan ? 20 : 0);
    state.maxStamina = maks;
    state.stamina = Math.min(maks, state.stamina);
  };

  TAB_MENU.bangun = { emoji: '🏠', nama: 'Bangun', isi(w) {
    w.appendChild(elemen('div', '', `💰 Uang Raka: ${rupiah(state.money)}`));
    const kartu = (data, punya, simpan) => {
      for (const k in data) {
        const [e, nama, harga, ket] = data[k], ada = punya[k];
        w.appendChild(elemen('div', 'mu-kartu', null, elemen('div', '', null, elemen('b', '', `${e} ${nama}`), elemen('small', '', ket)),
          tombolMenu(ada ? '✔ Dimiliki' : rupiah(harga), () => { buy(harga, `${nama} selesai dipasang!`, () => { simpan[k] = true; if (k === 'irigasi') waterAllPlots(); }); segarkanMenu(); }, '', ada || state.money < harga)));
      }
    };
    kartuTahap(w);
    w.appendChild(elemen('h4', '', 'Lahan dan perlengkapan'));
    kartu(B, state.bangun, state.bangun);
    w.appendChild(elemen('h4', '', 'Alat kebun (bisa juga dibuat di Meja Kerja)'));
    for (const k in ALAT) {
      const [e, nama, harga, ket] = ALAT[k], ada = PERKAKAS.tingkat(k) > 1;
      w.appendChild(elemen('div', 'mu-kartu', null, elemen('div', '', null, elemen('b', '', `${e} ${nama}`), elemen('small', '', ada ? `Raka masih memakai ${PERKAKAS.nama(k)}.` : ket)),
        tombolMenu(ada ? '✔ Dimiliki' : rupiah(harga), () => { buy(harga, `${nama} dibeli!`, () => PERKAKAS.beri(k, 2)); segarkanMenu(); }, '', ada || state.money < harga)));
    }
  } };
})();
