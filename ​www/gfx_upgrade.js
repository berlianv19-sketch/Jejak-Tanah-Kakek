// ==========================================
// MODUL UPGRADE GRAFIK 2.5D (REFERENSI CITAMPI STYLE)
// ==========================================

const GFX = {
  // 1. Ubin Kayu Interior Bertekstur (Seperti Lantai Ruang Tamu Referensi)
  drawWoodFloor(ctx, x, y, size) {
    ctx.fillStyle = '#7c5334';
    ctx.fillRect(x, y, size, size);

    const plankH = size / 4;
    for (let row = 0; row < 4; row++) {
      const py = y + row * plankH;
      ctx.fillStyle = row % 2 === 0 ? '#8c603e' : '#734b2e';
      ctx.fillRect(x, py, size, plankH - 1);

      // Garis sambungan papan bergantian
      ctx.fillStyle = '#4a2e1b';
      ctx.fillRect(x, py + plankH - 1, size, 1);
      const splitX = row % 2 === 0 ? x + size * 0.5 : x + size * 0.25;
      ctx.fillRect(splitX, py, 1, plankH);

      // Serat kayu halus
      ctx.fillStyle = 'rgba(255, 224, 185, 0.12)';
      ctx.fillRect(x + 4, py + 2, size * 0.35, 1);
    }
  },

  // 2. Ubin Keramik Bermotif Dither (Seperti Lantai Dapur Referensi)
  drawKitchenTile(ctx, x, y, size) {
    ctx.fillStyle = '#d6ceb8';
    ctx.fillRect(x, y, size, size);

    // Bingkai dalam ubin
    ctx.fillStyle = '#b8ae94';
    ctx.fillRect(x + 2, y + 2, size - 4, size - 4);
    ctx.fillStyle = '#e6dec8';
    ctx.fillRect(x + 6, y + 6, size - 12, size - 12);

    // Garis nat ubin
    ctx.fillStyle = '#8f8670';
    ctx.fillRect(x, y + size - 1, size, 1);
    ctx.fillRect(x + size - 1, y, 1, size);
  },

  // 3. Paving Block Kota Bertekstur (Seperti Area Bioskop & FFC Versi Baru)
  drawCityPaving(ctx, x, y, size, gx, gy) {
    const hash = ((gx * 73856093) ^ (gy * 19349663)) & 3;
    const tones = ['#b59c84', '#a88e76', '#bfa68e', '#9e846c'];
    ctx.fillStyle = tones[hash];
    ctx.fillRect(x, y, size, size);

    // Pola bata kecil
    ctx.fillStyle = 'rgba(62, 42, 28, 0.28)';
    ctx.fillRect(x, y + size / 2, size, 1);
    ctx.fillRect(x + size / 2, y, 1, size / 2);
    ctx.fillRect(x + size / 4, y + size / 2, 1, size / 2);

    // Highlight batu acak
    ctx.fillStyle = 'rgba(255, 245, 230, 0.18)';
    ctx.fillRect(x + 3, y + 3, size / 2 - 5, 2);
  },

  // 4. Efek Sinar Cahaya dari Jendela (God-Rays Interior)
  drawWindowLight(ctx, winX, winY, winW, rayLength) {
    ctx.save();
    const grad = ctx.createLinearGradient(winX, winY, winX, winY + rayLength);
    grad.addColorStop(0, 'rgba(255, 252, 225, 0.34)');
    grad.addColorStop(1, 'rgba(255, 252, 225, 0.0)');
    ctx.fillStyle = grad;

    ctx.beginPath();
    ctx.moveTo(winX, winY);
    ctx.lineTo(winX + winW, winY);
    ctx.lineTo(winX + winW + 14, winY + rayLength);
    ctx.lineTo(winX - 14, winY + rayLength);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  },

  // 5. Bangunan 2.5D dengan Kedalaman Atap, Kaca Pantul & Bayangan
  drawBuilding25D(ctx, x, y, w, h, opts = {}) {
    const wallColor = opts.wallColor || '#e2d6c3';
    const roofColor = opts.roofColor || '#b93829';
    const trimColor = opts.trimColor || '#4a2e1b';
    const roofH = Math.round(h * 0.34);

    // Bayangan bangunan ke tanah
    ctx.fillStyle = 'rgba(20, 15, 10, 0.28)';
    ctx.fillRect(x + 6, y + 8, w, h);

    // Dinding utama
    ctx.fillStyle = wallColor;
    ctx.fillRect(x, y + roofH, w, h - roofH);
    ctx.strokeStyle = trimColor;
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y + roofH, w, h - roofH);

    // Atap / Kanopi 2.5D
    ctx.fillStyle = roofColor;
    ctx.fillRect(x - 3, y, w + 6, roofH);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
    ctx.fillRect(x - 1, y + 2, w + 2, 4);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.26)';
    ctx.fillRect(x, y + roofH, w, 6); // Bayangan bawah kanopi

    // Papan Nama Toko / Bangunan
    if (opts.signText) {
      const signW = Math.min(w - 16, opts.signText.length * 10 + 18);
      const signX = x + (w - signW) / 2;
      const signY = y + roofH - 10;
      ctx.fillStyle = '#fff5dc';
      ctx.fillRect(signX, signY, signW, 16);
      ctx.strokeStyle = trimColor;
      ctx.lineWidth = 2;
      ctx.strokeRect(signX, signY, signW, 16);

      ctx.fillStyle = opts.signColor || '#991b1b';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(opts.signText, x + w / 2, signY + 12);
    }

    // Pintu Kaca di Tengah Bawah
    const doorW = 28;
    const doorH = 34;
    const doorX = x + (w - doorW) / 2;
    const doorY = y + h - doorH;
    ctx.fillStyle = '#334155';
    ctx.fillRect(doorX, doorY, doorW, doorH);
    ctx.fillStyle = '#7dd3fc';
    ctx.fillRect(doorX + 3, doorY + 3, doorW - 6, doorH - 4);
    // Pantulan kaca diagonal
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.beginPath();
    ctx.moveTo(doorX + 5, doorY + 5);
    ctx.lineTo(doorX + 12, doorY + 5);
    ctx.lineTo(doorX + 5, doorY + 18);
    ctx.fill();

    // Marker Pintu "IN ▼" Mengambang
    if (opts.showEntranceMarker !== false) {
      this.drawEntranceMarker(ctx, x + w / 2, doorY - 6);
    }
  },

  // 6. Penanda Pintu Masuk "IN ▼" (Persis Referensi Citampi)
  drawEntranceMarker(ctx, centerX, bottomY) {
    const bob = Math.sin(Date.now() / 220) * 2.5;
    const y = bottomY + bob;

    // Kotak teks "IN"
    ctx.fillStyle = '#18181b';
    ctx.fillRect(centerX - 11, y - 22, 22, 11);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('IN', centerX, y - 13);

    // Segitiga putih berbingkai hitam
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

  // 7. Penanda Objek Interaktif Kecil "▼" (Kompor, Wastafel, Kasur, NPC)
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
