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

  // ---------- Dekorasi (menghalangi jalan) ----------
  const PROPS = {
    lamp: () => pix('lamp', 24, 40, r => {
      r('rgba(0,0,0,.25)', 6, 37, 12, 3); r('#1f2937', 9, 35, 6, 3); r('#374151', 11, 10, 2, 26);
      r('#1f2937', 7, 2, 10, 9); r('#fde68a', 9, 4, 6, 5); r('#1f2937', 9, 0, 6, 2);
    }),
    bench: () => pix('bench', 24, 24, r => {
      r('rgba(0,0,0,.25)', 2, 19, 21, 3);
      r('#3f2412', 3, 14, 2, 6); r('#3f2412', 19, 14, 2, 6);
      [7, 10, 14].forEach(y => { r('#a8703c', 1, y, 22, 3); r('#d09a62', 1, y, 22, 1); });
    }),
    flower: () => pix('flower', 24, 24, (r, rnd) => {
      r('#6b665f', 1, 9, 22, 13); r('#c3b8aa', 2, 16, 20, 5); r('#5b3a1e', 3, 11, 18, 5);
      for (let i = 0; i < 16; i++) { const a = 3 + rnd(17), b = 6 + rnd(8); r('#3f8535', a, b + 2, 2, 2); r(['#ef4444', '#fde047', '#fff', '#f472b6'][rnd(4)], a, b, 2, 2); }
    }),
    bin: () => pix('bin', 24, 24, r => {
      r('rgba(0,0,0,.25)', 3, 20, 19, 3);
      [['#2563eb', 3], ['#eab308', 13]].forEach(([c, x]) => { r('#1f2937', x, 7, 9, 15); r(c, x + 1, 9, 7, 12); r('#d1d5db', x, 6, 9, 3); });
    })
  };
  const DECOR = {
    desa_kakek: [['lamp', 10, 3], ['lamp', 13, 8], ['bench', 14, 6], ['flower', 8, 3], ['flower', 9, 3], ['flower', 17, 6], ['flower', 18, 6], ['bin', 19, 3]],
    alun_alun_batu: [['lamp', 2, 9], ['lamp', 8, 9], ['lamp', 15, 9], ['lamp', 21, 9], ['bench', 5, 9], ['bench', 18, 9], ['bin', 12, 9],
      ['flower', 8, 3], ['flower', 9, 3], ['flower', 10, 3], ['flower', 11, 3], ['flower', 12, 3], ['flower', 13, 3]],
    jatim_park_bns: [['lamp', 10, 4], ['lamp', 13, 4], ['lamp', 10, 8], ['lamp', 13, 8], ['bench', 6, 7], ['flower', 18, 7], ['flower', 19, 7], ['bin', 7, 4]],
    selecta_coban: [['bench', 9, 7], ['lamp', 10, 10], ['flower', 14, 10], ['flower', 17, 10], ['bin', 10, 4]]
  };
  window.isDecorAt = (map, x, y) => (DECOR[map] || []).some(d => d[1] === x && d[2] === y);

  // ---------- Stasiun & kereta di Alun-Alun ----------
  function drawStation(ctx, camX, camY) {
    const top = camY + 14 * TILE;
    for (let x = 0; x < 24; x++) {
      const px = camX + x * TILE;
      put(ctx, pix('rail', 24, 48, (r, rnd) => {
        r('#6f665c', 0, 0, 24, 48);
        for (let i = 0; i < 90; i++) r(['#857b70', '#5a5249'][rnd(2)], rnd(23), rnd(47), 2, 1);
        for (let x2 = 1; x2 < 24; x2 += 8) r('#4a3120', x2, 16, 4, 26);
        [20, 36].forEach(y => { r('#cbd5e1', 0, y, 24, 2); r('#475569', 0, y + 2, 24, 1); });
        r('#d6cfc2', 0, 0, 24, 5); r('#facc15', 0, 5, 24, 2);
      }), px, top);
    }
    const car = pix('car', 92, 34, r => {
      r('#1f2937', 1, 2, 90, 27); r('#e5e7eb', 2, 3, 88, 10); r('#ea580c', 2, 13, 88, 14); r('#fdba74', 2, 13, 88, 2);
      for (let x = 6; x < 84; x += 14) { r('#1f2937', x, 6, 11, 11); r('#8ed3f4', x + 1, 7, 9, 9); r('#fff', x + 2, 8, 2, 4); }
      r('#475569', 6, 0, 30, 3); r('#475569', 56, 0, 30, 3);
      [8, 20, 66, 78].forEach(x => { r('#111827', x, 27, 8, 7); r('#9ca3af', x + 3, 29, 2, 2); });
    });
    const offset = (Date.now() / 14) % (24 * TILE + 1400) - 700;
    for (let i = 0; i < 3; i++) put(ctx, car, camX + offset + i * 188, top + 18);
  }

  function wrap(id, after) {
    const map = MAPS_REGISTRY[id];
    if (!map) return;
    const base = map.render;
    map.render = (ctx, camX, camY, ...rest) => {
      base(ctx, camX, camY, ...rest);
      if (after) after(ctx, camX, camY);
      (DECOR[id] || []).forEach(([type, x, y]) => {
        const img = PROPS[type]();
        put(ctx, img, camX + x * TILE, camY + (y + 1) * TILE - img.height * 2);
      });
    };
  }
  wrap('desa_kakek');
  wrap('selecta_coban');
  wrap('jatim_park_bns');
  wrap('alun_alun_batu', drawStation);

  // ---------- Peta dunia & perjalanan cepat ----------
  const FARE = 5000;
  const PLACES = [
    { id: 'selecta_coban', name: 'Selecta & Coban Rais', x: 70, y: 40, spawn: [11, 13] },
    { id: 'desa_kakek', name: 'Desa Kakek', x: 150, y: 90, spawn: [11, 6] },
    { id: 'alun_alun_batu', name: 'Alun-Alun Batu', x: 265, y: 62, spawn: [3, 9] },
    { id: 'jatim_park_bns', name: 'Jatim Park & BNS', x: 210, y: 135, spawn: [11, 4] }
  ];
  const overlay = document.getElementById('worldmap');
  const board = document.getElementById('worldmap-canvas');
  if (!overlay || !board) return;

  function drawBoard() {
    const g = board.getContext('2d');
    g.imageSmoothingEnabled = false;
    g.drawImage(pix('world', 340, 170, (r, rnd, c) => {
      r('#6cb850', 0, 0, 340, 170);
      for (let i = 0; i < 900; i++) r(['#5da844', '#7cc85d'][rnd(2)], rnd(339), rnd(169), 2, 1);
      const line = (color, width, pts) => { c.strokeStyle = color; c.lineWidth = width; c.lineJoin = 'round'; c.beginPath(); pts.forEach(([a, b], i) => c[i ? 'lineTo' : 'moveTo'](a, b)); c.stroke(); };
      line('#d9c08a', 14, [[0, 135], [60, 115], [105, 150], [175, 170]]);
      line('#2f8fd0', 10, [[0, 135], [60, 115], [105, 150], [175, 170]]);
      c.fillStyle = '#2f8fd0'; c.beginPath(); c.ellipse(70, 148, 42, 15, 0, 0, 7); c.fill();
      [[20, 30], [40, 18], [300, 26], [322, 40]].forEach(([a, b]) => { for (let i = 0; i < 18; i++) r(i % 4 ? '#8a7a64' : '#fff', a - i, b + i, i * 2 + 1, 1); });
      const rail = [[70, 52], [105, 90], [150, 102], [210, 147], [265, 110], [265, 74], [150, 90]];
      line('#5b4a39', 5, rail); c.setLineDash([2, 3]); line('#e5e7eb', 2, rail); c.setLineDash([]);
      for (let i = 0; i < 70; i++) { const a = 5 + rnd(325), b = 5 + rnd(155); if (PLACES.some(p => Math.abs(p.x - a) < 34 && Math.abs(p.y - b) < 26)) continue; r('#1f4a27', a, b, 7, 6); r('#3f8f3a', a + 1, b, 5, 4); r('#5b3a1e', a + 3, b + 6, 2, 3); }
      PLACES.forEach((p, n) => {
        const roof = ['#2563eb', '#b91c1c', '#ea580c', '#7e22ce'][n];
        [[-16, 0], [2, -5]].forEach(([ox, oy]) => { r('#4a2e1b', p.x + ox, p.y + oy - 2, 15, 16); r('#f3e3c3', p.x + ox + 1, p.y + oy + 5, 13, 8); r(roof, p.x + ox - 1, p.y + oy - 2, 17, 7); r('#7c4a24', p.x + ox + 6, p.y + oy + 8, 4, 5); });
      });
    }), 0, 0, board.width, board.height);
    g.textAlign = 'center';
    g.font = 'bold 18px monospace';
    PLACES.forEach(p => {
      const here = state.currentMap === p.id || (p.id === 'desa_kakek' && state.currentMap === 'interior_kakek');
      const text = (here ? '📍 ' : '') + p.name;
      const w = g.measureText(text).width + 12;
      g.fillStyle = here ? '#fde047' : '#fff3d6';
      g.fillRect(p.x * 2 - w / 2, p.y * 2 + 30, w, 24);
      g.fillStyle = '#3b1d0a';
      g.fillText(text, p.x * 2, p.y * 2 + 48);
    });
  }

  const close = () => overlay.classList.add('hidden');
  document.getElementById('worldmap-close').onclick = close;
  document.getElementById('btn-map').onclick = () => {
    if (!document.getElementById('modal').classList.contains('hidden')) return;
    drawBoard();
    overlay.classList.remove('hidden');
  };
  board.onclick = e => {
    const box = board.getBoundingClientRect();
    const mx = (e.clientX - box.left) / box.width * 340, my = (e.clientY - box.top) / box.height * 170;
    const p = PLACES.find(q => Math.abs(q.x - mx) < 40 && Math.abs(q.y + 8 - my) < 28);
    if (!p) return;
    if (p.id === state.currentMap) return showToast('Raka sudah ada di sini.');
    if (state.money < FARE) return showToast('Ongkos kereta Rp 5.000 belum cukup. Jalan kaki saja!');
    state.money -= FARE;
    close();
    switchMap(p.id, p.spawn[0], p.spawn[1]);
    showToast(`Naik kereta ke ${p.name} (-Rp 5.000)`);
    advanceTime(30);
    saveGame();
  };
})();
