// ==========================================
// KISAH WARGA: dua kisah pribadi untuk tiap warga, dimainkan langsung di dalam game
// Kisah pertama terbuka di 3 hati, kisah kedua di 5 hati. Kisah kedua mengubah sesuatu untuk seterusnya.
// ==========================================
(function () {
  const K = state.kisah = state.kisah || {}, H = state.kisahHari = state.kisahHari || {};
  const kv = () => document.getElementById('gameCanvas').getContext('2d'), jarak = (x, y) => Math.hypot(visualPlayer.x - x, visualPlayer.y - y), det = () => performance.now() / 1000;
  const emoji = (c, e, x, y, s = 26) => { c.save(); c.font = `${s}px system-ui, "Noto Color Emoji", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 4; c.fillText(e, x, y); c.restore(); };
  const bayang = (c, x, y, r = 16) => { c.fillStyle = 'rgba(0,0,0,.26)'; c.beginPath(); c.ellipse(x, y, r, r * 0.32, 0, 0, 7); c.fill(); };
  const E = (a, b = a, s = 28) => (c, x, y, sudah) => { bayang(c, x, y + 2, s * 0.45); emoji(c, sudah ? b : a, x, y - s * 0.45 + (sudah ? 0 : Math.sin(det() * 3 + x) * 1.5), s); };

  // ---------- Langkah-langkah yang bisa dimainkan ----------
  const LANGKAH = {
    masuk: (A, v) => A.masuk(...v), keluar: (A, v) => A.keluar(v), lihat: (A, v) => A.lihat(...v), jeda: (A, v) => A.jeda(v), hadap: (A, v) => A.hadap(...v), pose: (A, v) => A.pose(...v),
    jalan: (A, v) => (Array.isArray(v[0]) ? Promise.all(v.map(q => A.jalan(...q))) : A.jalan(...v)), iring: (A, v) => { A.jalan(...v).catch(() => {}); }, f: (A, v, s) => v(A, s),
    benda: (A, v) => A.benda((g, cx, cy) => [{ y: v.y - 0.4, draw: () => v.rupa(kv(), cx + v.x * 48 + 24, cy + v.y * 48 + 42, det()) }]),
    ke: (A, v) => A.tugas({ teks: v.teks, titik: true, diam: true, sasaran: () => v.di, petunjuk: () => 'Ikuti panah kuning.', cek: () => jarak(...v.di) < (v.dekat || 1.4) }),
    // kunjungi beberapa titik dan tekan AKSI; rupa(c, x, y, sudah, sisa)
    async kerja(A, v) {
      const sisa = v.titik.map(() => v.kali || 1), belum = () => v.titik.map((p, i) => i).filter(i => sisa[i] > 0).sort((a, b) => (v.urut ? a - b : jarak(...v.titik[a]) - jarak(...v.titik[b])));
      A.benda((g, cx, cy) => v.titik.map(([x, y], i) => ({ y: y - (v.datar ? 3 : 0.35), draw: () => v.rupa(kv(), cx + x * 48 + 24, cy + y * 48 + 42, sisa[i] <= 0, sisa[i], i) })));
      await A.tugas({
        teks: v.teks, dekat: v.dekat || 1.6, titik: true, beres: v.beres, diam: !v.beres, sasaran: () => v.titik[belum()[0]],
        petunjuk: () => { const b = belum(); return b.length ? `${v.titik.length - b.length} dari ${v.titik.length} selesai. ${jarak(...v.titik[b[0]]) < (v.dekat || 1.6) ? (v.kali > 1 ? `Tekan AKSI ${sisa[b[0]]} kali lagi.` : 'Tekan AKSI.') : 'Ikuti panah kuning.'}` : ''; },
        aksi() { const i = belum()[0]; if (i == null || visualPlayer.actionTimer > 0) return; sisa[i]--; if (v.gerak) KERJA.mulai(v.gerak, 26); playSfx(sisa[i] ? v.suara || 'hoe' : 'coin'); if (!sisa[i] && v.tiap) v.tiap(i); },
        cek: () => !belum().length && !(visualPlayer.actionTimer > 0)
      });
    },
    // tekan AKSI berulang di satu tempat
    async tekan(A, v) {
      let n = 0, dulu = performance.now();
      await A.tugas({
        teks: v.teks, dekat: 2.1, titik: true, beres: v.beres, diam: !v.beres, sasaran: () => v.di, petunjuk: () => (jarak(...v.di) < 2.1 ? `${v.ket || 'Tekan AKSI berulang-ulang.'} ${Math.min(100, Math.round(n * 100))}%` : 'Mendekatlah.'),
        aksi() { n += 1 / (v.kali || 10); playSfx(v.suara || 'pop'); }, cek() { const k = performance.now(); if (n < 1) n = Math.max(0, n - Math.min(0.1, (k - dulu) / 1000) * 0.05); dulu = k; if (v.nilai) v.nilai(Math.min(1, n)); return n >= 1; }
      });
    },
    // ambil di satu tempat, antar ke tempat lain: daftar [ambil, antar, emoji, teks]
    async antar(A, v) {
      let bawa = null;
      A.benda((g, cx, cy) => (bawa ? [{ y: visualPlayer.y + 0.02, draw: () => emoji(kv(), bawa, cx + visualPlayer.x * 48 + 24, cy + visualPlayer.y * 48 + (state.player.dir === 'up' ? -20 : 32), 24) }] : []));
      for (const [dari, tuju, e, teks] of v.daftar) {
        if (dari) { let ok = false; await A.tugas({ teks: v.teks, dekat: 1.7, titik: true, diam: true, sasaran: () => dari, petunjuk: () => `Ambil ${teks}.`, aksi() { ok = true; bawa = e; playSfx('pop'); }, cek: () => ok }); } else bawa = e;
        let ok = false;
        await A.tugas({ teks: v.teks, dekat: 1.7, titik: true, diam: true, sasaran: () => tuju, petunjuk: () => `Antar ${teks}.`, aksi() { ok = true; bawa = null; playSfx('coin'); }, cek: () => ok });
      }
    }
  };
  async function jalankan(A, daftar) {
    const s = {};
    for (const l of daftar) {
      if (Array.isArray(l)) { const [id, isi, pose] = l; if (pose) A.pose(id, pose, 5); await A.bicara(id, typeof isi === 'function' ? isi() : isi); continue; }
      for (const k in l) await LANGKAH[k](A, l[k], s);
    }
  }

  const papan = (c, x, y, sudah) => { c.fillStyle = sudah ? '#c98a4e' : '#8a6a4a'; c.strokeStyle = '#2a1a12'; c.lineWidth = 2; c.save(); c.translate(x, y); if (!sudah) c.rotate(0.35); for (const i of [-12, 0, 12]) { c.beginPath(); c.moveTo(i - 5, 0); c.lineTo(i - 5, -26); c.lineTo(i, -32); c.lineTo(i + 5, -26); c.lineTo(i + 5, 0); c.closePath(); c.fill(); c.stroke(); } c.beginPath(); c.rect(-20, -20, 40, 5); c.fill(); c.stroke(); c.restore(); };
  const gb = (n, s = 1) => (c, x, y) => GB.gambar(c, n, x, y, s);
  const tanah = (c, x, y, sudah, sisa) => { c.fillStyle = sudah ? '#5b3216' : '#9a7a4a'; c.strokeStyle = '#3a2210'; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y - 4, 20, 9, 0, 0, 7); c.fill(); c.stroke(); };
  const DESA = 'desa_kakek', KOTA = 'alun_alun_batu';

  // ---------- Dua puluh kisah ----------
  // jam: waktu adegan; akhir: keterangan hadiah
  const KISAH = {
    robin: [
      { nama: 'Rumah Burung', peta: DESA, mulai: [12, 11], jam: 9, hadiah: '2 kopi dan Rp 20.000', beri() { state.inventory.crops.kopi = (state.inventory.crops.kopi || 0) + 2; state.money += 20000; }, isi: [
        { masuk: ['robin', 7, 11, 'right'], lihat: ['robin', 1.3] }, { jalan: ['robin', 10, 11] },
        ['robin', 'Ka! Lihat yang kutemukan di gudang. Ingat benda ini?', 'biru'], ['raka', 'Itu... denah rumah pohon kita. Yang ambruk waktu hujan.'],
        ['robin', 'Umur sembilan tahun aku sudah salah hitung paku. Bagaimana kalau kita tebus? Versi kecilnya saja, untuk burung.'],
        { kerja: { teks: 'Kumpulkan papan bekas', titik: [[9, 11], [15, 11], [12, 10], [7, 11]], rupa: E('🪵', '', 28), beres: 'Papannya cukup!' } },
        { benda: { x: 11, y: 10, rupa: (c, x, y) => { bayang(c, x, y, 14); c.fillStyle = '#9a5d30'; c.strokeStyle = '#2a1a12'; c.lineWidth = 2; c.beginPath(); c.rect(x - 3, y - 44, 6, 44); c.fill(); c.stroke(); c.fillStyle = '#d9a866'; c.beginPath(); c.rect(x - 15, y - 68, 30, 24); c.fill(); c.stroke(); c.fillStyle = '#c0392f'; c.beginPath(); c.moveTo(x - 21, y - 66); c.lineTo(x, y - 84); c.lineTo(x + 21, y - 66); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#2a1a12'; c.beginPath(); c.arc(x, y - 56, 5, 0, 7); c.fill(); } } },
        { tekan: { teks: 'Paku rumah burungnya', di: [11, 11], kali: 9, suara: 'hoe', beres: 'Berdiri tegak!' } },
        ['robin', 'Tidak miring. Tidak goyang. Kakekmu pasti pura-pura tidak kagum.', 'paku'], ['raka', 'Lalu diam-diam memotretnya.'],
        ['robin', 'Dulu waktu kamu pergi ke kota, aku marah, Ka. Sekarang aku tahu, kamu cuma butuh jalan memutar untuk pulang.'] ] },
      { nama: 'Bengkel Robin', peta: DESA, mulai: [12, 11], jam: 8, hadiah: 'Bengkel Robin berdiri di halamannya. Upah bantu angkat kayu jadi dua kali lipat.', isi: [
        { masuk: ['robin', 10, 11, 'right'], lihat: ['robin', 1.3] }, { hadap: ['raka', 'robin'] },
        ['robin', 'Ada surat dari Surabaya. Proyek gedung, gajinya tiga kali lipat.'], ['raka', 'Itu bagus... Kapan berangkat?'],
        ['robin', 'Itu masalahnya. Semalam aku tidak bisa tidur, dan yang kupikirkan malah jembatan desa, atap Neng Sari, kandangmu.'], ['raka', 'Kalau begitu jangan pergi. Buat bengkelmu sendiri di sini.'],
        ['robin', 'Di halaman? Dengan modal nekat?', 'biru'], ['raka', 'Kebun Kakek juga begitu mulainya.'],
        { masuk: ['rafly', 4, 13, 'right'] }, { masuk: ['budi', 17, 14, 'left'] }, { iring: ['rafly', 8, 11] }, { jalan: ['budi', 15, 12] },
        ['budi', 'Kebetulan saya bawa kayu lebih! Ayo, sebelum panas.'],
        { kerja: { teks: 'Dirikan rangka bengkel', titik: [[11, 10], [13, 10], [14, 11], [9, 10]], kali: 3, rupa: (c, x, y, s) => { bayang(c, x, y, 12); c.strokeStyle = '#2a1a12'; c.lineWidth = 9; c.lineCap = 'round'; const a = s ? 0 : 12; c.beginPath(); c.moveTo(x, y); c.lineTo(x + a, y - 46); c.stroke(); c.strokeStyle = '#d9a866'; c.lineWidth = 5.5; c.stroke(); }, beres: 'Rangkanya kokoh!' } },
        { f: A => { A.benda((g, cx, cy) => [{ y: 7.1, draw: () => GB.gambar(kv(), 'bengkel', cx + 12.7 * 48, cy + 7.4 * 48) }]); A.lihat(12.7, 7.5, 1.3); playSfx('coin'); } }, { jeda: 1.8 },
        ['rafly', 'Wah, papan namanya sudah jadi duluan! Kapan kamu bikin?'], ['robin', 'Umur sembilan tahun. Kusimpan di bawah kasur.', 'paku'], ['robin', 'Suratnya kubalas nanti malam. Isinya satu kata: maaf.'] ] }
    ],
    rafly: [
      { nama: 'Si Belang Hilang', peta: DESA, mulai: [24, 23], jam: 7, hadiah: '2 susu dan Rp 20.000', beri() { state.inventory.crops.susu += 2; state.money += 20000; }, isi: [
        { masuk: ['rafly', 27, 23, 'left'], lihat: ['rafly', 1.25] }, ['rafly', 'Raka! Gawat! Si Belang kabur dari tadi subuh!'], ['raka', 'Kambing yang suka makan sandal itu?'], ['rafly', 'Dia bukan nakal, dia... penasaran. Tolong bantu cari, ya!'],
        { kerja: { teks: 'Cari Si Belang di balik semak', urut: true, titik: [[18, 25], [24, 21], [17, 21], [14, 25]], rupa: (c, x, y, s, n, i) => { bayang(c, x, y, 20); emoji(c, '🌿', x - 9, y - 10, 26); emoji(c, '🌿', x + 9, y - 11, 26); if (s) emoji(c, i === 3 ? '🐐' : ['👟', '🐔', '🐸'][i], x, y - 22 - Math.abs(Math.sin(det() * 4)) * 5, i === 3 ? 34 : 22); }, suara: 'pop', beres: 'Ketemu!' } },
        { jalan: ['rafly', 15, 24] }, { hadap: ['rafly', 'raka'] }, ['rafly', 'Belang! Kamu bikin jantungku copot!', 'kambing'], ['raka', 'Dia cuma menunggu di tepi sungai. Seperti menunggu seseorang.'],
        ['rafly', 'Ini tempat Kakekmu dulu memberinya makan. Tiap pagi, selama tiga tahun.'], ['rafly', 'Ternyata bukan cuma kita yang rindu, ya.'] ] },
      { nama: 'Malam Kelahiran', peta: DESA, mulai: [24, 23], jam: 21, hadiah: 'Rafly akan memberi makan dan minum hewan Raka setiap kali Raka lupa.', isi: [
        { masuk: ['rafly', 26, 22, 'left'], lihat: ['rafly', 1.3] }, ['rafly', 'Syukurlah kamu datang. Sapiku mau melahirkan, dan anaknya sungsang.'], ['raka', 'Apa yang harus kulakukan?'], ['rafly', 'Ember air hangat dari rumah, lalu selimut. Cepat, tapi jangan berisik!'],
        { benda: { x: 27, y: 23, rupa: (c, x, y, t) => { bayang(c, x, y, 34); c.fillStyle = '#e3bd57'; c.strokeStyle = '#8a6420'; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y - 4, 42, 13, 0, 0, 7); c.fill(); c.stroke(); emoji(c, '🐄', x, y - 24 + Math.sin(t * 2), 50); } } },
        { antar: { teks: 'Bantu persalinan', daftar: [[[23, 21], [26, 23], '🪣', 'ember air hangat'], [[20, 24], [26, 23], '🧣', 'selimut tebal']] } },
        { tekan: { teks: 'Tarik pelan-pelan bersama Rafly', di: [26, 23], kali: 11, ket: 'Tekan AKSI seirama.', beres: 'Lahir!' } },
        { benda: { x: 25, y: 23, rupa: (c, x, y, t) => { bayang(c, x, y, 16); emoji(c, '🐮', x, y - 15 + Math.abs(Math.sin(t * 3)) * -4, 27); } } }, { jeda: 0.8 },
        ['rafly', 'Dia bernapas... Dia bernapas, Ka!', 'sapi'], ['raka', 'Kamu menangis?'], ['rafly', 'Ini keringat. Keringat dari mata.'], ['rafly', 'Waktu sapi pertamaku mati, Kakekmu duduk di sini sampai subuh. Tidak bicara apa-apa. Cuma menemani.'], ['rafly', 'Mulai besok, kalau kamu lupa memberi makan hewanmu, aku yang urus. Itu cara kami bilang terima kasih.', 'pakan'] ] }
    ],
    sari: [
      { nama: 'Warung Kebanjiran', peta: DESA, mulai: [19, 15], jam: 11, hadiah: '2 sop sayur dan Rp 25.000', beri() { state.inventory.crops.sop = (state.inventory.crops.sop || 0) + 2; state.money += 25000; }, isi: [
        { masuk: ['sari', 20, 15, 'down'] }, { masuk: ['rafly', 17, 17, 'up'] }, { masuk: ['kanaya', 24, 17, 'left'] }, { masuk: ['robin', 21, 18, 'up'] }, { lihat: ['sari', 1.2] },
        ['sari', 'Aduh, Raka! Rombongan datang semua sekaligus, Kang Budi malah ke kecamatan!'], ['raka', 'Saya yang antar, Neng. Neng yang masak.'],
        { antar: { teks: 'Antar pesanan pelanggan', daftar: [[[20, 15], [17, 17], '🍲', 'sop untuk Rafly'], [[20, 15], [24, 17], '🥗', 'pecel untuk Kanaya'], [[20, 15], [21, 18], '☕', 'kopi untuk Robin']] } },
        ['robin', 'Pelayannya cepat. Tipnya mana, ya... Oh, habis.'], ['sari', 'Hush! Raka, duduk. Ini buatmu.'],
        ['sari', 'Waktu warung ini baru buka, tiga hari tidak ada pembeli. Hari keempat Kakekmu datang, memesan lima piring, dan memakan semuanya.'], ['raka', 'Lima piring?!'], ['sari', 'Pulangnya beliau sakit perut. Tapi besoknya seluruh desa penasaran dan ikut makan di sini.'] ] },
      { nama: 'Kursi yang Kosong', peta: DESA, mulai: [19, 16], jam: 18.4, hadiah: 'Neng Sari menitipkan serantang makanan tiap tiga hari.', isi: [
        { masuk: ['sari', 20, 15, 'down'], lihat: ['sari', 1.35] }, ['sari', 'Warung sudah tutup, tapi... duduklah sebentar, Nak.'], ['sari', 'Setiap sore saya menaruh satu kursi di sini. Kursi Kakekmu. Sudah setahun lebih saya tidak sanggup memindahkannya.'],
        { benda: { x: 18, y: 16, rupa: (c, x, y) => GB.gambar(c, 'bangku', x, y, 0.8) } },
        ['raka', 'Jangan dipindah, Neng. Kita pakai saja.'], { kerja: { teks: 'Nyalakan lampu di sekitar warung', titik: [[17, 16], [20, 17], [23, 16]], rupa: (c, x, y, s) => { GB.gambar(c, 'lampu', x, y, 0.7); if (s) { const q = c.createRadialGradient(x, y - 52, 2, x, y - 52, 70); q.addColorStop(0, 'rgba(255,214,110,.6)'); q.addColorStop(1, 'rgba(255,190,80,0)'); c.fillStyle = q; c.fillRect(x - 70, y - 122, 140, 140); } }, suara: 'pop', beres: 'Hangat sekali.' } },
        { masuk: ['budi', 29, 16, 'left'] }, { jalan: ['budi', 21, 16] }, ['budi', 'Lho, terang benderang! Ada acara apa?'], ['sari', 'Makan malam, Kang. Berempat.'], ['budi', 'Berempat? Kita kan cuma... Oh.'], ['budi', 'Oh. Iya. Berempat.'], ['sari', 'Besok saya bawakan rantang ke rumahmu. Jangan menolak, ya. Saya butuh seseorang untuk dimasakkan.'] ] }
    ],
    budi: [
      { nama: 'Pagar Pertama', peta: DESA, mulai: [14, 24], jam: 8, hadiah: '2 cabai dan Rp 30.000', beri() { state.inventory.crops.cabai += 2; state.money += 30000; }, isi: [
        { masuk: ['budi', 16, 24, 'left'], lihat: ['budi', 1.3] }, ['budi', 'Rak, tolong pegangi ini. Pagar tepi sungai roboh lagi.'], ['raka', 'Siapa yang biasanya membetulkan?'], ['budi', 'Berdua. Saya dan Kakekmu. Sekarang saya sendirian, jadinya miring terus.'],
        { kerja: { teks: 'Tegakkan pagar tepi sungai', titik: [[13, 24], [14, 26], [15, 27], [17, 28]], kali: 3, rupa: papan, beres: 'Lurus semua!' } },
        { jalan: ['budi', 16, 27] }, { hadap: ['budi', 'raka'] }, ['budi', 'Nah! Lurus seperti penggaris.'], ['raka', 'Yang ketiga agak miring, Kang.'], ['budi', 'Itu bukan miring. Itu sopan, menunduk ke sungai.'], ['budi', 'Kakekmu selalu bilang begitu. Baru sekarang saya mengerti, beliau cuma malas mengulang.'] ] },
      { nama: 'Jam Saku Kakek', peta: 'tanah_kakek', mulai: [22, 17], jam: 6.3, hadiah: 'Kang Budi menyiram seluruh kebun Raka tiap dua hari.', isi: [
        { masuk: ['budi', 30, 17, 'left'], lihat: ['budi', 1.3] }, { jalan: ['budi', 24, 17] }, { hadap: ['budi', 'raka'] }, { hadap: ['raka', 'budi'] }, ['budi', 'Rak, saya mau mengembalikan sesuatu. Seharusnya dari dulu.'],
        { benda: { x: 23, y: 17, rupa: (c, x, y, t) => { emoji(c, '⌚', x, y - 30 + Math.sin(t * 2) * 2, 30); } } }, ['raka', 'Ini... jam Kakek.'], ['budi', 'Beliau meminjamkannya supaya saya tidak pernah terlambat menyiram. Sejak beliau pergi, jamnya mati. Saya malu mengatakannya.'],
        { tekan: { teks: 'Putar kenop jamnya', di: [23, 17], kali: 12, ket: 'Tekan AKSI untuk memutar.', beres: 'Tik... tik... tik...' } },
        ['budi', 'Hidup! Ya Allah, hidup lagi!'], ['raka', 'Simpan saja, Kang. Jamnya masih punya tugas.'], ['budi', '...Kalau begitu saya kerja lagi. Seperti dulu. Jam enam pagi, kebunmu sudah basah.'] ] }
    ],
    kanaya: [
      { nama: 'Kue yang Gosong', peta: DESA, mulai: [16, 13], jam: 15, hadiah: '2 pai apel', beri() { state.inventory.crops.pai = (state.inventory.crops.pai || 0) + 2; }, isi: [
        { masuk: ['kanaya', 14, 12, 'right'], lihat: ['kanaya', 1.3] }, ['kanaya', 'Jangan ke dapur. Jangan tanya. Jangan hirup udaranya juga.'], ['raka', 'Kamu... membuat arang?'], ['kanaya', 'Itu kue ulang tahun Ibu! Percobaan ketiga! Raka, bantu aku sekali lagi, ya?'],
        { kerja: { teks: 'Kumpulkan bahan kue', titik: [[12, 13], [18, 13], [16, 15], [10, 11]], rupa: (c, x, y, s, n, i) => { if (!s) { bayang(c, x, y); emoji(c, ['🥚', '🍎', '🥛', '🧈'][i], x, y - 14, 28); } }, suara: 'pop', beres: 'Bahannya lengkap!' } },
        { benda: { x: 15, y: 13, rupa: (c, x, y) => { bayang(c, x, y, 26); c.fillStyle = '#a8683a'; c.strokeStyle = '#2a1a12'; c.lineWidth = 2; c.beginPath(); c.roundRect(x - 28, y - 22, 56, 16, 4); c.fill(); c.stroke(); emoji(c, '🥣', x, y - 32, 30); } } },
        { tekan: { teks: 'Kocok adonannya', di: [15, 13], kali: 13, beres: 'Adonannya lembut!' } }, { jeda: 0.6 },
        ['kanaya', 'Wanginya... beda! Ini wangi kue, bukan wangi kebakaran!'], ['raka', 'Selama ini apa yang kurang?'], ['kanaya', 'Teman. Kalau sendirian aku melamun, lalu lupa ada oven.'] ] },
      { nama: 'Toko Kue Kanaya', peta: DESA, mulai: [20, 7], jam: 8, hadiah: 'Toko Kue Kanaya buka di utara warung. Satu kue gratis untuk Raka tiap hari.', isi: [
        { masuk: ['kanaya', 22, 7, 'left'], lihat: ['kanaya', 1.3] }, ['kanaya', 'Lihat tanah kosong ini? Aku lewat sini tiap hari dan membayangkan etalase.'], ['raka', 'Lalu kenapa belum?'], ['kanaya', 'Takut. Kalau tidak laku, semua orang tahu aku gagal.'], ['raka', 'Di desa ini, semua orang juga tahu cara membantu.'],
        { masuk: ['robin', 15, 4, 'right'] }, { masuk: ['sari', 19, 3, 'down'] }, { iring: ['sari', 21, 5] }, { jalan: ['robin', 18, 6] }, ['robin', 'Aku dengar ada yang butuh tukang? Bayarannya kue, seumur hidup.'],
        { kerja: { teks: 'Siapkan toko kue', titik: [[19, 8], [22, 8], [20, 6], [23, 7]], kali: 2, rupa: E('📦', '🧁', 30), beres: 'Siap dibuka!' } },
        { f: A => { A.benda((g, cx, cy) => [{ y: 8.1, draw: () => GB.gambar(kv(), 'toko', cx + 20.6 * 48, cy + 8.9 * 48) }]); A.lihat(20.6, 8, 1.35); playSfx('coin'); } }, { jeda: 1.8 },
        ['sari', 'Cantik sekali! Mulai hari ini warung saya tidak jual kue lagi. Semua kukirim ke sini.'], ['kanaya', 'Neng Sari... nanti aku menangis, tepungnya jadi menggumpal.'], ['kanaya', 'Raka, kue pertama buat kamu. Yang kedua juga. Pokoknya tiap hari satu!'] ] }
    ],
    indah: [
      { nama: 'Bunga yang Layu', peta: 'selecta_coban', mulai: [20, 12], jam: 8, hadiah: '3 stroberi dan 1 bibit apel', beri() { state.inventory.crops.stroberi += 3; state.inventory.seeds.apel += 1; }, isi: [
        { masuk: ['indah', 22, 12, 'left'], lihat: ['indah', 1.25] }, ['indah', 'Pelan-pelan, Raka. Mereka sedang sakit.'], ['raka', 'Siapa?'], ['indah', 'Bunga-bunga di baris ini. Sejak kemarin menunduk semua. Pengurusnya mau mencabutnya besok.'],
        { kerja: { teks: 'Siram bunga yang layu', titik: [[19, 12], [21, 12], [23, 11], [25, 11]], gerak: 'siram', suara: 'water', rupa: E('🥀', '🌷', 30), beres: 'Mereka tegak lagi!' } },
        ['indah', 'Lihat... yang paling kecil pun ikut mendongak.'], ['raka', 'Bagaimana kamu tahu mereka masih bisa ditolong?'], ['indah', 'Aku tidak tahu. Aku cuma tidak tega kalau tidak mencoba.'] ] },
      { nama: 'Buku Bunga Gugur', peta: 'selecta_coban', mulai: [20, 12], jam: 16.6, hadiah: 'Indah mengirim 2 stroberi dan 1 bibit apel tiap empat hari.', isi: [
        { masuk: ['indah', 22, 12, 'left'], lihat: ['indah', 1.3] }, ['indah', 'Aku belum pernah menunjukkan buku ini kepada siapa pun.'], ['raka', 'Isinya bunga kering?'], ['indah', 'Bunga gugur. Satu halaman untuk satu orang yang pernah membuat hariku lebih baik.'],
        { kerja: { teks: 'Bantu Indah mencari bunga gugur', titik: [[20, 11], [24, 12], [26, 11], [19, 11], [22, 11]], suara: 'pop', rupa: (c, x, y, s, n, i) => { if (!s) emoji(c, ['🌸', '🌺', '🌼', '🍂', '🌷'][i], x, y - 6 + Math.sin(det() * 2 + i) * 2, 25); }, beres: 'Cukup untuk satu halaman.' } },
        ['indah', 'Halaman pertama milik Kakekmu. Beliau yang mengajariku bahwa yang gugur tidak berarti selesai.'], ['indah', 'Dan halaman ini... sudah lama kosong. Mulai sekarang milikmu.'], ['raka', 'Aku harus bilang apa?'], ['indah', 'Tidak usah bilang apa-apa. Datang saja lagi.'] ] }
    ],
    inara: [
      { nama: 'Layang-layang Sungai', peta: DESA, mulai: [14, 24], jam: 15.5, hadiah: '5 apel', beri() { state.inventory.crops.apel += 5; }, isi: [
        { masuk: ['inara', 16, 24, 'left'], lihat: ['inara', 1.25] }, ['inara', 'Mas Raka! Anginnya pas! Ayo, sebelum hilang!'], ['raka', 'Layang-layang? Sudah lima belas tahun aku tidak memegangnya.'], ['inara', 'Tangan tidak pernah lupa, Mas. Yang lupa itu kepala.'],
        { f: (A, s) => { s.n = 0; A.benda((g, cx, cy) => [{ y: 60, draw: () => { const c = kv(), t = det(), x = cx + 15 * 48 + Math.sin(t) * 34 + s.n * 90, y = cy + (23 - s.n * 3.6) * 48 + Math.cos(t * 1.4) * 12; c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(cx + visualPlayer.x * 48 + 30, cy + visualPlayer.y * 48 + 24); c.quadraticCurveTo(x - 30, y + 90, x, y); c.stroke(); emoji(c, '🪁', x, y, 42); } }]); } },
        { f: (A, s) => LANGKAH.tekan(A, { teks: 'Ulur dan tarik benangnya', di: [15, 25], kali: 14, ket: 'Tekan AKSI supaya layangan naik.', nilai: n => { s.n = n; }, beres: 'Tinggi sekali!' }) },
        ['inara', 'Lihat itu! Lebih tinggi dari pohon Kakek!'], ['raka', 'Kamu tertawa keras sekali.'], ['inara', 'Habisnya Mas Raka juga. Dari tadi Mas Raka tertawa, tapi tidak sadar.'] ] },
      { nama: 'Lampion di Sungai', peta: DESA, mulai: [14, 25], jam: 19.2, hadiah: 'Inara membawakan pai apel tiap empat hari.', isi: [
        { masuk: ['inara', 16, 25, 'left'], lihat: ['inara', 1.3] }, ['inara', 'Setiap tahun aku menghanyutkan lampion di sini, Mas. Untuk orang-orang yang kurindukan.'], ['raka', 'Boleh aku ikut?'], ['inara', 'Aku memang membuat tiga. Untuk Bapakku, untuk Kakekmu, dan satu lagi belum bernama.'],
        { f: (A, s) => { s.l = []; A.benda((g, cx, cy) => s.l.map((t0, i) => ({ y: 20, draw: () => { const u = (performance.now() - t0) / 1000, c = kv(), x = cx + (12.3 + u * 0.22 + i * 0.5) * 48, y = cy + (24.6 + u * 0.3 + i * 0.7) * 48; const q = c.createRadialGradient(x, y - 10, 2, x, y - 10, 46); q.addColorStop(0, 'rgba(255,190,90,.75)'); q.addColorStop(1, 'rgba(255,170,60,0)'); c.fillStyle = q; c.fillRect(x - 46, y - 56, 92, 92); emoji(c, '🏮', x, y - 8 + Math.sin(u * 2) * 2, 30); } }))); } },
        { f: (A, s) => LANGKAH.kerja(A, { teks: 'Hanyutkan lampion ke sungai', titik: [[13, 24], [13, 25], [14, 26]], suara: 'water', rupa: (c, x, y, sudah) => { if (!sudah) emoji(c, '🏮', x, y - 12, 28); }, tiap: () => s.l.push(performance.now()), beres: 'Hanyut perlahan...' }) },
        ['raka', 'Yang ketiga untuk siapa?'], ['inara', 'Untuk yang akan datang. Supaya nanti, apa pun yang terjadi, tetap ada cahaya yang sampai lebih dulu.'], ['raka', 'Kalau begitu, tahun depan kita buat empat.'], ['inara', '...Tahun depan. Janji, ya, Mas.'] ] }
    ],
    angel: [
      { nama: 'Satu Foto Lagi', peta: KOTA, mulai: [15, 17], jam: 16, hadiah: '2 ketan susu dan Rp 20.000', beri() { state.inventory.crops.ketan += 2; state.money += 20000; }, isi: [
        { masuk: ['angel', 13, 17, 'right'], lihat: ['angel', 1.25] }, ['angel', 'Raka! Sisa empat foto di kameraku, dan besok aku harus mengirim tugas. Temani berburu momen, yuk!', 'foto'],
        { f: (A, s) => { s.k = -9; A.layar((g, W, HH) => { const u = det() - s.k; if (u < 0.35) { g.fillStyle = `rgba(255,255,255,${1 - u / 0.35})`; g.fillRect(0, 0, W, HH); } }); } },
        { f: (A, s) => LANGKAH.kerja(A, { teks: 'Potret empat momen di Alun-Alun', titik: [[14, 20], [20, 11], [25, 17], [20, 23]], suara: 'pop', rupa: E('📷', '✨', 28), tiap: () => { s.k = det(); }, beres: 'Empat momen terkumpul!' }) },
        { jalan: ['angel', 20, 22] }, { hadap: ['angel', 'raka'] }, ['angel', 'Coba lihat... Eh. Kamu sadar tidak? Semua fotonya ada orang yang sedang tertawa.', 'potret'], ['raka', 'Aku memotret yang membuatku berhenti berjalan.'], ['angel', 'Itu definisi foto yang bagus, tahu. Guruku butuh satu semester untuk menjelaskannya!'] ] },
      { nama: 'Pameran Pulang', peta: KOTA, mulai: [15, 17], jam: 17.3, hadiah: 'Foto-foto Angel membuat kebun Raka terkenal. Uang setoran koperasi naik 5%.', isi: [
        { masuk: ['angel', 13, 17, 'right'], lihat: ['angel', 1.3] }, { masuk: ['zahra', 12, 17, 'right'] }, ['angel', 'Jadi begini. Aku diberi tempat untuk pameran kecil. Di sini, sore ini. Dan tanganku gemetar.', 'wave'], ['zahra', 'Dari tadi dia memasang pigura terbalik.', 'senyum'],
        { kerja: { teks: 'Pasang foto pameran', titik: [[13, 20], [15, 20], [15, 18], [16, 21]], kali: 2, rupa: (c, x, y, s) => { bayang(c, x, y, 14); c.strokeStyle = '#2a1a12'; c.lineWidth = 2; c.fillStyle = '#9a5d30'; c.beginPath(); c.rect(x - 2, y - 30, 4, 30); c.fill(); c.stroke(); c.save(); c.translate(x, y - 40); if (!s) c.rotate(0.5); c.fillStyle = '#fffaf0'; c.beginPath(); c.rect(-18, -14, 36, 28); c.fill(); c.stroke(); c.fillStyle = '#8fc6e8'; c.fillRect(-14, -10, 28, 11); c.fillStyle = '#7fb54a'; c.fillRect(-14, 1, 28, 9); c.fillStyle = '#e5483b'; c.beginPath(); c.arc(4, 2, 4, 0, 7); c.fill(); c.restore(); }, beres: 'Pamerannya siap!' } },
        ['zahra', 'Judulnya "Pulang". Cocok sekali.'], ['raka', 'Ini... semua foto desaku.'], ['angel', 'Aku memotret puluhan kota dan tidak pernah tahu apa yang kucari. Ternyata yang kucari itu orang-orang yang menunggu seseorang pulang.'], ['angel', 'Pengunjungnya ramai sekali! Ada yang bertanya di mana membeli apelnya. Kuberi tahu alamatmu, ya!', 'foto'] ] }
    ],
    zahra: [
      { nama: 'Anak yang Tersesat', peta: KOTA, mulai: [24, 17], jam: 14, hadiah: '3 stroberi', beri() { state.inventory.crops.stroberi += 3; }, isi: [
        { masuk: ['zahra', 26, 17, 'left'], lihat: ['zahra', 1.3] }, { benda: { x: 27, y: 17, rupa: (c, x, y, t) => { bayang(c, x, y, 11); emoji(c, '👧', x, y - 16, 30); } } }, ['zahra', 'Raka, adik ini terpisah dari ibunya. Namanya Lala. Dia tidak mau bicara, cuma menggenggam jariku.', 'senyum'], ['raka', 'Kita tanya orang-orang di sekitar sini.'],
        { kerja: { teks: 'Tanya orang di Alun-Alun', urut: true, titik: [[25, 14], [20, 12], [16, 20], [20, 24]], suara: 'pop', rupa: (c, x, y, s, n, i) => { bayang(c, x, y, 12); emoji(c, ['👮', '🧓', '👨‍🍳', '👩'][i], x, y - 17, 31); emoji(c, s ? (i === 3 ? '❤️' : '❌') : '❓', x + 12, y - 44, 18); }, beres: 'Itu ibunya!' } },
        ['raka', 'Ketemu! Ibunya dekat penjual gulali, sudah menangis dari tadi.'], { jalan: ['zahra', 21, 22] }, { hadap: ['zahra', 'raka'] }, ['zahra', 'Alhamdulillah. Waktu kecil aku juga pernah tersesat. Yang menolongku tidak pernah kutahu namanya.'], ['zahra', 'Sejak itu aku berjanji, kalau ada yang kebingungan, aku tidak akan pura-pura tidak lihat.'] ] },
      { nama: 'Taman Baca', peta: DESA, mulai: [14, 24], jam: 9, hadiah: 'Semangat anak-anak menular. Stamina maksimal Raka bertambah 10.', isi: [
        { masuk: ['zahra', 16, 24, 'left'], lihat: ['zahra', 1.3] }, ['zahra', 'Raka, aku membawa empat kardus buku dari kota. Anak-anak di desamu suka membaca?'], ['raka', 'Suka. Bukunya yang tidak ada.'],
        { kerja: { teks: 'Tata buku di tepi sungai', titik: [[14, 25], [17, 25], [15, 27], [17, 27]], kali: 2, suara: 'pop', rupa: E('📦', '📚', 31), beres: 'Taman bacanya siap!' } },
        { f: A => A.benda((g, cx, cy) => [[14.6, 26, '👦'], [16.3, 26.4, '👧'], [15.6, 25.4, '🧒']].map(([x, y, e], i) => ({ y, draw: () => { const X = cx + x * 48 + 24, Y = cy + y * 48 + 42; bayang(kv(), X, Y, 11); emoji(kv(), e, X, Y - 15 - Math.abs(Math.sin(det() * 3 + i)) * 3, 29); } }))) }, { jeda: 0.9 },
        ['zahra', '"...lalu si pohon berkata, aku menunggumu pulang." Mereka diam semua, Raka. Lihat matanya.', 'stroberi'], ['raka', 'Buku apa itu?'], ['zahra', 'Karanganku sendiri. Tentang seorang kakek yang menanam pohon untuk cucunya.', 'senyum'], ['zahra', 'Aku belum menemukan akhirnya. Mungkin karena ceritanya masih berjalan.'] ] }
    ],
    hendra: [
      { nama: 'Tangan yang Lupa', peta: 'tanah_kakek', mulai: [22, 17], jam: 6.6, hadiah: '3 pupuk dan Rp 50.000', beri() { state.inventory.crops.pupuk = (state.inventory.crops.pupuk || 0) + 3; state.money += 50000; }, isi: [
        { masuk: ['hendra', 30, 17, 'left'], lihat: ['hendra', 1.3] }, { jalan: ['hendra', 24, 17] }, { hadap: ['hendra', 'raka'] }, { hadap: ['raka', 'hendra'] }, ['hendra', 'Selamat pagi. Saya... mau bertanya sesuatu yang memalukan.', 'gugup'], ['hendra', 'Bagaimana cara memegang cangkul?'], ['raka', 'Bapak anak petani, kan?'], ['hendra', 'Dulu. Tangan ini sudah dua puluh tahun hanya memegang pulpen.', 'lipat'],
        { kerja: { teks: 'Tunjukkan cara mencangkul', titik: [[21, 18], [23, 18], [25, 18], [24, 16]], gerak: 'cangkul', suara: 'hoe', rupa: tanah, beres: 'Sekarang giliran beliau.' } },
        { jalan: ['hendra', 25, 17] }, { pose: ['hendra', 'angkat', 3] }, { jeda: 1.6 }, ['hendra', 'Aduh. ...Melepuh.', 'kaget'], ['raka', 'Itu tandanya Bapak mencangkul sungguhan.'], ['hendra', 'Ayah saya dulu punya kapalan di tempat yang sama persis. Saya malu melihatnya waktu kecil.'], ['hendra', 'Sekarang rasanya seperti bersalaman dengan beliau.', 'dasi'] ] },
      { nama: 'Kebun Ayah', peta: DESA, mulai: [23, 29], jam: 7, hadiah: 'Kebun apel kecil tumbuh di halaman Pak Hendra. Raka mendapat 2 apel tiap dua hari.', isi: [
        { masuk: ['hendra', 27, 30, 'left'], lihat: ['hendra', 1.3] }, ['hendra', 'Saya membongkar sebagian halaman. Tukang taman saya hampir menangis.', 'jam'], ['raka', 'Mau ditanami apa, Pak?'], ['hendra', 'Apel. Varietas yang sama dengan kebun Ayah. Kakek Anda menyimpan tiga bibitnya di gudang, selama ini, untuk saya.', 'map'],
        { kerja: { teks: 'Tanam tiga bibit apel', titik: [[21, 30], [27, 29], [28, 30]], kali: 2, gerak: 'tanam', suara: 'hoe', rupa: (c, x, y, s) => { if (s) GB.gambar(c, 'bibit', x, y, 1); else tanah(c, x, y, false); }, beres: 'Tertanam!' } },
        { masuk: ['sari', 20, 31, 'right'] }, { jalan: ['sari', 23, 30] }, ['sari', 'Hendra... itu bibit dari kebun Bapakmu?'], ['hendra', 'Iya, Neng. Terlambat dua puluh tahun.', 'gugup'], ['sari', 'Pohon tidak mengenal kata terlambat. Dia cuma kenal kata mulai.'], ['hendra', 'Mas Raka. Kalau suatu hari ada anak yang bertanya ini pohon siapa...', 'lipat'], ['raka', 'Akan kujawab, pohon keluarga Hendra.'], ['hendra', '...Terima kasih.', 'dasi'] ] }
    ]
  };

  // ---------- Daftarkan sebagai adegan ----------
  for (const id in KISAH) KISAH[id].forEach((q, n) => {
    ADEGAN.DAFTAR[`kisah_${id}${n + 1}`] = {
      peta: q.peta, mulai: q.mulai,
      async main(A, o) {
        if (o.jam == null) { o.jam = state.minutes; o.cuaca = state.weather; }
        state.minutes = Math.round(q.jam * 60); state.weather = 'cerah'; updateHUD();
        A.lagu(q.jam >= 17 || n ? 'gunung' : 'desa');
        await A.jeda(0.5);
        await jalankan(A, q.isi);
        await A.jeda(0.5);
      },
      akhir(o) {
        state.minutes = o.ulang ? o.jam : Math.min(23 * 60, o.jam + 60); state.weather = o.cuaca || state.weather;
        if (o.asal && !o.ulang) switchMap(...o.asal);
        if (!o.ulang && (K[id] || 0) < n + 1) {
          K[id] = n + 1; H[id] = state.day;
          const w = state.npcs[id];
          w.hearts = Math.min(5, w.hearts + 1);
          if (q.beri) q.beri();
          antre(() => { playSfx('coin'); openModal(w.name, `💛 ${q.nama}\nKisah ${w.name} ${n ? 'sudah lengkap' : 'bagian pertama selesai'}.\n\n🎁 ${q.hadiah}`, [], potretWarga(id), w.hearts); });
        }
        saveGame(); updateHUD();
      }
    };
  });

  // kisah berikutnya yang sudah terbuka: 0, 1, atau null
  function terbuka(id) {
    const n = K[id] || 0, w = state.npcs[id], c = state.cerita || {};
    if (!KISAH[id] || n > 1 || !w || w.hearts < [3, 5][n] || (n && state.day < (H[id] || 0) + 2)) return null;
    if (id === 'hendra' && !(n ? c.tamat : c.tamat || c.akuiHendra)) return null;
    return n;
  }
  const mulai = (id, n, ulang) => { closeModal(); ADEGAN.mulai(`kisah_${id}${n + 1}`, ulang ? { ulang: true } : { asal: [state.currentMap, state.player.x, state.player.y] }); };

  document.addEventListener('DOMContentLoaded', () => {
    const buka = window.openModal;
    window.openModal = (judul, teks, pilihan = [], potret = null, h = null) => {
      const nama = String(judul || '').replace(/ [(🎂].*/u, ''), id = Object.keys(state.npcs).find(k => state.npcs[k].name === nama);
      if (id && Array.isArray(pilihan) && pilihan.some(p => /Ngobrol|Mengobrol/i.test(p.text)) && !ADEGAN.aktif()) {
        const n = terbuka(id);
        if (n != null) pilihan = [{ text: `💛 Kisah ${nama}: ${KISAH[id][n].nama}`, action: () => mulai(id, n) }, ...pilihan];
      }
      buka(judul, teks, pilihan, potret, h);
    };
    const tab = TAB_MENU.warga.isi;
    TAB_MENU.warga.isi = w => {
      tab(w);
      w.appendChild(elemen('h4', '', `💛 Kisah warga (${Object.values(K).reduce((a, b) => a + b, 0)}/20)`));
      const d = elemen('div', 'mu-dua');
      for (const id in KISAH) for (let n = 0; n < 2; n++) {
        const q = KISAH[id][n], w1 = state.npcs[id];
        if (!w1) continue;
        if ((K[id] || 0) > n) d.appendChild(tombolMenu(`▶ ${w1.name}: ${q.nama}`, () => { if (ADEGAN.aktif()) return; tutupMenu(); mulai(id, n, true); }, 'coklat'));
        else if (terbuka(id) === n) d.appendChild(elemen('div', 'mu-kartu', `💛 ${w1.name} ingin bercerita. Temui dan ajak bicara!`));
      }
      if (!d.childElementCount) d.appendChild(elemen('div', '', 'Kisah pertama terbuka di 3 hati, kisah kedua di 5 hati.'));
      w.appendChild(d);
    };

    // ---------- Hasil kisah untuk seterusnya ----------
    const ada = (id, n = 2) => (K[id] || 0) >= n;
    BENDA_PETA.tambah(DESA, { gb: 'bengkel', x: 12.7, y: 7.4, ada: () => ada('robin'), padat: [136, 22], lampu: [0, -50, 120], sapa: () => openModal('Bengkel Robin', '"Mau memperbaiki apa hari ini? Atau cuma mau mencium bau kayu?"', [{ text: '🏗️ Renovasi rumah & kandang', action: () => { closeModal(); bukaMenu('bangun'); } }], GB.potret('bengkel')) });
    BENDA_PETA.tambah(DESA, { gb: 'toko', x: 20.6, y: 8.9, ada: () => ada('kanaya'), padat: [112, 22], lampu: [0, -50, 140], sapa: () => openModal('Toko Kue Kanaya', '"Selamat datang! Yang baru keluar dari oven ada di kiri."', [
      { text: state.daily.picked.kue ? '🧁 Kue gratis hari ini sudah diambil' : '🧁 Ambil kue gratis (+30 ⚡)', action: () => { closeModal(); if (state.daily.picked.kue) return showToast('Besok ada kue baru lagi!'); state.daily.picked.kue = true; state.stamina = Math.min(state.maxStamina, state.stamina + 30); playSfx('pop'); showToast('Lembut dan masih hangat! +30 ⚡'); updateHUD(); } },
      { text: '🍰 Kue apel spesial (Rp 10.000, +60 ⚡)', action: () => { closeModal(); if (state.stamina >= state.maxStamina) return showToast('Stamina masih penuh.'); buy(10000, 'Manisnya pas! +60 ⚡', () => { state.stamina = Math.min(state.maxStamina, state.stamina + 60); }); } },
      { text: '🥧 Pai apel, dibungkus (Rp 25.000)', action: () => { closeModal(); buy(25000, 'Pai apel masuk tas.', () => { state.inventory.crops.pai = (state.inventory.crops.pai || 0) + 1; }); } }
    ], GB.potret('toko')) });
    for (const [x, y] of [[21, 30.1], [27, 29.5], [28.4, 30.1]]) for (const besar of [false, true]) BENDA_PETA.tambah(DESA, { gb: besar ? 'pohonapel' : 'bibit', s: besar ? 0.72 : 1, x: x + 0.5, y, padat: [14, 10], ada: () => ada('hendra') && (state.day >= (H.hendra || 0) + 14) === besar });
    const kerja = window.doJob;
    window.doJob = (id, e, menit, upah) => kerja(id, e, menit, id === 'kayu' && ada('robin') ? upah * 2 : upah);
    const stamina = window.hitungStamina;
    window.hitungStamina = () => { stamina(); if (ada('zahra')) state.maxStamina += 10; };
    const tidur = window.sleepNextDay;
    window.sleepNextDay = pingsan => {
      if (ada('rafly') && state.ternak) for (const k in state.ternak) { const t = state.ternak[k]; if (t && typeof t === 'object' && TERNAK.kelompok(k).length) t.makan = t.minum = true; }
      if (ada('angel')) state.shippingBox = Math.round(state.shippingBox * 1.05);
      const dulu = Object.keys(KISAH).filter(id => terbuka(id) != null);
      tidur(pingsan);
      const inv = state.inventory, kiriman = [], tiap = (id, n) => ada(id) && (state.day - (H[id] || 0)) % n === 0 && state.day > (H[id] || 0), isi = (b, j) => { inv.crops[b] = (inv.crops[b] || 0) + j; };
      if (tiap('sari', 3)) { isi('sop', 1); kiriman.push('serantang sop dari Neng Sari'); }
      if (tiap('budi', 2)) { waterAllPlots(); kiriman.push('kebun sudah disiram Kang Budi'); }
      if (tiap('indah', 4)) { isi('stroberi', 2); inv.seeds.apel++; kiriman.push('stroberi dan bibit apel dari Indah'); }
      if (tiap('inara', 4)) { isi('pai', 1); kiriman.push('pai apel dari Inara'); }
      if (tiap('hendra', 2)) { isi('apel', 2); kiriman.push('2 apel dari kebun Pak Hendra'); }
      if (kiriman.length) setTimeout(() => showToast(`💛 Pagi ini: ${kiriman.join(', ')}.`), 7600);
      const baru = Object.keys(KISAH).find(id => terbuka(id) != null && !dulu.includes(id));
      if (baru) setTimeout(() => showToast(`💛 ${state.npcs[baru].name} ingin bercerita sesuatu kepada Raka.`), 10400);
      saveGame(); updateHUD();
    };
  });
  window.KISAH_WARGA = { KISAH, terbuka, mulai, jalankan };
})();
