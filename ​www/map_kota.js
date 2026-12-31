// ==========================================
// WILAYAH 3: ALUN-ALUN KOTA WISATA BATU (2.5D)
// ==========================================
(function () {
  const gridKota = [
    [8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8],
    [8,0,0,0,6,6,6,0,0,0,0,0,0,0,0,6,6,6,0,0,0,0,0,8],
    [8,0,0,0,6,6,6,0,0,0,0,0,0,0,0,6,6,6,0,0,0,0,0,8],
    [8,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,8],
    [8,0,0,0,0,0,0,0,0,3,3,3,3,3,0,0,0,0,0,0,7,7,0,8],
    [2,2,2,2,2,2,2,0,0,3,3,3,3,3,0,0,0,0,0,0,7,7,0,8],
    [2,2,2,2,2,2,2,0,0,3,3,3,3,3,0,0,0,0,0,0,0,0,0,8],
    [8,0,0,0,0,0,0,0,0,3,3,3,3,3,0,0,0,0,0,0,0,0,0,8],
    [8,0,8,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,8,0,0,0,8],
    [8,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,8],
    [8,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,8],
    [8,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,8],
    [8,0,0,0,0,8,0,0,0,0,0,0,0,0,0,0,0,8,0,0,0,0,0,8],
    [8,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,8],
    [8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8],
    [8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8]
  ];

  function drawFerrisWheel(ctx, px, py, waveTick) {
    const cx = px + TILE * 2.5;
    const cy = py + TILE * 2;
    ctx.fillStyle = '#0ea5e9';
    ctx.fillRect(px + 8, py + 8, TILE * 5 - 16, TILE * 4 - 16);
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx - 34, py + TILE * 4 - 10);
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + 34, py + TILE * 4 - 10);
    ctx.stroke();

    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, 46, 0, Math.PI * 2);
    ctx.stroke();
    const colors = ['#ef4444', '#22c55e', '#3b82f6', '#f97316', '#ec4899', '#a855f7'];
    for (let i = 0; i < 6; i++) {
      const ang = (i * Math.PI / 3) + (waveTick * 0.15);
      const gx = cx + Math.cos(ang) * 46;
      const gy = cy + Math.sin(ang) * 46;
      ctx.fillStyle = colors[i];
      ctx.fillRect(gx - 6, gy - 6, 12, 12);
    }
    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(cx - 64, py + TILE * 4 - 18, 128, 14);
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 8px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('ALUN-ALUN KOTA BATU', cx, py + TILE * 4 - 8);
  }

  function renderKota(ctx, camX, camY, farmPlots, isNight, waveTick) {
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 24; x++) {
        const px = camX + x * TILE;
        const py = camY + y * TILE;
        const t = gridKota[y][x];

        if (t === 2) {
          ctx.fillStyle = '#334155';
          ctx.fillRect(px, py, TILE, TILE);
          if (y === 10 || y === 5) {
            ctx.fillStyle = '#f8fafc';
            ctx.fillRect(px + 10, py + TILE - 3, 24, 3);
          }
        } else {
          GFX.drawCityPaving(ctx, px, py, TILE, x, y);
        }

        if (t === 8) {
          ctx.fillStyle = 'rgba(0,0,0,0.24)';
          ctx.beginPath();
          ctx.ellipse(px + 24, py + 42, 15, 5.5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.drawImage(SPRITES.tree, px, py - 8, 48, 52);
        }
        if (t === 6 && x === 4 && y === 1) {
          GFX.drawBuilding25D(ctx, px, py, TILE * 3, TILE * 2, {
            wallColor: '#fef3c7',
            roofColor: '#dc2626',
            signText: 'KETAN LEGENDA',
            signColor: '#991b1b',
            showEntranceMarker: true,
            isNight
          });
          GFX.drawCafeSet(ctx, px + 24, py + TILE * 2 + 14, '#dc2626', '#991b1b');
          GFX.drawCafeSet(ctx, px + 118, py + TILE * 2 + 14, '#dc2626', '#991b1b');
        }
        if (t === 6 && x === 15 && y === 1) {
          GFX.drawBuilding25D(ctx, px, py, TILE * 3, TILE * 2, {
            wallColor: '#e0f2fe',
            roofColor: '#0284c7',
            signText: 'SUSU MURNI KUD',
            signColor: '#1e3a8a',
            showEntranceMarker: true,
            isNight
          });
          GFX.drawCafeSet(ctx, px + 24, py + TILE * 2 + 14, '#2563eb', '#1e3a8a');
        }
        if (t === 7 && x === 20 && y === 4) drawJobBoard(ctx, px, py);
      }
    }

    drawFerrisWheel(ctx, camX + 9 * TILE, camY + 4 * TILE, waveTick);
    drawPortalSign(ctx, camX + 0 * TILE, camY + 4 * TILE, '◀ PULANG KE', 'DESA KAKEK', '#78350f');
  }

  registerMap('alun_alun_batu', {
    title: 'Alun-Alun Kota Wisata Batu',
    width: 24,
    height: 16,
    grid: gridKota,
    solidTiles: [3, 6, 7, 8],
    render: renderKota,
    onStep(nx, ny) {
      if (nx === 0 && (ny === 5 || ny === 6)) {
        switchMap('desa_kakek', 22, 4);
        showToast('Kembali ke Desa Warisan Kakek.');
      }
    },
    onInteract(tile, x, y, gameState) {
      if (tile === 6) {
        openModal('Kuliner Alun-Alun Batu', 'Nikmati Ketan Legenda & Susu Murni hangat khas Kota Batu untuk memulihkan stamina penuh:', [
          {
            text: '🥛 Susu Murni & Ketan Bubuk (+80 ⚡ | Rp 15.000)',
            action: () => {
              if (gameState.money >= 15000) {
                gameState.money -= 15000;
                gameState.stamina = Math.min(gameState.maxStamina, gameState.stamina + 80);
                playSfx('pop');
                spawnFloatingText(gameState.player.x, gameState.player.y, '+80 ⚡', '#4ade80');
                showToast('Segar! Stamina Raka pulih +80!');
              } else showToast('Uang Raka tidak cukup!');
              document.getElementById('modal').classList.add('hidden');
            }
          }
        ], SPRITES.sari);
        return true;
      }
      if (tile === 7) {
        openModal('Bursa Kerja Kota Batu', 'Kerja paruh waktu di pusat wisata Alun-Alun Batu:', [
          {
            text: '🎡 Operator Wahana Alun-Alun (-35 ⚡, 3 Jam -> +Rp 55.000)',
            action: () => {
              if (gameState.stamina >= 35) {
                gameState.stamina -= 35;
                gameState.money += 55000;
                advanceTime(180);
                playSfx('coin');
                spawnFloatingText(gameState.player.x, gameState.player.y, '+Rp 55.000');
                showToast('Upah cair! Raka mendapat Rp 55.000!');
              } else showToast('Raka terlalu lelah untuk bekerja!');
              document.getElementById('modal').classList.add('hidden');
            }
          }
        ], SPRITES.budi);
        return true;
      }
      return false;
    }
  });
})();
