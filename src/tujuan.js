// ==========================================
// PENUNJUK TUJUAN: daftar "yang bisa dilakukan hari ini" dan tanda panah ke tempatnya
// ==========================================
window.TUJUAN = (function () {
  // pintu antarpeta: dari peta -> ke peta -> petak pintunya
  const PINTU = {
    tanah_kakek: { desa_kakek: [59, 17] },
    desa_kakek: { tanah_kakek: [0, 15], selecta_coban: [24, 0], alun_alun_batu: [31, 16], jatim_park_bns: [17, 32] },
    selecta_coban: { desa_kakek: [29, 29], coban_rais: [0, 25] },
    alun_alun_batu: { desa_kakek: [0, 9] }, jatim_park_bns: { desa_kakek: [0, 23] },
    coban_rais: { selecta_coban: [31, 14], gua_kakek: [26, 0.5], sumber_wangi: [31, 10.5] },
    gua_kakek: { coban_rais: [0, 16.5] }, sumber_wangi: { coban_rais: [29, 10] }
  };
  const luar = id => (PINTU[id] ? id : /^(interior_kakek|dalam_)/.test(id) ? 'tanah_kakek' : id === 'kantor_hendra' ? 'alun_alun_batu' : 'desa_kakek');
  const NAMA = id => (MAPS_REGISTRY[id] || {}).title || id;
  // petak pertama (rata-rata) dengan kode tertentu di sebuah peta
  const letakKode = (peta, kode) => { const g = MAPS_REGISTRY[peta].grid, k = []; g.forEach((b, y) => b.forEach((v, x) => { if (v === kode) k.push([x, y]); })); return k.length ? [k.reduce((a, q) => a + q[0], 0) / k.length, Math.max(...k.map(q => q[1]))] : null; };
  const warga = id => { const n = state.npcs[id]; if (!n) return null; const w = typeof walkers !== 'undefined' && walkers[id]; return w && w.map === n.map && n.map === state.currentMap ? [n.map, w.x, w.y] : [n.map, n.x, n.y]; };
  const petak = k => { const [x, y] = k.split(',').map(Number); return ['tanah_kakek', x, y]; };
  const lahan = f => Object.keys(state.farmPlots).filter(k => f(state.farmPlots[k])).sort((a, b) => { const d = k => { const [x, y] = k.split(',').map(Number); return Math.hypot(x - visualPlayer.x, y - visualPlayer.y); }; return d(a) - d(b); });
  const matang = p => p.crop && p.age >= CROPS_DB[p.crop].days && !(p.crop === 'apel' && p.petik === state.day);

  function daftar() {
    const D = [], t = (penting, id, emoji, judul, ket, ke) => D.push({ penting, id, emoji, judul, ket, ke });
    const hari = state.day, jam = state.minutes / 60, H = id => (state.npcs[id] || {}).hearts || 0, npc = id => () => warga(id), di = (...a) => () => a;
    const s = k => (state.stat && state.stat[k]) || 0;

    // ---------- Penting hari ini ----------
    const a = window.acaraHariIni && acaraHariIni(), TEMPAT = { 7: ['alun_alun_batu', 26, 16], 11: ['desa_kakek', 8.2, 12.9], 14: ['desa_kakek', 25.8, 17.5], 17: ['desa_kakek', 25.8, 17.5], 21: ['selecta_coban', 24.5, 11.9], 28: ['desa_kakek', 25.8, 17.5] }[(hari - 1) % 28 + 1];
    if (a && TEMPAT) t(1, 'acara', a.emoji, a.nama, a.ket, di(...TEMPAT));
    const u = window.ultahHariIni && ultahHariIni();
    if (u && !state.npcs[u].giftedToday) t(1, 'ultah', '🎂', `${state.npcs[u].name} berulang tahun`, 'Temui dan beri hadiah.', npc(u));
    const siap = lahan(matang), kering = lahan(p => p.crop && !p.watered && !(p.age >= CROPS_DB[p.crop].days));
    if (siap.length) t(1, 'panen', '🧺', `Panen ${siap.length} tanaman`, 'Sudah matang dan menunggu dipetik.', () => { const k = lahan(matang)[0]; return k && petak(k); });
    if (kering.length) t(1, 'siram', '💧', `Siram ${kering.length} tanaman`, 'Tanaman hanya tumbuh kalau disiram hari ini.', () => { const k = lahan(p => p.crop && !p.watered && !(p.age >= CROPS_DB[p.crop].days))[0]; return k && petak(k); });
    const lapar = Object.keys(TERNAK.KANDANG).filter(k => TERNAK.kelompok(k).length && (state.ternak.hari !== hari || !state.ternak[k] || !state.ternak[k].makan || !state.ternak[k].minum));
    if (lapar.length) t(1, 'hewan', '🌾', `Beri makan dan minum: ${lapar.map(k => TERNAK.KANDANG[k].nama.toLowerCase()).join(', ')}`, 'Hewan yang kenyang memberi hasil.', () => { const q = letakKode('tanah_kakek', TERNAK.KANDANG[lapar[0]].kode); return q && ['tanah_kakek', ...q]; });
    const o = state.order;
    if (o && !o.done && punyaBarang(o.id) >= o.qty) t(1, 'pesanan', '📋', 'Kirim pesanan koperasi', `${o.qty} ${namaBarang(o.id)} sudah lengkap, upahnya ${rupiah(o.reward)}.`, () => { const q = letakKode('tanah_kakek', 5); return q && ['tanah_kakek', ...q]; });
    const K = state.keluarga || {}, I = state.npcs.inara;
    if (K.lamar && hari >= K.lamar + 3) t(1, 'nikah', '💒', 'Hari pernikahan Raka dan Inara', 'Bicaralah dengan Inara untuk memulai acaranya.', npc('inara'));

    // ---------- Cerita ----------
    const MISI_KE = [() => ['tanah_kakek', 24, 8.5], () => { const k = lahan(matang)[0]; return k ? petak(k) : ['tanah_kakek', 24, 8.5]; }, () => ['tanah_kakek', ...letakKode('tanah_kakek', 5)], () => warga(Object.keys(state.npcs).filter(id => H(id) < 2)[0]), () => ['tanah_kakek', ...letakKode('tanah_kakek', 11)], () => ['interior_kakek', ...(letakKode('interior_kakek', 9) || [6, 8])], () => ['tanah_kakek', 8, 25],
      () => [['alun_alun_batu', 18, 18], ['selecta_coban', 24, 18], ['jatim_park_bns', 12, 18]].find(q => !s(`ke_${q[0]}`)), () => warga('robin'), () => warga(Object.keys(state.npcs).filter(id => H(id) < 5)[0])];
    const m = MISI[state.misi || 0];
    if (m) t(2, 'misi', '📜', m.tugas, `Misi Kakek: ${m.nama}. Hadiah: ${m.hadiah}.`, MISI_KE[state.misi || 0]);
    const B = state.babak2 || { t: 0 };
    if (B.t >= 1 && B.t <= 5) t(2, 'babak2', '🌾', ['', 'Pergi ke Desa Sumber Wangi', 'Bawa bahan Campuran ke-7 ke Bu Lastri', 'Cari mata air di gua Coban Rais', 'Bangun saluran air bersama Bu Lastri', 'Kembali ke Sumber Wangi'][B.t], 'Cerita babak kedua.', B.t === 3 ? di('gua_kakek', 21, 11.3) : di('sumber_wangi', 18.3, 10.2));
    const C = state.cerita;
    if (C && !C.tamat && C.sobek && window.CERITA) {
      const r = CERITA.RESEP.find((r, i) => !C.resep[i] && !(i === 6 && C.foto) && r.bab <= CERITA.bab());
      if (r) { const id = r.dari.find(q => H(q) >= 3) || r.dari[0]; t(2, 'resep', r.emoji, `Tanya ${state.npcs[id] ? state.npcs[id].name : ''} soal campuran Kakek`, H(id) < 3 ? 'Butuh 3 hati dulu. Ngobrol dan beri hadiah.' : r.petunjuk, npc(id)); }
      else if (C.foto && !C.resep[6]) t(2, 'resep', '🌳', 'Gali tanah di bawah pohon apel', 'Foto lama itu menunjuk ke sana.', di('tanah_kakek', 59, 11));
      const maks = CERITA.TARGET[CERITA.bab() - 1];
      if (CERITA.hari() >= 1 && CERITA.total() < maks) t(2, 'kontrak', '📑', 'Kejar setoran Pak Hendra', `${rupiah(CERITA.total())} dari ${rupiah(maks)} sampai akhir musim ini.`, () => { const q = letakKode('tanah_kakek', 5); return q && ['tanah_kakek', ...q]; });
    }
    const kisah = window.KISAH_WARGA ? Object.keys(KISAH_WARGA.KISAH).filter(id => state.npcs[id] && KISAH_WARGA.terbuka(id) != null) : [];
    if (kisah.length) t(2, 'kisah', '💛', `${state.npcs[kisah[0]].name} ingin bercerita`, kisah.length > 1 ? `Ada ${kisah.length} warga yang menunggu.` : 'Temui dan ajak bicara.', npc(kisah[0]));

    // ---------- Bisa dicoba ----------
    const P = PERKAKAS, G = PETUALANGAN.G;
    if (hari >= 2) {
      const meja = di('tanah_kakek', 19, 12.5), tungku = di('tanah_kakek', 20.7, 9.6);
      // tempat memungut bahan: sumber yang sedang ada di Tanah Kakek, kalau habis ke hutan
      const sumber = bahan => () => {
        const b = Object.entries(bahan).find(([b, n]) => punyaBarang(b) < n), j = { kayu: 'ranting', batu: 'kerikil', serat: 'rumputliar', besi: 'bongkah' }[b && b[0]];
        const q = P.LETAK.tanah_kakek.find(l => l[0] === j && BENDA_PETA.daftar.tanah_kakek.some(e => e.x === l[1] && e.y === l[2] && !e.gb && e.ada()));
        return q ? ['tanah_kakek', q[1], q[2]] : ['coban_rais', 20, 13];
      };
      const butuh = b => `Butuh ${Object.entries(b).map(([b, n]) => `${n} ${namaBarang(b).toLowerCase()} (punya ${punyaBarang(b)})`).join(' dan ')}.`;
      const patah = ['hoe', 'water', ...(state.patah || [])].find(k => !P.punya(k));
      if (patah) { const b = P.ALAT[patah].bahan[1]; t(1, 'patah', '🔨', `Buat ${P.ALAT[patah].nama[1]}`, P.cukup(b) ? 'Alat lamanya patah. Bahannya sudah cukup, datangi Meja Kerja.' : `Alat lamanya patah. ${butuh(b)}`, P.cukup(b) ? meja : sumber(b)); }
      const retak = Object.keys(P.ALAT).find(k => P.punya(k) && P.sisa(k) <= P.maks(k) * 0.2 && P.D[k].asah < 3);
      if (retak) t(1, 'retak', '🛡️', `Perbaiki ${P.nama(retak)}`, `Tinggal ${P.sisa(retak)} kali pakai sebelum patah.`, meja);
      if (TUNGKU.jadi().length) t(1, 'tungku', '🔥', 'Ambil hasil tungku', `${TUNGKU.jadi().length} peleburan sudah jadi.`, tungku);
      else if (!state.tungku && punyaBarang('besi') >= 2) t(3, 'tungku', '🔥', 'Bangun Tungku Pengrajin', butuh(TUNGKU.BAHAN), P.cukup(TUNGKU.BAHAN) ? meja : sumber(TUNGKU.BAHAN));
      else if (state.tungku && !TUNGKU.antrean().length && P.cukup(TUNGKU.LEBUR.batangbesi.dari)) t(3, 'tungku', '🔥', 'Lebur bijih besi', `Punya ${punyaBarang('besi')} bijih besi.`, tungku);
      const belum = ['sabit', 'kapak', 'beliung', 'joran'].find(k => !P.punya(k) && k !== patah), naik = Object.keys(P.ALAT).find(k => k !== patah && P.tingkat(k) < P.ALAT[k].nama.length - 1 && P.cukup(P.ALAT[k].bahan[P.tingkat(k) + 1]));
      if (naik) t(3, 'meja', '🔨', `Buat ${P.ALAT[naik].nama[P.tingkat(naik) + 1]}`, 'Bahannya sudah cukup. Datangi Meja Kerja.', meja);
      else if (belum) t(3, 'bahan', '🪵', `Kumpulkan bahan untuk ${P.ALAT[belum].nama[1]}`, butuh(P.ALAT[belum].bahan[1]), sumber(P.ALAT[belum].bahan[1]));
    }
    if (I && H('inara') >= 5 && !I.married && !K.lamar) t(3, 'lamar', '💍', 'Melamar Inara', G.cincin ? 'Cincin Nenek sudah ada di saku.' : 'Butuh cincin: beli, atau temukan peti Kakek di gua.', npc('inara'));
    if (K.anak && !(K.anak.hari === hari && (K.anak.sudah || {}).main) && !K.anak.ikut) t(3, 'anak', '👶', `Bermain dengan ${K.anak.nama}`, 'Kasih sayangnya bertambah tiap hari.', () => (KELUARGA.tahap() === 'kecil' && jam >= 7 && jam < 17.5 && state.weather !== 'hujan' ? ['tanah_kakek', ...(KELUARGA.a.map === 'tanah_kakek' ? [KELUARGA.a.x, KELUARGA.a.y] : [17, 13])] : ['interior_kakek', ...(KELUARGA.a.map === 'interior_kakek' ? [KELUARGA.a.x, KELUARGA.a.y] : [0, 0])]));
    if (!G.mulai) t(3, 'gunung', '⛰️', 'Jelajahi Hutan Coban Rais', 'Ada coretan Kakek di papan peta hutan.', di('coban_rais', 26.9, 11.6));
    else if (!G.lentera || PETUALANGAN.jumlahJejak() < 4) t(3, 'gunung', '📜', `Cari jejak Kakek muda (${PETUALANGAN.jumlahJejak()}/4)`, 'Kertasnya bercahaya di hutan.', () => { const j = PETUALANGAN.JEJAK.find((j, i) => !G.jejak[i]); return j && ['coban_rais', ...j.di]; });
    else if (!G.peti) t(3, 'gunung', '🕯️', G.terbuka ? 'Buka peti Kakek' : !G.jembatan ? 'Perbaiki jembatan di gua' : 'Nyalakan empat cahaya di gua', G.terbuka ? 'Petinya ada di atas tangga batu.' : !G.jembatan ? `Butuh 4 kayu pinus (punya ${punyaBarang('kayu')}).` : 'Urutannya ada di Menu, tab Catatan.', G.terbuka ? di('gua_kakek', 18.9, 8) : !G.jembatan ? di('gua_kakek', 10.2, 13.4) : () => { const k = ['lentera', 'jingga', 'biru', 'kristal'].find(k => !G.nyala[k]); return ['gua_kakek', ...{ lentera: [11.2, 9.3], jingga: [15, 8.2], biru: [18.1, 14.5], kristal: [26.8, 14.2] }[k || 'lentera']]; });
    const M = MUSEUM;
    if (hari >= 4 && !M.M.mulai) t(3, 'museum', '🏛️', 'Bangun Museum Desa', 'Lahan kosongnya ada di sebelah rumah kayu.', di('desa_kakek', 9.73, 29.85));
    else if (M.M.buka && M.siap().length) t(3, 'museum', '🏛️', `Serahkan ${M.siap().length} temuan ke museum`, `Koleksi sekarang ${M.jumlah()} dari ${M.TOTAL}.`, di('desa_kakek', 9.73, 29.85));
    if (hari >= 10 && !WISATA.Q.buka) t(3, 'wisata', '🏡', 'Buka Kebun Wisata', 'Pengunjung membawa penghasilan tiap hari.', di('tanah_kakek', 21.2, 20.3));
    if (BANGUN_DESA.terbuka() && BANGUN_DESA.jumlah() < Object.keys(BANGUN_DESA.PROYEK).length) t(3, 'desa', '🏘️', 'Lanjutkan Bangun Desa Bersama', `Selesai ${BANGUN_DESA.jumlah()} dari ${Object.keys(BANGUN_DESA.PROYEK).length} proyek. Pesan di Papan Kerja.`, () => ['desa_kakek', ...letakKode('desa_kakek', 7)]);
    return D;
  }

  // ---------- Arah ----------
  let kini = null, sasaran = null, cek = 0;
  const pintuKeluar = id => { const m = MAPS_REGISTRY[id]; return m && m.pintu ? [m.pintu[0] / 48 - 0.5, m.pintu[1] / 48 - 0.9] : null; };
  function pintuMasuk(id) {
    if (id === 'interior_kakek') return ['tanah_kakek', ...letakKode('tanah_kakek', 4)];
    if (id.startsWith('dalam_')) return ['tanah_kakek', ...letakKode('tanah_kakek', TERNAK.KANDANG[id.slice(6)].kode)];
    if (id === 'kantor_hendra') return ['alun_alun_batu', 37, 15];
    const d = { robin: [10, 8], inara: [13, 17], kanaya: [28, 14], sari: [19, 22], rafly: [26, 22], indah: [1, 22], hendra: [25, 28], angel: [3, 29] }[id.replace('rumah_', '')];
    return d ? ['desa_kakek', ...d] : null;
  }
  // langkah berikutnya menuju [peta, x, y]: petak di peta sekarang yang harus didatangi
  function langkah(ke) {
    if (!ke || !ke[0]) return null;
    const dari = state.currentMap;
    if (ke[0] === dari) return ke[1] || ke[2] ? { x: ke[1], y: ke[2], akhir: true } : null;
    if (!PINTU[dari]) { const p = pintuKeluar(dari); return p ? { x: p[0], y: p[1], lewat: luar(dari) } : null; }
    let tuju = ke, masuk = false;
    if (!PINTU[ke[0]]) { tuju = pintuMasuk(ke[0]); masuk = true; if (!tuju) return null; }
    if (tuju[0] === dari) return { x: tuju[1], y: tuju[2], akhir: false, masuk };
    const asal = { [dari]: null }, antrean = [dari];
    for (const p of antrean) for (const q in PINTU[p]) if (!(q in asal)) { asal[q] = p; antrean.push(q); }
    let p = tuju[0];
    if (!(p in asal)) return null;
    while (asal[p] !== dari) p = asal[p];
    return { x: PINTU[dari][p][0], y: PINTU[dari][p][1], lewat: p };
  }
  function segarkan() {
    if (!state.tujuan) { kini = sasaran = null; return; }
    kini = daftar().find(d => d.id === state.tujuan) || null;
    if (!kini) { state.tujuan = null; sasaran = null; showToast('🎯 Tujuan selesai! Pilih yang lain di Menu, tab Tujuan.'); updateHUD(); return; }
    sasaran = langkah(kini.ke && kini.ke());
    if (sasaran && sasaran.akhir && Math.hypot(sasaran.x - 0.5 - visualPlayer.x, sasaran.y - 0.9 - visualPlayer.y) < 1.35) sasaran.dekat = true;
    // arah panah mengikuti jalan yang bisa dilewati, bukan menembus pagar
    if (sasaran) { const r = cariRute(Math.round(visualPlayer.x), Math.round(visualPlayer.y), Math.round(sasaran.x - (sasaran.akhir && sasaran.x % 1 ? 0.5 : 0)), Math.round(sasaran.y)), p = r.find(q => Math.hypot(q[0] - visualPlayer.x, q[1] - visualPlayer.y) > 2.2) || (r.length > 2 ? r[r.length - 1] : null); sasaran.arah = p && Math.hypot(p[0] - visualPlayer.x, p[1] - visualPlayer.y) > 0.8 ? p : null; }
  }
  const arahkan = id => {
    state.tujuan = id; cek = 0; segarkan();
    if (!kini) return;
    const ke = kini.ke && kini.ke();
    showToast(sasaran ? `🎯 Ikuti panah kuning${ke && ke[0] !== state.currentMap ? ` ke ${NAMA(ke[0])}` : ''}.` : 'Tempatnya tidak bisa ditunjukkan sekarang. Coba lagi nanti.');
    updateHUD(); saveGame();
  };
  function gambar(ctx, VW, VH, camX, camY, fit) {
    if (!state.tujuan || ADEGAN.aktif()) return;
    if (performance.now() > cek) { cek = performance.now() + 400; segarkan(); }
    if (!sasaran) return;
    const t = performance.now() / 1000, x = (camX + sasaran.x * 48 + (sasaran.akhir && sasaran.x % 1 ? 0 : 24)) * fit, y = (camY + sasaran.y * 48 + 10) * fit;
    ctx.save();
    ctx.setTransform(RASIO, 0, 0, RASIO, 0, 0);
    ctx.lineJoin = 'round';
    const panah = (u, putar) => { ctx.rotate(putar); ctx.beginPath(); ctx.moveTo(u, 0); ctx.lineTo(-u * 0.6, -u * 0.85); ctx.lineTo(-u * 0.22, 0); ctx.lineTo(-u * 0.6, u * 0.85); ctx.closePath(); ctx.fillStyle = '#ffd83d'; ctx.strokeStyle = '#5c2d0c'; ctx.lineWidth = 3.5; ctx.stroke(); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.moveTo(u * 0.7, -1); ctx.lineTo(-u * 0.42, -u * 0.62); ctx.lineTo(-u * 0.2, -1); ctx.fill(); };
    if (x > 30 && x < VW - 30 && y > 60 && y < VH - 20) {
      // tempatnya terlihat: panah turun naik dan lingkaran di tanah
      if (!sasaran.dekat) {
        const f = (t * 0.8) % 1;
        ctx.strokeStyle = `rgba(255,216,61,${0.9 * (1 - f)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x, y + 20 * fit, 10 + f * 22, 5 + f * 10, 0, 0, 7); ctx.stroke();
        ctx.translate(x, y - 44 * fit - 8 + Math.sin(t * 5) * 5); panah(15, Math.PI / 2);
      }
    } else {
      // masih jauh: panah mengelilingi Raka
      const rx = (camX + visualPlayer.x * 48 + 24) * fit, ry = (camY + visualPlayer.y * 48 + 14) * fit, q = sasaran.arah, a = q ? Math.atan2(q[1] - visualPlayer.y, q[0] - visualPlayer.x) : Math.atan2(y - ry, x - rx), r = 62 + Math.sin(t * 5) * 4;
      ctx.translate(rx + Math.cos(a) * r, ry + Math.sin(a) * r * 0.9); panah(15, a);
    }
    ctx.restore();
  }

  TAB_MENU.tujuan = { emoji: '🎯', nama: 'Tujuan', isi(w) {
    const d = daftar(), K = { 1: 'Penting hari ini', 2: 'Cerita', 3: 'Bisa dicoba' };
    for (const k in K) {
      const isi = d.filter(q => q.penting === Number(k));
      if (!isi.length) continue;
      w.appendChild(elemen('h4', '', K[k]));
      const g = elemen('div', 'mu-dua');
      for (const q of isi) {
        const aktif = state.tujuan === q.id;
        g.appendChild(elemen('div', `mu-kartu tj ${aktif ? 'aktif' : ''}`, null, elemen('span', 'tj-ikon', q.emoji), elemen('div', '', null, elemen('b', '', q.judul), elemen('small', '', q.ket)),
          tombolMenu(aktif ? '✔ Ditandai' : '📍 Arahkan', () => { if (aktif) { state.tujuan = null; segarkan(); segarkanMenu(); } else { tutupMenu(); arahkan(q.id); } }, aktif ? '' : 'coklat')));
      }
      w.appendChild(g);
    }
    if (!d.length) w.appendChild(elemen('p', '', 'Semua sudah beres hari ini. Duduklah sebentar dan nikmati anginnya.'));
  } };
  const css = document.createElement('style');
  css.textContent = '.tj-ikon { font-size:24px; width:30px; text-align:center; flex:none; } .mu-kartu.tj .mu-btn { width:78px; flex:none; margin:0; } .mu-kartu.tj.aktif { border-color:#16a34a; background:#eaf8d8; } #misi-pill.tuju { border-color:#4ade80; }';
  document.head.appendChild(css);

  document.addEventListener('DOMContentLoaded', () => {
    // papan kecil di layar menampilkan tujuan yang sedang ditandai
    const hud = window.updateHUD;
    window.updateHUD = () => {
      hud();
      const p = document.getElementById('misi-pill');
      if (!p) return;
      p.classList.toggle('tuju', !!kini);
      if (kini) { p.style.display = ''; p.textContent = `🎯 ${kini.judul}`; }
      else if (!MISI[state.misi || 0]) { p.style.display = ''; p.textContent = '🎯 Lihat yang bisa dilakukan'; }
    };
    setTimeout(() => { segarkan(); updateHUD(); }, 900);
  });
  return { daftar, arahkan, gambar, langkah, PINTU, kini: () => kini, sasaran: () => sasaran };
})();
