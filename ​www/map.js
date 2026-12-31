const TILE = 48;
const MAP_W = 24;
const MAP_H = 16;
const DAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

const CROPS_DB = {
  bayam: { name: 'Bayam Kampung', seedPrice: 5000, sellPrice: 16000, days: 2, sprite: 'crop_bayam' },
  cabai: { name: 'Cabai Rawit', seedPrice: 10000, sellPrice: 28000, days: 3, sprite: 'crop_cabai' },
  jagung: { name: 'Jagung Manis', seedPrice: 15000, sellPrice: 42000, days: 4, sprite: 'crop_jagung' }
};

// Kode Tile: 0=Rumput, 1=Kebun, 2=Jalan Tanah, 3=Sungai, 4=Gubuk, 5=Setor, 6=Warung, 7=Papan Kerja, 8=Pohon, 9=Jembatan
const mapGrid = [
  [3,3,3,8,0,0,0,0,0,8,0,2,2,0,8,0,0,0,8,0,0,0,8,0],
  [3,3,0,0,4,4,4,0,5,0,0,2,2,0,6,6,6,0,0,7,7,0,0,0],
  [3,3,0,0,4,4,4,0,0,0,0,2,2,0,6,6,6,0,0,7,7,0,0,0],
  [3,3,0,0,0,0,0,0,0,0,0,2,2,0,0,0,0,0,0,0,0,0,0,8],
  [3,3,0,0,0,0,0,0,0,0,0,2,2,2,2,2,2,2,2,2,2,2,2,2],
  [3,3,0,0,0,0,0,0,0,0,0,2,2,0,0,0,0,0,0,0,2,2,2,2],
  [3,3,0,1,1,1,1,1,1,0,0,2,2,0,0,0,0,0,0,0,2,0,8,0],
  [3,3,0,1,1,1,1,1,1,0,0,2,2,0,0,0,0,0,0,0,2,0,0,0],
  [3,3,0,1,1,1,1,1,1,0,0,2,2,0,0,0,0,0,0,0,2,0,0,0],
  [3,3,0,0,0,0,0,0,0,0,0,2,2,2,2,2,2,2,2,2,2,0,0,0],
  [3,3,0,0,0,0,0,0,0,8,0,2,2,0,0,0,0,0,0,0,0,0,0,0],
  [3,3,3,0,0,0,0,0,0,0,0,2,2,0,0,8,0,0,0,0,0,8,0,0],
  [3,3,3,3,9,9,0,0,0,0,0,2,2,0,0,0,0,0,0,0,0,0,0,0],
  [3,3,3,3,3,3,0,0,8,0,0,2,2,0,0,0,0,0,0,0,0,0,0,0],
  [3,3,3,3,3,3,3,0,0,0,0,2,2,0,0,0,0,8,0,0,0,0,0,0],
  [3,3,3,3,3,3,3,8,0,0,0,2,2,0,0,0,0,0,0,0,0,0,0,0]
];

function drawPortalSign(ctx, px, py, line1, line2, bgColor = '#78350f') {
  ctx.fillStyle = '#451a03';
  ctx.fillRect(px + 20, py + 24, 8, 22);
  ctx.fillStyle = bgColor;
  ctx.fillRect(px + 2, py + 6, 44, 22);
  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(px + 2, py + 6, 44, 22);
  ctx.fillStyle = '#fef3c7';
  ctx.font = 'bold 7px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(line1, px + 24, py + 15);
  ctx.fillText(line2, px + 24, py + 24);
}

function drawFarmHouse(ctx, px, py, w, h, isNight) {
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fillRect(px + 4, py + h - 4, w - 4, 8);
  ctx.fillStyle = '#9a5b25';
  ctx.fillRect(px + 6, py + 34, w - 12, h - 36);
  ctx.fillStyle = '#713f12';
  for (let y = py + 38; y < py + h - 2; y += 8) ctx.fillRect(px + 6, y, w - 12, 2);
  ctx.fillStyle = '#451a03';
  ctx.fillRect(px + 6, py + 34, 5, h - 36);
  ctx.fillRect(px + w - 11, py + 34, 5, h - 36);
  ctx.fillStyle = '#422006';
  ctx.fillRect(px + 24, py + 52, 24, 42);
  ctx.fillStyle = '#78350f';
  ctx.fillRect(px + 27, py + 55, 18, 39);
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(px + 40, py + 74, 3, 3);
  ctx.fillStyle = '#422006';
  ctx.fillRect(px + 66, py + 52, 34, 24);
  ctx.fillStyle = isNight ? '#fde047' : '#bae6fd';
  ctx.fillRect(px + 69, py + 55, 12, 18);
  ctx.fillRect(px + 85, py + 55, 12, 18);
  ctx.fillStyle = '#7c2d12';
  ctx.fillRect(px, py + 12, w, 26);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(px + 4, py + 6, w - 8, 28);
  ctx.fillStyle = '#d97706';
  for (let row = 0; row < 4; row++) {
    for (let col = 6; col < w - 12; col += 12) {
      ctx.fillRect(px + col + (row % 2) * 4, py + 8 + row * 6, 8, 4);
    }
  }
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(px + 8, py + 4, w - 16, 4);
  ctx.fillStyle = '#451a03';
  ctx.fillRect(px + 34, py + 36, 76, 13);
  ctx.fillStyle = '#fef3c7';
  ctx.font = 'bold 9px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('GUBUK KAKEK', px + 72, py + 45);
}

