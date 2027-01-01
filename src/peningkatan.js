// ==========================================
// PENINGKATAN: rumah, kandang, lahan, dan perlengkapan
// ==========================================
(function () {
  state.bangun = state.bangun || {};
  const B = {
    kasur: ['🛏️', 'Kasur Empuk', 120000, 'Stamina maksimal +20.'],
    sepatu: ['👟', 'Sepatu Lari', 150000, 'Raka berjalan 30% lebih cepat di semua tempat.'],
    dapur: ['🍳', 'Dapur Baru', 200000, 'Membuka resep Bakwan Jagung, Sop Jagung Susu, dan Pai Apel.'],
    kandang: ['🏚️', 'Kandang Luas', 250000, 'Setiap kandang memberi 1 hasil tambahan.'],
    irigasi: ['💧', 'Irigasi Kebun', 350000, 'Semua tanaman tersiram sendiri tiap pagi.']
  };
  const ALAT = { hoe: ['⛏️', 'Cangkul Besi', 150000, 'Mencangkul hanya memakai setengah stamina.'], can: ['🚿', 'Gembor Besar', 120000, 'Sekali siram mengenai 3 petak.'] };

  window.hitungStamina = () => {
    const maks = 100 + (Object.values(state.npcs).some(n => n.married) ? 20 : 0) + (state.bangun.kasur ? 20 : 0) + (state.warisan ? 20 : 0);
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
    w.appendChild(elemen('h4', '', 'Rumah dan lahan'));
    kartu(B, state.bangun, state.bangun);
    w.appendChild(elemen('h4', '', 'Alat kebun'));
    kartu(ALAT, state.upgrades, state.upgrades);
  } };
})();
