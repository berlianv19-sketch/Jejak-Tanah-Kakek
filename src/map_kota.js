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
    const w = TILE * 5, h = TILE * 4;
    const cx = px + w / 2, cy = py + 84, R = 70;
    // Kolam bertepi batu
    ctx.fillStyle = '#6b665f';
    ctx.fillRect(px, py, w, h);
    ctx.fillStyle = '#d8cec0';
    ctx.fillRect(px + 3, py + 3, w - 6, h - 6);
    ctx.fillStyle = '#2f8fd0';
    ctx.fillRect(px + 12, py + 12, w - 24, h - 24);
    ctx.fillStyle = '#7cc6ee';
    for (let i = 0; i < 14; i++) ctx.fillRect(px + 18 + ((i * 53 + waveTick * 4) % (w - 52)), py + 18 + (i * 37) % (h - 44), 14, 3);
    // Pulau & tiang penyangga
    ctx.fillStyle = '#4d9e3f';
    ctx.fillRect(px + 44, py + h - 48, w - 88, 30);
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(cx - 40, py + h - 34);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx + 40, py + h - 34);
    ctx.stroke();
    // Roda, jari-jari & kabin
    const spin = Date.now() / 2600;
    const colors = ['#ef4444', '#22c55e', '#3b82f6', '#f97316', '#ec4899', '#a855f7', '#eab308', '#14b8a6'];
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(spin + i * Math.PI / 4) * R, cy + Math.sin(spin + i * Math.PI / 4) * R);
    }
    ctx.stroke();
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 5;
    [R, R - 12].forEach(r => { ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke(); });
    for (let i = 0; i < 8; i++) {
      const gx = Math.round(cx + Math.cos(spin + i * Math.PI / 4) * R);
      const gy = Math.round(cy + Math.sin(spin + i * Math.PI / 4) * R);
      ctx.fillStyle = '#1f2937';
      ctx.fillRect(gx - 10, gy - 2, 20, 18);
      ctx.fillStyle = colors[i];
      ctx.fillRect(gx - 8, gy, 16, 14);
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(gx - 6, gy + 2, 12, 5);
    }
    ctx.fillStyle = '#1f2937';
    ctx.fillRect(cx - 5, cy - 5, 10, 10);
    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(cx - 64, py + h - 22, 128, 16);
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('ALUN-ALUN KOTA BATU', cx, py + h - 11);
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

      }
    }

    // Lintasan kedua: objek digambar setelah seluruh lantai, supaya tidak tertimpa
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 24; x++) {
        const px = camX + x * TILE;
        const py = camY + y * TILE;
        const t = gridKota[y][x];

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
            action: () => { doJob('alun', 35, 180, 55000); closeModal(); }
          }
        ], SPRITES.budi);
        return true;
      }
      return false;
    }
  });
})();
