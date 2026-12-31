// ==========================================
// WILAYAH 2: TAMAN SELECTA & COBAN RAIS
// ==========================================
(function () {
  // 0=Rumput Gunung, 1=Kebun Apel Selecta, 2=Jalan Setapak, 3=Sungai/Kolam Air Terjun, 8=Pohon Pinus, 9=Jembatan Kayu
  const gridUtara = [
    [8,8,8,3,3,3,3,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8],
    [8,8,3,3,3,3,3,3,0,0,8,0,0,0,1,1,1,1,0,0,8,0,0,8],
    [8,3,3,3,3,3,3,3,0,0,0,0,0,0,1,1,1,1,0,0,0,0,0,8],
    [8,3,3,3,3,3,3,0,0,0,0,2,2,2,2,2,2,2,2,0,0,8,0,8],
    [8,3,3,3,3,0,0,0,0,0,0,2,2,0,0,0,0,0,2,0,0,0,0,8],
    [8,3,3,3,0,0,0,0,0,0,0,2,2,0,1,1,1,1,2,0,0,0,0,8],
    [8,3,3,0,0,0,0,2,2,2,2,2,2,0,1,1,1,1,2,0,0,8,0,8],
    [8,3,3,0,0,0,0,2,0,0,0,2,2,0,0,0,0,0,0,0,0,0,0,8],
    [8,3,3,3,0,0,0,2,0,8,0,2,2,0,0,0,0,0,0,8,0,0,0,8],
    [8,8,3,3,3,9,9,2,2,2,2,2,2,2,2,2,2,0,0,0,0,0,0,8],
    [8,8,3,3,3,0,0,0,0,0,0,2,2,0,0,8,0,0,0,0,0,0,0,8],
    [8,0,3,3,0,0,0,8,0,0,0,2,2,0,0,0,0,0,0,0,8,0,0,8],
    [8,0,3,3,0,0,0,0,0,0,0,2,2,0,0,0,0,0,0,0,0,0,0,8],
    [8,0,0,0,0,8,0,0,0,0,0,2,2,0,0,0,8,0,0,0,0,0,0,8],
    [8,0,0,0,0,0,0,0,0,0,0,2,2,0,0,0,0,0,0,0,0,8,0,8],
    [8,8,8,8,8,8,8,8,8,8,0,2,2,0,8,8,8,8,8,8,8,8,8,8]
  ];

  function drawWaterfall(ctx, px, py, waveTick) {
    // Tebing Batu Coban Rais
    ctx.fillStyle = '#475569';
    ctx.fillRect(px, py, TILE * 4, TILE * 3);
    ctx.fillStyle = '#334155';
    ctx.fillRect(px + 8, py + 10, TILE * 4 - 16, TILE * 3 - 12);
    // Aliran Air Terjun Deras
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(px + 34, py + 6, TILE * 2 + 24, TILE * 3 - 6);
    ctx.fillStyle = '#38bdf8';
    const offset = (waveTick % 3) * 14;
    for (let y = py + 10 + offset; y < py + TILE * 3 - 10; y += 34) {
      ctx.fillRect(px + 42, y, 22, 14);
      ctx.fillRect(px + 84, y + 8, 26, 14);
    }
    // Buih Putih di Dasar
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(px + 24, py + TILE * 3 - 12, TILE * 3, 12);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(px + 38, py + 4, 116, 13);
    ctx.fillStyle = '#7dd3fc';
    ctx.font = 'bold 8px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('AIR TERJUN COBAN RAIS', px + 96, py + 13);
  }

  function renderUtara(ctx, camX, camY, farmPlots, isNight, waveTick) {
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 24; x++) {
        const px = camX + x * TILE;
        const py = camY + y * TILE;
        const t = gridUtara[y][x];

        if (t === 3) {
          ctx.fillStyle = '#0284c7';
          ctx.fillRect(px, py, TILE, TILE);
          ctx.fillStyle = '#7dd3fc';
          ctx.fillRect(px + ((waveTick + x) % 3) * 12, py + 18, 16, 3);
        } else if (t === 9) {
          ctx.fillStyle = '#0284c7';
          ctx.fillRect(px, py, TILE, TILE);
          ctx.fillStyle = '#78350f';
          ctx.fillRect(px, py + 6, TILE, TILE - 12);
        } else if (t === 2) {
          ctx.fillStyle = '#c2833c';
          ctx.fillRect(px, py, TILE, TILE);
          ctx.fillStyle = '#92400e';
          ctx.fillRect(px + 10, py + 14, 6, 4);
        } else {
          ctx.fillStyle = '#3f9b42';
          ctx.fillRect(px, py, TILE, TILE);
          if (t === 1) {
            // Kebun Bunga & Apel Selecta
            ctx.fillStyle = '#166534';
            ctx.fillRect(px + 4, py + 4, TILE - 8, TILE - 8);
            ctx.fillStyle = '#ef4444';
            ctx.fillRect(px + 12, py + 12, 7, 7);
            ctx.fillRect(px + 28, py + 24, 7, 7);
            ctx.fillStyle = '#facc15';
            ctx.fillRect(px + 26, py + 10, 6, 6);
          }
        }
      }
    }

    drawWaterfall(ctx, camX + 3 * TILE, camY + 0 * TILE, waveTick);

    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 24; x++) {
        if (gridUtara[y][x] === 8) {
          ctx.drawImage(SPRITES.tree, camX + x * TILE, camY + y * TILE - 8, 48, 52);
        }
      }
    }

    // Papan Taman Selecta & Gerbang Pulang ke Desa
    ctx.fillStyle = '#14532d';
    ctx.fillRect(camX + 14 * TILE, camY + 0 * TILE + 12, TILE * 4, 22);
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('TAMAN REKREASI SELECTA', camX + 16 * TILE, camY + 26);

    drawPortalSign(ctx, camX + 10 * TILE, camY + 15 * TILE, '▼ PULANG KE', 'DESA KAKEK', '#78350f');
  }

  registerMap('selecta_coban', {
    title: 'Selecta & Coban Rais',
    width: 24,
    height: 16,
    grid: gridUtara,
    solidTiles: [3, 8],
    render: renderUtara,
    onStep(nx, ny) {
      if (ny === 15 && (nx === 11 || nx === 12)) {
        switchMap('desa_kakek', nx, 1);
        showToast('Kembali ke Desa Warisan Kakek.');
      }
    },
    onInteract(tile, x, y, gameState) {
      if (tile === 1) {
        if (gameState.stamina < 8) return showToast('Raka kelelahan memetik buah!');
        gameState.stamina -= 8;
        gameState.inventory.harvest += 1;
        advanceTime(15);
        playSfx('coin');
        spawnFloatingText(x, y, '+1 Apel Selecta', '#fde047');
        showToast('Memetik Apel segar dari kebun wisata Selecta!');
        updateHUD(); saveGame();
        return true;
      }
      if (tile === 3) {
        if (gameState.stamina < 10) return showToast('Raka terlalu lelah memancing!');
        gameState.stamina -= 10;
        advanceTime(30);
        playSfx('water');
        gameState.inventory.fish += 1;
        spawnFloatingText(x, y, '+1 Ikan Wader', '#38bdf8');
        showToast('Dapat ikan segar di aliran Coban Rais!');
        updateHUD(); saveGame();
        return true;
      }
      return false;
    }
  });
})();
