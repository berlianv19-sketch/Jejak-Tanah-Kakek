// ==========================================
// CERITA BABAK KEDUA: Desa Sumber Wangi, tanah kelahiran Kakek yang kehilangan airnya
// Mulai beberapa hari setelah cerita utama tamat dengan akhir terbaik.
// ==========================================
window.BABAK_DUA = (function () {
  const B = state.babak2 = Object.assign({ t: 0 }, state.babak2 || {}), P = 'sumber_wangi', L = 'bu lastri', T = 'tono';
  const kv = () => document.getElementById('gameCanvas').getContext('2d'), t0 = () => performance.now() / 1000;
  const BAHAN = [['pupuk', 3], ['airsumber', 3], ['jamur', 3]], SALURAN = 500000, KAYU = 8;
  const main = (A, d) => KISAH_WARGA.jalankan(A, d);
  const tanah = (c, x, y, sudah) => { c.fillStyle = sudah ? '#4f3016' : '#a08a66'; c.strokeStyle = '#3a2614'; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y - 4, 22, 9, 0, 0, 7); c.fill(); c.stroke(); if (!sudah) { c.lineWidth = 1.4; c.beginPath(); c.moveTo(x - 13, y - 6); c.lineTo(x - 3, y - 3); c.lineTo(x + 4, y - 8); c.lineTo(x + 14, y - 3); c.stroke(); } };

  ADEGAN.DAFTAR.sumber1 = { peta: P, mulai: [27, 10], async main(A) {
    A.lagu('sendu');
    await main(A, [
      { masuk: [L, 18, 10, 'right'] }, { masuk: [T, 16, 10, 'right'] }, { lihat: [18, 10, 1.1] }, { jeda: 1.2 },
      ['raka', 'Tanahnya retak. Semua kuning. Apa yang terjadi di sini?'], { lihat: [L, 1.35] }, { jalan: [[L, 24, 10], [T, 23, 11]] }, { hadap: ['raka', L] },
      [L, 'Tamu? Di sini sudah lama tidak ada tamu, Nak.'], [L, '...Tunggu. Wajah itu. Kamu siapanya Arya?'],
      ['raka', () => `Arya itu nama Kakek saya, Bu.${PETUALANGAN.G.peti ? ' Saya menemukan nama desa ini di suratnya.' : ''}`],
      [L, 'Jadi dia sempat punya cucu. Syukurlah. Berarti dia tidak mati di gunung itu.'],
      [L, 'Arya lahir di sini, Nak. Di rumah beratap hijau itu. Waktu sumber air kami mati, dia pergi mencarinya. Umurnya dua puluh dua.'],
      [L, 'Katanya, "Aku pulang kalau airnya sudah kutemukan." Dia tidak pernah pulang.'],
      [T, 'Kata orang dia kabur, Mbah.'], ['raka', 'Kakek tidak kabur. Saya kenal Kakek. Kalau dia tidak pulang, pasti karena malu belum menepati janjinya.'], ['raka', 'Boleh saya periksa tanahnya, Bu?'],
      { kerja: { teks: 'Periksa tanah Sumber Wangi', titik: [[17, 12], [22, 15], [26, 15]], rupa: tanah, gerak: 'tanam', urut: true, beres: 'Tanahnya sudah diperiksa.' } },
      { jalan: [[L, 24, 11], [T, 23, 12]] }, { hadap: ['raka', L] },
      ['raka', 'Ini persis seperti tanah Kakek dulu. Tapi lebih parah. Seperti sudah lupa rasanya air.'],
      ['raka', 'Kakek meninggalkan campuran yang bisa menghidupkan tanah, Bu. Saya akan membuatnya.'],
      [T, 'Mas... apel itu rasanya seperti apa?'], ['raka', 'Nanti kamu yang cerita ke aku rasanya.']
    ]);
  }, akhir() { if (B.t < 2) { B.t = 2; antre(() => openModal('Tanah yang Lupa Air', `🎯 Bawakan Bu Lastri bahan Campuran ke-7:\n${daftarBahan()}\n\n💧 Air sumber ada di gua Coban Rais, di dekat jembatan papan.`, [], ikon('pupuk'))); } } };

  ADEGAN.DAFTAR.ramu2 = { peta: P, mulai: [22, 10], async main(A) {
    await main(A, [
      { masuk: [L, 20, 10, 'right'] }, { masuk: [T, 19, 11, 'right'] }, { lihat: [L, 1.3] }, { hadap: ['raka', L] },
      ['raka', 'Semua sudah terkumpul. Kita sebar di tiga petak dulu.'],
      { kerja: { teks: 'Sebar Campuran ke-7', titik: [[17, 13], [22, 13], [27, 13]], rupa: tanah, gerak: 'tanam', beres: 'Tanahnya menghitam!' } },
      { f: async A => { B.tunas = 1; A.layar((g, W, H, dt) => { A.g = Math.min(1, (A.g || 0) + dt * 0.7); const k = Math.sin(A.g * Math.PI); g.fillStyle = `rgba(8,8,24,${k * 0.95})`; g.fillRect(0, 0, W, H); }); await A.jeda(1.6); } },
      { lihat: [22, 13, 1.25] }, { jalan: [[T, 20, 12], [L, 21, 11]] },
      [T, 'MBAH! MBAH! ADA YANG HIJAU!'], [L, '...Enam puluh tahun, Nak. Enam puluh tahun saya tidak melihat warna itu di sini.'],
      { jeda: 1 }, { f: async () => { B.tunas = 2; playSfx('hoe'); } },
      [T, 'Kok... layu lagi?'], ['raka', 'Campurannya bekerja. Tapi tidak ada air yang menahannya.'],
      { masuk: ['hendra', 29, 10, 'left'] }, { jalan: ['hendra', 25, 11] }, { hadap: ['raka', 'hendra'] }, { lihat: ['hendra', 1.35] },
      ['hendra', 'Jadi benar Anda di sini, Mas Raka.'], [T, 'Mas, orang itu seram.'], ['hendra', '...Saya dengar itu.'],
      ['hendra', 'Dua puluh tahun lalu saya melihat desa ini di peta perusahaan. Saya coret. "Tidak layak." Itu kata yang saya tulis.'],
      ['hendra', 'Saya tidak ke sini untuk bicara. Saya bawa sekop.'],
      ['raka', 'Di surat Kakek ada garis biru yang terputus, di dekat gua. Saya kira itu sungai. Ternyata...'], ['hendra', 'Mata airnya. Dia menemukannya, tapi tidak bisa membukanya sendirian.'],
      ['raka', 'Kali ini kita tidak sendirian.']
    ]);
  }, akhir() { B.tunas = 2; if (B.t < 3) { B.t = 3; antre(() => openModal('Garis Biru yang Terputus', '🎯 Pergilah ke gua Coban Rais bersama Robin dan Pak Hendra. Cari batu besar di dekat tengah gua, di sebelah tangga peti.', [], ikon('surat'))); } } };

  ADEGAN.DAFTAR.mataair = { peta: 'gua_kakek', mulai: [18, 11], async main(A) {
    Object.assign(PETUALANGAN.G.nyala, {});
    await main(A, [
      { masuk: ['robin', 15, 10, 'right'] }, { masuk: ['hendra', 16, 10, 'right'] }, { masuk: ['rafly', 14, 11, 'right'] }, { lihat: ['robin', 1.2] },
      ['rafly', 'Aku tidak takut gelap. Aku cuma menghormatinya dari jauh.'], ['robin', 'Ssst. Dengar. Ada bunyi air di balik batu ini.'],
      { jalan: [['robin', 18, 11], ['rafly', 18, 9], ['hendra', 22, 12]] },
      ['hendra', 'Ada bekas pahatan. Lihat, seseorang sudah mencoba. Ini... tinggal satu jengkal lagi.'],
      ['raka', 'Kakek hampir berhasil. Dia cuma butuh tiga orang lagi.'],
      { tekan: { teks: 'Pahat batunya', di: [20, 11], kali: 10, suara: 'hoe', beres: 'Retak!' } },
      ['robin', 'Sekarang dorong! Bareng-bareng! Satu, dua...'],
      { tekan: { teks: 'Dorong batu bersama-sama', di: [20, 11], kali: 14, suara: 'hoe', ket: 'Tekan AKSI secepatnya!', beres: 'BYUUUR!' } },
      { f: async A => { PETUALANGAN.G.sumber = true; playSfx('water'); let k = 1; A.layar((g, W, H, dt) => { k = Math.max(0, k - dt * 0.6); g.fillStyle = `rgba(200,240,255,${k * 0.8})`; g.fillRect(0, 0, W, H); }); A.lihat(21, 11, 1.4); await A.jeda(1.6); } },
      ['rafly', 'AIR! DINGIN! SEPATUKU!'], ['hendra', 'Kakek Anda berdiri persis di sini, enam puluh tahun lalu. Sendirian.'],
      ['raka', 'Airnya sudah ketemu, Kek. Sekarang giliran kami yang membawanya pulang.']
    ]);
  }, akhir() { PETUALANGAN.G.sumber = true; if (B.t < 4) { B.t = 4; antre(() => openModal('Mata Air Terbuka', `🎯 Bicaralah dengan Bu Lastri untuk membangun saluran air ke Sumber Wangi.\n\n💰 ${rupiah(SALURAN)}\n🪵 ${KAYU} kayu pinus`, [], ikon('airsumber'))); } } };

  ADEGAN.DAFTAR.panenraya = { peta: P, mulai: [22, 10], async main(A, o) {
    B.sehat = false; segarkanSumber();
    await main(A, [
      { masuk: [L, 20, 10, 'right'] }, { masuk: [T, 19, 11, 'right'] }, { masuk: ['hendra', 25, 11, 'left'] }, { masuk: ['robin', 24, 12, 'left'] }, ...(state.npcs.inara ? [{ masuk: ['inara', 23, 10, 'left'] }] : []),
      { lihat: [L, 1.3] }, { hadap: ['raka', L] },
      [L, 'Pintu airnya belum kami buka, Nak. Kami menunggu cucunya Arya.'],
      { tekan: { teks: 'Buka pintu air', di: [13, 12], kali: 8, suara: 'hoe', beres: 'Airnya datang!' } },
      { f: async A => { A.layar((g, W, H, dt) => { A.h = Math.min(1, (A.h || 0) + dt * 0.5); g.fillStyle = `rgba(255,255,255,${Math.sin(A.h * Math.PI)})`; g.fillRect(0, 0, W, H); }); playSfx('water'); await A.jeda(1); B.sehat = true; B.tunas = 3; segarkanSumber(); A.lagu('pesta'); A.lihat(13, 12, 1); await A.jeda(2.6); } },
      { jalan: [[L, 15, 11], [T, 14, 11], ['hendra', 19, 10], ['robin', 17, 10]] }, { hadap: ['hendra', 'left'] }, { hadap: ['robin', 'left'] }, { lihat: [L, 1.35] }, { hadap: ['raka', L] },
      [T, 'MBAH! ADA IKANNYA!'], [L, 'Arya... Kamu pulang juga akhirnya.'],
      [L, 'Ini titipan ibunya untuk dia, Nak. Tidak pernah ada yang bisa menyampaikannya. Sekarang punyamu.'],
      ['raka', '...Surat. Masih tersegel.'], ['raka', '"Le, airnya tidak usah dicari lagi. Pulang saja. Rumah ini haus karena kamu tidak ada."'],
      { jeda: 1 }, { hadap: ['robin', 'right'] }, { lihat: ['hendra', 1.35] }, ['hendra', '...'], ['robin', 'Pak Hendra, Anda menangis?'], ['hendra', 'Debu. Di sini memang banyak debu.'], ['robin', 'Kan sudah basah semua, Pak.'],
      { kerja: { teks: 'Tanam bibit apel pertama Sumber Wangi', titik: [[13, 15], [13, 17]], rupa: (c, x, y, sudah) => (sudah ? GB.gambar(c, 'bibit', x, y, 1) : tanah(c, x, y, false)), gerak: 'tanam', beres: 'Pohon pertama!' } },
      { jalan: [T, 14, 15] }, { hadap: ['raka', T] },
      [T, 'Mas, pohon ini punya siapa?'], ['raka', 'Punya kamu. Nanti kalau sudah berbuah, cerita ke aku rasanya.'], [T, 'Janji!']
    ]);
  }, akhir(o) {
    B.sehat = true; B.tunas = 3; segarkanSumber();
    if (B.t >= 6) return; B.t = 6; B.tamat = state.day;
    state.money += 1000000; state.inventory.seeds.apel += 6; catat('babak2'); playSfx('coin');
    antre(() => openModal('Jejak Tanah Kakek, Babak Kedua', 'Surat yang terlambat enam puluh tahun itu sekarang berbingkai di rumah Kakek, di samping surat wasiatnya.\n\n💰 Rp 1.000.000 dari patungan dua desa\n🌱 6 bibit apel\n🏪 Bu Lastri kini membeli hasil kebun 20% lebih mahal, 15 barang sehari\n\nTerima kasih sudah bermain sampai sejauh ini.', [], ikon('surat')));
  } };

  const daftarBahan = () => BAHAN.map(([b, n]) => `${INFO[b][0]} ${namaBarang(b)} ${Math.min(punyaBarang(b), n)}/${n}`).join('\n');
  const TUGAS = () => [null, ['Surat dari desa asing', 'Pergilah ke Desa Sumber Wangi lewat Hutan Coban Rais, jalan kanan atas.'], ['Tanah yang lupa air', `Bawa ke Bu Lastri: ${BAHAN.map(([b, n]) => `${n} ${namaBarang(b)} (${punyaBarang(b)})`).join(', ')}.`], ['Garis biru yang terputus', 'Datangi batu besar di tengah gua Coban Rais.'], ['Membawa air pulang', `Bicara dengan Bu Lastri. Siapkan ${rupiah(SALURAN)} dan ${KAYU} kayu (${punyaBarang('kayu')}).`], ['Saluran air dibangun', `Selesai ${Math.max(0, (B.bangun || 0) + 2 - state.day)} hari lagi, lalu kembali ke Sumber Wangi.`], ['Selesai', 'Sumber Wangi hidup lagi.']][B.t];

  const potretL = () => { const c = document.createElement('canvas'); c.width = c.height = 156; const g = c.getContext('2d'); g.fillStyle = '#f2dfb8'; g.fillRect(0, 0, 156, 156); g.drawImage(ORANG_KOTA[6], 26, 30, 68, 68, 0, 0, 156, 156); return c; };
  const harga = b => Math.round(ITEMS[b].price * 1.2 / 100) * 100, sisaBeli = () => 15 - (state.daily.picked.lastri || 0);
  function bicaraLastri() {
    if (B.t === 2) return openModal('Bu Lastri', `"Pelan-pelan saja, Nak. Tanah ini sudah sabar enam puluh tahun."\n\n${daftarBahan()}`, [{ text: '🌱 Serahkan bahan Campuran ke-7', action: () => { closeModal(); if (BAHAN.some(([b, n]) => punyaBarang(b) < n)) return showToast('Bahannya belum lengkap.'); BAHAN.forEach(([b, n]) => kurangiBarang(b, n)); ADEGAN.mulai('ramu2', {}); } }], potretL());
    if (B.t === 4) return openModal('Bu Lastri', `"Airnya ketemu?! Semua orang di sini siap menggali, Nak. Tinggal pipa dan papannya."\n\n💰 ${rupiah(SALURAN)}\n🪵 ${KAYU} kayu (punya ${punyaBarang('kayu')})`, [{ text: '🔨 Bangun saluran air', action: () => { closeModal(); if (punyaBarang('kayu') < KAYU) return showToast('Kayunya belum cukup.'); buy(SALURAN, 'Dua desa mulai menggali bersama!', () => { kurangiBarang('kayu', KAYU); B.t = 5; B.bangun = state.day; }); saveGame(); } }], potretL());
    if (B.t === 5 && state.day >= B.bangun + 2) return ADEGAN.mulai('panenraya', {});
    if (B.t === 6) {
      const ada = Object.keys(ITEMS).filter(b => punyaBarang(b) > 0 && b !== 'boneka').sort((a, b) => harga(b) - harga(a)).slice(0, 8);
      return openModal('Bu Lastri', `"Pasar kami kecil, tapi harganya jujur." Harga 20% lebih tinggi.\n\n🧺 Masih membeli ${sisaBeli()} barang hari ini`, ada.map(b => { const n = Math.min(sisaBeli(), punyaBarang(b)); return { text: `${INFO[b][0]} Jual ${n} ${namaBarang(b)} (+${rupiah(harga(b) * n)})`, action: () => { closeModal(); if (!n) return showToast('"Besok lagi ya, Nak. Lumbungnya penuh."'); kurangiBarang(b, n); state.daily.picked.lastri = (state.daily.picked.lastri || 0) + n; state.money += harga(b) * n; catat('setor', harga(b) * n); playSfx('coin'); showToast(`Terjual! +${rupiah(harga(b) * n)}`); updateHUD(); saveGame(); } }; }), potretL());
    }
    openModal('Bu Lastri', { 3: '"Hati-hati di gunung, Nak. Gunung itu sudah mengambil satu anak kami."', 5: '"Kedengaran tidak? Itu suara cangkul dari dua desa. Saya sampai tidak bisa tidur, saking senangnya."' }[B.t] || '"Duduk dulu, Nak."', [], potretL());
  }

  // petak tanah: retak, bertunas, lalu berbuah
  const PETAK = [[835, 650], [1085, 650], [1335, 650], [835, 850], [1085, 850], [1335, 850]], ISI = ['tomat', 'jagung', 'kubis', 'wortel', 'cabai', 'bit'];
  function gambarTanah(c, camX, camY, t) {
    const k = 0.96;
    PETAK.forEach(([x, y], i) => {
      if (!B.sehat) { c.strokeStyle = 'rgba(58,36,18,.6)'; c.lineWidth = 2; c.beginPath(); for (let j = 0; j < 7; j++) { const a = (i * 7 + j) * 2.4, X = camX + (x + Math.cos(a) * 74) * k, Y = camY + (y + Math.sin(a * 1.7) * 52) * k; c.moveTo(X - 14, Y); c.lineTo(X - 3, Y + 6); c.lineTo(X + 5, Y - 3); c.lineTo(X + 15, Y + 4); } c.stroke(); }
      if (B.sehat || (B.tunas && i < 3)) for (let a = 0; a < 4; a++) for (let b = 0; b < 3; b++) {
        const X = camX + (x - 75 + a * 50) * k, Y = camY + (y - 32 + b * 48) * k;
        if (B.sehat) gambarTanaman(c, ISI[i], X, Y, 4, 4, Math.floor(t * 3)); else { c.strokeStyle = B.tunas === 2 ? '#8a7a3a' : '#4f9a3a'; c.lineWidth = 3; c.beginPath(); c.moveTo(X, Y); c.quadraticCurveTo(X + 1, Y - 6, X + (B.tunas === 2 ? 8 : 0), Y - (B.tunas === 2 ? 5 : 12)); c.stroke(); }
      }
    });
    // saluran air dari sumber ke petak
    if (B.sehat) { const g = [[500, 700], [610, 700], [610, 752], [1440, 752]]; for (const [w, l] of [['#6b4a2a', 17], ['#4fa6c9', 11]]) { c.strokeStyle = w; c.lineWidth = l; c.lineJoin = 'round'; c.beginPath(); g.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](camX + x * k, camY + y * k)); c.stroke(); } c.strokeStyle = 'rgba(235,252,255,.8)'; c.lineWidth = 2; c.setLineDash([12, 26]); c.lineDashOffset = -t * 46; c.beginPath(); g.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](camX + x * k, camY + y * k)); c.stroke(); c.setLineDash([]); }
  }

  const potongan = (no, pose, balik) => { const c = document.createElement('canvas'); c.width = c.height = 120; const im = ORANG_KOTA[no], f = () => { const g = c.getContext('2d'); g.clearRect(0, 0, 120, 120); g.save(); if (balik) { g.translate(120, 0); g.scale(-1, 1); } g.drawImage(im, pose * 120, 0, 120, 120, 0, 0, 120, 120); g.restore(); }; if (im.complete && im.naturalWidth) f(); else im.addEventListener('load', f); return c; };
  const anim = no => { const p = (...n) => n.map(i => potongan(no, i)), q = (...n) => n.map(i => potongan(no, i, true)); return { idle: { down: potongan(no, 0), up: potongan(no, 5), right: potongan(no, 8), left: potongan(no, 8, true) }, walk: { down: p(1, 2, 3, 2), up: p(6, 5, 7, 5), right: p(9, 10, 11, 10), left: q(9, 10, 11, 10) }, wave: potongan(no, 12), pose: {} }; };
  const surat = () => { B.t = 1; saveGame(); openModal('Surat dari desa asing', `Amplopnya kusut, tanpa prangko. Anak kecil mengantarnya sambil berlari.\n\n"Untuk siapa pun yang menghidupkan tanah di lereng seberang. Kami dengar tanah Bapak bisa hidup lagi. Tanah kami sudah enam puluh tahun tidur. Lastri, Desa Sumber Wangi."\n\n${PETUALANGAN.G.peti ? 'Raka mengenal nama itu. Nama di balik surat Kakek.' : 'Raka belum pernah mendengar nama desa itu, bahkan dari Kakek.'}\n\n🎯 Jalan ke sana sudah dibersihkan warga: lewat Hutan Coban Rais, jalan kanan atas.`, [], ikon('surat')); };

  document.addEventListener('DOMContentLoaded', () => {
    ANIM[L] = anim(6); ANIM[T] = anim(2);
    BENDA_PETA.tambah(P, { x: 18.3, y: 10.2, padat: [20, 8], jangkau: 16, ada: () => B.t >= 2 && !ADEGAN.punya(L) && !ADEGAN.aktif(), gambar: (c, x, y) => drawActor(ANIM[L].idle[Math.abs(visualPlayer.x * 48 - 18.3 * 48) > 60 && Math.abs(visualPlayer.y - 9.3) < 2 ? (visualPlayer.x > 18 ? 'right' : 'left') : 'down'], x - 24, y - 44, 1.1), sapa: bicaraLastri });
    BENDA_PETA.tambah(P, { gb: 'papansumber', x: 27.6, y: 9.1, padat: [84, 8] });
    for (const [x, y] of [[13.4, 15.6], [13.4, 17.9]]) BENDA_PETA.tambah(P, { gb: 'pohonapel', x, y, s: 0.9, padat: [18, 10], ada: () => B.t >= 6 && state.day >= (B.tamat || 0) + 10 });
    for (const [x, y] of [[13.4, 15.6], [13.4, 17.9]]) BENDA_PETA.tambah(P, { gb: 'bibit', x, y, padat: [14, 8], ada: () => B.t >= 6 && state.day < (B.tamat || 0) + 10 });
    BENDA_PETA.tambah('gua_kakek', { x: 21, y: 11.3, ada: () => B.t === 3 && !ADEGAN.aktif(), gambar: (c, x, y) => PETUALANGAN.RUPA.catatan(c, x, y), sapa: () => openModal('Batu besar', 'Ada suara air di balik batu ini, kecil tapi jelas.', [{ text: '📣 Panggil Robin, Rafly, dan Pak Hendra', action: () => { closeModal(); ADEGAN.mulai('mataair', {}); } }], ikon('airsumber')) });
    pasangKeramaian(P, { warga: ['kakek', 'ibu', 'bocah', 'bocah', 'buah', 'ibu', 'remaja', 'kakek'], jalan: [[0, 0, 1440, 200], [680, 530, 1440, 960]], hadir: i => !ADEGAN.aktif() && (B.sehat ? true : i < 2) });

    const pindah = window.switchMap;
    window.switchMap = (id, x, y) => {
      pindah(id, x, y);
      if (id !== P || ADEGAN.aktif()) return;
      segarkanSumber();
      if (B.t === 1) antre(() => { if (state.currentMap === P && B.t === 1) ADEGAN.mulai('sumber1', {}); });
      if (B.t === 5 && state.day >= B.bangun + 2) antre(() => { if (state.currentMap === P && B.t === 5) ADEGAN.mulai('panenraya', {}); });
    };
    const tidur = window.sleepNextDay;
    window.sleepNextDay = pingsan => {
      tidur(pingsan);
      const c = state.cerita;
      if (!B.t && c && c.tamat === 'a') { B.tunggu = B.tunggu || state.day; if (state.day >= B.tunggu + 2) antre(surat); }
      if (B.t === 5 && state.day === B.bangun + 2) antre(() => openModal('Kabar dari Sumber Wangi', '"Saluran airnya selesai, Nak! Kami semua menunggumu untuk membuka pintunya." Bu Lastri', [], potretL()));
      saveGame();
    };
    const tab = TAB_MENU.catatan.isi;
    TAB_MENU.catatan.isi = w => {
      tab(w);
      const q = TUGAS();
      if (q) w.append(elemen('h4', '', '🌾 Babak Kedua: Sumber Wangi'), elemen('div', 'mu-kartu', `${B.t >= 6 ? '✔' : '🎯'} ${q[0]}. ${q[1]}`));
    };
    PRESTASI.push(['💧', 'Air yang Pulang', 'Hidupkan kembali Desa Sumber Wangi', 6, () => B.t]);
  });
  return { B, gambarTanah, bicaraLastri, surat };
})();
