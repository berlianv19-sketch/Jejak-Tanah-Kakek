// ==========================================
// WILAYAH 4: JATIM PARK & BATU NIGHT SPECTACULAR (2.5D)
// ==========================================
(function () {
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
        } else if (y >= 1 && y <= 10 && x >= 1 && x <= 22) {
          GFX.drawCityPaving(ctx, px, py, TILE, x, y);
        } else {
          GFX.drawGrassTile(ctx, px, py, TILE, x, y);
        }

        if (t === 8) {
          ctx.fillStyle = 'rgba(0,0,0,0.24)';
          ctx.beginPath();
          ctx.ellipse(px + 24, py + 42, 15, 5.5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.drawImage(SPRITES.tree, px, py - 8, 48, 52);
        }
      }
    }

    GFX.drawBuilding25D(ctx, camX + 2 * TILE, camY + 2 * TILE, TILE * 3, TILE * 2, {
      wallColor: '#fef08a',
      roofColor: '#dc2626',
      signText: 'JAWA TIMUR PARK 1',
      signColor: '#991b1b',
      showEntranceMarker: true,
      isNight
    });

    GFX.drawBuilding25D(ctx, camX + 16 * TILE, camY + 2 * TILE, TILE * 3, TILE * 2, {
      wallColor: '#ffedd5',
      roofColor: '#ea580c',
      signText: 'HOLLAND RESORT',
      signColor: '#9a3412',
      showEntranceMarker: false,
      isNight
    });

    GFX.drawBuilding25D(ctx, camX + 15 * TILE, camY + 8 * TILE, TILE * 4, TILE * 2, {
      wallColor: '#e9d5ff',
      roofColor: '#6b21a8',
      signText: 'BATU NIGHT SPECTACULAR',
      signColor: '#581c87',
      showEntranceMarker: true,
      isNight: true
    });

    const lamps = ['#fde047', '#f472b6', '#38bdf8', '#4ade80'];
    for (let i = 0; i < 9; i++) {
      ctx.fillStyle = lamps[(i + waveTick) % lamps.length];
      ctx.fillRect(camX + 15 * TILE + 12 + i * 20, camY + 8 * TILE + 30, 6, 6);
    }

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
