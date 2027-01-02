// ==========================================
// MOBIL PAK HENDRA: parkir di halaman rumahnya, mundur keluar jam 07.45 menuju kantor, dan pulang jam 16.00
// Gambar dan cara geraknya ada di kendaraan.js.
// ==========================================
(function () {
  const SKALA = 0.8, PARKIR = { x: 1082, y: 1524, hx: 1, hy: 0 }, LAJU = { mundur: 42, maju: 92 };
  let keluarMundur, keluarMaju, masuk;
  const jalan = { tahap: 'parkir', p: 0, v: 0, a: 0, jauh: 0, z: { ...PARKIR }, tunggu: 0, henti: 0, sein: 0 };
  window.MOBIL_DESA = jalan;
  const diKantor = () => state.minutes >= 7.75 * 60 && state.minutes < 16 * 60;
  const J = () => KENDARAAN.JENIS.sedan;

  function siapkan() {
    keluarMundur = KENDARAAN.jalur([[1082, 1524], [906, 1518], [886, 1440]], 62);
    keluarMaju = KENDARAAN.jalur([[886, 1440], [892, 1700]], 20);
    masuk = KENDARAAN.jalur([[900, 1720], [896, 1518], [1082, 1524]], 62);
  }
  const jalurKini = () => ({ mundur: keluarMundur, maju: keluarMaju, masuk })[jalan.tahap];
  function mulai(tahap) { Object.assign(jalan, { tahap, p: 0, v: 0, a: 0, tunggu: 0, henti: tahap === 'mundur' ? 1.4 : 0.4 }); taruh(); }
  function taruh() {
    const R = jalurKini();
    if (!R) return;
    const z = R.di(Math.min(jalan.p, R.total - 0.1)), b = jalan.tahap === 'mundur' ? -1 : 1;
    jalan.z = { x: z.x, y: z.y, hx: z.dx * b, hy: z.dy * b, gx: z.dx, gy: z.dy };
  }
  function selesai() {
    if (jalan.tahap === 'mundur') return mulai('maju');
    if (jalan.tahap === 'maju') { jalan.tahap = 'pergi'; return; }
    Object.assign(jalan, { tahap: 'parkir', z: { ...PARKIR }, v: 0, a: 0, sein: 0 });
    // Pak Hendra turun dari mobil
    const n = state.npcs.hendra;
    if (n && n.map === 'kantor_hendra') { Object.assign(n, { map: 'desa_kakek', x: 22, y: 30 }); try { delete walkers.hendra; } catch (e) {} }
  }
  function gerak(dt) {
    if (jalan.tahap === 'parkir' && diKantor()) {
      const n = state.npcs.hendra;
      if (n && n.map === 'desa_kakek') { Object.assign(n, { map: 'kantor_hendra', x: -1, y: -1 }); try { delete walkers.hendra; } catch (e) {} }
      mulai('mundur');
    } else if (jalan.tahap === 'pergi' && !diKantor()) mulai('masuk');
    const R = jalurKini();
    if (!R) return;
    if ((jalan.henti -= dt) > 0) return;
    const A = jalan.tahap === 'mundur' ? 34 : J().gas, B = 95, z = jalan.z, sisa = R.total - jalan.p, lp = KENDARAAN.panjang('sedan', SKALA) / 2;
    // berhenti kalau Raka ada di arah gerak mobil
    let raka = false;
    for (let d = lp * 0.6; d < lp + 30 + jalan.v * 0.5 && !raka; d += 12) { const q = R.di(Math.min(jalan.p + d, R.total - 0.1)); raka = Math.hypot(visualPlayer.x * 48 + 24 - q.x, visualPlayer.y * 48 + 42 - q.y) < 30; }
    const ingin = Math.min(LAJU[jalan.tahap === 'mundur' ? 'mundur' : 'maju'], R.aman(jalan.p, B), jalan.tahap === 'maju' ? 999 : Math.sqrt(2 * 60 * Math.max(0, sisa)) + 4);
    const a = raka ? -260 : jalan.v > ingin ? -B : Math.min(A, (ingin - jalan.v) * 4);
    jalan.a += (a - jalan.a) * Math.min(1, dt * 7);
    jalan.v = Math.max(0, jalan.v + a * dt);
    jalan.rem = raka || a < -30;
    jalan.tunggu = raka && jalan.v < 4 ? jalan.tunggu + dt : 0;
    jalan.p += jalan.v * dt;
    jalan.jauh += jalan.v * dt * (jalan.tahap === 'mundur' ? -1 : 1);
    jalan.sein = jalan.tahap === 'mundur' ? 2 : jalan.tahap === 'masuk' && jalan.p < R.total - 120 ? 1 : 0;
    if (jalan.p >= R.total - 0.6) selesai(); else taruh();
  }

  document.addEventListener('DOMContentLoaded', () => {
    siapkan();
    const map = MAPS_REGISTRY.desa_kakek, aktorLama = map.actors, halangLama = map.halangi;
    let dulu = 0;
    map.actors = function (camX, camY, jeda) {
      const kini = performance.now(), lama = (kini - dulu) / 1000;
      dulu = kini;
      // baru masuk peta: mobil langsung di tempat yang sesuai jamnya
      if (lama > 1.5) { if (diKantor()) jalan.tahap = 'pergi'; else Object.assign(jalan, { tahap: 'parkir', z: { ...PARKIR }, v: 0, a: 0, sein: 0 }); }
      if (!jeda) gerak(Math.min(0.05, lama));
      const daftar = aktorLama ? aktorLama.call(map, camX, camY, jeda) : [];
      if (jalan.tahap === 'pergi') return daftar;
      const z = jalan.z, c = document.getElementById('gameCanvas').getContext('2d'), hidup = jalan.tahap !== 'parkir', malam = state.minutes >= 17.5 * 60 || state.minutes < 5.5 * 60;
      daftar.push({ x: z.x / 48 - 0.5, sisi: 60, y: z.y / 48 - 42 / 48, draw: () => KENDARAAN.gambar(c, camX + z.x, camY + z.y, { jenis: 'sedan', hx: z.hx, hy: z.hy, p: jalan.jauh, v: hidup ? jalan.v : 99, a: jalan.a, skala: SKALA, sein: hidup ? jalan.sein : 0, rem: hidup && jalan.rem, mundur: jalan.tahap === 'mundur', malam: hidup && malam }) });
      return daftar;
    };
    map.halangi = function (px, py) {
      if (halangLama && halangLama.call(map, px, py)) return true;
      if (!map.utama || jalan.tahap === 'pergi' || jalan.tunggu > 0.8) return false;
      const z = jalan.z, datar = Math.abs(z.hx) > Math.abs(z.hy);
      return Math.abs(px - z.x) < (datar ? 66 : 32) && py > z.y - (datar ? 17 : 34) && py < z.y + 2;
    };
  });
})();
