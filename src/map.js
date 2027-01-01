const TILE = 48;
const MAP_W = 24;
const MAP_H = 16;
const DAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

const CROPS_DB = {
  bayam: { name: 'Bayam Kampung', seedPrice: 5000, sellPrice: 16000, days: 2, sprite: 'crop_bayam' },
  cabai: { name: 'Cabai Rawit', seedPrice: 10000, sellPrice: 28000, days: 3, sprite: 'crop_cabai' },
  jagung: { name: 'Jagung Manis', seedPrice: 15000, sellPrice: 42000, days: 4, sprite: 'crop_jagung' },
  lobak: { name: 'Lobak Putih', seedPrice: 6000, sellPrice: 18000, days: 2, sprite: 'crop_bayam' },
  wortel: { name: 'Wortel Batu', seedPrice: 8000, sellPrice: 24000, days: 3, sprite: 'crop_bayam' },
  bit: { name: 'Bit Merah', seedPrice: 11000, sellPrice: 31000, days: 3, sprite: 'crop_bayam' },
  kubis: { name: 'Kubis Segar', seedPrice: 12000, sellPrice: 34000, days: 3, sprite: 'crop_bayam' },
  buncis: { name: 'Buncis Rambat', seedPrice: 13000, sellPrice: 37000, days: 4, sprite: 'crop_jagung' },
  tomat: { name: 'Tomat Merah', seedPrice: 14000, sellPrice: 40000, days: 4, sprite: 'crop_cabai' }
};

// Semua barang yang bisa disimpan & dijual
const ITEMS = {
  bayam: { name: 'Bayam', price: CROPS_DB.bayam.sellPrice },
  cabai: { name: 'Cabai', price: CROPS_DB.cabai.sellPrice },
  jagung: { name: 'Jagung', price: CROPS_DB.jagung.sellPrice },
  lobak: { name: 'Lobak', price: CROPS_DB.lobak.sellPrice },
  wortel: { name: 'Wortel', price: CROPS_DB.wortel.sellPrice },
  bit: { name: 'Bit', price: CROPS_DB.bit.sellPrice },
  kubis: { name: 'Kubis', price: CROPS_DB.kubis.sellPrice },
  buncis: { name: 'Buncis', price: CROPS_DB.buncis.sellPrice },
  tomat: { name: 'Tomat', price: CROPS_DB.tomat.sellPrice },
  apel: { name: 'Apel', price: 6000 }
};
const FISH_PRICE = 10000;
let APPLE_LIMIT = 5; // berubah saat Festival Petik Apel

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
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(px + 22, py + 42, 8, 5);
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

function drawJobBoard(ctx, px, py) {
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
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
  GFX.drawInteractPin(ctx, px + 48, py + 8);
}

