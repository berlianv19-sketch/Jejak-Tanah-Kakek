// ==========================================
// TERNAK: beli anak hewan, rawat sampai dewasa, berkembang biak, dan perilakunya
// Gambar hewan ada di peta_tanah.js.
// ==========================================
(function () {
  const W = 60, H = 33;
  Object.assign(ITEMS, {
    telur: { name: 'Telur', price: 5000 },
    susu: { name: 'Susu Sapi', price: 18000 },
    susukambing: { name: 'Susu Kambing', price: 14000 },
    wol: { name: 'Wol', price: 22000 },
    pupuk: { name: 'Pupuk Kandang', price: 6000 }
  });
  for (const k in ITEMS) state.inventory.crops[k] = state.inventory.crops[k] || 0;

  // area gerak [tahap 1, tahap 2] dalam koordinat gambar peta; pakan: biaya per ekor; dewasa: hari dirawat
  // betina: hanya betina yang memberi hasil; camilan: makanan kesukaan
  const KANDANG = {
    ayam: { kode: 11, nama: 'Ayam', emoji: '🐔', harga: 15000, dewasa: 3, muat: [5, 10], pakan: 1000, hasil: 'telur', betina: true, aksi: '🥚 Ambil telur', bunyi: 'Petok!', laju: 30, camilan: 'jagung',
      area: [[1455, 712, 1605, 738], [1448, 690, 1605, 735]], anak: 'cicit', rupa: { betina: 'ayam', jantan: 'jago' }, baring: 'ayameram', nama_: ['Pipit', 'Kuning', 'Cici', 'Blorok', 'Jalu', 'Kliwon', 'Putih', 'Sumi', 'Centil', 'Gendon'] },
    kambing: { kode: 13, nama: 'Kambing', emoji: '🐐', harga: 60000, dewasa: 5, muat: [3, 6], pakan: 3000, hasil: 'susukambing', betina: true, aksi: '🥛 Perah susu', bunyi: 'Mbeek~', laju: 27, camilan: 'kubis',
      area: [[1215, 702, 1360, 742], [1225, 690, 1365, 742]], anak: 'anakkambing', rupa: { betina: 'kambingputih', jantan: 'kambing' }, baring: 'kambingbaring', nama_: ['Jenggot', 'Salju', 'Gimbal', 'Coklat', 'Lincah', 'Wedus', 'Melati'] },
    domba: { kode: 14, nama: 'Domba', emoji: '🐑', harga: 70000, dewasa: 5, muat: [3, 6], pakan: 3000, hasil: 'wol', aksi: '✂️ Cukur wol', bunyi: 'Mbee~', laju: 21, camilan: 'wortel',
      area: [[1290, 966, 1445, 1000], [1340, 942, 1445, 1002]], anak: 'anakdomba', rupa: { betina: 'domba', jantan: 'domba' }, makan: 'dombamakan', baring: 'dombabaring', nama_: ['Kapas', 'Awan', 'Kribo', 'Mendung', 'Gulali', 'Bubu', 'Empuk'] },
    sapi: { kode: 10, nama: 'Sapi', emoji: '🐄', harga: 150000, dewasa: 7, muat: [3, 6], pakan: 5000, hasil: 'susu', betina: true, aksi: '🥛 Perah susu', bunyi: 'Moo~', laju: 23, camilan: 'jagung',
      area: [[1040, 966, 1205, 1000], [1035, 938, 1190, 968]], anak: 'anaksapi', rupa: { betina: 'sapi', jantan: 'sapi' }, makan: 'sapimakan', nama_: ['Belang', 'Mumu', 'Manis', 'Bejo', 'Molly', 'Tresno', 'Legi'] },
    kuda: { kode: 12, nama: 'Kuda', emoji: '🐴', harga: 200000, dewasa: 8, muat: [3, 6], pakan: 4000, hasil: 'pupuk', banyak: 2, aksi: '🪣 Kumpulkan pupuk', bunyi: 'Hiee~', laju: 36, camilan: 'apel',
      area: [[1530, 968, 1690, 1002], [1572, 950, 1690, 1002]], anak: 'anakkuda', rupa: { betina: 'kuda', jantan: 'kuda' }, makan: 'kudamakan', nama_: ['Kilat', 'Bayu', 'Sembrani', 'Angin', 'Gagah', 'Srikandi', 'Topan'] }
  };
  const SIFAT = {
    manja: ['🥰', 'Manja, suka mendekati Raka'],
    pemalu: ['🙈', 'Pemalu, perlu waktu untuk percaya'],
    rakus: ['😋', 'Rakus, paling dulu ke tempat pakan'],
    lincah: ['⚡', 'Lincah, senang berlari dan bermain'],
    pemalas: ['😴', 'Pemalas, hobinya berbaring']
  };
  const GBR = {};
  const acak = (a, b) => a + Math.random() * (b - a);
  const pilih = a => a[Math.floor(Math.random() * a.length)];
  const jepit = (v, a, b) => Math.max(a, Math.min(b, v));
  const rp = n => `Rp ${Math.round(n).toLocaleString('id-ID')}`;
  const kap = s => s[0].toUpperCase() + s.slice(1);

  // ---------- Data hewan ----------
  state.kandang = state.kandang || { ayam: 1, kambing: 1, sapi: 1, domba: 1, kuda: 1 };
  const simpananLama = !state.hewan && !!state.ternak;
  state.hewan = state.hewan || [];
  const kelompok = id => state.hewan.filter(h => h.jenis === id);
  const muat = id => KANDANG[id].muat[(state.kandang[id] || 1) - 1];
  const sudahDewasa = h => h.umur >= KANDANG[h.jenis].dewasa;
  const hati = h => Math.floor(h.akrab + 0.001);
  const kelamin = h => (h.jk === 'betina' ? '♀' : '♂');

  function tambah(jenis, jk = pilih(['betina', 'jantan']), lain = {}) {
    const dipakai = state.hewan.map(h => h.nama), bebas = KANDANG[jenis].nama_.filter(n => !dipakai.includes(n));
    state.nomorHewan = (state.nomorHewan || 0) + 1;
    const h = { no: state.nomorHewan, jenis, jk, nama: bebas.length ? pilih(bebas) : `${KANDANG[jenis].nama} ${state.nomorHewan}`, umur: 0, akrab: 1, sifat: pilih(Object.keys(SIFAT)), ...lain };
    state.hewan.push(h);
    return h;
  }

  // ---------- Pergantian hari ----------
  const kabar = (judul, teks, h, pilihan = []) => window.antre && antre(() => openModal(judul, teks, pilihan, potret(h), hati(h)));
  function ternak() {
    if (!state.ternak) state.ternak = { hari: state.day };
    const t = state.ternak;
    for (const id in KANDANG) t[id] = t[id] || { makan: false, minum: false, rawat: false, hasil: 0 };
    if (t.hari === state.day) return t;
    t.hari = state.day;
    for (const id in KANDANG) {
      const s = t[id], k = KANDANG[id], isi = kelompok(id), cukup = s.makan && s.minum;
      for (const h of isi) {
        if (cukup) {
          h.akrab = Math.min(5, h.akrab + (s.rawat ? 0.4 : 0.1));
          h.umur++;
          if (h.umur === k.dewasa) {
            catat('dewasa');
            kabar(`${h.nama} sudah dewasa!`, `${k.emoji} ${h.nama} tumbuh besar dan sehat berkat Raka.\n${!k.betina || h.jk === 'betina' ? `Mulai besok ia memberi ${ITEMS[k.hasil].name.toLowerCase()} kalau dirawat.` : 'Kalau ada betina dewasa yang akrab, mereka bisa punya anak.'}`, h);
          }
        } else h.akrab = Math.max(0, h.akrab - 0.4);
      }
      if (cukup) {
        const n = isi.filter(h => h.umur > k.dewasa && (!k.betina || h.jk === 'betina')).reduce((a, h) => a + (k.banyak || 1) + (h.akrab >= 4 ? 1 : 0), 0);
        s.hasil = Math.max(s.hasil, n ? n + (state.kandang[id] > 1 ? 1 : 0) : 0);
        // berkembang biak: induk jantan dan betina sama-sama dewasa dan akrab
        const siap = jk => isi.find(h => h.jk === jk && sudahDewasa(h) && h.akrab >= 3);
        if (isi.length < muat(id) && siap('betina') && siap('jantan') && state.day - (s.lahir || -9) >= 4 && Math.random() < 0.3) {
          s.lahir = state.day;
          const bayi = tambah(id, undefined, { akrab: 2, induk: siap('betina').no });
          catat('lahir');
          kabar(`${siap('betina').nama} punya anak!`, `${k.emoji} Seekor anak ${k.nama.toLowerCase()} ${bayi.jk} lahir pagi ini. Untuk sementara namanya ${bayi.nama}.`, bayi, [{ text: '✏️ Beri nama', action: () => gantiNama(bayi) }]);
        }
      }
      s.makan = s.minum = s.rawat = false;
    }
    saveGame();
    return t;
  }
  // kuda dewasa menarik gerobak setoran: hasil setoran +10%
  const gerobak = () => state.hewan.some(h => h.jenis === 'kuda' && sudahDewasa(h));

  // ---------- Gambar ----------
  function rupa(h) {
    const k = KANDANG[h.jenis], p = Math.min(1, h.umur / k.dewasa);
    if (p < 0.6) return [k.anak, 0.82 + p * 0.45];
    return [k.rupa[h.jk], p < 1 ? 0.55 + p * 0.3 : 1];
  }
  const potretan = {};
  function potret(h) {
    const nama = rupa(h)[0], g = GBR[nama];
    if (!potretan[nama]) {
      const c = potretan[nama] = document.createElement('canvas');
      c.width = c.height = 156;
      const x = c.getContext('2d'), isi = () => {
        const s = Math.min(136 / g.img.width, 136 / g.img.height), w = g.img.width * s, t = g.img.height * s;
        x.fillStyle = '#cfe8b4'; x.fillRect(0, 0, 156, 156);
        x.fillStyle = '#a9cf82'; x.fillRect(0, 118, 156, 38);
        x.drawImage(g.img, 78 - w / 2, 146 - t, w, t);
      };
      if (g.img.complete && g.img.width) isi(); else g.img.addEventListener('load', isi, { once: true });
    }
    return potretan[nama];
  }

  // ---------- Suara hewan (dibuat langsung, tanpa berkas) ----------
  const SUARA = {
    sapi: ['sawtooth', [[0, 150], [0.25, 175], [0.9, 105]], 0.95, 480, 0], kambing: ['sawtooth', [[0, 420], [0.5, 360]], 0.55, 1500, 17], domba: ['sawtooth', [[0, 330], [0.6, 290]], 0.65, 1200, 13],
    kuda: ['sawtooth', [[0, 900], [0.15, 1150], [0.8, 380]], 0.85, 1900, 22], ayam: ['square', [[0, 520], [0.07, 760], [0.12, 430]], 0.16, 1700, 0], jago: ['square', [[0, 500], [0.14, 700], [0.28, 690], [0.45, 900], [0.9, 620]], 0.95, 1800, 30],
    anak: ['sine', [[0, 2300], [0.06, 3000], [0.12, 2200]], 0.14, 5000, 0]
  };
  let bunyiTerakhir = 0;
  function bunyikan(h) {
    if (!audioCtx || !window.atur || !atur.efek || performance.now() - bunyiTerakhir < 900) return;
    bunyiTerakhir = performance.now();
    try {
      const kecil = !sudahDewasa(h.data), jenis = h.id === 'ayam' ? (kecil ? 'anak' : h.data.jk === 'jantan' ? 'jago' : 'ayam') : h.id;
      const [bentuk, nada, lama, saring, getar] = SUARA[jenis], t = audioCtx.currentTime, naik = kecil && h.id !== 'ayam' ? 1.5 : 1;
      const o = audioCtx.createOscillator(), f = audioCtx.createBiquadFilter(), g = audioCtx.createGain();
      o.type = bentuk; f.type = 'lowpass'; f.frequency.value = saring * naik;
      nada.forEach(([d, n], i) => o.frequency[i ? 'linearRampToValueAtTime' : 'setValueAtTime'](n * naik, t + d));
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.045, t + 0.04); g.gain.setValueAtTime(0.045, t + lama * 0.6); g.gain.linearRampToValueAtTime(0.0001, t + lama);
      if (getar) { const l = audioCtx.createOscillator(), a = audioCtx.createGain(); l.frequency.value = getar; a.gain.value = 26; l.connect(a); a.connect(o.frequency); l.start(t); l.stop(t + lama); }
      o.connect(f); f.connect(g); g.connect(audioCtx.destination); o.start(t); o.stop(t + lama);
    } catch (e) {}
  }

  // ---------- Perilaku ----------
  const malam = () => state.minutes >= 18.5 * 60 || state.minutes < 5 * 60;
  const berteduh = () => malam() || state.weather === 'hujan';
  const hewan = [];   // wujud hewan di halaman; bagian dalam kandang punya wujud sendiri
  const wujud = (data, x, y) => ({ data, id: data.jenis, x, y, tx: x, ty: y, vx: 0, vy: 0, arah: Math.random() < 0.5 ? -1 : 1, putar: 1, mode: 'diam', sisa: acak(0.3, 3), fase: Math.random() * 6, suara: 0, sapa: acak(0, 3), ikon: '', ikonSisa: 0, debu: 0 });

  function aturKotak() {
    for (const id in KANDANG) {
      const k = KANDANG[id], [x0, y0, x1, y1] = k.area[state.kandang[id] - 1], sx = W * 48 / 1944, sy = H * 48 / 1064;
      k.kotak = [x0 * sx, y0 * sy, x1 * sx, y1 * sy];
      k.pintu = [k.kotak[0] + (k.kotak[2] - k.kotak[0]) * 0.3, k.kotak[1] - 8];
    }
    for (const h of hewan) {
      const [a, b, c, d] = KANDANG[h.id].kotak;
      h.x = jepit(h.x, a, c);
      h.y = jepit(h.y, b, d);
      h.mode = 'diam';
    }
  }
  const titikHalaman = id => { const [a, b, c, d] = KANDANG[id].kotak; return [acak(a, c), acak(b, d)]; };

  // samakan daftar wujud dengan data (ada yang baru dibeli, lahir, atau dijual)
  function samakan(daftar, data, baru) {
    for (let i = daftar.length - 1; i >= 0; i--) if (!data.includes(daftar[i].data)) daftar.splice(i, 1);
    if (daftar.length < data.length) for (const d of data) if (!daftar.some(h => h.data === d)) daftar.push(wujud(d, ...baru(d)));
    return daftar;
  }

  const beriIkon = (h, ikon, lama = 2.2) => { h.ikon = ikon; h.ikonSisa = lama; };
  function menuju(h, x, y, mode = 'jalan', sampai = null) {
    if (h.cek) { if (!h.cek(h, x, y)) [x, y] = h.cari(h); }
    else { const [a, b, c, d] = KANDANG[h.id].kotak; if (sampai !== 'pulang') { x = jepit(x, a, c); y = jepit(y, b, d); } }
    Object.assign(h, { tx: x, ty: y, mode, sampai, macet: 0 });
  }
  const tempat = h => (h.cari ? h.cari(h) : titikHalaman(h.id));

  function putuskan(h, kawan) {
    const d = h.data, k = KANDANG[h.id], s = ternak()[h.id], anak = !sudahDewasa(d), px = visualPlayer.x * TILE + 24, py = visualPlayer.y * TILE + 42, jauh = Math.hypot(px - h.x, py - h.y);
    // mengenali Raka
    if (jauh < 190 && h.sapa <= 0) {
      h.sapa = acak(7, 13);
      if (d.akrab >= 2.5 || d.sifat === 'manja') { beriIkon(h, d.akrab >= 3 ? '❤️' : '❗'); return menuju(h, px + acak(-26, 26), py + acak(-14, 14), d.akrab >= 4 || anak ? 'lari' : 'jalan', 'sambut'); }
      if (d.akrab < 1 || d.sifat === 'pemalu') { beriIkon(h, '💦'); return menuju(h, h.x + Math.sign(h.x - px) * 110, h.y + (h.y - py) * 0.5, 'lari'); }
      h.arah = px > h.x ? 1 : -1;
      h.mode = 'diam'; h.sisa = 2.5; h.suara = 1.6; bunyikan(h);
      return;
    }
    // lapar atau haus: menunggu di tempat pakan
    if (state.minutes > 7 * 60 && !h.cari && Math.random() < (d.sifat === 'rakus' ? 0.5 : 0.25)) {
      const [a, , , b] = k.kotak;
      if (!s.makan) { beriIkon(h, '🌾', 3); return menuju(h, a + acak(0, 60), b - acak(0, 10), 'jalan', 'tunggu'); }
      if (!s.minum) { beriIkon(h, '💧', 3); return menuju(h, a + acak(0, 50), b - acak(0, 10), 'jalan', 'tunggu'); }
    }
    const r = Math.random(), lain = kawan.filter(o => o !== h && !o.masuk);
    if (anak && lain.length && r < 0.5) {
      const teman = lain.find(o => !sudahDewasa(o.data)), induk = lain.find(o => o.data.no === d.induk) || lain.find(o => sudahDewasa(o.data));
      // kejar-kejaran, atau mengikuti induknya
      if (teman && r < 0.22) {
        const [x, y] = tempat(h);
        menuju(teman, x, y, 'lari'); menuju(h, x - 24, y + 6, 'lari');
        teman.suara = h.suara = 1.4; bunyikan(h);
        return;
      }
      if (induk) return menuju(h, induk.x - induk.arah * 34 + acak(-14, 14), induk.y + acak(-8, 12));
    }
    if (d.sifat === 'lincah' && r < 0.3) return menuju(h, ...tempat(h), 'lari');
    if (h.id === 'domba' && lain.length && r < 0.35) { const t = pilih(lain); return menuju(h, t.x + acak(-46, 46), t.y + acak(-14, 14)); }
    const u = Math.random(), malas = d.sifat === 'pemalas' ? 0.25 : 0;
    if (u < 0.4 - malas / 2) menuju(h, ...tempat(h));
    else if (u < 0.68) { h.mode = 'makan'; h.sisa = acak(2.5, 6); }
    else if (u < 0.8 + malas && !anak) { h.mode = 'baring'; h.sisa = acak(5, 11); }
    else if (u < 0.92) { h.mode = 'geleng'; h.sisa = acak(0.7, 1.2); }
    else { h.mode = 'diam'; h.sisa = acak(1, 3); h.suara = 1.8; if (jauh < 420) bunyikan(h); }
  }

  function gerak(h, dt, kawan) {
    const k = KANDANG[h.id], d = h.data, jalan = ['jalan', 'lari'].includes(h.mode);
    h.suara -= dt; h.sapa -= dt; h.ikonSisa -= dt;
    h.putar += (h.arah - h.putar) * Math.min(1, dt * 8);
    let vx = 0, vy = 0;
    if (jalan) {
      const dx = h.tx - h.x, dy = h.ty - h.y, j = Math.hypot(dx, dy);
      if (j < 5 || h.macet > 1.2) {
        h.mode = 'diam'; h.sisa = acak(0.8, 3);
        if (h.sampai === 'pulang') { h.masuk = true; h.sampai = null; return; }
        if (h.sampai === 'makan') { h.mode = 'makan'; h.sisa = acak(6, 9); }
        else if (h.sampai === 'tunggu') { h.sisa = acak(3, 6); h.suara = 1.8; bunyikan(h); }
        else if (h.sampai === 'sambut') { h.arah = visualPlayer.x * TILE + 24 > h.x ? 1 : -1; h.mode = d.akrab >= 3 ? 'senang' : 'diam'; h.sisa = 2; h.suara = 1.8; bunyikan(h); }
        h.sampai = null;
      } else {
        const laju = Math.min(k.laju * (sudahDewasa(d) ? 1 : 1.25) * (d.sifat === 'pemalas' ? 0.8 : 1) * (h.mode === 'lari' ? 2.7 : 1), 14 + j * 2.2);
        vx = dx / j * laju; vy = dy / j * laju;
        if (Math.abs(dx) > 6) h.arah = dx > 0 ? 1 : -1;
      }
    }
    // tambah laju dan berhenti perlahan
    h.vx += (vx - h.vx) * Math.min(1, dt * 5);
    h.vy += (vy - h.vy) * Math.min(1, dt * 5);
    // tidak saling menembus
    if (h.sampai !== 'pulang') for (const o of kawan) {
      if (o === h || o.masuk) continue;
      const dx = h.x - o.x, dy = (h.y - o.y) * 2, j = Math.hypot(dx, dy) || 1, r = (lebar(h) + lebar(o)) * 0.36;
      if (j < r) { h.vx += dx / j * (r - j) * dt * 9; h.vy += dy / j * (r - j) * dt * 4; }
    }
    const x = h.x + h.vx * dt, y = h.y + h.vy * dt;
    if (!h.boleh || h.boleh(x, y)) { h.x = x; h.y = y; if (jalan) h.macet = Math.max(0, (h.macet || 0) - dt); }
    else { h.vx *= 0.5; h.vy *= 0.5; h.macet = (h.macet || 0) + dt * 3; }
    if (!h.boleh && h.sampai !== 'pulang') { const [a, b, c, e] = k.kotak; h.x = jepit(h.x, a - 4, c + 4); h.y = jepit(h.y, Math.min(b, h.y + 1), e + 2); }
    const v = Math.hypot(h.vx, h.vy);
    h.fase += dt * (jalan ? 3 + v * 0.17 * (sudahDewasa(d) ? 1 : 1.3) : 2);
    if (h.mode === 'lari' && v > 30 && (h.debu -= dt) <= 0) {
      h.debu = 0.16;
      particles.push({ x: h.x - h.arah * 10, y: h.y - 3, vx: -h.arah * Math.random(), vy: -0.7, color: '#d6b98a', life: 12 });
    }
    if (jalan) return;
    // jago berkokok saat subuh
    if (h.id === 'ayam' && d.jk === 'jantan' && sudahDewasa(d) && state.minutes >= 300 && state.minutes < 450 && Math.random() < dt * 0.12) { h.mode = 'kokok'; h.sisa = 1.6; h.suara = 1.6; bunyikan(h); return; }
    if (h.cari && malam() && !['makan', 'senang'].includes(h.mode)) { h.mode = 'tidur'; h.sisa = 2; return; }
    h.sisa -= dt;
    if (h.sisa <= 0) putuskan(h, kawan);
  }
  const lebar = h => { const [n, s] = rupa(h.data); return GBR[n].w * s; };

  function gambarHewan(ctx, h, sx, sy) {
    const d = h.data, k = KANDANG[h.id], [dasar, ukuran] = rupa(d), besar = dasar !== k.anak && (k.baring !== 'ayameram' || d.jk === 'betina');
    const berbaring = (h.mode === 'baring' || h.mode === 'tidur') && k.baring && besar;
    const nama = berbaring ? k.baring : h.mode === 'makan' && k.makan && besar ? k.makan : dasar;
    const g = GBR[nama];
    if (!g || !g.img.complete || !g.img.width) return;
    const s = 1.05 * (h.besar || 1) * ukuran, w = g.w * s, t = g.h * s, bergerak = h.mode === 'jalan' || h.mode === 'lari';
    ctx.fillStyle = 'rgba(25,40,10,0.28)';
    ctx.beginPath();
    ctx.ellipse(sx, sy - 2, w * 0.38, Math.max(3, t * 0.09), 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(sx, sy);
    // berbalik arah dengan putaran halus
    ctx.scale((h.putar < 0 ? -1 : 1) * Math.max(0.3, Math.abs(h.putar)), 1);
    ctx.imageSmoothingEnabled = true;
    const iw = g.img.width, ih = g.img.height, a = Math.sin(h.fase);
    if (bergerak) {
      const lari = h.mode === 'lari', lompat = lari ? Math.abs(a) * t * 0.09 : 0, batas = 0.66, naik = Math.abs(a) * 1.8 + lompat, ayun = Math.max(2, w * (lari ? 0.085 : 0.055)), BARIS = 5;
      ctx.rotate(lari ? a * 0.045 : a * 0.012);
      // kaki mengayun dari pangkal paha: makin ke bawah makin jauh bergeser
      for (let i = 0; i < 4; i++) {
        const p = Math.sin(h.fase + (i % 2) * Math.PI + (i > 1 ? 0.5 : 0)), angkat = Math.max(0, Math.cos(h.fase + (i % 2) * Math.PI + (i > 1 ? 0.5 : 0))) * t * 0.05;
        for (let b = 0; b < BARIS; b++) {
          const f = (b + 0.5) / BARIS, y0 = batas + (1 - batas) * b / BARIS;
          ctx.drawImage(g.img, iw * i / 4, ih * y0, iw / 4, ih * (1 - batas) / BARIS + 0.6,
            -w / 2 + w * i / 4 + p * ayun * f, -t + t * y0 - angkat * f - naik * (1 - f) - lompat * f, w / 4 + 0.6, t * (1 - batas) / BARIS + 0.9);
        }
      }
      ctx.drawImage(g.img, 0, 0, iw, ih * batas + 1, -w / 2, -t - naik, w, t * batas + 1.5);
    } else {
      let napas = 1 + a * 0.02, miring = 0, geser = 0;
      if (h.mode === 'makan' && nama !== k.makan) miring = 0.07 + Math.max(0, Math.sin(h.fase * 3)) * 0.16;
      else if (h.mode === 'makan') napas = 1 + Math.sin(h.fase * 3) * 0.025;
      if (h.mode === 'senang') geser = -Math.abs(Math.sin(h.fase * 4)) * 8;
      if (h.mode === 'geleng') miring = Math.sin(h.fase * 11) * 0.07;
      if (h.mode === 'kokok') { miring = -0.16; napas = 1.06; }
      if ((h.mode === 'tidur' || h.mode === 'baring') && !berbaring) napas *= 0.84;
      ctx.translate(0, geser);
      ctx.rotate(miring);
      ctx.drawImage(g.img, -w / 2, -t * napas, w, t * napas);
    }
    ctx.restore();

    ctx.textAlign = 'center';
    const atas = sy - t - 6, tidur = h.mode === 'tidur' || (h.mode === 'baring' && malam());
    const ikon = tidur ? '💤' : h.mode === 'senang' ? '❤️' : h.ikonSisa > 0 ? h.ikon : '';
    if (ikon) {
      ctx.fillStyle = 'rgba(255,248,230,0.95)';
      ctx.strokeStyle = '#7c4a24';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(sx, atas - 11 + Math.sin(h.fase) * 1.5, 12, 0, 7); ctx.fill(); ctx.stroke();
      ctx.font = '14px sans-serif';
      ctx.fillStyle = '#3b1d0a';
      ctx.fillText(ikon, sx, atas - 6 + Math.sin(h.fase) * 1.5);
    } else if (h.suara > 0) {
      ctx.font = 'bold 15px monospace';
      const teks = h.mode === 'kokok' ? 'Kukuruyuuk!' : h.id === 'ayam' && !besar && dasar === k.anak ? 'Ciap ciap' : k.bunyi;
      ctx.fillStyle = '#3b1d0a'; ctx.fillText(teks, sx + 1, atas + 1);
      ctx.fillStyle = '#fff8e6'; ctx.fillText(teks, sx, atas);
    }
    // nama muncul saat Raka dekat
    if (Math.hypot(visualPlayer.x * TILE + 24 - h.x, visualPlayer.y * TILE + 42 - h.y) < 150) {
      ctx.font = 'bold 10px monospace';
      const l = ctx.measureText(d.nama).width + 8;
      ctx.fillStyle = 'rgba(30,16,6,0.75)'; ctx.fillRect(sx - l / 2, sy + 2, l, 13);
      ctx.fillStyle = '#fde68a'; ctx.fillText(d.nama, sx, sy + 12);
    }
  }

  // ---------- Hewan di halaman ----------
  let terakhir = 0;
  function halaman(c, camX, camY, dt) {
    const kini = performance.now(), baruDatang = kini - terakhir > 700, teduh = berteduh();
    terakhir = kini;
    samakan(hewan, state.hewan, d => titikHalaman(d.jenis));
    for (const h of hewan) {
      const pintu = KANDANG[h.id].pintu;
      if (baruDatang) { h.masuk = teduh; if (!teduh) { [h.x, h.y] = titikHalaman(h.id); h.mode = 'diam'; h.sampai = null; } }
      else if (teduh && !h.masuk && h.sampai !== 'pulang') menuju(h, pintu[0], pintu[1], state.weather === 'hujan' ? 'lari' : 'jalan', 'pulang');
      else if (!teduh && h.masuk) { h.masuk = false; [h.x, h.y] = pintu; menuju(h, ...titikHalaman(h.id)); }
    }
    for (const id in KANDANG) { const isi = hewan.filter(h => h.id === id); isi.forEach(h => { if (!h.masuk) gerak(h, dt, isi); }); }
    const daftar = hewan.filter(h => !h.masuk).map(h => ({ y: h.y / TILE - 44 / 48, draw: () => gambarHewan(c, h, camX + h.x, camY + h.y) }));
    daftar.push({ y: 999, draw: () => gambarStatus(c, camX, camY) });
    return daftar;
  }

  // papan kecil di tiap kandang: kosong, lapar, atau ada hasil
  function gambarStatus(ctx, camX, camY) {
    const t = ternak();
    for (const id in KANDANG) {
      const s = t[id], [a, , c, d] = KANDANG[id].kotak, kosong = !kelompok(id).length;
      if (kosong && Math.hypot(visualPlayer.x * TILE + 24 - (a + c) / 2, visualPlayer.y * TILE + 42 - d) > 230) continue;
      const teks = s.hasil ? `✨ ${ITEMS[KANDANG[id].hasil].name} x${s.hasil}` : kosong ? `Kandang ${KANDANG[id].nama} (kosong)` : !s.makan ? '🌾 Lapar' : !s.minum ? '💧 Haus' : '';
      if (!teks) continue;
      ctx.font = 'bold 13px monospace';
      ctx.textAlign = 'center';
      const l = ctx.measureText(teks).width + 10, x = camX + (a + c) / 2, y = camY + d + 22;
      ctx.fillStyle = 'rgba(255,248,230,0.95)';
      ctx.fillRect(x - l / 2, y, l, 19);
      ctx.fillStyle = '#3b1d0a';
      ctx.fillText(teks, x, y + 14);
    }
  }

  function reaksi(id, mode) {
    for (const h of [...hewan, ...(window.hewanDalam ? hewanDalam(id) : [])]) {
      if (h.id !== id || h.masuk || h.sampai === 'pulang') continue;
      h.suara = 2;
      if (mode === 'makan' && !h.cari) { const [a, , c, d] = KANDANG[id].kotak; menuju(h, a + acak(0, (c - a) * 0.55), d - acak(0, 12), h.data.sifat === 'rakus' ? 'lari' : 'jalan', 'makan'); }
      else { h.mode = mode; h.sisa = acak(3, 6); h.sampai = null; }
    }
  }
  const senangkan = d => { for (const h of [...hewan, ...(window.hewanDalam ? hewanDalam(d.jenis) : [])]) if (h.data === d) { h.mode = 'senang'; h.sisa = 3; h.sampai = null; bunyikan(h); } };

  // ---------- Menu ----------
  const status = h => { const k = KANDANG[h.jenis]; return sudahDewasa(h) ? 'dewasa' : `anak, ${h.umur}/${k.dewasa} hari`; };
  const diSini = id => ['tanah_kakek', `dalam_${id}`].includes(state.currentMap);

  // ketik nama hewan
  window.tanyaNama = (judul, teks, awal, gambar, selesai) => {
    const i = elemen('input');
    Object.assign(i, { type: 'text', maxLength: 12, value: awal });
    i.style.cssText = 'grid-column:1/-1;font:900 16px monospace;padding:9px;border:3px solid #7c4a24;border-radius:7px;background:#fffdf5;color:#3b1d0a;text-align:center;width:100%;user-select:text;-webkit-user-select:text';
    ['keydown', 'keyup'].forEach(e => i.addEventListener(e, v => v.stopPropagation()));
    openModal(judul, teks, [{ text: '✔ Simpan nama', action: () => { closeModal(); selesai(i.value.trim() || awal); } }], gambar);
    document.getElementById('modal-actions').prepend(i);
  };
  const gantiNama = (h, lalu) => tanyaNama(`Nama ${KANDANG[h.jenis].nama}`, `Siapa nama ${KANDANG[h.jenis].nama.toLowerCase()} ${h.jk} ini?`, h.nama, potret(h), n => { h.nama = n; showToast(`Namanya sekarang ${n}.`); if (lalu) lalu(); });

  function menuHewan(h) {
    const k = KANDANG[h.jenis], ulang = () => (diSini(h.jenis) ? menuHewan(h) : closeModal()), suka = k.camilan;
    openModal(h.nama, `${k.emoji} ${k.nama} ${h.jk} ${kelamin(h)}, ${status(h)}\n${SIFAT[h.sifat][0]} ${SIFAT[h.sifat][1]}\n${h.akrab >= 4 ? 'Sangat sayang pada Raka.' : h.akrab >= 2.5 ? 'Mulai mengenal Raka.' : 'Masih perlu dibiasakan.'}`, [
      { text: h.elus === state.day ? '✔ Sudah dielus hari ini' : '🖐️ Elus (-1 ⚡)', action: () => {
        if (h.elus !== state.day && consumeStamina(1)) { h.elus = state.day; h.akrab = Math.min(5, h.akrab + 0.5); playSfx('pop'); senangkan(h); showToast(`${h.nama} senang dielus.`); advanceTime(5); }
        ulang();
      } },
      { text: h.camil === state.day ? '✔ Sudah dapat camilan' : `${INFO[suka][0]} Beri ${ITEMS[suka].name.toLowerCase()} (punya ${state.inventory.crops[suka] || 0})`, action: () => {
        if (h.camil === state.day) showToast(`${h.nama} sudah kenyang camilan.`);
        else if (!state.inventory.crops[suka]) showToast(`Belum ada ${ITEMS[suka].name.toLowerCase()} di tas.`);
        else { state.inventory.crops[suka]--; h.camil = state.day; h.akrab = Math.min(5, h.akrab + 1); playSfx('coin'); senangkan(h); showToast(`Nyam! Itu kesukaan ${h.nama}.`); }
        ulang();
      } },
      { text: '✏️ Ganti nama', action: () => gantiNama(h, ulang) },
      { text: `◀ Kandang ${k.nama}`, action: () => menuKandang(h.jenis) }
    ], potret(h), hati(h));
  }

  function menuKandang(id) {
    const k = KANDANG[id], s = ternak()[id], isi = kelompok(id), cek = v => (v ? '✔' : '✘'), ulang = () => (diSini(id) ? menuKandang(id) : closeModal());
    const judul = `Kandang ${k.nama}${state.kandang[id] > 1 ? ' (Tahap 2)' : ''}`, biaya = k.pakan * isi.length;
    const masuk = state.currentMap === 'tanah_kakek' ? [{ text: '🚪 Masuk ke dalam kandang', action: () => { closeModal(); masukKandang(id); } }] : [];
    if (!isi.length) {
      return openModal(judul, `Kandang ini masih kosong. Muat ${muat(id)} ekor.\nBeli anak ${k.nama.toLowerCase()} dari Rafly di Desa (${rp(k.harga)}), lalu rawat ${k.dewasa} hari sampai dewasa.`, [
        ...(s.hasil ? [ambil()] : []), ...masuk], potret({ jenis: id, umur: 0, jk: 'betina' }));
    }
    function ambil() {
      return { text: `${k.aksi} (${s.hasil})`, action: () => {
        if (!s.hasil) showToast(isi.some(h => sudahDewasa(h) && (!k.betina || h.jk === 'betina')) ? 'Belum ada hasil. Rawat dulu, cek lagi besok.' : `Belum ada ${k.nama.toLowerCase()}${k.betina ? ' betina' : ''} dewasa yang memberi hasil.`);
        else {
          state.inventory.crops[k.hasil] += s.hasil;
          playSfx('coin');
          showToast(`+${s.hasil} ${ITEMS[k.hasil].name} masuk tas.`);
          s.hasil = 0;
        }
        ulang();
      } };
    }
    openModal(judul, `Isi ${isi.length}/${muat(id)} ekor. Makan ${cek(s.makan)} | Minum ${cek(s.minum)} | Dirawat ${cek(s.rawat)}\n${s.hasil ? `Siap diambil: ${s.hasil} ${ITEMS[k.hasil].name}` : 'Makan dan minum tiap hari supaya tumbuh dan memberi hasil.'}`, [
      { text: s.makan ? '✔ Sudah makan' : `🌾 Beri pakan (${rp(biaya)})`, action: () => {
        if (!s.makan) buy(biaya, `${k.nama} makan dengan lahap!`, () => { s.makan = true; reaksi(id, 'makan'); advanceTime(10); });
        ulang();
      } },
      { text: s.minum ? '✔ Sudah minum' : '💧 Beri minum (-2 ⚡)', action: () => {
        if (!s.minum && consumeStamina(2)) { s.minum = true; playSfx('water'); reaksi(id, 'makan'); advanceTime(10); }
        ulang();
      } },
      { text: s.rawat ? '✔ Sudah dirawat' : '🖌️ Sikat semua (-3 ⚡)', action: () => {
        if (!s.rawat && consumeStamina(3)) { s.rawat = true; if (s.makan && s.minum) catat('rawat'); playSfx('pop'); reaksi(id, 'senang'); advanceTime(15); }
        ulang();
      } },
      ambil(), ...masuk,
      ...isi.map(h => ({ text: `${k.emoji} ${h.nama} ${kelamin(h)} ${status(h)} ❤️${hati(h)}`, action: () => menuHewan(h) }))
    ], potret(isi[0]), hati({ akrab: isi.reduce((a, h) => a + h.akrab, 0) / isi.length }));
  }

  // ---------- Jual beli dengan Rafly ----------
  const nilaiJual = h => Math.round(KANDANG[h.jenis].harga * (sudahDewasa(h) ? 1.6 : 0.6) * (1 + h.akrab * 0.06) / 1000) * 1000;
  const diskon = () => (state.npcs.rafly && state.npcs.rafly.hearts >= 5 ? 0.9 : 1);
  const hargaBeli = id => KANDANG[id].harga * diskon();
  function menuBeli(foto) {
    openModal('Rafly: Anak Hewan', `"Semua sehat dan sudah kuperiksa sendiri."${diskon() < 1 ? '\nHarga sahabat: potongan 10%.' : ''}`, Object.keys(KANDANG).map(id => {
      const k = KANDANG[id], n = kelompok(id).length;
      return { text: `${k.emoji} Anak ${k.nama.toLowerCase()} (${rp(hargaBeli(id))}) ${n}/${muat(id)}`, action: () => (n >= muat(id) ? showToast(`Kandang ${k.nama.toLowerCase()} penuh.${state.kandang[id] < 2 ? ' Minta Robin memperluasnya.' : ''}`) : pilihKelamin(id, foto)) };
    }), foto);
  }
  function pilihKelamin(id, foto) {
    const k = KANDANG[id], beli = jk => () => {
      if (state.money < hargaBeli(id)) return showToast('Uang Raka tidak cukup!');
      buy(hargaBeli(id), `Rafly mengantar anak ${k.nama.toLowerCase()} ke kandang Raka.`, () => {
        const h = tambah(id, jk);
        catat('hewan');
        gantiNama(h);
      });
    };
    openModal(`Anak ${k.nama}`, `Dewasa setelah ${k.dewasa} hari dirawat. Pakan ${rp(k.pakan)} per ekor per hari.\n${k.betina ? `Hanya betina yang memberi ${ITEMS[k.hasil].name.toLowerCase()}. Jantan${id === 'ayam' ? ' berkokok saat subuh dan' : ''} dibutuhkan untuk punya anak.` : `Jantan dan betina sama-sama memberi ${ITEMS[k.hasil].name.toLowerCase()}.`}${id === 'kuda' ? '\nKuda dewasa menarik gerobak: uang setoran +10%.' : ''}`, [
      { text: `♀ Betina (${rp(hargaBeli(id))})`, action: beli('betina') }, { text: `♂ Jantan (${rp(hargaBeli(id))})`, action: beli('jantan') },
      { text: '◀ Lihat hewan lain', action: () => menuBeli(foto) }
    ], potret({ jenis: id, umur: 0, jk: 'betina' }));
  }
  function menuJual(foto) {
    if (!state.hewan.length) return showToast('Raka belum punya hewan untuk dijual.');
    openModal('Rafly: Jual Hewan', '"Kubayar sesuai umur dan kedekatannya denganmu. Yakin mau melepas?"', state.hewan.map(h => ({
      text: `${KANDANG[h.jenis].emoji} ${h.nama} ${kelamin(h)} ${status(h)}: ${rp(nilaiJual(h))}`, action: () => openModal(`Jual ${h.nama}?`, `${h.nama} akan dibawa Rafly dan dirawat di peternakannya.`, [
        { text: `✔ Jual (+${rp(nilaiJual(h))})`, action: () => { const n = nilaiJual(h); state.hewan.splice(state.hewan.indexOf(h), 1); state.money += n; playSfx('coin'); closeModal(); showToast(`${h.nama} dijual. +${rp(n)}`); } },
        { text: '✘ Tidak jadi', action: () => menuJual(foto) }], potret(h), hati(h))
    })), foto);
  }

  // ---------- Simpanan dari versi lama ----------
  document.addEventListener('DOMContentLoaded', () => {
    ternak();
    if (!simpananLama) return;
    antre(() => openModal('Kandang baru', 'Sekarang hewan dibesarkan sendiri dari kecil. Kandang Raka sudah dikosongkan, dan anak hewan dijual oleh Rafly di Desa.\n\nMau mulai dari kosong, atau tetap memakai hewan yang lama?', [
      { text: '🐣 Mulai dari kandang kosong', action: () => { closeModal(); showToast('Temui Rafly di Desa untuk membeli anak hewan pertama.'); } },
      { text: '🐄 Pertahankan hewan lama', action: () => {
        for (const [jenis, jk, besar] of [['sapi', 'betina', 1], ['sapi', 'betina', 1], ['sapi', 'jantan', 0], ['ayam', 'betina', 1], ['ayam', 'betina', 1], ['ayam', 'jantan', 1], ['ayam', 'betina', 0], ['ayam', 'jantan', 0], ['kuda', 'betina', 1], ['kuda', 'jantan', 0],
          ['kambing', 'jantan', 1], ['kambing', 'betina', 1], ['kambing', 'betina', 0], ['domba', 'betina', 1], ['domba', 'jantan', 1], ['domba', 'betina', 0]])
          if (kelompok(jenis).length < muat(jenis)) tambah(jenis, jk, { umur: besar ? KANDANG[jenis].dewasa + 1 : 0, akrab: Math.min(5, (state.ternak[jenis] || {}).sehat || 2) });
        closeModal();
        showToast('Semua hewan lama kembali ke kandangnya.');
      } }
    ], potret({ jenis: 'ayam', umur: 0, jk: 'betina' })));
  });

  window.TERNAK = { KANDANG, GBR, hewan, gerak, gambarHewan, menuKandang, menuHewan, menuBeli, menuJual, ternak, aturKotak, halaman, reaksi, tambah, kelompok, muat, sudahDewasa, samakan, gerobak, malam };
})();
