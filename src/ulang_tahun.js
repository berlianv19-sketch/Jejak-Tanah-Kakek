// ==========================================
// ULANG TAHUN WARGA DAN RAKA: tercatat di kalender, hadiah di hari itu lebih berarti
// ==========================================
(function () {
  // [musim 0 kemarau / 1 hujan, tanggal]
  const HARI = { robin: [0, 4], sari: [0, 9], inara: [0, 13], kanaya: [0, 18], rafly: [0, 24], budi: [1, 3], indah: [1, 8], angel: [1, 13], zahra: [1, 19], hendra: [1, 25] }, RAKA = [0, 26];
  const UCAPAN = {
    robin: 'Kamu ingat?! Terakhir ada yang ingat itu Kakekmu, dia memberiku palu pertama.',
    sari: 'Ya ampun, saya sendiri hampir lupa. Sini, makan dulu, jangan pulang dengan perut kosong!',
    inara: 'Mas Raka ingat... Aku jadi tidak bisa berhenti senyum.',
    kanaya: 'Kadonya kubuka nanti malam ya, sambil makan kue. Terima kasih, Raka!',
    rafly: 'Kambingku saja lupa, kamu malah ingat. Terharu aku, serius!',
    budi: 'Umur bertambah, punggung makin protes. Tapi hari ini rasanya muda lagi, Rak.',
    indah: 'Aku akan menanam satu bunga hari ini, lalu kuberi nama Raka.',
    angel: 'Foto dulu, foto dulu! Ini ulang tahun terbaikku sejak pindah-pindah kota.',
    zahra: 'Semoga kebaikanmu kembali berlipat, Raka. Aku senang sekali.',
    hendra: 'Dua puluh tahun saya tidak merayakannya. ...Terima kasih, Mas Raka.'
  };
  const BALAS = { robin: ['kopi', 2], sari: ['sop', 1], inara: ['pai', 1], kanaya: ['pai', 1], rafly: ['susu', 2], budi: ['cabai', 2], indah: ['stroberi', 3], angel: ['ketan', 1], zahra: ['stroberi', 3], hendra: ['apel', 4] };
  const kini = (h = state.day) => [Math.floor((h - 1) / 28) % 2, (h - 1) % 28 + 1];
  const sama = (a, h) => { const k = kini(h); return a[0] === k[0] && a[1] === k[1]; };
  const siapa = (h = state.day) => Object.keys(HARI).find(id => state.npcs[id] && sama(HARI[id], h));
  window.ultahHariIni = siapa;

  function periksaHadiah() {
    const id = siapa(), n = id && state.npcs[id];
    if (!n || !n.giftedToday || state.daily.picked.ultah || uiOpen()) return;
    state.daily.picked.ultah = true;
    n.hearts = Math.min(5, n.hearts + 2);
    const [b, j] = BALAS[id];
    state.inventory.crops[b] = (state.inventory.crops[b] || 0) + j;
    catat('ultah');
    playSfx('coin');
    openModal(n.name, `Selamat ulang tahun, ${n.name}!\n\n"${UCAPAN[id]}"\n\n❤️ Keakraban naik 2 hati lagi (${n.hearts}/5).\n🎁 Raka dibawakan ${namaBarang(b)} x${j}.`, [], potretWarga(id), n.hearts);
    saveGame();
  }

  // ---------- Ulang tahun Raka: warga datang membawa kue ----------
  ADEGAN.DAFTAR.ultahraka = {
    peta: 'tanah_kakek', mulai: [22, 17],
    async main(A) {
      const tamu = ['sari', 'budi', 'robin', 'rafly', 'inara', 'kanaya'].filter(id => state.npcs[id] && state.npcs[id].hearts >= 2);
      if (!tamu.includes('sari')) tamu.unshift('sari');
      const LETAK = [[20, 18], [19, 16], [25, 18], [26, 16], [21, 16], [24, 16]];
      let lilin = 5, kue = false;
      state.player.dir = 'down';
      A.benda((g, cx, cy) => (kue ? [{ y: 17.9, draw() {
        const c = document.getElementById('gameCanvas').getContext('2d'), x = cx + 22.5 * 48 + 24, y = cy + 18 * 48 + 40, t = performance.now() / 1000;
        c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(x, y, 34, 8, 0, 0, 7); c.fill();
        c.strokeStyle = '#2a1a12'; c.lineWidth = 2; c.lineJoin = 'round';
        for (const [w, h, b, f] of [[30, 18, 0, '#8a5a34'], [30, 16, -18, '#fff1dc'], [21, 14, -33, '#f6a8bd']]) { c.fillStyle = f; c.beginPath(); c.roundRect(x - w, y + b - h, w * 2, h, 5); c.fill(); c.stroke(); }
        for (let i = 0; i < 5; i++) { const a = x - 14 + i * 7; c.fillStyle = ['#e5483b', '#4a90d9', '#f5cf4a', '#45a85a', '#a86bd0'][i]; c.fillRect(a - 1.5, y - 57, 3, 10); if (i < lilin) { const r = 4 + Math.sin(t * 12 + i) * 0.8; c.fillStyle = 'rgba(255,190,60,.35)'; c.beginPath(); c.arc(a, y - 61, r * 2.2, 0, 7); c.fill(); c.fillStyle = '#ffd85a'; c.beginPath(); c.ellipse(a, y - 61, r * 0.55, r, 0, 0, 7); c.fill(); } }
      } }] : []));
      await A.jeda(0.4);
      await A.bicara('raka', 'Sepi sekali pagi ini. Ke mana semua orang, ya?');
      tamu.slice(0, 6).forEach((id, i) => A.masuk(id, i % 2 ? 32 : 12, 16 + i % 3, i % 2 ? 'left' : 'right'));
      A.lihat(22.5, 17, 1.2);
      await Promise.all(tamu.slice(0, 6).map((id, i) => A.jalan(id, ...LETAK[i])));
      tamu.slice(0, 6).forEach(id => { A.hadap(id, 'raka'); A.pose(id, 'wave', 3); });
      kue = true;
      playSfx('coin');
      await A.bicara('sari', 'SELAMAT ULANG TAHUN, RAKA!');
      await A.bicara('raka', 'Kalian... Dari mana kalian tahu?');
      await A.bicara('sari', 'Kakekmu menulisnya di dinding warung. Setiap tahun, tanggal ini, beliau membeli satu kue.');
      await A.tugas({ teks: 'Tiup lilinnya!', dekat: 3.4, titik: true, sasaran: () => [22.5, 18], petunjuk: () => `Tekan AKSI. Lilin menyala: ${lilin}`, aksi() { lilin = Math.max(0, lilin - 1); playSfx('pop'); }, cek: () => !lilin, beres: 'Semua lilin padam!' });
      if (tamu.includes('budi')) await A.bicara('budi', 'Permintaannya jangan diceritakan. Nanti tidak jadi!');
      await A.bicara('raka', 'Tidak perlu meminta apa-apa. Semuanya sudah ada di sini.');
    },
    akhir() {
      if (state.ultahRaka === state.day) return;
      state.ultahRaka = state.day;
      const n = Object.values(state.npcs).filter(q => q.hearts >= 3).length, uang = 20000 + n * 15000;
      state.money += uang; state.stamina = state.maxStamina;
      setTimeout(() => showToast(`🎂 Raka mendapat amplop ${rupiah(uang)} dari warga, dan stamina penuh!`), 300);
    }
  };

  document.addEventListener('DOMContentLoaded', () => {
    setInterval(() => { if (state.seenIntro && !document.hidden) periksaHadiah(); }, 700);
    const isi = TAB_MENU.kalender.isi;
    TAB_MENU.kalender.isi = w => {
      isi(w);
      const m = kini()[0], kotak = w.querySelectorAll('.mu-kal > div');
      for (const id in HARI) if (HARI[id][0] === m && kotak[HARI[id][1] - 1]) kotak[HARI[id][1] - 1].appendChild(elemen('span', '', '🎂'));
      if (RAKA[0] === m) kotak[RAKA[1] - 1].appendChild(elemen('span', '', '🎉'));
      w.appendChild(elemen('h4', '', 'Ulang tahun musim ini'));
      for (const id in HARI) if (HARI[id][0] === m && state.npcs[id]) w.appendChild(elemen('div', '', `🎂 Hari ${HARI[id][1]}: ${state.npcs[id].name}`));
      if (RAKA[0] === m) w.appendChild(elemen('div', '', `🎉 Hari ${RAKA[1]}: Raka`));
      w.appendChild(elemen('div', '', 'Hadiah di hari ulang tahun menaikkan keakraban 2 hati lebih banyak.'));
    };
    const buka = window.openModal;
    window.openModal = (judul, teks, ...lain) => { const id = siapa(); buka(id && judul === state.npcs[id].name ? `${judul} 🎂` : judul, teks, ...lain); };
    const tidur = window.sleepNextDay;
    window.sleepNextDay = pingsan => {
      tidur(pingsan);
      const id = siapa(), besok = siapa(state.day + 1);
      if (sama(RAKA, state.day)) { if (!state.adegan) { state.adegan = 'ultahraka'; delete state.adeganOpsi; } antre(() => ADEGAN.mulai('ultahraka', {})); }
      if (id) antre(() => openModal(state.npcs[id].name, `Hari ini ${state.npcs[id].name} berulang tahun!\n\n🎁 Temui dan beri hadiah. Keakrabannya naik lebih banyak dari biasanya.`, [], potretWarga(id)));
      else if (besok) setTimeout(() => showToast(`🎂 Besok ${state.npcs[besok].name} berulang tahun. Siapkan hadiah!`), 5200);
      saveGame();
    };
  });
})();
