// ==========================================
// RESEP & DAPUR
// ==========================================
(function () {
  // bahan, harga jual, tenaga, istimewa (butuh Dapur Baru)
  const RESEP = {
    tumis: { nama: 'Tumis Bayam', bahan: { bayam: 1 }, harga: 24000, tenaga: 45, emoji: '🥬' },
    dadar: { nama: 'Telur Dadar', bahan: { telur: 2 }, harga: 16000, tenaga: 40, emoji: '🍳' },
    jagungbakar: { nama: 'Jagung Bakar', bahan: { jagung: 1 }, harga: 54000, tenaga: 55, emoji: '🌽' },
    pecel: { nama: 'Pecel Sayur', bahan: { bayam: 1, cabai: 1 }, harga: 60000, tenaga: 70, emoji: '🥗' },
    ikanbakar: { nama: 'Ikan Bakar Sambal', bahan: { ikan: 1, cabai: 1 }, harga: 52000, tenaga: 80, emoji: '🐟' },
    bakwan: { nama: 'Bakwan Jagung', bahan: { jagung: 1, bayam: 1 }, harga: 80000, tenaga: 85, emoji: '🧆', istimewa: true },
    sop: { nama: 'Sop Jagung Susu', bahan: { jagung: 1, susu: 1 }, harga: 84000, tenaga: 100, emoji: '🍲', istimewa: true },
    pai: { nama: 'Pai Apel Batu', bahan: { apel: 3, telur: 1, susu: 1 }, harga: 66000, tenaga: 110, emoji: '🥧', istimewa: true }
  };
  window.RESEP = RESEP;
  for (const k in RESEP) {
    const r = RESEP[k];
    ITEMS[k] = { name: r.nama, price: r.harga, masakan: true };
    INFO[k] = [r.emoji, `Masakan rumah. Bahan: ${Object.entries(r.bahan).map(([b, n]) => `${n} ${b}`).join(' + ')}.`, r.tenaga];
    state.inventory.crops[k] = state.inventory.crops[k] || 0;
  }

  const punya = b => (b === 'ikan' ? state.inventory.fish : state.inventory.crops[b] || 0);
  const nama = b => (b === 'ikan' ? 'Ikan' : ITEMS[b].name);
  window.punyaBarang = punya;
  window.namaBarang = nama;
  window.kurangiBarang = (b, n = 1) => { if (b === 'ikan') state.inventory.fish -= n; else state.inventory.crops[b] -= n; };
  const bisa = r => Object.entries(r.bahan).every(([b, n]) => punya(b) >= n);

  window.bukaDapur = () => {
    const mewah = state.bangun && state.bangun.dapur;
    openModal('Dapur Kakek', `Pilih masakan (30 menit). Hasilnya masuk tas: bisa dimakan, dihadiahkan, atau dijual.${mewah ? '' : '\nResep bertanda 🔒 butuh Dapur Baru (menu Tas > Bangun).'}`,
      Object.entries(RESEP).map(([k, r]) => {
        const kunci = r.istimewa && !mewah;
        return {
          text: `${kunci ? '🔒' : r.emoji} ${r.nama}: ${Object.entries(r.bahan).map(([b, n]) => `${nama(b)} ${Math.min(punya(b), 99)}/${n}`).join(', ')}${!kunci && bisa(r) ? ' ✔' : ''}`,
          action: () => {
            if (kunci) return showToast('Resep ini butuh Dapur Baru.');
            if (!bisa(r)) return showToast('Bahannya belum cukup.');
            for (const b in r.bahan) kurangiBarang(b, r.bahan[b]);
            state.inventory.crops[k]++;
            catat('masak');
            playSfx('pop');
            showToast(`${r.nama} matang! Masuk ke tas.`);
            advanceTime(30);
            if (state.currentMap === 'interior_kakek' && state.minutes > 360) bukaDapur(); else closeModal();
          }
        };
      }), ikon('sop'));
  };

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
