// ==========================================
// KENDARAAN RAKA: sepeda dan motor milik sendiri. Dibeli di Menu, tab Bangun. Tombolnya ada di layar saat di luar ruangan.
// Gambarnya ada di kendaraan.js.
// ==========================================
window.NAIK = (function () {
  const K = state.kendaraan = Object.assign({ sepeda: false, motor: false, naik: null }, state.kendaraan || {});
  const DATA = { sepeda: ['🚲', 'Sepeda Kebun', 180000, 'Raka bergerak 1,6 kali lebih cepat di semua peta luar.', 1.6], motor: ['🛵', 'Motor Bebek', 750000, 'Raka bergerak 2,2 kali lebih cepat. Helm sudah termasuk!', 2.2] };
  let hx = 1, hy = 0, v = 0, a = 0, p = 0, gas = 0.6, dulu = 0;
  const luar = () => { const m = getActiveMap(); return m && !m.ruang && !m.dalam; };
  const aktif = () => !!(K.naik && K[K.naik] && luar() && !(window.ADEGAN && ADEGAN.aktif()) && !(visualPlayer.actionTimer > 0));
  // laju naik perlahan seperti mengayuh atau menarik gas
  const laju = dt => { gas = Math.min(1, gas + dt * 1.6); return DATA[K.naik][4] * (0.55 + 0.45 * gas); };
  function gambar(c, camX, camY, dt) {
    const ke = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[state.player.dir], f = Math.min(1, dt * 11), v0 = v;
    hx += (ke[0] - hx) * f; hy += (ke[1] - hy) * f;
    if (Math.hypot(hx, hy) < 0.25) { hx = ke[0]; hy = ke[1]; }
    const maju = gait.moving ? Math.max(0, gait.dist - dulu) * 48 : 0;
    dulu = gait.moving ? gait.dist : 0;
    if (!gait.moving) gas = Math.max(0, gas - dt * 2);
    p += maju;
    v += ((dt > 0 ? maju / dt : 0) - v) * Math.min(1, dt * 9);
    a += ((dt > 0 ? (v - v0) / dt : 0) - a) * Math.min(1, dt * 6);
    const l = Math.hypot(hx, hy) || 1;
    KENDARAAN.gambar(c, camX + visualPlayer.x * 48 + 24, camY + visualPlayer.y * 48 + 46, { jenis: `raka_${K.naik}`, hx: hx / l, hy: hy / l, p, v, a: Math.max(-200, Math.min(120, a * 0.5)), skala: 0.84, rem: !gait.moving && K.naik === 'motor', malam: state.minutes >= 17.5 * 60 || state.minutes < 5.5 * 60 });
  }
  function ganti() {
    const punya = Object.keys(DATA).filter(k => K[k]), i = punya.indexOf(K.naik);
    K.naik = i + 1 < punya.length ? punya[i + 1] : null;
    if (!K.naik && punya.length && i < 0) K.naik = punya[0];
    playSfx(K.naik ? 'coin' : 'pop');
    showToast(K.naik ? `${DATA[K.naik][0]} Raka naik ${DATA[K.naik][1].toLowerCase()}.` : 'Raka berjalan kaki.');
    tombol(); saveGame();
  }
  const b = elemen('button', 'round-btn');
  b.id = 'btn-naik';
  b.onclick = ganti;
  const css = document.createElement('style');
  css.textContent = '#btn-naik { position:absolute; right:max(12px,env(safe-area-inset-right)); top:64px; font-size:20px; display:flex; align-items:center; justify-content:center; pointer-events:auto; } #btn-naik.aktif { outline:3px solid #16a34a; outline-offset:-3px; }';
  document.head.appendChild(css);
  document.getElementById('hud').appendChild(b);
  function tombol() {
    b.style.display = (K.sepeda || K.motor) && luar() ? 'flex' : 'none';
    b.textContent = K.naik ? DATA[K.naik][0] : K.motor ? '🛵' : '🚲';
    b.classList.toggle('aktif', !!K.naik);
  }
  setInterval(tombol, 600);
  document.addEventListener('DOMContentLoaded', () => {
    const isi = TAB_MENU.bangun.isi;
    TAB_MENU.bangun.isi = w => {
      isi(w);
      w.appendChild(elemen('h4', '', 'Kendaraan Raka'));
      for (const k in DATA) {
        const [e, nama, harga, ket] = DATA[k];
        w.appendChild(elemen('div', 'mu-kartu', null, elemen('div', '', null, elemen('b', '', `${e} ${nama}`), elemen('small', '', ket)),
          tombolMenu(K[k] ? '✔ Dimiliki' : rupiah(harga), () => { buy(harga, `${nama} jadi milik Raka! Tekan tombol ${e} di layar untuk naik.`, () => { K[k] = true; K.naik = k; }); tombol(); segarkanMenu(); }, '', K[k] || state.money < harga)));
      }
    };
  });
  return { aktif, laju, gambar, DATA };
})();