function drawWarungSari(ctx, px, py, w, h, isNight) {
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fillRect(px + 4, py + h - 4, w - 4, 8);
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(px + 6, py + 32, w - 12, h - 34);
  ctx.fillStyle = '#92400e';
  ctx.fillRect(px + 6, py + 62, w - 12, 32);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(px + 10, py + 58, w - 20, 6);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(px + 94, py + 46, 12, 12);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(px + 110, py + 48, 10, 10);
  const colors = ['#ef4444', '#facc15', '#22c55e', '#3b82f6', '#ec4899'];
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = colors[i];
    ctx.fillRect(px + 18 + i * 13, py + 40, 8, 11);
  }
  ctx.fillStyle = '#991b1b';
  ctx.fillRect(px + 2, py + 6, w - 4, 22);
  for (let x = px + 4; x < px + w - 8; x += 16) {
    ctx.fillStyle = ((x / 16) % 2 === 0) ? '#dc2626' : '#f8fafc';
    ctx.fillRect(x, py + 24, 16, 10);
  }
  ctx.fillStyle = '#1e3a8a';
  ctx.fillRect(px + 24, py + 10, 96, 13);
  ctx.fillStyle = '#fde047';
  ctx.font = 'bold 9px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('WARUNG POJOK', px + 72, py + 19);
  if (isNight) {
    ctx.fillStyle = 'rgba(253, 224, 71, 0.25)';
    ctx.beginPath();
    ctx.arc(px + 72, py + 48, 36, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawJobBoard(ctx, px, py) {
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.fillRect(px + 10, py + 76, 76, 8);
  ctx.fillStyle = '#451a03';
  ctx.fillRect(px + 18, py + 26, 8, 54);
  ctx.fillRect(px + 70, py + 26, 8, 54);
  ctx.fillStyle = '#92400e';
  ctx.fillRect(px + 10, py + 18, 76, 44);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(px + 14, py + 22, 68, 36);
  ctx.fillStyle = '#fffbeb';
  ctx.fillRect(px + 20, py + 27, 16, 20);
  ctx.fillRect(px + 42, py + 29, 16, 18);
  ctx.fillRect(px + 62, py + 26, 14, 21);
  ctx.fillStyle = '#451a03';
  ctx.fillRect(px + 20, py + 10, 56, 11);
  ctx.fillStyle = '#fde047';
  ctx.font = 'bold 8px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('PAPAN KERJA', px + 48, py + 18);
}

function renderWorld(ctx, camX, camY, farmPlots, isNight, waveTick) {
  for (let y = 0; y < MAP_H; y++) {
    for (let x = 0; x < MAP_W; x++) {
      const px = camX + x * TILE;
      const py = camY + y * TILE;
      const t = mapGrid[y][x];

      if (t === 3) {
        ctx.fillStyle = '#0ea5e9';
        ctx.fillRect(px, py, TILE, TILE);
        ctx.fillStyle = '#38bdf8';
        const shift = ((waveTick + x + y) % 4) * 10;
        ctx.fillRect(px + shift, py + 14, 14, 3);
        ctx.fillRect(px + ((shift + 20) % 36), py + 32, 12, 3);
        if (x + 1 < MAP_W && mapGrid[y][x + 1] !== 3) {
          ctx.fillStyle = '#bae6fd';
          ctx.fillRect(px + TILE - 5, py, 3, TILE);
          ctx.fillStyle = '#eab308';
          ctx.fillRect(px + TILE - 2, py, 2, TILE);
        }
      } else if (t === 9) {
        ctx.fillStyle = '#0ea5e9';
        ctx.fillRect(px, py, TILE, TILE);
        ctx.fillStyle = '#78350f';
        ctx.fillRect(px, py + 6, TILE, TILE - 12);
        ctx.fillStyle = '#b45309';
        for (let bx = px + 3; bx < px + TILE; bx += 9) ctx.fillRect(bx, py + 8, 6, TILE - 16);
      } else if (t === 2) {
        ctx.fillStyle = '#d99b52';
        ctx.fillRect(px, py, TILE, TILE);
        ctx.fillStyle = '#c2833c';
        ctx.fillRect(px + ((x * 13 + y * 7) % 32), py + ((x * 5 + y * 11) % 32), 5, 4);
        ctx.fillStyle = '#e6b273';
        ctx.fillRect(px + ((x * 19 + y * 3) % 34), py + ((x * 9 + y * 17) % 34), 4, 3);
      } else {
        ctx.fillStyle = '#58b957';
        ctx.fillRect(px, py, TILE, TILE);
        ctx.fillStyle = '#47a346';
        ctx.fillRect(px + 8, py + 10, 4, 3);
        ctx.fillRect(px + 30, py + 28, 4, 3);
        ctx.fillStyle = '#7cd47b';
        ctx.fillRect(px + 22, py + 12, 3, 2);

        if (t === 1) {
          ctx.fillStyle = '#854d0e';
          ctx.fillRect(px + 2, py + 2, TILE - 4, TILE - 4);
          const plot = farmPlots[`${x},${y}`];
          if (plot && plot.tilled) {
            ctx.fillStyle = plot.watered ? '#3b1d0a' : '#6f3b18';
            ctx.fillRect(px + 5, py + 5, TILE - 10, TILE - 10);
            ctx.fillStyle = plot.watered ? '#291205' : '#52290e';
            ctx.fillRect(px + 8, py + 12, TILE - 16, 3);
            ctx.fillRect(px + 8, py + 24, TILE - 16, 3);
            ctx.fillRect(px + 8, py + 36, TILE - 16, 3);

            if (plot.crop) {
              const info = CROPS_DB[plot.crop];
              const isReady = plot.age >= info.days;
              const spr = isReady ? SPRITES[info.sprite] : SPRITES.crop_sprout;
              ctx.drawImage(spr, px + 6, py + 4, 36, 36);
              if (isReady) {
                ctx.fillStyle = '#fef08a';
                ctx.fillRect(px + 34, py + 8 + (waveTick % 2) * 2, 4, 4);
              }
            }
          }
        }
      }
    }
  }

  for (let y = 0; y < MAP_H; y++) {
    for (let x = 0; x < MAP_W; x++) {
      const px = camX + x * TILE;
      const py = camY + y * TILE;
      const t = mapGrid[y][x];

      if (t === 8) {
        ctx.fillStyle = 'rgba(0,0,0,0.2)';
        ctx.beginPath();
        ctx.ellipse(px + 24, py + 42, 14, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.drawImage(SPRITES.tree, px, py - 8, 48, 52);
      }
      if (t === 5) {
        ctx.fillStyle = '#78350f';
        ctx.fillRect(px + 6, py + 14, TILE - 12, TILE - 16);
        ctx.fillStyle = '#d97706';
        ctx.fillRect(px + 8, py + 12, TILE - 16, 12);
        ctx.fillStyle = '#fef3c7';
        ctx.font = 'bold 8px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('SETOR', px + TILE / 2, py + 34);
      }
      if (t === 4 && x === 4 && y === 1) drawFarmHouse(ctx, px, py, TILE * 3, TILE * 2, isNight);
      if (t === 6 && x === 14 && y === 1) drawWarungSari(ctx, px, py, TILE * 3, TILE * 2, isNight);
      if (t === 7 && x === 19 && y === 1) drawJobBoard(ctx, px, py);
    }
  }

  // Papan Penunjuk Arah Antar-Wilayah Kota Batu
  drawPortalSign(ctx, camX + 10 * TILE, camY + 0 * TILE, '▲ SELECTA', 'COBAN RAIS', '#15803d');
  drawPortalSign(ctx, camX + 23 * TILE, camY + 3 * TILE, '▶ ALUN-ALUN', 'KOTA BATU', '#1d4ed8');
  drawPortalSign(ctx, camX + 10 * TILE, camY + 15 * TILE, '▼ JATIM PARK', '& BNS MALAM', '#7e22ce');
}
