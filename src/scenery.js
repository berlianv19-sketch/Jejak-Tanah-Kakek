// ==========================================
// GRAFIK PIXEL ART DETAIL, DEKORASI, KERETA & PETA DUNIA
// ==========================================
(function () {
  // Gambar pada kanvas kecil (1 piksel = 2 piksel layar) lalu disimpan
  const cache = {};
  function pix(key, w, h, paint) {
    if (!cache[key]) {
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      const g = c.getContext('2d');
      const r = (color, x, y, rw = 1, rh = 1) => { g.fillStyle = color; g.fillRect(x, y, rw, rh); };
      let seed = [...key].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) % 2147483647, 7);
      const rnd = n => (seed = (seed * 48271) % 2147483647) % n;
      paint(r, rnd, g);
      cache[key] = c;
    }
    return cache[key];
  }
  const put = (ctx, img, x, y) => ctx.drawImage(img, x, y, img.width * 2, img.height * 2);
  const variant = (gx, gy) => Math.abs((gx * 7 + gy * 13 + gx * gy) % 6);

  GFX.drawGrassTile = (ctx, x, y, size, gx, gy) => {
    const v = variant(gx, gy);
    put(ctx, pix('grass' + v, 24, 24, (r, rnd) => {
      r('#5fae4a', 0, 0, 24, 24);
      for (let i = 0; i < 26; i++) r(['#56a043', '#6cbc53'][rnd(2)], rnd(23), rnd(23), 2, 1);
      for (let i = 0; i < 4; i++) { const a = 1 + rnd(20), b = 2 + rnd(19); r('#3f8535', a, b, 1, 2); r('#3f8535', a + 2, b, 1, 2); r('#86d266', a + 1, b - 1, 1, 2); }
      if (v === 2) for (let i = 0; i < 2; i++) { const a = 3 + rnd(16), b = 3 + rnd(16); r('#fff', a, b - 1, 1, 3); r('#fff', a - 1, b, 3, 1); r('#facc15', a, b); }
    }), x, y);
  };

  GFX.drawDirtPath = (ctx, x, y, size, gx, gy) => {
    put(ctx, pix('dirt' + variant(gx, gy), 24, 24, (r, rnd) => {
      r('#c99b62', 0, 0, 24, 24);
      for (let i = 0; i < 40; i++) r(['#bd8c54', '#d6ac72', '#c29259'][rnd(3)], rnd(23), rnd(23), 1 + rnd(2), 1);
      for (let i = 0; i < 3; i++) { const a = rnd(20), b = rnd(21); r('#9c734a', a, b + 1, 3, 1); r('#e3c394', a, b, 3, 1); }
    }), x, y);
  };

  // Batu jalan bersusun seperti trotoar kota
  GFX.drawCityPaving = (ctx, x, y, size, gx, gy) => {
    put(ctx, pix('pave' + variant(gx, gy), 24, 24, (r, rnd) => {
      r('#7d766e', 0, 0, 24, 24);
      for (let row = 0; row < 4; row++) {
        for (let bx = (row % 2) * -4; bx < 24; bx += 8) {
          r(['#b9ada0', '#ada194', '#c3b8aa'][rnd(3)], bx, row * 6, 7, 5);
          r('#d8cec0', bx, row * 6, 7, 1);
        }
      }
    }), x, y);
  };

  GFX.drawSoil = (ctx, x, y, gx, gy) => {
    put(ctx, pix('soil' + variant(gx, gy), 24, 24, (r, rnd) => {
      r('#6b4320', 1, 1, 22, 22); r('#9a6a36', 2, 2, 20, 20);
      for (let i = 0; i < 28; i++) r(['#8a5c2d', '#ab7b43'][rnd(2)], 2 + rnd(19), 2 + rnd(19), 2, 1);
    }), x, y);
  };

  GFX.drawWater = (ctx, x, y, gx, gy, tick) => {
    const f = (tick + gx + gy * 2) % 4;
    put(ctx, pix('water' + f, 24, 24, r => {
      r('#2f8fd0', 0, 0, 24, 24);
      [[2, 4], [14, 10], [6, 17], [17, 21]].forEach(([a, b], i) => {
        const s = (a + f * 2 + i) % 18;
        r('#7cc6ee', s, b, 5, 1); r('#1f72b0', s + 1, b + 1, 5, 1);
      });
    }), x, y);
  };

  function canopy(r, cx, cy, rad, rnd) {
    for (let y = -rad; y <= rad; y++) {
      for (let x = -rad; x <= rad; x++) {
        const d = x * x + y * y;
        if (d > rad * rad) continue;
        const light = x + y * 1.5 + rnd(5) - 2;
        r(d > (rad - 1) * (rad - 1) ? '#1f4a27' : light < -5 ? '#7cc953' : light < 3 ? '#4d9e3f' : '#327535', cx + x, cy + y);
      }
    }
  }
  SPRITES.tree = pix('tree', 24, 26, (r, rnd) => {
    r('#3f2a18', 9, 15, 6, 10); r('#7a5230', 10, 15, 3, 10); r('#3f2a18', 7, 24, 10, 2);
    canopy(r, 12, 10, 10, rnd);
  });

  function building(w, h, o) {
    const key = ['b', w, h, o.wallColor, o.roofColor, !!o.isNight].join('_');
    return pix(key, w + 4, h + 6, r => {
      const roofH = Math.round(h * 0.48), W = w + 4;
      r('rgba(20,15,10,.3)', 4, roofH + 4, W - 4, h - roofH + 2);
      // dinding
      r('#4a2e1b', 2, roofH, w, h - roofH + 6);
      r(o.wallColor, 3, roofH, w - 2, h - roofH + 4);
      r('rgba(0,0,0,.22)', 3, roofH, w - 2, 4);
      r('#8b8178', 2, h + 2, w, 4); r('#b3a99d', 2, h + 2, w, 1);
      // atap genteng
      r('#3b1a12', 0, 0, W, roofH + 1);
      r(o.roofColor, 1, 1, W - 2, roofH - 1);
      for (let y = 3; y < roofH - 1; y += 4) {
        r('rgba(0,0,0,.28)', 1, y + 2, W - 2, 1);
        for (let x = (y % 8 === 3 ? 2 : 4); x < W - 2; x += 4) r('rgba(0,0,0,.22)', x, y - 1, 1, 3);
        r('rgba(255,255,255,.16)', 1, y - 1, W - 2, 1);
      }
      r('rgba(255,255,255,.35)', 1, 1, W - 2, 2);
      // jendela & pot bunga
      if (w >= 60) [8, w - 16].forEach(wx => {
        const wy = roofH + 8;
        r('#4a2e1b', wx, wy, 12, 11);
        r(o.isNight ? '#fde68a' : '#8ed3f4', wx + 1, wy + 1, 10, 9);
        r('#4a2e1b', wx + 5, wy + 1, 1, 9);
        r('#fff', wx + 2, wy + 2, 2, 4);
        r('#7c4a24', wx - 1, wy + 11, 14, 3);
        for (let i = 0; i < 6; i++) r(['#ef4444', '#4d9e3f', '#f9a8d4'][i % 3], wx + i * 2, wy + 10, 2, 2);
      });
      // pintu
      const dx = Math.round(W / 2) - 8;
      r('#3f2412', dx, h - 14, 16, 18);
      r('#9a6236', dx + 2, h - 12, 12, 16);
      r('#7c4a24', dx + 7, h - 12, 2, 16);
      r('#fde047', dx + 11, h - 4, 2, 2);
    });
  }
  GFX.drawBuilding25D = function (ctx, x, y, w, h, opts = {}) {
    const o = Object.assign({ wallColor: '#e2d6c3', roofColor: '#b93829' }, opts);
    const bw = Math.round(w / 2), bh = Math.round(h / 2);
    put(ctx, building(bw, bh, o), x - 4, y - 6);
    if (o.signText) {
      ctx.font = 'bold 9px monospace';
      ctx.textAlign = 'center';
      const sw = ctx.measureText(o.signText).width + 12;
      const sy = y + Math.round(h * 0.34);
      ctx.fillStyle = '#4a2e1b';
      ctx.fillRect(x + w / 2 - sw / 2 - 2, sy - 2, sw + 4, 17);
      ctx.fillStyle = '#fff3d6';
      ctx.fillRect(x + w / 2 - sw / 2, sy, sw, 13);
      ctx.fillStyle = o.signColor || '#991b1b';
      ctx.fillText(o.signText, x + w / 2, sy + 10);
    }
    if (o.showEntranceMarker) this.drawEntranceMarker(ctx, x + w / 2, y + h - 30);
  };
})();
