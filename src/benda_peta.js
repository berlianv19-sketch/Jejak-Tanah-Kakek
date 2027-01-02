// ==========================================
// BENDA TAMBAHAN DI PETA: bangunan desa, stan festival, dan hasil kisah warga. Gambarnya di aset_baru.js.
// BENDA_PETA.tambah(peta, { gb, x, y, s, ada, padat: [lebar, dalam], sapa, lampu: [dx, dy, jari], gambar })
// x, y: titik tengah bawah dalam petak (boleh pecahan)
// ==========================================
window.BENDA_PETA = (function () {
  const ISI = {}, malam = () => state.minutes >= 17.5 * 60 || state.minutes < 5.5 * 60;
  const hidup = id => (ISI[id] || []).filter(b => b.ada());
  function pasang(id) {
    const map = MAPS_REGISTRY[id], halang = map.halangi, aktor = map.actors, sapa = map.sapa;
    ISI[id] = [];
    map.halangi = function (px, py) {
      if (halang && halang.call(map, px, py)) return true;
      if (!map.utama) return false;
      for (const b of ISI[id]) if (b.padat && b.ada()) for (const [dx, lebar, dalam] of b.kotak) if (Math.abs(px - b.X - dx) < lebar / 2 && py > b.Y - dalam && py < b.Y + 2) return true;
      return false;
    };
    map.actors = function (camX, camY, jeda) {
      const d = aktor ? aktor.call(map, camX, camY, jeda) : [], c = document.getElementById('gameCanvas').getContext('2d');
      for (const b of hidup(id)) d.push({ y: b.Y / TILE - 42 / 48, draw() {
        const g = GB[b.gb], x = camX + b.X, y = camY + b.Y;
        if (g && (x + g.w < 0 || x - g.w > c.canvas.width / c.getTransform().a || y < 0)) return;
        // Raka di belakang bangunan: bangunannya dibuat tembus pandang
        const rx = visualPlayer.x * TILE + 24, ry = visualPlayer.y * TILE + 42, s = b.s || 1, tutup = g && g.h > 80 && !b.tetap && ry < b.Y - 6 && ry > b.Y - g.h * s + 26 && Math.abs(rx - b.X) < g.w * s / 2 - 8;
        b.buram = (b.buram == null ? 1 : b.buram) + ((tutup ? 0.5 : 1) - (b.buram == null ? 1 : b.buram)) * 0.15;
        c.save(); c.globalAlpha = b.buram;
        if (g) GB.gambar(c, b.gb, x, y, s);
        if (b.gambar) b.gambar(c, x, y, malam());
        c.restore();
      } });
      return d;
    };
    map.sapa = tepat => {
      const px = visualPlayer.x * TILE + 24, py = visualPlayer.y * TILE + 42, [fx, fy] = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[state.player.dir];
      // yang terdekat didahulukan; benda yang berganti tiap hari (biasa) mengalah pada benda penting
      const jarak = b => Math.hypot(Math.max(0, Math.abs(px - b.X) - (b.padat ? b.padat[0] / 2 : 0)), py - b.Y) + (b.biasa ? 12 : 0);
      const depan = getTargetTile();
      // petak: benda yang dipasang Raka, hanya disapa bila persis di petak depan (perkakas.js)
      const b = hidup(id).filter(b => b.sapa && (b.petak ? b.petak[0] === depan.x && b.petak[1] === depan.y : true) && Math.abs(px - b.X) < (b.padat ? b.padat[0] / 2 : 20) + 34 + (b.jangkau || 0) && Math.abs(py - b.Y + 4) < 62 + (b.jangkau || 0) && ((b.X - px) * fx + (b.Y - 20 - py) * fy > 0 || !tepat)).sort((a, b) => jarak(a) - jarak(b))[0];
      if (b) { playSfx('pop'); b.sapa(); return true; }
      return sapa ? sapa.call(map, tepat) : false;
    };
  }
  return {
    tambah(id, b) {
      if (!ISI[id]) pasang(id);
      b.ada = b.ada || (() => true); b.X = b.x * TILE; b.Y = b.y * TILE;
      b.kotak = b.padat ? b.kaki || [[0, b.padat[0], b.padat[1]]] : [];
      ISI[id].push(b);
      return b;
    },
    cahaya: () => (malam() ? hidup(state.currentMap).filter(b => b.lampu).map(b => [b.X + b.lampu[0], b.Y + b.lampu[1], b.lampu[2]]) : []),
    buang(id, b) { ISI[id] = (ISI[id] || []).filter(q => q !== b); },
    daftar: ISI
  };
})();
