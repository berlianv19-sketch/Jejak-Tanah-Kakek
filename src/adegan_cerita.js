// ==========================================
// ADEGAN CERITA: malam badai (bermain memasang terpal), kunjungan Pak Hendra, dan tawaran koper
// Mesin adegannya ada di adegan.js, jadwalnya di cerita.js.
// ==========================================
(function () {
  const T = 48, TANAH = 'tanah_kakek', HALAMAN = [11, 14];
  const kanvas = () => document.getElementById('gameCanvas').getContext('2d');

  // ---------- Malam badai ----------
  // lebar kain 4 petak, tinggi 2,6 petak; x, y = tengah kain
  function terpal(g, x, y, umur, no) {
    const muncul = Math.min(1, umur / 0.45), w = 96 * (0.4 + 0.6 * muncul), h = 62 * muncul, t = performance.now() / 1000, W = ['#2f6fb5', '#2f8a5a'][no % 2], W2 = ['#5b97d6', '#58b384'][no % 2], tepi = ['#173a63', '#16492f'][no % 2];
    const G = (i, n, k) => Math.sin(t * 9 + i * 1.9 + no) * 3.2 * k;
    g.save(); g.translate(x, y); g.lineJoin = 'round';
    g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(0, 12, w + 6, h * 0.86, 0, 0, 7); g.fill();
    // tali dan patok
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      g.strokeStyle = '#d8c39a'; g.lineWidth = 2; g.beginPath(); g.moveTo(a * w, b * h * 0.8); g.lineTo(a * (w + 15), b * h * 0.8 + 13); g.stroke();
      g.fillStyle = '#6b431f'; g.strokeStyle = '#2b160a'; g.lineWidth = 1.5; g.fillRect(a * (w + 15) - 3, b * h * 0.8 + 6, 6, 14); g.strokeRect(a * (w + 15) - 3, b * h * 0.8 + 6, 6, 14);
    }
    g.beginPath(); g.moveTo(-w, -h * 0.8);
    for (let i = 1; i <= 6; i++) g.lineTo(-w + w * 2 * i / 6, -h * 0.8 + G(i, 6, i < 6 ? 1 : 0));
    for (let i = 1; i <= 4; i++) g.lineTo(w + G(i + 9, 4, i < 4 ? 1 : 0), -h * 0.8 + h * 1.6 * i / 4);
    for (let i = 1; i <= 6; i++) g.lineTo(w - w * 2 * i / 6, h * 0.8 + G(i + 20, 6, i < 6 ? 1.3 : 0));
    g.closePath();
    const c = g.createLinearGradient(0, -h, 0, h); c.addColorStop(0, W2); c.addColorStop(0.5, W); c.addColorStop(1, tepi);
    g.fillStyle = c; g.fill(); g.strokeStyle = tepi; g.lineWidth = 2.5; g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-w + 6, -h * 0.05); g.quadraticCurveTo(0, -h * 0.3 + G(3, 1, 1), w - 6, -h * 0.05); g.stroke();
    g.strokeStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.moveTo(-w * 0.5, -h * 0.7); g.lineTo(-w * 0.42, h * 0.7); g.moveTo(w * 0.45, -h * 0.7); g.lineTo(w * 0.4, h * 0.7); g.stroke();
    g.fillStyle = '#9aa0a6'; g.strokeStyle = '#3d4247'; g.lineWidth = 1.8; for (const [a, b] of [[-w * 0.7, h * 0.35], [w * 0.62, -h * 0.3]]) { g.beginPath(); g.ellipse(a, b, 9, 6.5, 0.2, 0, 7); g.fill(); g.stroke(); }
    g.restore();
  }
  // enam bagian lahan yang paling banyak tanamannya
  function bagianLahan() {
    const semua = [[3.5, 22.3], [7.5, 22.3], [11.5, 22.3], [3.5, 28.3], [7.5, 28.3], [11.5, 28.3]].map(p => [...p, 6]);
    for (const by of [8, 12]) for (const bx of [23.5, 28.5, 33.5, 39.5, 44.5]) semua.push([bx, by, 0]);
    const isi = ([x, y]) => Object.entries(state.farmPlots).filter(([k, p]) => p && p.crop && Math.abs(k.split(',')[0] - x) <= 2.5 && Math.abs(k.split(',')[1] - y) <= 3).length;
    return semua.map(p => ({ x: p[0], y: p[1], isi: isi(p), nilai: isi(p) + p[2] * 0.5 })).sort((a, b) => b.nilai - a.nilai).slice(0, 6);
  }
  const jarakRaka = p => Math.hypot(visualPlayer.x - p.x, visualPlayer.y - p.y);

  ADEGAN.DAFTAR.badai = {
    peta: TANAH, mulai: HALAMAN,
    async main(A, opsi) {
      const bagian = bagianLahan();
      let kilat = 0, giliranKilat = 2, habis = false, batas = 0, selesai = false;
      state.minutes = 22 * 60; state.weather = 'hujan'; updateHUD();
      window.DI_BAWAH_TERPAL = (x, y) => ADEGAN.aktif() && bagian.some(b => b.pasang && Math.abs(x - b.x) <= 2 && Math.abs(y - b.y) <= 1.4);
      A.benda((g, camX, camY) => bagian.filter(b => b.pasang).map((b, i) => ({ y: b.y - 1.1, draw() { terpal(kanvas(), camX + b.x * T + 24, camY + b.y * T + 24, (performance.now() - b.pasang) / 1000, bagian.indexOf(b)); } })));
      A.layar((g, VW, VH, dt) => {
        giliranKilat -= dt;
        if (giliranKilat < 0) { giliranKilat = 3 + Math.random() * 5; kilat = 0.5; setTimeout(() => playSfx('hoe'), 500); }
        if (kilat > 0) { kilat -= dt; g.fillStyle = `rgba(214,226,255,${Math.max(0, Math.sin(kilat * 28)) * kilat * 0.9})`; g.fillRect(0, 0, VW, VH); }
      });
      const pasang = b => { if (!b.pasang) { b.pasang = performance.now(); playSfx('pop'); spawnParticles(Math.round(b.x), Math.round(b.y), '#5b97d6', 12); } };
      A.masuk('robin', 13, 15, 'left'); A.masuk('rafly', 9, 16, 'up'); A.masuk('budi', 12, 17, 'up');
      A.lihat('robin', 1.3);
      state.player.dir = 'down';
      await A.bicara('raka', 'Anginnya kencang sekali... tanamannya bisa hanyut!');
      await A.bicara('robin', 'Terpalnya kubawa semua! Kita bagi tugas!');
      await A.bicara('budi', 'Saya jaga sebelah sana, Rak. Cepat!');
      // tiga warga masing-masing memasang satu, sisanya tugas pemain
      const urutTolong = ['robin', 'rafly', 'budi'];
      bagian.slice(-3).forEach((b, i) => {
        const id = urutTolong[i];
        A.jeda(0.4 + i * 5).then(() => A.jalan(id, Math.round(b.x), Math.round(b.y) + 2)).then(() => { A.hadap(id, 'up'); if (id === 'robin') A.pose(id, 'paku', 3); return A.jeda(2.5 + i); }).then(() => { if (!selesai) pasang(b); }).catch(() => {});
      });
      batas = performance.now() + 60000;
      const kosong = () => bagian.filter(b => !b.pasang).sort((a, b) => jarakRaka(a) - jarakRaka(b));
      await A.tugas({
        teks: 'Pasang terpal sebelum lahan terendam!', dekat: 2.3, tombol: true, beres: 'Semua terpal terpasang!',
        sasaran: () => (kosong()[0] ? [Math.round(kosong()[0].x), Math.round(kosong()[0].y)] : null),
        petunjuk: () => `Terpal ${bagian.length - kosong().length} dari ${bagian.length}, sisa ${Math.max(0, Math.ceil((batas - performance.now()) / 1000))} detik.${kosong()[0] && jarakRaka(kosong()[0]) < 2.3 ? ' Tekan AKSI!' : ''}`,
        aksi() { const b = kosong()[0]; if (b && visualPlayer.actionTimer <= 0) { KERJA.mulai('tanam', 40); pasang(b); } },
        cek() { if (performance.now() > batas) { habis = true; this.beres = 'Waktunya habis!'; } return habis || !kosong().length; }
      });
      selesai = true;
      opsi.lolos = kosong().length; // bagian yang tidak sempat ditutup
      opsi.rusak = [];
      kosong().forEach(b => {
        const k = Object.keys(state.farmPlots).filter(q => { const p = state.farmPlots[q], [x, y] = q.split(',').map(Number); return p && p.crop && p.crop !== 'apel' && Math.abs(x - b.x) <= 2.5 && Math.abs(y - b.y) <= 3; });
        k.slice(0, 2).forEach(q => { const p = state.farmPlots[q]; opsi.rusak.push(CROPS_DB[p.crop].name); state.farmPlots[q] = { tilled: true, watered: true, crop: null, age: 0 }; });
      });
      const [rx, ry] = [Math.round(visualPlayer.x), Math.round(visualPlayer.y)];
      A.lihat('robin', 1.25);
      await Promise.all([A.jalan('robin', rx - 2, ry), A.jalan('rafly', rx + 2, ry), A.jalan('budi', rx - 1, ry + 2)]);
      for (const id of ['robin', 'rafly', 'budi']) A.hadap(id, 'raka');
      await A.bicara('rafly', opsi.lolos ? 'Ada yang lolos... tapi sebagian besar selamat!' : 'Kita berhasil! Semuanya tertutup!');
      await A.bicara('raka', 'Kalian basah kuyup begini... kenapa repot-repot?');
      await A.bicara('budi', 'Dulu Kakekmu yang berdiri di kebun kami waktu badai. Sekarang giliran kami.');
      await A.bicara('robin', 'Sudah, jangan nangis. Airnya sudah cukup banyak malam ini.');
    },
    akhir(opsi) {
      state.minutes = 6 * 60; state.weather = 'hujan';
      waterAllPlots(); updateHUD();
      CERITA.lanjut('badai', opsi);
    }
  };

  // ---------- Mobil sedan Pak Hendra ----------
  const mobil = { lebar: 205, get img() { return window.MOBIL_HENDRA; } };
  async function mobilDatang(A) {
    A.masukBenda('mobil', 59, 17, mobil);
    A.lihat('mobil', 1.15);
    playSfx('water');
    await A.jalanLurus('mobil', 17, 17, 9);
    await A.jeda(0.4);
    A.masuk('hendra', 15, 17, 'left');
  }

  ADEGAN.DAFTAR.kunjungan = {
    peta: TANAH, mulai: HALAMAN,
    async main(A, { n, lulus }) {
      const tanam = Object.values(state.farmPlots).filter(p => p && p.crop && p.crop !== 'apel').length, pohon = Object.values(state.farmPlots).filter(p => p && p.crop === 'apel').length, ternak = (state.hewan || []).length;
      state.minutes = 7 * 60;
      state.player.dir = 'down';
      await mobilDatang(A);
      A.pose('hendra', 'jam', 1.6);
      A.lihat('hendra', 1.3);
      await A.jeda(1.2);
      // memeriksa lahan dulu, baru bicara
      await A.jalan('hendra', 7, 20);
      A.hadap('hendra', 'down'); A.pose('hendra', 'baca', 4);
      await A.bicara('hendra', tanam + pohon + ternak ? `Hmm. ${[tanam && `${tanam} petak sayuran`, pohon && `${pohon} pohon apel`, ternak && `${ternak} ekor ternak`].filter(Boolean).join(', ')}.` : 'Kosong. Persis seperti dugaan saya.');
      if (n === 3) { A.pose('hendra', 'dasi', 3); await A.bicara('hendra', 'Pohon itu... masih berbuah juga.'); }
      await A.jalan('hendra', 9, 14);
      A.hadap('hendra', 'raka'); A.hadap('raka', 'hendra');
      const naskah = {
        1: [['hendra', lulus ? 'Selamat pagi, Mas Raka. Saya kira Anda sudah pulang ke kota.' : 'Anda masih di sini rupanya.', 'lipat'], ['raka', 'Saya sudah pulang, Pak. Ini rumah saya.'], ['hendra', 'Kita lihat saja. Saya bawa catatan setoran koperasinya.', 'map']],
        2: [['hendra', 'Dua musim. Setengah jalan.', 'jam'], ['raka', lulus ? 'Dan kebunnya makin hijau, Pak.' : 'Kemarin kami kena badai. Tapi kami belum menyerah.'], ['hendra', lulus ? 'Jangan senang dulu. Investor saya tidak sabar menunggu.' : 'Alam tidak peduli alasan Anda. Kontrak juga tidak.', lulus ? 'lipat' : 'marah']],
        3: [['hendra', 'Tinggal satu musim, Mas Raka.', 'lipat'], ['raka', 'Bapak pernah tinggal di desa ini, ya?'], ['hendra', 'Kita sedang membahas kontrak. Bukan saya.', 'marah']]
      }[n];
      for (const [siapa, isi, gaya] of naskah) { if (gaya) A.pose('hendra', gaya, 5); await A.bicara(siapa, isi); }
    },
    akhir({ n, lulus }) { state.minutes = 6 * 60; updateHUD(); CERITA.lanjut('nilai', { n, lulus }); }
  };

  ADEGAN.DAFTAR.koper = {
    peta: TANAH, mulai: HALAMAN,
    async main(A) {
      state.minutes = 16.5 * 60;
      state.player.dir = 'down';
      await mobilDatang(A);
      await A.jalan('hendra', 9, 14);
      A.hadap('hendra', 'raka'); A.hadap('raka', 'hendra');
      A.lihat('hendra', 1.35);
      A.pose('hendra', 'serah', 9);
      await A.bicara('hendra', 'Sore, Mas Raka. Hari ini saya datang bukan untuk menagih.');
      await A.bicara('raka', 'Lalu untuk apa kopernya, Pak?');
      await A.bicara('hendra', 'Mari duduk di teras. Anda pasti tertarik.');
    },
    akhir() { state.minutes = 6 * 60; updateHUD(); CERITA.lanjut('koper'); }
  };
})();
