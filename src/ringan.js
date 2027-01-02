// ==========================================
// PENGHEMAT GRAFIS: bila HP tersendat, ketajaman gambar diturunkan sedikit demi sedikit. Bisa diatur di Menu, tab Atur.
// ==========================================
(function () {
  const TINGKAT = [1, 0.8, 0.65, 0.5];
  let no = 0, n = 0, mulai = 0, lama = 0, buruk = 0, baik = 0;
  const pakai = i => { no = i; window.HEMAT = TINGKAT[i]; resizeCanvas(); };
  function ukur(t) {
    requestAnimationFrame(ukur);
    if (document.hidden || atur.grafis !== 'otomatis' || uiOpen()) { n = 0; mulai = t; return; }
    n++;
    if (t - mulai < 2500) return;
    const fps = n / (t - mulai) * 1000;
    n = 0; mulai = t;
    window.FPS = Math.round(fps);
    buruk = fps < 27 ? buruk + 1 : 0;
    baik = fps > 52 ? baik + 1 : 0;
    if (buruk >= 2 && no < TINGKAT.length - 1) { pakai(no + 1); buruk = 0; lama = 0; }
    // naik lagi hanya sekali-sekali supaya tidak bolak-balik
    else if (baik >= 24 && no > 0 && lama < 2) { pakai(no - 1); baik = 0; lama++; }
  }
  document.addEventListener('DOMContentLoaded', () => {
    atur.grafis = atur.grafis || 'otomatis';
    const NAMA = { otomatis: 'OTOMATIS', tajam: 'TAJAM', hemat: 'HEMAT' }, urut = ['otomatis', 'tajam', 'hemat'];
    const terapkan = () => pakai(atur.grafis === 'hemat' ? 2 : 0);
    const isi = TAB_MENU.atur.isi;
    TAB_MENU.atur.isi = w => {
      isi(w);
      const baris = elemen('div', 'mu-atur', null, elemen('span', '', '📱 Ketajaman gambar (HEMAT paling ringan)'), tombolMenu(NAMA[atur.grafis], () => { atur.grafis = urut[(urut.indexOf(atur.grafis) + 1) % 3]; terapkan(); segarkanMenu(); }, atur.grafis === 'otomatis' ? '' : 'coklat'));
      w.insertBefore(baris, w.children[3] || null);
    };
    terapkan();
    requestAnimationFrame(ukur);
  });
})();
