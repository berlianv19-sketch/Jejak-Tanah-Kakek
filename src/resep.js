// ==========================================
// RESEP & DAPUR
// ==========================================
(function () {
  // bahan, harga jual, tenaga, istimewa (butuh rumah tahap 2)
  const RESEP = {
    tumis: { nama: 'Tumis Bayam', bahan: { bayam: 1 }, harga: 24000, tenaga: 45, emoji: '🥬' },
    dadar: { nama: 'Telur Dadar', bahan: { telur: 2 }, harga: 16000, tenaga: 40, emoji: '🍳' },
    jagungbakar: { nama: 'Jagung Bakar', bahan: { jagung: 1 }, harga: 54000, tenaga: 55, emoji: '🌽' },
    pecel: { nama: 'Pecel Sayur', bahan: { bayam: 1, cabai: 1 }, harga: 60000, tenaga: 70, emoji: '🥗' },
    ikanbakar: { nama: 'Ikan Bakar Sambal', bahan: { ikan: 1, cabai: 1 }, harga: 52000, tenaga: 80, emoji: '🐟' },
    sopsayur: { nama: 'Sop Sayur', bahan: { wortel: 1, kubis: 1, lobak: 1 }, harga: 102000, tenaga: 90, emoji: '🥘' },
    bakwan: { nama: 'Bakwan Jagung', bahan: { jagung: 1, bayam: 1 }, harga: 80000, tenaga: 85, emoji: '🧆', istimewa: true },
    sop: { nama: 'Sop Jagung Susu', bahan: { jagung: 1, susu: 1 }, harga: 84000, tenaga: 100, emoji: '🍲', istimewa: true },
    pai: { nama: 'Pai Apel Batu', bahan: { apel: 3, telur: 1, susu: 1 }, harga: 66000, tenaga: 110, emoji: '🥧', istimewa: true }
  };
  window.RESEP = RESEP;
  // olahan gudang kerajinan apel (rumah tahap 4)
  const OLAHAN = {
    keripik: { nama: 'Keripik Apel', bahan: { apel: 3 }, harga: 32000, tenaga: 45, emoji: '🥠' },
    sariapel: { nama: 'Sari Apel', bahan: { apel: 4 }, harga: 44000, tenaga: 65, emoji: '🧃' }
  };
  for (const k in { ...RESEP, ...OLAHAN }) {
    const r = RESEP[k] || OLAHAN[k];
    ITEMS[k] = { name: r.nama, price: r.harga, masakan: true };
    INFO[k] = [r.emoji, `${OLAHAN[k] ? 'Oleh-oleh khas Batu buatan gudang Kakek.' : 'Masakan rumah.'} Bahan: ${Object.entries(r.bahan).map(([b, n]) => `${n} ${b}`).join(' + ')}.`, r.tenaga];
    state.inventory.crops[k] = state.inventory.crops[k] || 0;
  }

  // jajanan yang dibeli lalu dibungkus: enak dimakan, cocok untuk hadiah
  for (const [k, nama, harga, emoji, ket, tenaga] of [
    ['ketan', 'Ketan Susu', 8000, '🍚', 'Ketan susu legendaris dari Alun-Alun.', 50], ['stroberi', 'Stroberi', 6000, '🍓', 'Stroberi Batu yang segar.', 20],
    ['kopi', 'Kopi Hitam', 3000, '☕', 'Kopi tubruk dari Warung Pojok.', 25], ['pisgor', 'Pisang Goreng', 4000, '🍌', 'Pisang goreng hangat dari Warung Pojok.', 30]]) {
    ITEMS[k] = { name: nama, price: harga, masakan: true };
    INFO[k] = [emoji, `${ket} Banyak yang suka menerimanya.`, tenaga];
    state.inventory.crops[k] = state.inventory.crops[k] || 0;
  }

  const punya = b => (b === 'ikan' ? state.inventory.fish : state.inventory.crops[b] || 0);
  const nama = b => (b === 'ikan' ? 'Ikan' : ITEMS[b].name);
  window.punyaBarang = punya;
  window.namaBarang = nama;
  window.kurangiBarang = (b, n = 1) => { if (b === 'ikan') state.inventory.fish -= n; else state.inventory.crops[b] -= n; };
  const bisa = r => Object.entries(r.bahan).every(([b, n]) => punya(b) >= n);

  window.bukaDapur = () => {
    const mewah = state.rumah > 1, menit = state.rumah > 3 ? 15 : 30;
    openModal('Dapur Kakek', `Pilih masakan (${menit} menit). Hasilnya masuk tas: bisa dimakan, dihadiahkan, atau dijual.${mewah ? '' : '\nResep bertanda 🔒 butuh rumah tahap 2 (menu Tas > Bangun).'}`,
      Object.entries(RESEP).map(([k, r]) => {
        const kunci = r.istimewa && !mewah;
        return {
          text: `${kunci ? '🔒' : r.emoji} ${r.nama}: ${Object.entries(r.bahan).map(([b, n]) => `${nama(b)} ${Math.min(punya(b), 99)}/${n}`).join(', ')}${!kunci && bisa(r) ? ' ✔' : ''}`,
          action: () => {
            if (kunci) return showToast('Resep ini butuh dapur rumah tahap 2.');
            if (!bisa(r)) return showToast('Bahannya belum cukup.');
            for (const b in r.bahan) kurangiBarang(b, r.bahan[b]);
            state.inventory.crops[k]++;
            catat('masak');
            playSfx('pop');
            showToast(`${r.nama} matang! Masuk ke tas.`);
            advanceTime(menit);
            if (state.currentMap === 'interior_kakek' && state.minutes > 360) bukaDapur(); else closeModal();
          }
        };
      }), ikon('sop'));
  };

  window.bukaGudang = () => openModal('Gudang Kerajinan Apel', `Apel di tas: ${punya('apel')}. Olahan apel lebih mahal daripada apel mentah (20 menit, -4 ⚡).`,
    Object.entries(OLAHAN).map(([k, r]) => ({
      text: `${r.emoji} ${r.nama}: Apel ${Math.min(punya('apel'), 99)}/${r.bahan.apel} → ${rupiah(ITEMS[k].price)}${bisa(r) ? ' ✔' : ''}`,
      action: () => {
        if (!bisa(r)) return showToast('Apelnya belum cukup.');
        if (!consumeStamina(4)) return;
        kurangiBarang('apel', r.bahan.apel);
        state.inventory.crops[k]++;
        catat('olah');
        playSfx('pop');
        showToast(`${r.nama} jadi! Masuk ke tas.`);
        advanceTime(20);
        if (state.currentMap === 'tanah_kakek') bukaGudang(); else closeModal();
      }
    })), ikon('sariapel'));

  // ---------- Hadiah: pilih barangnya ----------
  window.giveGift = (npc, color) => {
    if (npc.giftedToday) return showToast(`${npc.name} sudah menerima hadiah hari ini.`);
    setTimeout(() => {
      const id = Object.keys(state.npcs).find(k => state.npcs[k] === npc), tahu = (state.tahu = state.tahu || {})[id] = state.tahu[id] || {};
      const ada = ['ikan', ...Object.keys(ITEMS)].filter(b => punya(b) > 0);
      if (!ada.length) return showToast('Belum ada barang di tas untuk dihadiahkan.');
      openModal(`Hadiah untuk ${npc.name}`, 'Mau memberi apa? Kesukaan tiap warga berbeda-beda.', ada.map(b => ({
        text: `${INFO[b][0]} ${nama(b)} (${punya(b)})${tahu[b] === 2 ? ' 💖' : tahu[b] === 0 ? ' 💔' : ''}`,
        action: () => {
          closeModal();
          const [suka, benci] = SUKA[id] || [[], ''];
          const nilai = suka.includes(b) ? 2 : b === benci ? 0 : 1;
          tahu[b] = nilai;
          if (!nilai) return showToast(`${npc.name} tersenyum kikuk dan mengembalikan ${nama(b).toLowerCase()}. Sepertinya kurang suka.`);
          kurangiBarang(b);
          npc.giftedToday = true;
          npc.hearts = Math.min(5, npc.hearts + nilai);
          playSfx('coin');
          const w = typeof walkers !== 'undefined' && walkers[id];
          if (w) w.waveUntil = Date.now() + 2500;
          spawnFloatingText(npc.x, npc.y, nilai === 2 ? '+❤️❤️ Kesukaanku!' : '+❤️ Suka!', color);
          showToast(nilai === 2 ? `Wah, ${nama(b)} itu kesukaan ${npc.name}! (${npc.hearts}/5 ❤️)` : `${npc.name} senang menerima ${nama(b).toLowerCase()}! (${npc.hearts}/5 ❤️)`);
        }
      })), potretWarga(id), npc.hearts);
    }, 0);
  };
  window.potretWarga = id => (NPCS_REGISTRY[id] ? NPCS_REGISTRY[id].getDialog(state, state.npcs[id]).portrait : SPRITES[id]);
})();
