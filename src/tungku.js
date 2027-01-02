// ==========================================
// TUNGKU PENGRAJIN: melebur bijih jadi batang logam. Peleburan berjalan mengikuti jam permainan, juga saat Raka tidur.
// ==========================================
window.TUNGKU = (function () {
  const BAHAN = { batu: 12, kayu: 4 }, MUAT = 6;
  const LEBUR = {
    arang: { dari: { kayu: 2 }, hasil: 2, menit: 30 },
    batangbesi: { dari: { besi: 2, kayu: 1 }, hasil: 1, menit: 60 },
    baja: { dari: { batangbesi: 2, arang: 2 }, hasil: 1, menit: 120 },
    emas: { dari: { bijihemas: 3, arang: 1 }, hasil: 1, menit: 150 }
  };
  const T = () => state.tungku, kini = () => state.day * 1440 + state.minutes;
  const antrean = () => (T() ? T().antre : []), jadi = () => antrean().filter(q => q.t1 <= kini()), menyala = () => antrean().some(q => q.t1 > kini());
  const lama = m => (m >= 60 ? `${Math.floor(m / 60)} jam${m % 60 ? ` ${m % 60} menit` : ''}` : `${m} menit`);

  function bangun() {
    state.tungku = { antre: [] };
    showToast('🔥 Tungku Pengrajin berdiri di dekat meja kerja. Coba lebur bijih besi pertamamu!');
    saveGame();
  }
  function masukkan(k) {
    const r = LEBUR[k];
    if (antrean().length >= MUAT) return showToast('Tungkunya penuh. Ambil dulu yang sudah jadi.');
    if (!PERKAKAS.cukup(r.dari)) return showToast(`Butuh ${Object.entries(r.dari).map(([b, n]) => `${n} ${namaBarang(b).toLowerCase()} (punya ${punyaBarang(b)})`).join(' dan ')}.`);
    if (!consumeStamina(2)) return;
    for (const b in r.dari) kurangiBarang(b, r.dari[b]);
    const t0 = Math.max(kini(), ...antrean().map(q => q.t1));
    T().antre.push({ k, t0, t1: t0 + r.menit });
    playSfx('hoe'); catat('lebur');
  }
  function ambil() {
    const d = jadi(), dapat = {};
    if (!d.length) return;
    for (const q of d) { const n = LEBUR[q.k].hasil; state.inventory.crops[q.k] += n; dapat[q.k] = (dapat[q.k] || 0) + n; }
    T().antre = antrean().filter(q => !d.includes(q));
    playSfx('coin');
    showToast(`Diambil dari tungku: ${Object.entries(dapat).map(([k, n]) => `${n} ${namaBarang(k)}`).join(', ')}.`);
  }
  TAB_MENU.tungku = { emoji: '🔥', nama: 'Tungku', isi(w) {
    const a = antrean(), siap = jadi();
    w.append(elemen('h4', '', `🔥 Tungku Pengrajin (${a.length}/${MUAT})`), elemen('div', '', 'Peleburan berjalan mengikuti jam, juga saat Raka tidur. Tutup menu dan kerjakan hal lain sambil menunggu.'));
    if (a.length) {
      const g = elemen('div', 'tk-antre');
      a.forEach(q => { const f = Math.max(0, Math.min(1, (kini() - q.t0) / (q.t1 - q.t0))), b = elemen('div', `tk-isi ${f >= 1 ? 'jadi' : ''}`, null, ikonEl(q.k), elemen('div', 'mu-bar', null, elemen('i')), elemen('small', '', f >= 1 ? '✔ Jadi' : q.t0 <= kini() ? `${lama(Math.ceil(q.t1 - kini()))} lagi` : 'Menunggu')); b.querySelector('i').style.width = `${f * 100}%`; g.appendChild(b); });
      w.appendChild(g);
      w.appendChild(tombolMenu(siap.length ? `🧤 Ambil yang sudah jadi (${siap.length})` : '⏳ Belum ada yang jadi', () => { ambil(); segarkanMenu(); }, '', !siap.length));
    }
    w.appendChild(elemen('h4', '', 'Masukkan ke tungku (-2 ⚡)'));
    const g = elemen('div', 'mu-dua');
    for (const k in LEBUR) {
      const r = LEBUR[k], bhn = elemen('div', 'pk-bahan');
      for (const b in r.dari) bhn.appendChild(elemen('span', punyaBarang(b) >= r.dari[b] ? 'cukup' : '', null, ikonEl(b), elemen('i', '', `${Math.min(99, punyaBarang(b))}/${r.dari[b]}`)));
      g.appendChild(elemen('div', 'mu-kartu', null, ikonEl(k), elemen('div', '', null, elemen('b', '', `${namaBarang(k)}${r.hasil > 1 ? ` x${r.hasil}` : ''} (punya ${punyaBarang(k)})`), elemen('small', '', `⏱️ ${lama(r.menit)}. ${INFO[k][1]}`), bhn), tombolMenu('🔥 Lebur', () => { masukkan(k); segarkanMenu(); }, PERKAKAS.cukup(r.dari) ? '' : 'coklat', a.length >= MUAT)));
    }
    w.append(g, tombolMenu('🔨 Ke Meja Kerja', () => bukaMenu('kerajinan', false, true), 'coklat'));
  } };
  const css = document.createElement('style');
  css.textContent = '.tk-antre { display:grid; grid-template-columns:repeat(6,1fr); gap:5px; margin:6px 0; } .tk-isi { background:#3a2418; border:2px solid #6b3f1d; border-radius:8px; padding:4px; text-align:center; color:#ffe3b8; } .tk-isi.jadi { background:#dff3c8; border-color:#16a34a; color:#1d4d1d; } .tk-isi canvas { width:36px; height:36px; margin:0 auto; } .tk-isi small { font-size:9px; }';
  document.head.appendChild(css);

  document.addEventListener('DOMContentLoaded', () => {
    // api, bara, dan asap saat tungku menyala
    const api = (c, x, y) => {
      const t = performance.now() / 1000, s = 1.05;
      if (menyala()) {
        c.save(); c.translate(x, y); c.scale(s, s);
        const g = c.createRadialGradient(0, -24, 2, 0, -24, 34); g.addColorStop(0, `rgba(255,190,70,${0.85 + Math.sin(t * 9) * 0.1})`); g.addColorStop(1, 'rgba(255,90,20,0)');
        c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(-36, -58, 72, 62); c.globalCompositeOperation = 'source-over';
        for (let i = 0; i < 7; i++) { const h = 13 + Math.sin(t * (6 + i) + i * 2) * 5, a = -12 + i * 4; c.fillStyle = i % 2 ? '#ffd24a' : '#ff7a24'; c.beginPath(); c.moveTo(a - 4, -11); c.quadraticCurveTo(a - 3, -11 - h * 0.7, a, -11 - h); c.quadraticCurveTo(a + 3, -11 - h * 0.7, a + 4, -11); c.fill(); }
        for (let i = 0; i < 6; i++) { const f = (t * 0.32 + i / 6) % 1; c.fillStyle = `rgba(120,112,110,${0.42 * (1 - f)})`; c.beginPath(); c.arc(-2 + Math.sin(t + i * 2) * 5 * f + f * 16, -104 - f * 62, 4 + f * 11, 0, 7); c.fill(); }
        c.restore();
      }
      if (jadi().length) { const yy = y - 128 + Math.sin(t * 4) * 4; c.fillStyle = '#fffaf0'; c.strokeStyle = '#6b3f1d'; c.lineWidth = 2.5; c.beginPath(); c.roundRect(x - 18, yy - 18, 36, 34, 8); c.fill(); c.stroke(); c.drawImage(ikon(jadi()[0].k), x - 15, yy - 16, 30, 30); }
    };
    const sentuh = () => { if (jadi().length) { ambil(); updateHUD(); saveGame(); } bukaMenu('tungku', false, true); };
    BENDA_PETA.tambah('tanah_kakek', { gb: 'tungku', x: 20.7, y: 9.6, s: 1.05, padat: [72, 18], jangkau: 12, tetap: true, ada: () => !!T() && !ADEGAN.aktif(), gambar: api, sapa: sentuh });
    BENDA_PETA.tambah('tanah_kakek', { x: 20.7, y: 9.6, lampu: [0, -26, 190], ada: () => !!T() && menyala() && !ADEGAN.aktif() });
    setInterval(() => { const d = jadi().filter(q => !q.kabar); if (!d.length || !state.seenIntro || uiOpen()) return; d.forEach(q => { q.kabar = true; }); showToast(`🔥 Tungku: ${namaBarang(d[0].k)} sudah jadi!`); }, 2500);
    PRESTASI.push(['🔥', 'Empu Besi', 'Lebur 20 kali di Tungku Pengrajin', 20, () => (state.stat && state.stat.lebur) || 0]);
  });
  return { BAHAN, LEBUR, bangun, masukkan, ambil, jadi, menyala, antrean };
})();