function renderWorld(ctx, camX, camY, farmPlots, isNight, waveTick) {
  for (let y = 0; y < MAP_H; y++) {
    for (let x = 0; x < MAP_W; x++) {
      const px = camX + x * TILE;
      const py = camY + y * TILE;
      const t = mapGrid[y][x];

      if (t === 3) {
        GFX.drawWater(ctx, px, py, x, y, waveTick);
        if (x + 1 < MAP_W && mapGrid[y][x + 1] !== 3) {
          ctx.fillStyle = '#d9c08a';
          ctx.fillRect(px + TILE - 6, py, 6, TILE);
        }
      } else if (t === 9) {
        ctx.fillStyle = '#0ea5e9';
        ctx.fillRect(px, py, TILE, TILE);
        ctx.fillStyle = '#78350f';
        ctx.fillRect(px, py + 6, TILE, TILE - 12);
        ctx.fillStyle = '#b45309';
        for (let bx = px + 3; bx < px + TILE; bx += 9) ctx.fillRect(bx, py + 8, 6, TILE - 16);
      } else if (t === 2) {
        GFX.drawDirtPath(ctx, px, py, TILE, x, y);
      } else {
        GFX.drawGrassTile(ctx, px, py, TILE, x, y);

        if (t === 1) {
          GFX.drawSoil(ctx, px, py, x, y);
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
        ctx.fillStyle = 'rgba(0,0,0,0.24)';
        ctx.beginPath();
        ctx.ellipse(px + 24, py + 42, 15, 5.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.drawImage(SPRITES.tree, px, py - 8, 48, 52);
      }
      if (t === 5) {
        ctx.fillStyle = 'rgba(0,0,0,0.24)';
        ctx.fillRect(px + 8, py + 38, TILE - 12, 6);
        ctx.fillStyle = '#78350f';
        ctx.fillRect(px + 6, py + 14, TILE - 12, TILE - 16);
        ctx.fillStyle = '#d97706';
        ctx.fillRect(px + 8, py + 12, TILE - 16, 12);
        ctx.fillStyle = '#fef3c7';
        ctx.font = 'bold 8px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('SETOR', px + TILE / 2, py + 34);
        GFX.drawInteractPin(ctx, px + TILE / 2, py + 10);
      }
      if (t === 4 && x === 4 && y === 1) {
        GFX.drawBuilding25D(ctx, px, py, TILE * 3, TILE * 2, {
          wallColor: '#b07844',
          roofColor: '#9a3412',
          signText: 'GUBUK KAKEK',
          signColor: '#7c2d12',
          showEntranceMarker: true,
          isNight
        });
      }
      if (t === 6 && x === 14 && y === 1) {
        GFX.drawBuilding25D(ctx, px, py, TILE * 3, TILE * 2, {
          wallColor: '#fef3c7',
          roofColor: '#dc2626',
          signText: 'WARUNG POJOK',
          signColor: '#991b1b',
          showEntranceMarker: false,
          isNight
        });
        GFX.drawInteractPin(ctx, px + TILE * 1.5, py + 14);
        GFX.drawCafeSet(ctx, px + 26, py + TILE * 2 + 12, '#dc2626', '#991b1b');
      }
      if (t === 7 && x === 19 && y === 1) drawJobBoard(ctx, px, py);
    }
  }

  drawPortalSign(ctx, camX + 10 * TILE, camY + 0 * TILE, '▲ SELECTA', 'COBAN RAIS', '#15803d');
  drawPortalSign(ctx, camX + 23 * TILE, camY + 3 * TILE, '▶ ALUN-ALUN', 'KOTA BATU', '#1d4ed8');
  drawPortalSign(ctx, camX + 10 * TILE, camY + 15 * TILE, '▼ JATIM PARK', '& BNS MALAM', '#7e22ce');
}

// ==========================================
// INTERIOR GUBUK KAKEK (REFERENSI GAMBAR 1)
// ==========================================
const interiorGrid = [
  [8,8,8,8,8,8,8,8,8,8,8,8,8,8],
  [8,4,0,0,0,5,6,6,6,7,6,9,6,8],
  [8,4,0,0,0,5,1,1,1,1,1,1,1,8],
  [8,0,0,0,0,0,1,1,1,1,1,1,1,8],
  [8,0,0,0,0,0,1,1,1,1,1,1,1,8],
  [8,0,0,0,0,0,1,1,1,1,1,1,1,8],
  [8,0,2,0,0,0,1,1,1,1,1,1,1,8],
  [8,8,8,8,8,8,8,8,8,8,8,8,8,8]
];

function renderInteriorKakek(ctx, camX, camY, farmPlots, isNight, waveTick) {
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 14; x++) {
      const px = camX + x * TILE;
      const py = camY + y * TILE;
      const t = interiorGrid[y][x];

      if (t === 8) {
        ctx.fillStyle = x < 6 ? '#6f4e37' : '#9ca3af';
        ctx.fillRect(px, py, TILE, TILE);
        ctx.fillStyle = '#3f2a1d';
        ctx.fillRect(px, py + TILE - 4, TILE, 4);
      } else if (x < 6) {
        GFX.drawWoodFloor(ctx, px, py, TILE);
      } else {
        GFX.drawKitchenTile(ctx, px, py, TILE);
      }
    }
  }

  const winX = camX + 2 * TILE;
  const winY = camY + 8;
  ctx.fillStyle = '#451a03';
  ctx.fillRect(winX - 4, winY - 4, TILE * 2 + 8, 38);
  ctx.fillStyle = isNight ? '#1e293b' : '#bae6fd';
  ctx.fillRect(winX, winY, TILE * 2, 30);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(winX, winY, 12, 32);
  ctx.fillRect(winX + TILE * 2 - 12, winY, 12, 32);
  if (!isNight) GFX.drawWindowLight(ctx, winX + 10, winY + 30, TILE * 2 - 20, 120);

  const rugX = camX + 2 * TILE;
  const rugY = camY + 2 * TILE + 12;
  ctx.fillStyle = '#2dd4bf';
  ctx.fillRect(rugX, rugY, TILE * 3, TILE * 2);
  ctx.strokeStyle = '#0f766e';
  ctx.lineWidth = 3;
  ctx.strokeRect(rugX + 2, rugY + 2, TILE * 3 - 4, TILE * 2 - 4);
  ctx.fillStyle = '#fef9c3';
  for (let rx = rugX + 14; rx < rugX + TILE * 3 - 14; rx += 16) {
    for (let ry = rugY + 12; ry < rugY + TILE * 2 - 12; ry += 16) {
      ctx.fillRect(rx, ry, 8, 8);
    }
  }

  const bedX = camX + 1 * TILE + 4;
  const bedY = camY + 1 * TILE + 4;
  ctx.fillStyle = '#78350f';
  ctx.fillRect(bedX, bedY, TILE - 8, TILE * 2 - 8);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(bedX + 3, bedY + 22, TILE - 14, TILE * 2 - 29);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(bedX + 5, bedY + 6, TILE - 18, 14);
  GFX.drawInteractPin(ctx, bedX + 20, bedY + 2);

  const frX = camX + 5 * TILE + 4;
  const frY = camY + 1 * TILE - 8;
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(frX, frY, TILE - 8, TILE * 2 + 4);
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 2;
  ctx.strokeRect(frX, frY, TILE - 8, TILE * 2 + 4);
  ctx.fillStyle = '#475569';
  ctx.fillRect(frX, frY + 34, TILE - 8, 3);
  ctx.fillRect(frX + 6, frY + 14, 3, 12);
  ctx.fillRect(frX + 6, frY + 44, 3, 16);
  GFX.drawInteractPin(ctx, frX + 20, frY - 2);

  for (let kx = 6; kx <= 12; kx++) {
    const cx = camX + kx * TILE;
    const cy = camY + 1 * TILE;
    ctx.fillStyle = '#d6c39c';
    ctx.fillRect(cx, cy, TILE, TILE);
    ctx.strokeStyle = '#785a32';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(cx, cy, TILE, TILE);

    if (kx === 9) {
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(cx + 6, cy + 6, TILE - 12, 22);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(cx + 21, cy + 2, 6, 8);
      GFX.drawInteractPin(ctx, cx + 24, cy - 2);
    } else if (kx === 11) {
      ctx.fillStyle = '#334155';
      ctx.fillRect(cx + 4, cy + 4, TILE - 8, TILE - 8);
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(cx + 16, cy + 16, 6, 0, Math.PI * 2);
      ctx.arc(cx + 32, cy + 16, 6, 0, Math.PI * 2);
      ctx.fill();
      GFX.drawInteractPin(ctx, cx + 24, cy - 2);
    }
  }

  const matX = camX + 2 * TILE + 6;
  const matY = camY + 6 * TILE + 12;
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(matX, matY, TILE - 12, TILE - 16);
  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = 2;
  ctx.strokeRect(matX + 3, matY + 3, TILE - 18, TILE - 22);
  GFX.drawEntranceMarker(ctx, camX + 2 * TILE + 24, matY + 6);
}
