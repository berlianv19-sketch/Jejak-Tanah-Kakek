// ==========================================
// MUSEUM DESA: 32 benda koleksi yang ditemukan dari memancing, gunung, kebun, dan cerita
// ==========================================
window.MUSEUM = (function () {
  const M = state.museum = state.museum || { isi: {} }, KOL = state.koleksi = state.koleksi || {};
  M.isi = M.isi || {};
  const HARGA = 400000;
  // [emoji, nama, asal]; ikan: peta dan peluangnya di IKAN
  const DAFTAR = {
    'Ikan Batu': { wader: ['🐟', 'Ikan Wader', 'Sungai desa'], nila: ['🐠', 'Ikan Nila', 'Sungai dan kolam Tanah Kakek'], lele: ['🐡', 'Ikan Lele', 'Memancing malam hari'], mas: ['🎏', 'Ikan Mas', 'Danau Selecta'], koi: ['🎏', 'Koi Tancho', 'Danau Selecta, jarang'], uceng: ['🐟', 'Ikan Uceng', 'Sungai Coban Rais'], udang: ['🦐', 'Udang Gunung', 'Sungai Coban Rais saat hujan'], buta: ['👁️', 'Ikan Gua Putih', 'Sungai di dalam gua'] },
    'Batu & Hutan': { jamur: ['🍄', 'Jamur Hutan', 'Hutan Coban Rais'], madu: ['🍯', 'Madu Hutan', 'Sarang lebah Coban Rais'], anggrek: ['🌸', 'Anggrek Gunung', 'Hutan Coban Rais'], kayu: ['🪵', 'Kayu Pinus', 'Hutan Coban Rais'], kuarsa: ['🤍', 'Batu Kuarsa', 'Gua atau tambang tua'], akik: ['🟠', 'Batu Akik', 'Gua atau tambang tua'], kecubung: ['💜', 'Kecubung', 'Gua atau tambang tua'], batubulan: ['🌙', 'Batu Bulan', 'Gua atau tambang tua, langka'] },
    'Hasil Batu': { apel: ['🍎', 'Apel Batu', 'Kebun Kakek'], stroberi: ['🍓', 'Stroberi', 'Selecta atau penjual buah'], susu: ['🥛', 'Susu Sapi', 'Kandang sapi'], wol: ['🧶', 'Wol Domba', 'Kandang domba'], keripik: ['🥠', 'Keripik Apel', 'Olahan gudang Kakek'], ketan: ['🍚', 'Ketan Susu', 'Alun-Alun Batu'], boneka: ['🧸', 'Boneka Festival', 'Tukar kupon festival'], pai: ['🥧', 'Pai Apel Batu', 'Dapur Kakek'] },
    'Benda Kuno': { koin: ['🪙', 'Koin VOC', 'Terkubur di kebun, cangkullah tanah'], pecahan: ['🏺', 'Pecahan Gerabah', 'Terkubur di kebun, cangkullah tanah'], keris: ['🗡️', 'Keris Kecil', 'Tambang tua'], radio: ['📻', 'Radio Tahun 60-an', 'Hadiah Kang Budi (5 hati)'], lentera: ['🏮', 'Salinan Lentera Kakek', 'Jejak Kakek muda'], foto: ['📷', 'Foto Lama Desa', 'Hadiah Inara (5 hati)'], surat: ['📜', 'Surat Kakek Muda', 'Peti di dalam gua'], stoples: ['🫙', 'Stoples Ketujuh', 'Setelah Campuran ke-7 berhasil'] }
  };
  const SEMUA = Object.values(DAFTAR).reduce((a, b) => Object.assign(a, b), {}), TOTAL = Object.keys(SEMUA).length;
  const jumlah = () => Object.keys(M.isi).filter(k => SEMUA[k]).length;
  // barang yang diserahkan dari tas; sisanya cukup pernah ditemukan
  const dariTas = k => !!ITEMS[k];
  const punya = k => (dariTas(k) ? punyaBarang(k) > 0 : k === 'radio' ? state.npcs.budi.hearts >= 5 : k === 'foto' ? !!state.npcs.inara && state.npcs.inara.hearts >= 5 : k === 'lentera' ? !!PETUALANGAN.G.lentera : k === 'surat' ? !!PETUALANGAN.G.peti : k === 'stoples' ? !!(state.cerita && state.cerita.racik) : !!KOL[k]);
  const HADIAH = [[4, '💰 Rp 100.000 dari sumbangan warga', () => { state.money += 100000; }], [8, '🌱 5 bibit apel', () => { state.inventory.seeds.apel += 5; }], [12, '⚡ Stamina maksimal +10 untuk seterusnya', () => hitungStamina()], [18, '🎫 Museum ramai: Rp 15.000 tiap pagi', () => {}], [24, '💰 Rp 400.000 dari Dinas Pariwisata', () => { state.money += 400000; }], [TOTAL, '🏆 Plakat "Penjaga Ingatan Desa" dan Rp 1.000.000', () => { state.money += 1000000; }]];

  function serahkan(k) {
    if (dariTas(k)) kurangiBarang(k);
    M.isi[k] = state.day;
    playSfx('coin'); catat('museum');
    const n = jumlah(), h = HADIAH.find(q => q[0] === n);
    if (h) { h[2](); antre(() => openModal(`Museum: ${n} koleksi!`, `Warga berdesakan melihat benda baru di museum.\n\nHadiah: ${h[1]}`, [], GB.potret('museum'))); }
    saveGame(); updateHUD();
    return n;
  }
  const siap = () => Object.keys(SEMUA).filter(k => !M.isi[k] && punya(k));
  TAB_MENU.museum = { emoji: '🏛️', nama: 'Museum', isi(w) {
    const s = siap(), berikut = HADIAH.find(h => h[0] > jumlah());
    w.appendChild(elemen('h4', '', `🏛️ Museum Desa (${jumlah()}/${TOTAL})`));
    const bar = elemen('div', 'mu-bar', null, elemen('i')); bar.firstChild.style.width = `${jumlah() / TOTAL * 100}%`; w.appendChild(bar);
    if (berikut) w.appendChild(elemen('div', '', `Hadiah di ${berikut[0]} koleksi: ${berikut[1]}`));
    if (s.length) w.appendChild(tombolMenu(`🎁 Serahkan semua yang baru (${s.length})`, () => { s.forEach(serahkan); showToast(`${s.length} benda baru dipajang di museum!`); segarkanMenu(); }));
    for (const rak in DAFTAR) {
      w.appendChild(elemen('h4', '', rak));
      const g = elemen('div', 'mu-rak');
      for (const k in DAFTAR[rak]) {
        const [e, nama, asal] = DAFTAR[rak][k], ada = !!M.isi[k], b = elemen('button', ada ? 'ada' : punya(k) ? 'siap' : '', null, elemen('span', '', e), elemen('small', '', ada || KOL[k] || punya(k) ? nama : '???'));
        b.onclick = () => { playSfx('pop'); if (!ada && punya(k)) { serahkan(k); showToast(`${nama} sekarang dipajang di museum!`); segarkanMenu(); } else showToast(ada ? `${nama}, dipajang sejak hari ke-${M.isi[k]}.` : `Petunjuk: ${asal}.`); };
        g.appendChild(b);
      }
      w.appendChild(g);
    }
  } };
  const css = document.createElement('style');
  css.textContent = '.mu-rak { display:grid; grid-template-columns:repeat(8,1fr); gap:5px; background:#8a5a2e; border:3px solid #5c2d0c; border-radius:7px; padding:6px; margin-bottom:4px; } .mu-rak button { min-width:0; min-height:58px; border:2px solid #6b3f1d; border-radius:6px; background:#4a2c16; color:#e9c99a; font-size:9px; font-weight:800; padding:3px 1px; } .mu-rak button span { display:block; font-size:23px; line-height:1.2; filter:brightness(0) opacity(.45); } .mu-rak button small { display:block; line-height:1.1; } .mu-rak button.ada { background:#fff1cf; color:#3b1d0a; box-shadow:inset 0 0 12px rgba(255,190,70,.75); } .mu-rak button.ada span { filter:none; } .mu-rak button.siap { background:#c9efb4; color:#1d4d1d; border-color:#16a34a; animation:ad-sorot .9s infinite; } .mu-rak button.siap span { filter:none; }';
  document.head.appendChild(css);

  // ---------- Jenis ikan dan benda terkubur ----------
  const malam = () => state.minutes >= 18 * 60 || state.minutes < 5 * 60;
  const IKAN = () => ({
    desa_kakek: [['wader', 0.6], ['nila', 0.3], ['lele', malam() ? 0.8 : 0]], tanah_kakek: [['nila', 0.6], ['wader', 0.3], ['lele', malam() ? 0.8 : 0]], selecta_coban: [['mas', 0.7], ['koi', 0.16]],
    coban_rais: [['uceng', 0.6], ['udang', state.weather === 'hujan' ? 0.8 : 0.1]], gua_kakek: [['buta', 0.45], ['uceng', 0.4]], sumber_wangi: [['mas', 0.5], ['wader', 0.5]]
  }[state.currentMap] || [['wader', 0.4]]);
  const temukan = (k, tunda) => {
    if (KOL[k]) return;
    KOL[k] = state.day;
    setTimeout(() => { playSfx('coin'); showToast(`${SEMUA[k][0]} Temuan baru: ${SEMUA[k][1]}! ${M.buka ? 'Pajang di Museum Desa.' : 'Sayang sekali desa belum punya museum.'}`); saveGame(); }, tunda);
  };
  document.addEventListener('DOMContentLoaded', () => {
    const mancing = window.fish;
    window.fish = (x, y) => {
      const n = state.inventory.fish;
      mancing(x, y);
      if (state.inventory.fish <= n) return;
      const d = IKAN().filter(([k, p]) => Math.random() < p), baru = d.find(([k]) => !KOL[k]) || d[0];
      if (baru) temukan(baru[0], 4300);
    };
    const gerak = KERJA.mulai;
    KERJA.mulai = (aksi, ...sisa) => {
      gerak(aksi, ...sisa);
      if (aksi === 'cangkul' && state.currentMap === 'tanah_kakek' && Math.random() < 0.045) { const k = ['koin', 'pecahan'].find(q => !KOL[q]); if (k) temukan(k, 2600); }
    };
    const mini = window.permainanMini;
    window.permainanMini = (judul, ...sisa) => { if (judul === 'Tambang Tua' && !KOL.keris && Math.random() < 0.34) temukan('keris', 14000); return mini(judul, ...sisa); };

    const bangun = () => openModal('Lahan Kosong Desa', `"Di sini dulu balai desa lama, Rak," kata Kang Budi. "Sayang kalau cuma jadi tempat kambing tidur. Bagaimana kalau kita jadikan museum? Supaya anak-anak tahu dari mana mereka berasal."\n\n🏛️ Biaya ${rupiah(HARGA)}, selesai besok pagi.`, [{ text: `🔨 Bangun Museum Desa (${rupiah(HARGA)})`, action: () => { closeModal(); buy(HARGA, 'Warga mulai bergotong royong membangun museum!', () => { M.mulai = state.day; }); saveGame(); } }, { text: '↩ Nanti dulu', action: () => closeModal() }], SPRITES.budi);
    const jadi = () => !!M.mulai && state.day > M.mulai, [X, Y] = [9.73,29.85];
    BENDA_PETA.tambah('desa_kakek', { gb: 'lahan', x: X, y: Y, ada: () => !M.mulai && state.day >= 4, padat: [92, 12], jangkau: 10, tetap: true, sapa: bangun });
    BENDA_PETA.tambah('desa_kakek', { gb: 'proyek', x: X, y: Y, ada: () => !!M.mulai && !jadi(), padat: [108, 14], tetap: true, sapa: () => showToast('Museum sedang dibangun warga. Selesai besok pagi.') });
    BENDA_PETA.tambah('desa_kakek', { gb: 'museum', x: X, y: Y, s: 0.8, ada: jadi, padat: [150, 26], lampu: [0, -60, 170], sapa: () => { M.buka = true; bukaMenu('museum', false, true); } });
    const stamina = window.hitungStamina;
    window.hitungStamina = () => { stamina(); if (jumlah() >= 12) state.maxStamina += 10; };
    const tidur = window.sleepNextDay;
    window.sleepNextDay = pingsan => {
      tidur(pingsan);
      if (jumlah() >= 18) state.money += 15000;
      if (M.mulai && state.day === M.mulai + 1) { M.buka = true; antre(() => openModal('Museum Desa dibuka!', 'Raknya masih kosong, tapi anak-anak sudah antre.\n\n🏛️ Bawa temuan Raka ke museum: ikan, batu, hasil hutan, dan benda kuno. Ada 32 benda yang menunggu.', [], GB.potret('museum'))); }
      saveGame(); updateHUD();
    };
    PRESTASI.push(['🏛️', 'Penjaga Ingatan', 'Lengkapi 24 koleksi Museum Desa', 24, jumlah]);
  });
  return { M, DAFTAR, SEMUA, TOTAL, jumlah, siap, serahkan, temukan };
})();
