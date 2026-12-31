// ==========================================
// WILAYAH 4: JATIM PARK & BATU NIGHT SPECTACULAR
// ==========================================
(function () {
  // 0=Taman Hijau, 2=Jalan Aspal Wisata, 4=Holland Resort, 6=Gerbang Jatim Park & BNS, 8=Pohon Palem/Hias
  const gridWisata = [
    [8,8,8,8,8,8,8,8,8,8,0,2,2,0,8,8,8,8,8,8,8,8,8,8],
    [8,0,0,0,0,0,0,0,0,0,0,2,2,0,0,0,0,0,0,0,0,0,0,8],
    [8,0,6,6,6,0,0,0,0,0,0,2,2,0,0,0,4,4,4,0,0,0,0,8],
    [8,0,6,6,6,0,0,0,0,0,0,2,2,0,0,0,4,4,4,0,0,0,0,8],
    [8,0,0,0,0,0,0,0,0,0,0,2,2,0,0,0,0,0,0,0,0,0,0,8],
    [8,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,8],
    [8,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,8],
    [8,0,0,0,0,0,0,0,0,0,0,2,2,0,0,0,0,0,0,0,0,0,0,8],
    [8,0,0,0,0,0,0,0,0,0,0,2,2,0,0,6,6,6,6,0,0,0,0,8],
    [8,0,8,0,0,0,0,8,0,0,0,2,2,0,0,6,6,6,6,0,0,8,0,8],
    [8,0,0,0,0,0,0,0,0,0,0,2,2,0,0,0,0,0,0,0,0,0,0,8],
    [8,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,8],
    [8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8],
    [8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8],
    [8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8],
    [8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8]
  ];

  function drawLandmarkBanner(ctx, px, py, w, h, title, color1, color2, isNight, waveTick) {
    ctx.fillStyle = color1;
    ctx.fillRect(px + 4, py + 12, w - 8, h - 14);
    ctx.fillStyle = color2;
    ctx.fillRect(px, py + 4, w, 20);
    if (isNight) {
      const lamps = ['#fde047', '#f472b6', '#38bdf8', '#4ade80'];
      for (let i = 0; i < w - 16; i += 16) {
        ctx.fillStyle = lamps[(i / 16 + waveTick) % lamps.length];
        ctx.fillRect(px + 8 + i, py + 26, 6, 6);
      }
    }
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(px + 10, py + 8, w - 20, 12);
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 8px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(title, px + w / 2, py + 17);
  }

  function renderWisata(ctx, camX, camY, farmPlots, isNight, waveTick) {
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 24; x++) {
        const px = camX + x * TILE;
        const py = camY + y * TILE;
        const t = gridWisata[y][x];

        if (t === 2) {
          ctx.fillStyle = '#334155';
          ctx.fillRect(px, py, TILE, TILE);
          if (y === 5) {
            ctx.fillStyle = '#facc15';
            ctx.fillRect(px + 12, py + TILE - 3, 20, 3);
          }
        } else {
          ctx.fillStyle = '#4ade80';
          ctx.fillRect(px, py, TILE, TILE);
          ctx.fillStyle = '#22c55e';
          ctx.fillRect(px + 10, py + 12, 5, 5);
        }

        if (t === 8) ctx.drawImage(SPRITES.tree, px, py - 8, 48, 52);
      }
    }

    drawLandmarkBanner(ctx, camX + 2 * TILE, camY + 2 * TILE, TILE * 3, TILE * 2, 'JAWA TIMUR PARK 1', '#dc2626', '#facc15', isNight, waveTick);
    drawLandmarkBanner(ctx, camX + 16 * TILE, camY + 2 * TILE, TILE * 3, TILE * 2, 'HOLLAND RESORT', '#ea580c', '#bae6fd', isNight, waveTick);
    drawLandmarkBanner(ctx, camX + 15 * TILE, camY + 8 * TILE, TILE * 4, TILE * 2, 'BATU NIGHT SPECTACULAR', '#581c87', '#ec4899', true, waveTick);

    drawPortalSign(ctx, camX + 10 * TILE, camY + 0 * TILE, '▲ PULANG KE', 'DESA KAKEK', '#78350f');
  }

  registerMap('jatim_park_bns', {
    title: 'Jatim Park & Wisata BNS',
    width: 24,
    height: 16,
    grid: gridWisata,
    solidTiles: [4, 6, 8],
    render: renderWisata,
    onStep(nx, ny) {
      if (ny === 0 && (nx === 11 || nx === 12)) {
        switchMap('desa_kakek', nx, 14);
        showToast('Kembali ke Desa Warisan Kakek.');
      }
    },
    onInteract(tile, x, y, gameState) {
      if (tile === 6) {
        openModal('Wahana Jatim Park & BNS', 'Bekerja sebagai kru wahana wisata atau menikmati lampu lampion malam:', [
          {
            text: '🎠 Jaga Tiket & Wahana Wisata (-30 ⚡, 2 Jam -> +Rp 45.000)',
            action: () => {
              if (gameState.stamina >= 30) {
                gameState.stamina -= 30;
                gameState.money += 45000;
                advanceTime(120);
                playSfx('coin');
                spawnFloatingText(gameState.player.x, gameState.player.y, '+Rp 45.000');
                showToast('Gaji kru wisata cair +Rp 45.000!');
              } else showToast('Raka terlalu lelah!');
              document.getElementById('modal').classList.add('hidden');
            }
          }
        ], SPRITES.raka_portrait);
        return true;
      }
      return false;
    }
  });
})();
