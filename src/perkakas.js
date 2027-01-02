// ==========================================
// PERKAKAS & MEJA KERJA: alat bertingkat, sumber bahan (pohon, batu, rumput), membuat barang, dan hiasan kebun
// Gambarnya ada di aset_perkakas.js. Gerakan Raka di kerja_raka.js.
// ==========================================
window.PERKAKAS = (function () {
  const A = state.alat = Object.assign({ hoe: 1, water: 1, sabit: 0, kapak: 0, beliung: 0, joran: 0 }, state.alat || {});
  const PASANG = state.pasang = state.pasang || [], KUNCI = state.kunci = state.kunci || {}, TEBANG = state.tebang = state.tebang || {};
  state.upgrades = state.upgrades || {};

  // ---------- Alat ----------
  const ALAT = {
    hoe: { nama: ['', 'Cangkul Kakek', 'Cangkul Besi', 'Cangkul Pusaka'], ket: ['', 'Mengolah 1 petak (-6 ⚡).', 'Mengolah 1 petak, hanya -3 ⚡.', 'Mengolah 3 petak berjajar sekali ayun (-3 ⚡).'], bahan: [, , { kayu: 4, besi: 4 }, { besi: 8, kecubung: 1 }] },
    water: { nama: ['', 'Gembor Tua', 'Gembor Besar', 'Gembor Pusaka'], ket: ['', 'Menyiram 1 petak.', 'Menyiram 3 petak berjajar.', 'Menyiram 9 petak sekaligus.'], bahan: [, , { kayu: 1, besi: 5 }, { besi: 8, akik: 2 }] },
    sabit: { nama: ['', 'Sabit Batu', 'Sabit Besi'], ket: ['', 'Memanen 3 petak sekaligus dan memotong rumput liar.', 'Memanen 9 petak sekaligus. Serat rumput lebih banyak.'], bahan: [, { kayu: 3, batu: 3 }, { kayu: 2, besi: 4 }] },
    kapak: { nama: ['', 'Kapak Batu', 'Kapak Besi'], ket: ['', 'Menebang pohon pinus: 4 kayu.', 'Lebih cepat menebang: 6 kayu.'], bahan: [, { kayu: 3, batu: 4 }, { kayu: 3, besi: 5 }] },
    beliung: { nama: ['', 'Beliung Tua', 'Beliung Besi'], ket: ['', 'Memecah bongkahan batu dan dinding gua.', 'Lebih cepat memecah batu, bijih besinya lebih banyak.'], bahan: [, { kayu: 3, batu: 5 }, { kayu: 3, besi: 5 }] },
    joran: { nama: ['', 'Joran Bambu', 'Joran Kuat'], ket: ['', 'Ikan lebih sering dapat (86%) dan -8 ⚡.', 'Ikan hampir selalu dapat (96%) dan -6 ⚡.'], bahan: [, { kayu: 4, serat: 5 }, { serat: 8, besi: 2 }] }
  };
  TOOLS[0].label = 'Cangkul'; TOOLS[2].label = 'Siram'; TOOLS[3].label = 'Tangan';
  for (const [id, label] of [['sabit', 'Sabit'], ['kapak', 'Kapak'], ['beliung', 'Beliung'], ['joran', 'Joran']]) TOOLS.push({ id, name: label, label, sprite: 'tool_hand' });
  const tingkat = k => (k === 'hoe' ? Math.max(A.hoe, state.upgrades.hoe ? 2 : 1) : k === 'water' ? Math.max(A.water, state.upgrades.can ? 2 : 1) : k === 'beliung' ? Math.max(A.beliung, state.gunung && state.gunung.beliung ? 1 : 0) : A[k] || 0);
  const punya = id => id === 'seed' || id === 'hand' || tingkat(id) > 0;
  window.ikonAlat = id => ikon(id === 'seed' ? 'benih' : id === 'hand' ? 'tangan' : `${id}${Math.max(1, tingkat(id))}`);
  const pegang = id => { const i = TOOLS.findIndex(t => t.id === id); if (i >= 0 && i !== currentToolIndex) { currentToolIndex = i; updateHUD(); } };

  // kotak alat di bawah layar
  const bar = document.getElementById('hotbar');
  for (let i = bar.querySelectorAll('.slot').length; i < TOOLS.length; i++) {
    const b = document.createElement('button');
    b.className = 'slot'; b.dataset.tool = i;
    b.innerHTML = '<canvas width="96" height="96"></canvas><span></span>';
    bar.appendChild(b);
  }

  // ---------- Bahan dan barang buatan ----------
  const BARANG = {
    batu: ['Batu Kali', 2000, '🪨', 'Bahan alat dan hiasan. Dipungut di kebun dan hutan, atau dari bongkahan batu.'],
    besi: ['Bijih Besi', 12000, '🟤', 'Bahan alat besi. Didapat dari bongkahan batu, gua, dan tambang tua.'],
    serat: ['Serat Rumput', 1000, '🌾', 'Bahan tali, joran, dan kompos. Didapat dari rumput liar.'],
    ukiran: ['Ukiran Kayu', 34000, '🐦', 'Burung kecil dari kayu pinus. Oleh-oleh yang disukai banyak orang.'],
    gelang: ['Gelang Akik', 85000, '📿', 'Lima butir akik dalam untaian kayu.'],
    kalung: ['Kalung Kecubung', 165000, '💜', 'Kecubung ungu dalam ikatan emas. Hadiah yang istimewa.'],
    penyiram: ['Penyiram Otomatis', 30000, '⛲', 'Pasang di tengah lahan: 8 petak di sekelilingnya tersiram sendiri tiap pagi.'],
    orangsawah: ['Orang-orangan Sawah', 20000, '🎃', 'Tanaman dalam jarak 5 petak kadang memberi hasil dua kali lipat.'],
    potbunga: ['Pot Bunga', 9000, '🪴', 'Hiasan kebun. Kebun Wisata jadi lebih ramai.'],
    lampukebun: ['Lampu Kebun', 20000, '🏮', 'Hiasan kebun yang menyala di malam hari.'],
    bangkukebun: ['Bangku Kebun', 18000, '🪑', 'Hiasan kebun. Sekali sehari Raka bisa duduk di sini (+20 ⚡).']
  };
  const PERABOT = ['penyiram', 'orangsawah', 'potbunga', 'lampukebun', 'bangkukebun'];
  for (const k in BARANG) {
    const [nama, harga, emoji, ket] = BARANG[k];
    ITEMS[k] = { name: nama, price: harga, masakan: true }; // masakan: tidak ikut "Setor Semua Hasil Kebun"
    INFO[k] = [emoji, ket, 0];
    state.inventory.crops[k] = state.inventory.crops[k] || 0;
  }
  for (const [id, b] of [['robin', 'ukiran'], ['budi', 'ukiran'], ['indah', 'gelang'], ['angel', 'gelang'], ['kanaya', 'kalung'], ['inara', 'kalung']]) if (SUKA[id]) SUKA[id][0].push(b);
  const RESEP_MEJA = {
    'Perabot kebun': { penyiram: { kayu: 1, batu: 2, besi: 2 }, orangsawah: { kayu: 3, serat: 6 }, potbunga: { batu: 2, serat: 2 }, lampukebun: { kayu: 2, besi: 1 }, bangkukebun: { kayu: 4 } },
    'Kerajinan dan bahan': { pupuk: { serat: 5 }, ukiran: { kayu: 4 }, gelang: { akik: 2, serat: 2 }, kalung: { kecubung: 2, besi: 1 } }
  };
  const cukup = b => Object.entries(b).every(([k, n]) => punyaBarang(k) >= n);
  const terkunci = b => !!KUNCI[b];

  // ---------- Meja kerja ----------
  function kartu(gbr, nama, ket, bahan, tombol, buat, jadi) {
    const c = ikonEl(gbr), daftar = elemen('div', 'pk-bahan');
    if (bahan) for (const k in bahan) daftar.appendChild(elemen('span', punyaBarang(k) >= bahan[k] ? 'cukup' : '', null, ikonEl(k), elemen('i', '', `${Math.min(99, punyaBarang(k))}/${bahan[k]}`)));
    return elemen('div', 'mu-kartu', null, c, elemen('div', '', null, elemen('b', '', nama), elemen('small', '', ket), daftar), tombolMenu(tombol, () => {
      if (!cukup(bahan)) return showToast(`Bahannya belum cukup: ${Object.entries(bahan).filter(([k, n]) => punyaBarang(k) < n).map(([k, n]) => `${namaBarang(k).toLowerCase()} kurang ${n - punyaBarang(k)}`).join(', ')}.`);
      if (!consumeStamina(5)) return;
      for (const k in bahan) kurangiBarang(k, bahan[k]);
      buat();
      catat('buat'); advanceTime(20); playSfx('hoe'); setTimeout(() => playSfx('coin'), 260);
      segarkanMenu();
    }, cukup(bahan || {}) ? '' : 'coklat', !!jadi));
  }
  TAB_MENU.kerajinan = { emoji: '🔨', nama: 'Meja Kerja', isi(w) {
    w.append(elemen('h4', '', '🔨 Meja Kerja Kakek'), elemen('div', '', 'Setiap kali membuat barang: -5 ⚡ dan 20 menit. Bahan dikumpulkan dari kebun, hutan, dan gua.'), elemen('h4', '', 'Alat kerja'));
    const alat = elemen('div', 'mu-dua');
    for (const k in ALAT) {
      const t = tingkat(k), d = ALAT[k], maks = t >= d.nama.length - 1, n = maks ? t : t + 1;
      alat.appendChild(kartu(`${k}${n}`, d.nama[n], maks ? `${d.ket[n]} Sudah tingkat tertinggi.` : d.ket[n], maks ? null : d.bahan[n], maks ? '✔ Dimiliki' : t ? 'Tingkatkan' : 'Buat', () => {
        A[k] = n;
        if (k === 'hoe') state.upgrades.hoe = true;
        if (k === 'water') state.upgrades.can = true;
        if (k === 'beliung') PETUALANGAN.G.beliung = true;
        pegang(k); updateHUD();
        showToast(`🔨 ${d.nama[n]} selesai dibuat!`);
      }, maks));
    }
    w.appendChild(alat);
    for (const kel in RESEP_MEJA) {
      w.appendChild(elemen('h4', '', kel));
      const g = elemen('div', 'mu-dua');
      for (const k in RESEP_MEJA[kel]) g.appendChild(kartu(k, `${namaBarang(k)}${punyaBarang(k) ? ` (punya ${punyaBarang(k)})` : ''}`, INFO[k][1], RESEP_MEJA[kel][k], 'Buat', () => { state.inventory.crops[k]++; showToast(`🔨 ${namaBarang(k)} jadi! Masuk ke tas.`); }));
      w.appendChild(g);
    }
  } };
  const css = document.createElement('style');
  css.textContent = '.pk-bahan { display:flex; flex-wrap:wrap; gap:3px; margin-top:3px; } .pk-bahan span { display:flex; align-items:center; gap:2px; padding:1px 5px 1px 2px; border-radius:6px; border:1.5px solid #c98b6b; background:#fbe0d2; color:#8f2a12; font-size:10px; } .pk-bahan span.cukup { border-color:#6fae45; background:#e3f5d0; color:#235c17; } .pk-bahan canvas { width:17px; height:17px; } .pk-bahan i { font-style:normal; } .mu-dua .mu-kartu .mu-btn { width:72px; flex:none; margin:0; }';
  document.head.appendChild(css);

  // ---------- Sumber bahan di peta ----------
  const LETAK = {
    tanah_kakek: [['ranting', 33.4, 23.9], ['ranting', 51.3, 24.8], ['ranting', 23.2, 19.3], ['kerikil', 32.2, 24.9], ['kerikil', 54.9, 15.6], ['kerikil', 50.2, 16.3], ['kerikil', 36.8, 25], ['kerikil', 16.8, 20.4], ['rumputliar', 34.8, 25.2], ['rumputliar', 52.3, 24], ['rumputliar', 50, 25.3], ['rumputliar', 56.9, 15.5], ['rumputliar', 26.8, 19.5], ['rumputliar', 16.9, 27.5], ['pinus', 31.7, 23.6], ['pinus', 58.1, 15.4], ['pinus', 51.7, 26.2], ['bongkah', 55.6, 13.8], ['bongkah', 50.6, 23.8]],
    coban_rais: [['rumputliar', 3.8, 16.6], ['rumputliar', 21.6, 12.9], ['rumputliar', 27.5, 9], ['kerikil', 9.9, 14.9], ['kerikil', 23.4, 11.8], ['kerikil', 28.9, 12.4], ['pinus', 8.5, 15.9], ['pinus', 18.6, 10], ['pinus', 29.7, 15.9], ['bongkah', 26.2, 14.6], ['bongkah', 27.7, 12.6]],
    gua_kakek: [['bongkah', 23.6, 13.7], ['bongkah', 19.5, 12.9]]
  };
  const JENIS = {
    ranting: { stamina: 3 }, kerikil: { stamina: 3 }, rumputliar: { stamina: 2 },
    pinus: { alat: 'kapak', aksi: 'tebang', kali: [0, 3, 2], padat: [20, 10], tumbuh: 3 },
    bongkah: { alat: 'beliung', aksi: 'tambang', kali: [0, 3, 2], padat: [44, 14], tumbuh: 2 }
  };
  const acak = n => { const s = Math.sin(n * 57.31 + state.day * 91.7) * 43758.5453; return s - Math.floor(s); };
  const kecil = j => !JENIS[j].alat;
  const habis = (k, j) => (kecil(j) ? !!state.daily.picked[k] : TEBANG[k] != null && state.day < TEBANG[k] + JENIS[j].tumbuh);
  const goyang = {}, pukul = {};
  const masuk = (b, n) => { if (n > 0) { state.inventory.crops[b] += n; (state.koleksi = state.koleksi || {})[b] = true; } };
  function kerjakan(k, j, x, y) {
    if (visualPlayer.actionTimer > 0) return;
    const d = JENIS[j], tx = x - 0.5, ty = y - 0.9;
    const selesai = (isi, kata) => {
      for (const [b, n] of isi) masuk(b, n);
      const teks = isi.filter(q => q[1]).map(([b, n]) => `+${n} ${namaBarang(b)}`);
      playSfx('coin'); catat('bahan');
      teks.forEach((t, i) => setTimeout(() => spawnFloatingText(x - 0.5, y - 1.4, t, '#fde047'), i * 420));
      showToast(`${kata} ${teks.join(', ')}.`);
      updateHUD(); saveGame();
    };
    if (kecil(j)) {
      const sabit = j === 'rumputliar' ? tingkat('sabit') : 0;
      if (!consumeStamina(d.stamina)) return;
      state.daily.picked[k] = true;
      if (sabit) { pegang('sabit'); KERJA.mulai('sabit', 40, sabit); } else KERJA.mulai('tanam', 40);
      playSfx('hoe'); advanceTime(5);
      if (j === 'rumputliar') selesai([['serat', sabit ? 1 + sabit + (Math.random() < 0.5) : 1]], sabit ? 'Rumputnya rapi lagi.' : 'Dicabut dengan tangan. Sabit akan dapat lebih banyak.');
      else if (j === 'ranting') selesai([['kayu', 1 + (Math.random() < 0.5)]], 'Ranting kering dipungut.');
      else selesai([['batu', 1 + (Math.random() < 0.6)]], 'Batu kecil dipungut.');
      return;
    }
    const lv = tingkat(d.alat);
    if (!lv) return showToast(d.alat === 'kapak' ? 'Butuh kapak untuk menebang pohon ini. Buat di Meja Kerja, Tanah Kakek.' : 'Butuh beliung untuk memecah batu ini. Buat di Meja Kerja, Tanah Kakek.');
    if (!consumeStamina(lv > 1 ? 4 : 5)) return;
    pegang(d.alat);
    KERJA.mulai(d.aksi, 46, lv);
    pukul[k] = (pukul[k] || 0) + 1;
    const akhir = pukul[k] >= d.kali[lv];
    setTimeout(() => {
      playSfx('hoe');
      goyang[k] = { t: performance.now(), akhir };
      spawnParticles(tx, ty, j === 'pinus' ? '#d99a5b' : '#b7b2ad', 10);
      if (!akhir) return;
      delete pukul[k];
      setTimeout(() => {
        TEBANG[k] = state.day; delete goyang[k];
        advanceTime(15);
        if (j === 'pinus') selesai([['kayu', lv > 1 ? 6 : 4], ['serat', Math.random() < 0.4 ? 1 : 0]], 'Pohon tumbang!');
        else selesai([['batu', lv > 1 ? 4 : 3], ['besi', lv + (Math.random() < 0.4)]], 'Batunya pecah!');
      }, j === 'pinus' ? 620 : 200);
    }, 430);
  }
  function gambarSumber(k, j, c, x, y) {
    const g = goyang[k], t = g ? (performance.now() - g.t) / 1000 : 0, s = state.currentMap === 'tanah_kakek' ? 1.15 : 1;
    if (!g) return GB.gambar(c, j, x, y, s);
    c.save(); c.translate(x, y);
    if (g.akhir && j === 'pinus') { GB.gambar(c, 'tunggul', 0, 0, s * 0.8); c.rotate(Math.min(1.5, t * t * 4)); c.globalAlpha = Math.max(0, 1 - Math.max(0, t - 0.45) * 5); }
    else c.rotate(Math.sin(t * 42) * 0.09 * Math.max(0, 1 - t * 2.6));
    GB.gambar(c, j, 0, 0, s);
    c.restore();
  }

  // ---------- Hiasan dan perabot yang dipasang Raka ----------
  const kotak9 = (x, y) => [-1, 0, 1].flatMap(b => [-1, 0, 1].map(a => `${x + a},${y + b}`));
  const petakTani = k => { const [x, y] = k.split(',').map(Number); return ((MAPS_REGISTRY.tanah_kakek.grid[y] || [])[x]) === 1; };
  const baris3 = (x, y) => { const tegak = state.player.dir === 'up' || state.player.dir === 'down'; return [[0, 0], tegak ? [-1, 0] : [0, -1], tegak ? [1, 0] : [0, 1]].map(([a, b]) => `${x + a},${y + b}`).filter(k => petakTani(k) && !PASANG.some(p => `${p.x},${p.y}` === k)); };
  function taruh(p) {
    p.benda = null;
    const b = BENDA_PETA.tambah('tanah_kakek', {
      gb: p.k, x: p.x + 0.5, y: p.y + 0.94, petak: [p.x, p.y], jangkau: 20, tetap: true, padat: [p.k === 'bangkukebun' ? 40 : 18, 10], lampu: p.k === 'lampukebun' ? [0, -58, 150] : null,
      gambar: p.k === 'penyiram' ? (c, x, y) => { // percikan air di pagi hari
        if (state.minutes > 480 || state.weather === 'hujan') return;
        const t = performance.now() / 1000; c.fillStyle = 'rgba(190,232,255,.85)';
        for (let i = 0; i < 16; i++) { const f = (t * 0.9 + i / 16) % 1, a = i * 2.4 + t; c.fillRect(x + Math.cos(a) * f * 62, y - 36 - Math.sin(f * 3.14) * 22 + f * 36 + Math.sin(a) * f * 26, 3, 3); }
      } : null,
      sapa: () => openModal(namaBarang(p.k), INFO[p.k][1], [
        ...(p.k === 'bangkukebun' ? [{ text: '🍃 Duduk sebentar (+20 ⚡)', action: () => { closeModal(); if (state.daily.picked.bangku) return showToast('Raka sudah duduk santai hari ini.'); state.daily.picked.bangku = true; state.stamina = Math.min(state.maxStamina, state.stamina + 20); advanceTime(15); updateHUD(); showToast('Angin kebun terasa sejuk. +20 ⚡'); } }] : []),
        { text: '🎒 Ambil kembali', action: () => { closeModal(); PASANG.splice(PASANG.indexOf(p), 1); BENDA_PETA.buang('tanah_kakek', b); state.inventory.crops[p.k]++; playSfx('pop'); updateHUD(); saveGame(); showToast(`${namaBarang(p.k)} kembali ke tas.`); } }
      ], ikon(p.k))
    });
  }
  function pasang(k) {
    if (state.currentMap !== 'tanah_kakek') return showToast('Perabot kebun hanya bisa dipasang di Tanah Kakek.');
    const { x, y } = getTargetTile(), q = `${x},${y}`, lahan = state.farmPlots[q];
    if (!punyaBarang(k)) return;
    if (PASANG.length >= 40) return showToast('Kebun sudah penuh hiasan (40). Ambil salah satu dulu.');
    if (PASANG.some(p => p.x === x && p.y === y) || (lahan && (lahan.crop || lahan.akar)) || isTileBlocked(x, y)) return showToast('Petak di depan Raka sudah terpakai. Cari tempat kosong, lalu hadap ke sana.');
    if (x >= MAPS_REGISTRY.tanah_kakek.width - 3 || (y >= 16 && y <= 18 && k !== 'lampukebun')) return showToast('Jangan di tengah jalan, nanti warga tersandung.');
    delete state.farmPlots[q];
    kurangiBarang(k);
    const p = { k, x, y };
    PASANG.push(p); taruh(p);
    KERJA.mulai('tanam', 40); playSfx('hoe');
    updateHUD(); saveGame();
    showToast(k === 'penyiram' && !kotak9(x, y).some(petakTani) ? 'Terpasang, tapi tidak ada lahan di sekitarnya. Lebih baik di tengah lahan.' : `${namaBarang(k)} terpasang!`);
  }
  const siramOtomatis = () => PASANG.filter(p => p.k === 'penyiram').forEach(p => kotak9(p.x, p.y).forEach(k => { const q = state.farmPlots[k]; if (q && q.tilled) q.watered = true; }));
  const hiasan = () => PASANG.filter(p => p.k !== 'penyiram').length;

  // ---------- Panen ----------
  const hasilPanen = (x, y) => (PASANG.some(p => p.k === 'orangsawah' && Math.hypot(p.x - x, p.y - y) <= 5) && Math.random() < 0.25 ? 2 : 1);
  function panenSabit(x, y) {
    const lv = tingkat('sabit'), target = (lv > 1 ? kotak9(x, y) : baris3(x, y)).filter(k => { const p = state.farmPlots[k]; return p && p.crop && p.crop !== 'apel' && p.age >= CROPS_DB[p.crop].days; });
    if (!target.length || !consumeStamina(2)) return;
    const hasil = {};
    for (const k of target) {
      const p = state.farmPlots[k], [a, b] = k.split(',').map(Number), n = hasilPanen(a, b);
      hasil[p.crop] = (hasil[p.crop] || 0) + n; state.inventory.crops[p.crop] += n; catat('panen', n);
      delete state.farmPlots[k];
      spawnParticles(a, b, '#fde047', 8); spawnFloatingText(a, b, `+${n}`, '#4ade80');
    }
    KERJA.mulai('sabit', 46, lv);
    playSfx('coin');
    showToast(`Panen ${target.length} petak! ${Object.entries(hasil).map(([k, n]) => `+${n} ${CROPS_DB[k].name}`).join(', ')}.`);
    saveGame(); updateHUD();
  }

  document.addEventListener('DOMContentLoaded', () => {
    for (const peta in LETAK) LETAK[peta].forEach(([j, x, y], i) => {
      const k = `${peta}:${i}`, d = JENIS[j], lahir = () => !ADEGAN.aktif() && (!kecil(j) || acak(i * 7 + peta.length * 31) < 0.7);
      BENDA_PETA.tambah(peta, { x, y, biasa: true, tetap: true, jangkau: 6, padat: d.padat, ada: () => lahir() && !habis(k, j), gambar: (c, X, Y) => gambarSumber(k, j, c, X, Y), sapa: () => kerjakan(k, j, x, y) });
      if (j === 'pinus') BENDA_PETA.tambah(peta, { gb: 'tunggul', x, y, s: 0.85, tetap: true, ada: () => !ADEGAN.aktif() && habis(k, j) });
    });
    BENDA_PETA.tambah('tanah_kakek', { gb: 'mejakerja', x: 19, y: 12.5, s: 1.1, padat: [112, 18], jangkau: 12, tetap: true, ada: () => !ADEGAN.aktif(), sapa: () => bukaMenu('kerajinan', false, true) });
    PASANG.forEach(taruh);
    const tidur = window.sleepNextDay;
    window.sleepNextDay = pingsan => { tidur(pingsan); siramOtomatis(); saveGame(); };
    // perkenalan sekali saja
    const kenal = setInterval(() => {
      if (state.kenalMeja) return clearInterval(kenal);
      if (!state.seenIntro || state.day < 2 || state.currentMap !== 'tanah_kakek' || uiOpen() || ADEGAN.aktif()) return;
      state.kenalMeja = true; saveGame();
      openModal('Meja kerja Kakek', 'Di dekat sumur, Raka menemukan meja kerja tua. Paku-pakunya masih tersusun rapi menurut ukuran.\n\n🔨 Buat alat baru, perabot kebun, dan kerajinan di sini\n🪵 Bahannya ranting, batu, dan rumput liar di kebun dan hutan\n🪓 Mulailah dari kapak dan sabit', [{ text: '🔨 Lihat meja kerja', action: () => { closeModal(); bukaMenu('kerajinan', false, true); } }], GB.potret('mejakerja'));
    }, 1500);
    PRESTASI.push(['🔨', 'Tukang Kebun Sejati', 'Buat 15 barang di Meja Kerja', 15, () => (state.stat && state.stat.buat) || 0]);
  });
  return { A, ALAT, LETAK, JENIS, PERABOT, RESEP_MEJA, tingkat, punya, pegang, terkunci, cukup, kotak9, baris3, hasilPanen, panenSabit, pasang, hiasan, habis, KUNCI, PASANG };
})();
