// ==========================================
// PEMBENTUK PIXEL ART & ENGINE GRAFIK 2.5D
// ==========================================
function bakeSprite(rows, palette) {
  const h = rows.length;
  const w = rows[0].length;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const ch = rows[y][x];
      if (palette[ch]) {
        g.fillStyle = palette[ch];
        g.fillRect(x, y, 1, 1);
      }
    }
  }
  return c;
}

const PAL = {
  K: '#231712', E: '#27272a', e: '#52525b',
  H: '#eab308', h: '#ca8a04', t: '#854d0e',
  S: '#f1c28b', s: '#d49a5a', W: '#ffffff',
  O: '#f97316', o: '#c2410c',
  A: '#94a3b8', a: '#64748b',
  D: '#334155', d: '#1e293b',
  N: '#78350f', n: '#451a03',
  P: '#f472b6', p: '#db2777', q: '#fbcfe8',
  G: '#16a34a', g: '#15803d', f: '#86efac',
  R: '#ef4444', r: '#b91c1c', Y: '#fde047',
  L: '#4ade80', l: '#166534',
  M: '#9a3412', m: '#7c2d12',
  C: '#38bdf8', c: '#0284c7', Z: '#cbd5e1'
};

// Toolkit Grafik 2.5D Referensi Citampi Stories
const GFX = {
  drawGrassTile(ctx, x, y, size, gx, gy) {
    const hash = ((gx * 374761393) ^ (gy * 668265263)) & 3;
    ctx.fillStyle = hash === 0 ? '#57b856' : hash === 1 ? '#5ec25d' : '#52b051';
    ctx.fillRect(x, y, size, size);
    ctx.fillStyle = '#469e45';
    ctx.fillRect(x + ((gx * 7 + gy * 3) % 34) + 4, y + ((gx * 5 + gy * 11) % 34) + 4, 4, 2);
    ctx.fillStyle = '#7ed97d';
    ctx.fillRect(x + ((gx * 13 + gy * 9) % 32) + 6, y + ((gx * 3 + gy * 7) % 32) + 6, 3, 2);
  },

  drawDirtPath(ctx, x, y, size, gx, gy) {
    ctx.fillStyle = '#d49a5a';
    ctx.fillRect(x, y, size, size);
    ctx.fillStyle = '#c48747';
    ctx.fillRect(x + ((gx * 11 + gy * 7) % 32) + 4, y + ((gx * 5 + gy * 13) % 32) + 4, 6, 4);
    ctx.fillStyle = '#e5b37a';
    ctx.fillRect(x + ((gx * 17 + gy * 3) % 34) + 4, y + ((gx * 9 + gy * 19) % 34) + 4, 4, 3);
  },

  drawWoodFloor(ctx, x, y, size) {
    ctx.fillStyle = '#7c5334';
    ctx.fillRect(x, y, size, size);
    const plankH = size / 4;
    for (let row = 0; row < 4; row++) {
      const py = y + row * plankH;
      ctx.fillStyle = row % 2 === 0 ? '#8c603e' : '#734b2e';
      ctx.fillRect(x, py, size, plankH - 1);
      ctx.fillStyle = '#4a2e1b';
      ctx.fillRect(x, py + plankH - 1, size, 1);
      const splitX = row % 2 === 0 ? x + size * 0.5 : x + size * 0.25;
      ctx.fillRect(splitX, py, 1, plankH);
      ctx.fillStyle = 'rgba(255, 224, 185, 0.14)';
      ctx.fillRect(x + 4, py + 2, size * 0.35, 1);
    }
  },

  drawKitchenTile(ctx, x, y, size) {
    ctx.fillStyle = '#d6ceb8';
    ctx.fillRect(x, y, size, size);
    ctx.fillStyle = '#b8ae94';
    ctx.fillRect(x + 2, y + 2, size - 4, size - 4);
    ctx.fillStyle = '#e6dec8';
    ctx.fillRect(x + 6, y + 6, size - 12, size - 12);
    ctx.fillStyle = '#8f8670';
    ctx.fillRect(x, y + size - 1, size, 1);
    ctx.fillRect(x + size - 1, y, 1, size);
  },

  drawCityPaving(ctx, x, y, size, gx, gy) {
    const hash = ((gx * 73856093) ^ (gy * 19349663)) & 3;
    const tones = ['#b59c84', '#a88e76', '#bfa68e', '#9e846c'];
    ctx.fillStyle = tones[hash];
    ctx.fillRect(x, y, size, size);
    ctx.fillStyle = 'rgba(62, 42, 28, 0.28)';
    ctx.fillRect(x, y + size / 2, size, 1);
    ctx.fillRect(x + size / 2, y, 1, size / 2);
    ctx.fillRect(x + size / 4, y + size / 2, 1, size / 2);
    ctx.fillStyle = 'rgba(255, 245, 230, 0.18)';
    ctx.fillRect(x + 3, y + 3, size / 2 - 5, 2);
  },

  drawWindowLight(ctx, winX, winY, winW, rayLength) {
    ctx.save();
    const grad = ctx.createLinearGradient(winX, winY, winX, winY + rayLength);
    grad.addColorStop(0, 'rgba(255, 252, 225, 0.36)');
    grad.addColorStop(1, 'rgba(255, 252, 225, 0.0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(winX, winY);
    ctx.lineTo(winX + winW, winY);
    ctx.lineTo(winX + winW + 16, winY + rayLength);
    ctx.lineTo(winX - 16, winY + rayLength);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  },

  drawCafeSet(ctx, cx, cy, canopyColor = '#dc2626', stripeColor = '#991b1b') {
    // Bayangan meja & payung
    ctx.fillStyle = 'rgba(20, 15, 10, 0.28)';
    ctx.beginPath();
    ctx.ellipse(cx + 4, cy + 16, 20, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    // Kursi kiri & kanan
    ctx.fillStyle = '#3f220f';
    ctx.fillRect(cx - 21, cy + 4, 8, 10);
    ctx.fillRect(cx + 13, cy + 4, 8, 10);
    // Meja bundar & tiang
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(cx - 10, cy + 6, 20, 6);
    ctx.fillStyle = '#475569';
    ctx.fillRect(cx - 2, cy - 8, 4, 22);
    // Payung besar 2.5D
    ctx.fillStyle = stripeColor;
    ctx.beginPath();
    ctx.ellipse(cx, cy - 10, 22, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = canopyColor;
    ctx.beginPath();
    ctx.ellipse(cx, cy - 13, 21, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.ellipse(cx - 5, cy - 15, 9, 3, 0, 0, Math.PI * 2);
    ctx.fill();
  },

  drawBuilding25D(ctx, x, y, w, h, opts = {}) {
    const wallColor = opts.wallColor || '#e2d6c3';
    const roofColor = opts.roofColor || '#b93829';
    const trimColor = opts.trimColor || '#4a2e1b';
    const roofH = Math.round(h * 0.34);

    // Bayangan jatuh 2.5D
    ctx.fillStyle = 'rgba(20, 15, 10, 0.28)';
    ctx.fillRect(x + 6, y + 8, w, h);

    // Dinding depan
    ctx.fillStyle = wallColor;
    ctx.fillRect(x, y + roofH, w, h - roofH);
    ctx.strokeStyle = trimColor;
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y + roofH, w, h - roofH);

    // Atap / Kanopi menjorok
    ctx.fillStyle = roofColor;
    ctx.fillRect(x - 3, y, w + 6, roofH);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.fillRect(x - 1, y + 2, w + 2, 4);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.26)';
    ctx.fillRect(x, y + roofH, w, 6);

    // Jendela kaca kiri & kanan dengan pantulan diagonal
    const winY = y + roofH + 12;
    if (w >= 120) {
      [x + 12, x + w - 36].forEach(wx => {
        ctx.fillStyle = '#334155';
        ctx.fillRect(wx, winY, 24, 22);
        ctx.fillStyle = opts.isNight ? '#fde047' : '#7dd3fc';
        ctx.fillRect(wx + 2, winY + 2, 20, 18);
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.fillRect(wx + 4, winY + 4, 6, 12);
      });
    }

    // Papan nama toko / gedung
    if (opts.signText) {
      const signW = Math.min(w - 14, opts.signText.length * 7 + 20);
      const signX = x + (w - signW) / 2;
      const signY = y + roofH - 9;
      ctx.fillStyle = '#fff5dc';
      ctx.fillRect(signX, signY, signW, 15);
      ctx.strokeStyle = trimColor;
      ctx.lineWidth = 2;
      ctx.strokeRect(signX, signY, signW, 15);
      ctx.fillStyle = opts.signColor || '#991b1b';
      ctx.font = 'bold 9px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(opts.signText, x + w / 2, signY + 11);
    }

    // Pintu masuk kaca
    const doorW = 28;
    const doorH = 34;
    const doorX = x + (w - doorW) / 2;
    const doorY = y + h - doorH;
    ctx.fillStyle = '#27272a';
    ctx.fillRect(doorX, doorY, doorW, doorH);
    ctx.fillStyle = opts.isNight ? '#fef08a' : '#38bdf8';
    ctx.fillRect(doorX + 3, doorY + 3, doorW - 6, doorH - 3);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.beginPath();
    ctx.moveTo(doorX + 5, doorY + 5);
    ctx.lineTo(doorX + 13, doorY + 5);
    ctx.lineTo(doorX + 5, doorY + 18);
    ctx.fill();

    if (opts.showEntranceMarker) {
      this.drawEntranceMarker(ctx, x + w / 2, doorY - 4);
    }
  },

  drawEntranceMarker(ctx, centerX, bottomY) {
    const bob = Math.sin(Date.now() / 220) * 2.5;
    const y = bottomY + bob;
    ctx.fillStyle = '#18181b';
    ctx.fillRect(centerX - 11, y - 22, 22, 11);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('IN', centerX, y - 13);

    ctx.beginPath();
    ctx.moveTo(centerX - 7, y - 10);
    ctx.lineTo(centerX + 7, y - 10);
    ctx.lineTo(centerX, y - 2);
    ctx.closePath();
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#18181b';
    ctx.stroke();
  },

  drawInteractPin(ctx, centerX, bottomY) {
    const bob = Math.sin(Date.now() / 240) * 2;
    const y = bottomY + bob;
    ctx.beginPath();
    ctx.moveTo(centerX - 5, y - 7);
    ctx.lineTo(centerX + 5, y - 7);
    ctx.lineTo(centerX, y);
    ctx.closePath();
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#18181b';
    ctx.stroke();
  }
};

const SPRITES = {
  // Chibi Neng Sari (16x20 proporsi Citampi baru)
  sari: bakeSprite([
    '.....KKKKKK.....','....KPPPPPPK....','...KPqqPPPPPK...','..KPSSSSSSSSPK..',
    '..KPSWKKSSWKKK..','..KPSSSSSSSSPK..','..KPSSsPPssssK..','...KPPPPPPPPK...',
    '....KKKKKKKK....','...KppppppppK...','..KSpWWWWWWpSK..','..KSpWWWWWWpSK..',
    '..KSKppppppKSK..','...KKppppppKK...','....KppppppK....','....KppppppK....',
    '.....KK..KK.....','.....nn..nn.....','....Knn..nnK....','....KKKKKKKK....'
  ], PAL),

  // Chibi Kang Budi (16x20 proporsi Citampi baru)
  budi: bakeSprite([
    '....KKKKKKKK....','...KAAAAAAAAK...','..KAaaAAAAAAAK..','..KASSSSSSSSAK..',
    '..KAKWSSSSWKSK..','..KASSSSSSSSAK..','...KASsssssAK...','....KKKKKKKK....',
    '..KOOOOOOOOOOK..','.KSOOGGGGGGOOOSK','.KSOOGgGGgGOOOSK','.KSKOGGGGGGOOKSK',
    '..KKDDDDDDDDKK..','...KDDDDDDDDK...','...KDDK..KDDK...','...KDDK..KDDK...',
    '....KK....KK....','....nn....nn....','...Knn....nnK...','...KKKKKKKKKK...'
  ], PAL),

  // Pohon Rindang 2.5D dengan highlight daun atas
  tree: bakeSprite([
    '.....KKKKKK.....','...KKfLLLLfKK...','..KfLLLLLLLLfK..','.KfLLLLLLLLLLfK.',
    '.KLLLLlLLlLLLLK.','.KLlLLLLLLLLlLK.','..KllLLLLLLllK..','...KKllllllKK...',
    '.....KKMMKK.....','......KMMK......','......KMmK......','......KMMK......',
    '......KMmK......','.....KMMMMK.....','....KmmMMmmK....','....KKKKKKKK....'
  ], PAL),

  crop_sprout: bakeSprite([
    '................','................','................','................',
    '................','................','................','......LL.LL.....',
    '.....LLLLLLL....','......lLLLl.....','.......ll.......','.......ll.......',
    '................','................','................','................'
  ], PAL),
  crop_bayam: bakeSprite([
    '................','................','....LL....LL....','...LLLL..LLLL...',
    '..LLLLLLLLLLLL..','..lLLLLLLLLLLl..','...lLLlLLlLLl...','....llLLLLll....',
    '.....lLLLLl.....','......llll......','.......ll.......','................',
    '................','................','................','................'
  ], PAL),
  crop_cabai: bakeSprite([
    '................','......llll......','....llllllll....','...lLLlLLlLLl...',
    '..lLRRlLLlRRll..','..lLRRlLLlRRll..','...llRllllRll...','....llLLLLll....',
    '.....lLRRl......','......llR.......','.......ll.......','................',
    '................','................','................','................'
  ], PAL),
  crop_jagung: bakeSprite([
    '.......LL.......','......LLLL......','.....lYYYYl.....','....LlYYYYlL....',
    '...LLlYYYYlLL...','...LLlYYYYlLL...','....LlYYYYlL....','.....llllll.....',
    '....LLlLLlLL....','.....llLLll.....','.......ll.......','.......ll.......',
    '................','................','................','................'
  ], PAL),
  tool_hoe: bakeSprite([
    '..........ZZZZ..','.........ZZZZZ..','........ZZZ..Z..','.......MM.......',
    '......MM........','.....MM.........','....MM..........','...MM...........',
    '..MM............','.MM.............','................','................',
    '................','................','................','................'
  ], PAL),
  tool_water: bakeSprite([
    '................','......KKKK......','.....KCCCCK.....','....KCccccCK....',
    '...KCccccccCK...','..CCccccccccCK..','.CC.KccccccCK...','....KccccccCK...',
    '.....KKKKKKK....','................','................','................',
    '................','................','................','................'
  ], PAL),
  tool_seed: bakeSprite([
    '................','....KKKKKKKK....','...KYYYYYYYYK...','...KYllllllYK...',
    '...KYlLLLLlYK...','...KYlLLLLlYK...','...KYllllllYK...','...KYYYYYYYYK...',
    '....KKKKKKKK....','................','................','................',
    '................','................','................','................'
  ], PAL),
  tool_hand: bakeSprite([
    '................','.....SS..SS.....','....SSSSSSSS....','....SSSSSSSS....',
    '...SSSSSSSSSS...','....SSSSSSSS....','.....SSSSSS.....','......ssss......',
    '................','................','................','................',
    '................','................','................','................'
  ], PAL)
};
