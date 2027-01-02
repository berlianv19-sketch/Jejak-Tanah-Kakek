// ==========================================
// SUASANA: air mengalir, angin, hewan kecil, asap dapur, lampu malam, hujan, kabut, kemarau, dan daun gugur
// Semuanya digambar langsung oleh game. Bisa dimatikan di Menu > Atur > Efek suasana.
// ==========================================
(function () {
  const nyala = () => !window.atur || atur.suasana !== false;
  const acak = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const jam = () => state.minutes / 60, hujan = () => state.weather === 'hujan';
  const tanggal = () => (state.day - 1) % 28 + 1, kemarau = () => Math.floor((state.day - 1) / 28) % 2 === 0;
  const malam = () => { const j = jam(); return j >= 18.6 || j < 5.3 ? 1 : j >= 17.4 ? (j - 17.4) / 1.2 : j < 6 ? (6 - j) / 0.7 : 0; };
  const halus = t => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
  const kanvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); return c; };
  // bulatan cahaya lembut yang dipakai berulang
  const bulat = (r, g, b, kuat = 1) => {
    const c = kanvas(128, 128), x = c.getContext('2d'), w = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [t, a] of [[0, 1], [0.25, 0.72], [0.5, 0.36], [0.75, 0.11], [1, 0]]) w.addColorStop(t, `rgba(${r},${g},${b},${a * kuat})`);
    x.fillStyle = w; x.fillRect(0, 0, 128, 128);
    return c;
  };
  const PUTIH = bulat(255, 255, 255), HANGAT = bulat(255, 190, 90), KUNING = bulat(255, 226, 130), AWAN = bulat(14, 30, 40), KABUT = bulat(236, 244, 246), KUNANG = bulat(214, 255, 120);

  // ---------- Warna rumput mengikuti musim ----------
  // kemarau: makin lama makin menguning; awal musim hujan: berangsur hijau kembali
  const tingkat = () => {
    if (!nyala()) return 0;
    const t = tanggal();
    return kemarau() ? (t < 4 ? 0 : t < 9 ? 0.25 : t < 15 ? 0.45 : 0.62) : t < 4 ? 0.3 : 0;
  };
  const gugur = () => nyala() && kemarau() && tanggal() >= 15;
  const warna = {}; // id -> {asal, tingkat, hasil}
  function olah(id, asal) {
    const t = tingkat(), w = warna[id];
    if (!t) { if (w) { delete warna[id]; GANTI_LATAR(); } return asal; }
    if (w && w.tingkat === t && w.asal === asal) return w.hasil || asal;
    if (!asal.complete || !asal.naturalWidth) return asal;
    const kerja = warna[id] = { asal, tingkat: t, hasil: (w && w.hasil) || null }, W = asal.naturalWidth, H = asal.naturalHeight, jadi = kanvas(W, H), g = jadi.getContext('2d');
    const BARIS = Math.max(32, Math.floor(480000 / W)), bagian = kanvas(W, BARIS), b = bagian.getContext('2d', { willReadFrequently: true });
    let y = 0;
    // dikerjakan sedikit demi sedikit supaya permainan tidak tersendat
    (function langkah() {
      if (warna[id] !== kerja) return;
      const h = Math.min(BARIS, H - y);
      b.clearRect(0, 0, W, BARIS);
      b.drawImage(asal, 0, y, W, h, 0, 0, W, h);
      const d = b.getImageData(0, 0, W, h), a = d.data;
      for (let i = 0; i < a.length; i += 4) {
        const R = a[i], G = a[i + 1], B = a[i + 2];
        if (G <= R || G < 96 || B > G * 0.72) continue;
        const k = Math.min(1, (G - 96) / 52) * Math.min(1, (G - R) / 12) * t, l = G / 176;
        a[i] = R + (214 * l - R) * k; a[i + 1] = G + (184 * l - G) * k; a[i + 2] = B + (98 * l - B) * k;
      }
      g.putImageData(d, 0, y, 0, 0, W, h);
      y += h;
      if (y < H) return void setTimeout(langkah, 12);
      const pakai = hasil => { if (warna[id] === kerja) { kerja.hasil = hasil; GANTI_LATAR(); } };
      if (window.createImageBitmap) createImageBitmap(jadi).then(pakai, () => pakai(jadi)); else pakai(jadi);
    })();
    return kerja.hasil || asal;
  }

  // ---------- Air ----------
  const gores = (() => {
    const c = kanvas(192, 192), g = c.getContext('2d');
    g.lineCap = 'round';
    for (let i = 0; i < 16; i++) {
      const x = acak(i) * 192, y = acak(i + 40) * 192, p = 9 + acak(i + 80) * 17;
      g.strokeStyle = `rgba(232,250,255,${0.3 + acak(i + 9) * 0.5})`; g.lineWidth = 1.3 + acak(i + 3) * 1.1;
      for (const [a, b] of [[0, 0], [192, 0], [0, 192], [-192, 0], [0, -192]]) { g.beginPath(); g.moveTo(x + a, y + b); g.quadraticCurveTo(x + a + p / 2, y + b + 5, x + a + p * 0.7, y + b + p * 0.8); g.stroke(); }
    }
    return c;
  })();
  const lembar = kanvas(1, 1);
  function air(ctx, id, camX, camY, vw, vh, t) {
    const P = window.LAPISAN && LAPISAN.data[id];
    if (!P || !P.gbrAir) return;
    const w = Math.ceil(vw / 1.5), h = Math.ceil(vh / 1.5), g = lembar.getContext('2d');
    if (lembar.width !== w || lembar.height !== h) { lembar.width = w; lembar.height = h; }
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'source-over';
    g.clearRect(0, 0, w, h);
    const petak = (dx, dy, u, kuat) => {
      g.globalAlpha = kuat;
      const x0 = ((camX + dx) / 1.5) % u - u, y0 = ((camY + dy) / 1.5) % u - u;
      for (let y = y0; y < h; y += u) for (let x = x0; x < w; x += u) g.drawImage(gores, x, y, u, u);
    };
    petak(t * 9, t * 21, 150, 0.85);
    petak(-t * 5, t * 13, 230, 0.5);
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'destination-in';
    const qx = P.gbrAir.width / (P.W * 48), qy = P.gbrAir.height / (P.H * 48);
    g.drawImage(P.gbrAir, -camX * qx, -camY * qy, vw * qx, vh * qy, 0, 0, w, h);
    ctx.globalAlpha = 1 - malam() * 0.4;
    ctx.drawImage(lembar, 0, 0, vw, vh);
    ctx.globalAlpha = 1;
    // kilau matahari atau bulan
    const S = P.titikAir;
    for (let i = 0; i < S.length; i++) {
      const x = camX + S[i][0], y = camY + S[i][1];
      if (x < 0 || y < 0 || x > vw || y > vh) continue;
      const f = Math.sin(t * 1.7 + i * 2.4);
      if (hujan()) { const q = (t * 1.4 + acak(i)) % 1; ctx.strokeStyle = `rgba(226,244,255,${0.75 * (1 - q)})`; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(x, y, 2 + q * 11, 1 + q * 5, 0, 0, 7); ctx.stroke(); }
      else if (f > 0.72) { const r = (f - 0.72) * 16; ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.fillRect(x - r, y - 0.8, r * 2, 1.6); ctx.fillRect(x - 0.8, y - r, 1.6, r * 2); }
    }
  }

  // ---------- Genangan dan daun di tanah ----------
  const petakBebas = {};
  function bebas(id, map) {
    if (petakBebas[id]) return petakBebas[id];
    if (!map.utama) return [];
    const d = [...map.utama].map(k => k.split(',').map(Number)).filter(([x, y]) => x > 0 && y > 0 && x < map.width - 1 && y < map.height - 1 && !(id === 'tanah_kakek' && map.grid[y][x] === 1));
    return (petakBebas[id] = d.filter((_, i) => acak(i + 5) < 0.09));
  }
  let basah = 0;
  function genangan(ctx, id, map, camX, camY, vw, vh, t) {
    bebas(id, map).forEach(([x, y], i) => {
      const a = camX + x * 48 + 24 + (acak(i) - 0.5) * 20, b = camY + y * 48 + 34, r = 17 + acak(i + 7) * 17;
      if (a < -50 || b < -50 || a > vw + 50 || b > vh + 50) return;
      ctx.globalAlpha = basah;
      for (const [w, s, u] of [['rgba(60,48,30,.32)', 1.1, 1.5], ['rgba(108,140,162,.72)', 1, 0], ['rgba(190,218,232,.55)', 0.7, -1.5]]) {
        ctx.fillStyle = w; ctx.beginPath(); ctx.ellipse(a, b + u, r * s, r * 0.4 * s, 0, 0, 7); ctx.ellipse(a + r * 0.7, b + 4 + u, r * 0.55 * s, r * 0.24 * s, 0, 0, 7); ctx.fill();
      }
      if (hujan()) for (let j = 0; j < 2; j++) { const q = (t * 1.3 + acak(i * 3 + j)) % 1; ctx.strokeStyle = `rgba(245,252,255,${1 - q})`; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(a + (acak(i + j * 9) - 0.5) * r, b, 2 + q * 10, 1 + q * 4, 0, 0, 7); ctx.stroke(); }
    });
    ctx.globalAlpha = 1;
  }
  const DAUN = ['#d9822b', '#c4561f', '#e3a93c', '#a8441c', '#8f6a2c'];
  function daunTanah(ctx, id, camX, camY, vw, vh) {
    const P = window.LAPISAN && LAPISAN.data[id];
    if (!P) return;
    for (const b of P.benda) {
      if (b.j !== 'pohon') continue;
      const cx = camX + b.x * P.sx, cy = camY + b.y * P.sy;
      if (cx < -120 || cy < -90 || cx > vw + 120 || cy > vh + 90) continue;
      for (let i = 0; i < (b.no % 2 ? 26 : 9); i++) {
        const s = b.no * 50 + i, x = cx + (acak(s) - 0.5) * 170, y = cy + (acak(s + 900) - 0.35) * 62;
        ctx.fillStyle = DAUN[s % 5]; ctx.beginPath(); ctx.ellipse(x, y, 4.2, 2.1, acak(s + 33) * 3, 0, 7); ctx.fill();
      }
    }
  }

  // ---------- Hewan kecil, awan, asap ----------
  const CEROBONG = {
    desa_kakek: [['robin', 300, 122], ['inara', 436, 392], ['sari', 690, 590], ['kanaya', 985, 334], ['rafly', 880, 572], ['indah', 130, 566], ['angel', 165, 812], ['hendra', 763.6, 781.8]],
    tanah_kakek: () => [['kakek', ...[0, [384, 152], [386, 150], [384, 150], [227, 160]][state.rumah]]]
  };
  const waktuMasak = () => { const j = jam(); return (j > 5 && j < 7.5) || (j > 11 && j < 12.7) || (j > 16.5 && j < 19.5); };
  const daftarCerobong = id => { const c = CEROBONG[id]; return typeof c === 'function' ? c() : c || []; };
  function asap(ctx, id, camX, camY, t) {
    const P = window.LAPISAN && LAPISAN.data[id];
    if (!P || !waktuMasak()) return;
    daftarCerobong(id).forEach(([, x, y], n) => {
      for (let i = 0; i < 7; i++) {
        const f = (t * 0.16 + i / 7 + n * 0.13) % 1, r = 10 + f * 26;
        ctx.globalAlpha = 0.5 * Math.min(1, f * 6) * (1 - f);
        ctx.drawImage(PUTIH, camX + x * P.sx - r + Math.sin(t * 0.7 + i + n) * 7 * f + f * 30, camY + y * P.sy - r - f * 92, r * 2, r * 2);
      }
    });
    ctx.globalAlpha = 1;
  }
  const SAYAP = ['#ffd34d', '#ffffff', '#ff9d5c', '#8fd0ff', '#f6a8d8'];
  function kupu(ctx, map, camX, camY, t) {
    for (let i = 0; i < Math.round(map.width * map.height / 130); i++) {
      const x = camX + (acak(i + 2) * map.width + Math.sin(t * 0.33 + i * 2) * 1.6 + Math.sin(t * 0.9 + i) * 0.5) * 48, y = camY + (acak(i + 60) * map.height + Math.cos(t * 0.41 + i * 3) * 1.1) * 48 + Math.sin(t * 5 + i) * 3, k = Math.abs(Math.sin(t * 11 + i * 1.3)) * 0.85 + 0.15;
      ctx.fillStyle = 'rgba(0,0,0,.14)'; ctx.fillRect(x - 3, y + 20, 6, 2);
      ctx.fillStyle = SAYAP[i % 5];
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + s * 3.6 * k, y - 1.6, 3.7 * k, 4.1, s * 0.5, 0, 7); ctx.ellipse(x + s * 2.8 * k, y + 2.7, 2.6 * k, 2.8, 0, 0, 7); ctx.fill(); }
      ctx.fillStyle = '#3b2415'; ctx.fillRect(x - 0.8, y - 4, 1.6, 8);
    }
  }
  function burung(ctx, vw, vh, t) {
    const putaran = Math.floor(t / 17), f = (t % 17) / 8;
    if (f > 1) return;
    const arah = putaran % 2 ? -1 : 1, tinggi = vh * (0.12 + acak(putaran) * 0.5);
    for (let i = 0; i < 4; i++) {
      const x = (arah > 0 ? f : 1 - f) * (vw + 260) - 130 - arah * (i % 2 ? i * 21 : i * 15), y = tinggi + (i % 2 ? -1 : 1) * i * 9 + Math.sin(t * 2 + i) * 4, k = Math.sin(t * 12 + i * 0.9) * 6;
      ctx.globalAlpha = 0.16; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(x + 8, y + 105, 8, 2.6, 0, 0, 7); ctx.fill();
      ctx.globalAlpha = 1; ctx.strokeStyle = '#3a2c26'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(x - 9, y - k); ctx.quadraticCurveTo(x - 4, y - k * 0.3 - 2, x, y); ctx.quadraticCurveTo(x + 4, y - k * 0.3 - 2, x + 9, y - k); ctx.stroke();
    }
  }
  function awan(ctx, map, camX, camY, t) {
    const W = map.width * 48 + 1400, H = map.height * 48;
    ctx.globalAlpha = 0.2;
    for (let i = 0; i < 4; i++) {
      const x = camX + (t * 17 + acak(i + 11) * W) % W - 700, y = camY + acak(i + 21) * H - 150;
      for (let j = 0; j < 4; j++) ctx.drawImage(AWAN, x + j * 120 + acak(i * 7 + j) * 60, y + acak(i * 5 + j) * 130, 330 + acak(j + i) * 130, 210);
    }
    ctx.globalAlpha = 1;
  }
  function daunJatuh(ctx, camX, camY, vw, vh, t, n) {
    for (let i = 0; i < n; i++) {
      const W = vw + 60, H = vh + 60, x = ((acak(i) * W + t * (16 + acak(i + 5) * 20) + Math.sin(t * 1.4 + i) * 22 + camX) % W + W) % W - 30, y = ((acak(i + 50) * H + t * (20 + acak(i + 9) * 18) + camY) % H + H) % H - 30;
      ctx.save(); ctx.translate(x, y); ctx.rotate(t * (1 + acak(i)) + i); ctx.scale(1, 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i)));
      ctx.fillStyle = DAUN[i % 5]; ctx.beginPath(); ctx.moveTo(-6, 0); ctx.quadraticCurveTo(0, -5, 6, 0); ctx.quadraticCurveTo(0, 5, -6, 0); ctx.fill();
      ctx.restore();
    }
  }

  // ---------- Kabut pagi khas Batu ----------
  function kuatKabut(id) {
    const j = jam();
    if (hujan() || j < 4.8 || j > 8.6) return 0;
    const sering = id === 'selecta_coban' ? 1 : kemarau() ? 0.45 : 0.85;
    return acak(state.day * 3 + 1) < sering ? halus((j - 4.8) / 0.9) * halus((8.6 - j) / 1.9) : 0;
  }
  function kabut(ctx, camX, camY, vw, vh, t, k) {
    ctx.fillStyle = `rgba(226,238,242,${0.13 * k})`; ctx.fillRect(0, 0, vw, vh);
    for (let i = 0; i < 11; i++) {
      const u = 300 + acak(i) * 240, W = vw + u * 2, H = vh + u, x = ((acak(i + 4) * W + t * (9 + i % 4 * 5) + camX * 0.8) % W + W) % W - u, y = ((acak(i + 14) * H + camY * 0.8) % H + H) % H - u / 2;
      ctx.globalAlpha = k * 0.5; ctx.drawImage(KABUT, x, y, u * 1.6, u * 0.62);
    }
    // berkas cahaya matahari pagi
    const j = jam();
    if (j > 5.8) {
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 4; i++) {
        const x = vw * (0.05 + i * 0.27), g = ctx.createLinearGradient(x, 0, x + vh * 0.5, vh);
        ctx.globalAlpha = k * (0.1 + 0.04 * Math.sin(t * 0.6 + i));
        g.addColorStop(0, 'rgba(255,240,190,1)'); g.addColorStop(1, 'rgba(255,240,190,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 50 + i * 12, 0); ctx.lineTo(x + vh * 0.75 + 90, vh); ctx.lineTo(x + vh * 0.55, vh); ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';
    }
    ctx.globalAlpha = 1;
  }

  // ---------- Hujan ----------
  function hujanTurun(ctx, vw, vh, t) {
    for (const [n, laju, p, tebal, a] of [[60, 620, 15, 1, 0.36], [55, 880, 24, 1.7, 0.6]]) {
      ctx.strokeStyle = `rgba(206,234,250,${a})`; ctx.lineWidth = tebal; ctx.beginPath();
      for (let i = 0; i < n; i++) { const y = (acak(i + n) * vh + t * laju) % (vh + 40) - 20, x = ((acak(i * 3 + n) * (vw + 200) - t * laju * 0.22) % (vw + 200) + vw + 200) % (vw + 200) - 60; ctx.moveTo(x, y); ctx.lineTo(x - p * 0.24, y + p); }
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(232,246,255,.75)'; ctx.lineWidth = 1.2; ctx.beginPath();
    for (let i = 0; i < 34; i++) {
      const s = t * 2.6 + acak(i), q = s % 1, no = Math.floor(s) * 37 + i, x = acak(no) * vw, y = acak(no + 500) * vh;
      if (q < 0.55) { ctx.moveTo(x - 3 - q * 7, y - q * 9); ctx.lineTo(x - 2 - q * 5, y - q * 5); ctx.moveTo(x + 3 + q * 7, y - q * 9); ctx.lineTo(x + 2 + q * 5, y - q * 5); }
    }
    ctx.stroke();
  }

  // ---------- Lampu malam ----------
  // jendela: [x0, y0, x1, y1, miring], satuan gambar peta
  const JENDELA = {
    desa_kakek: {
      hendra: [[758.2, 877.0, 775.7, 894.5, 0], [860.8, 877.0, 878.3, 894.5, 0], [757.5, 912.8, 776.4, 936.4, 0], [860.1, 912.8, 879.0, 936.4, 0], [809.5, 877.7, 827.0, 889.8, 0], [694.7, 895.2, 709.6, 908.7, 0], [721.7, 895.2, 736.6, 908.7, 0], [698.8, 921.6, 732.5, 940.5, 0], [899.9, 895.2, 914.8, 908.7, 0], [927.0, 895.2, 941.8, 908.7, 0], [904.0, 921.6, 937.8, 940.5, 0], [750.1, 827.7, 759.5, 838.5, 0], [877.0, 827.7, 886.4, 838.5, 0]],
      robin: [[223, 233, 235, 262, 0.5], [306, 232, 326, 246, -0.4]], inara: [[325, 477, 337, 504, 0.5], [350, 500, 364, 529, 0.5]], kanaya: [[959, 411, 998, 432, 0]],
      warung: [[650, 408, 671, 430, 0.5], [692, 400, 712, 428, -0.5]], sari: [[607, 660, 615, 685, 0.5], [648, 691, 656, 716, 0.5], [676, 691, 691, 712, -0.5], [717, 665, 731, 682, -0.5]],
      rafly: [[839, 640, 849, 667, 0.5], [884, 674, 900, 707, 0.5], [925, 678, 936, 702, -0.5], [946, 668, 956, 690, -0.5]], indah: [[89, 655, 131, 680, 0]], angel: [[55, 925, 74, 934, 0], [142, 925, 160, 934, 0], [95, 926, 119, 940, 0]]
    },
    selecta_coban: { warung: [[1557, 258, 1573, 282, 0.4], [1579, 268, 1593, 291, 0.4], [1657, 294, 1673, 318, 0.4], [1676, 302, 1694, 326, 0.4], [1714, 303, 1735, 328, -0.3]] },
    jatim_park_bns: { warung: [[1459, 731, 1473, 762, 0.3], [1469, 772, 1482, 806, 0.2], [1546, 752, 1564, 781, -0.3], [1566, 700, 1578, 718, 0], [1098, 930, 1106, 944, 0], [1310, 850, 1318, 864, 0]] },
    tanah_kakek: () => ({ kakek: [0, [[399, 262, 424, 284, -0.45]], [[215, 278, 234, 313, 0.5], [251, 298, 273, 335, 0.5], [312, 309, 329, 343, -0.45], [397, 288, 416, 313, -0.45]],
      [[198, 282, 218, 319, 0.5], [241, 299, 263, 339, 0.5], [303, 312, 317, 337, -0.45], [401, 281, 417, 302, -0.45]], [[214, 230, 240, 275, 0.45], [339, 230, 375, 275, -0.5], [245, 334, 264, 367, -0.45], [298, 334, 314, 372, -0.45]]][state.rumah] })
  };
  // lampu teras, tiang, dan jembatan: [x, y, jari-jari (petak), pemilik]
  const LAMPU = {
    desa_kakek: [[574, 244, 4.2], [330, 258, 2.7, 'robin'], [420, 515, 2.6, 'inara'], [935, 402, 2.4, 'kanaya'], [660, 425, 3.6, 'warung'], [722, 432, 2.6, 'warung'], [633, 690, 2.2, 'sari'], [868, 660, 2.2, 'rafly'], [56, 650, 2.3, 'indah'], [107, 932, 2.9, 'angel'], [148, 428, 1.9], [338, 668, 1.9], [797, 430, 2], [646.1, 953.3, 1.9], [646.1, 1007.3, 1.9], [706.2, 960.0, 1.8], [877.7, 960.0, 1.8], [818.3, 938.4, 3.4, 'hendra']],
    selecta_coban: [[1488, 922, 3], [1519, 895, 3], [1241, 1084, 3], [940, 1142, 3], [847, 1150, 3], [1871, 1068, 3], [1528, 218, 3], [1703, 78, 2.8], [708, 888, 2.6], [1620, 300, 3.4, 'warung'], [1440, 1330, 3], [856, 620, 2.6], [1220, 380, 3], [570, 600, 2.4], [1120, 900, 3.6]],
    jatim_park_bns: [[1024, 392, 2.6], [739, 580, 2.6], [706, 845, 2.8], [519, 918, 2.6], [358, 1150, 2.6], [67, 1278, 2.6], [1323, 708, 2.8], [1185, 972, 2.6], [1312, 1040, 2.4], [1053, 1218, 2.6], [813, 995, 2.4], [1817, 1102, 2.6], [1575, 1256, 2.6], [1062, 1326, 2.6], [851, 1400, 2.6], [542, 1194, 2], [850, 1100, 3.6], [1000, 1140, 3.6], [1160, 1110, 3.4], [1225, 830, 5], [1530, 1040, 5], [1806, 770, 6.5], [860, 290, 3.6], [700, 460, 2.6], [1415, 830, 3], [1540, 780, 2.6, 'warung'], [1300, 1290, 4], [1480, 1330, 3.6], [1400, 1440, 3.4], [1700, 1250, 3], [1830, 1330, 4.5], [860, 640, 3.4, 'warung'], [1110, 650, 3.4, 'warung'], [1290, 600, 3, 'warung'], [1500, 520, 4, 'warung'], [480, 800, 3.6], [110, 660, 2.8]],
    tanah_kakek: () => [[...[0, [375, 300], [372, 325], [365, 320], [365, 350]][state.rumah], 3.4, 'kakek'], [1295, 190, 2.2], [1705, 520, 2], [1250, 650, 2], [1490, 660, 2], [1080, 850, 2.2], [1350, 890, 2], [1600, 870, 2.2], [690, 700, 1.8]]
  };
  const ambil = (o, id) => (typeof o[id] === 'function' ? o[id]() : o[id]);
  function adaOrang(k) {
    const j = jam();
    if (!k) return 1;
    if (k === 'kakek') return 1;
    if (k === 'warung') return j < 21.5 && j > 5 ? 1 : 0;
    const warga = { sari: ['sari', 'budi'], angel: ['angel', 'zahra'] }[k] || [k];
    if (!warga.some(w => state.npcs[w] && state.npcs[w].map === `rumah_${k}`)) return 0;
    return j >= 23 || j < 4.5 ? 0.25 : 1; // sudah tidur: tinggal lampu kecil
  }
  const gelap = kanvas(1, 1);
  const kedip = (i, t) => 0.94 + Math.sin(t * 7 + i * 3) * 0.03 + Math.sin(t * 13 + i) * 0.03;
  function langit(ctx, map, id, warnaMalam, camX, camY, skala, VW, VH, t) {
    const n = malam(), dalam = map && map.dalam;
    let mendung = !dalam && hujan() ? 0.17 : 0;
    if (mendung && n < 1) { ctx.fillStyle = `rgba(38,56,82,${mendung * (1 - n)})`; ctx.fillRect(0, 0, VW, VH); }
    if (!warnaMalam) return kilat(ctx, VW, VH, t, dalam);
    if (!nyala() || n <= 0) { ctx.fillStyle = warnaMalam; ctx.fillRect(0, 0, VW, VH); return kilat(ctx, VW, VH, t, dalam); }
    const P = window.LAPISAN && LAPISAN.data[id], sx = P ? P.sx : 1, sy = P ? P.sy : 1, L = [];
    for (const [x, y, r, k] of (P && ambil(LAMPU, id)) || []) { const a = adaOrang(k); if (a) L.push([(camX + x * sx) * skala, (camY + y * sy) * skala, r * 48 * skala, a]); }
    for (const [x, y] of (map && map.lampu) || []) L.push([(camX + x) * skala, (camY + y) * skala, 125 * skala, 1]);
    for (const [x, y, r] of [...ADEGAN.cahaya(), ...BENDA_PETA.cahaya()]) L.push([(camX + x) * skala, (camY + y) * skala, r * skala, 1]);
    if (dalam && map.ruang) L.push([VW / 2, VH * 0.42, Math.max(VW, VH) * 0.5, 0.9]);
    const rx = (camX + visualPlayer.x * 48 + 24) * skala, ry = (camY + visualPlayer.y * 48 + 16) * skala;
    // lembar gelap dilubangi cahaya
    const q = 5, w = Math.ceil(VW / q), h = Math.ceil(VH / q), g = gelap.getContext('2d');
    if (gelap.width !== w || gelap.height !== h) { gelap.width = w; gelap.height = h; }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    g.clearRect(0, 0, w, h);
    g.fillStyle = warnaMalam.replace(/[\d.]+\)$/, a => `${Math.min(0.62, parseFloat(a) * (dalam ? 1 : 1.25))})`);
    g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'destination-out';
    const layar = ([x, y, r]) => x > -r && y > -r && x < VW + r && y < VH + r;
    L.forEach((l, i) => { if (!layar(l)) return; g.globalAlpha = l[3] * n * 0.9; const r = l[2] * kedip(i, t) / q; g.drawImage(PUTIH, l[0] / q - r, l[1] / q - r, r * 2, r * 2); });
    g.globalAlpha = 0.42 * n; { const r = 95 * skala / q; g.drawImage(PUTIH, rx / q - r, ry / q - r, r * 2, r * 2); }
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(gelap, 0, 0, VW, VH);
    // cahaya hangat
    ctx.globalCompositeOperation = 'lighter';
    L.forEach((l, i) => { if (!layar(l)) return; ctx.globalAlpha = l[3] * n * 0.3 * (dalam ? 0.4 : 1); const r = l[2] * 0.8 * kedip(i, t); ctx.drawImage(HANGAT, l[0] - r, l[1] - r, r * 2, r * 2); });
    ctx.globalCompositeOperation = 'source-over';
    // kaca jendela
    const J = (P && ambil(JENDELA, id)) || {};
    for (const k in J) {
      const a = adaOrang(k);
      if (!a || !J[k]) continue;
      for (const [x0, y0, x1, y1, m] of J[k]) {
        const X = v => (camX + v * sx) * skala, Y = v => (camY + v * sy) * skala, s = m * (x1 - x0), atas = Math.max(0, -s), bawah = Math.max(0, s);
        if (X(x1) < 0 || X(x0) > VW || Y(y1) < 0 || Y(y0) > VH) continue;
        ctx.globalAlpha = a * n * 0.62; ctx.fillStyle = '#ffd877';
        ctx.beginPath(); ctx.moveTo(X(x0), Y(y0 + atas)); ctx.lineTo(X(x1), Y(y0 + bawah)); ctx.lineTo(X(x1), Y(y1 - atas)); ctx.lineTo(X(x0), Y(y1 - bawah)); ctx.fill();
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a * n * 0.45;
        const r = (x1 - x0 + 26) * sx * skala; ctx.drawImage(KUNING, X((x0 + x1) / 2) - r, Y((y0 + y1) / 2) - r, r * 2, r * 2);
        ctx.globalCompositeOperation = 'source-over';
      }
    }
    // kunang-kunang di dekat air
    if (!dalam && !hujan() && P && P.titikAir) {
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < P.titikAir.length; i++) {
        const [x, y] = P.titikAir[i], a = (camX + x + Math.sin(t * 0.5 + i) * 60 + Math.sin(t * 1.1 + i * 2) * 20) * skala, b = (camY + y + Math.cos(t * 0.43 + i * 3) * 46) * skala, f = Math.max(0, Math.sin(t * 1.5 + i * 1.9));
        if (a < 0 || b < 0 || a > VW || b > VH || f < 0.05) continue;
        ctx.globalAlpha = f * n; ctx.drawImage(KUNANG, a - 11, b - 11, 22, 22); ctx.fillStyle = '#f4ffb8'; ctx.fillRect(a - 1.2, b - 1.2, 2.4, 2.4);
      }
      ctx.globalCompositeOperation = 'source-over';
    }
    ctx.globalAlpha = 1;
    kilat(ctx, VW, VH, t, dalam);
  }
  // kilat lembut sesekali saat hujan
  function kilat(ctx, VW, VH, t, dalam) {
    if (!nyala() || dalam || !hujan()) return;
    const f = t % 31;
    if (f < 0.9) { ctx.fillStyle = `rgba(214,230,255,${0.2 * Math.sin(f / 0.9 * Math.PI)})`; ctx.fillRect(0, 0, VW, VH); }
  }

  window.SUASANA = {
    nyala, gugur,
    latar: id => (window.LATAR && LATAR[id] ? olah(id, LATAR[id]) : null),
    potongan: (k, gbr) => olah(k, gbr),
    // di bawah karakter
    bawah(ctx, map, id, camX, camY, vw, vh) {
      if (!nyala() || !map || map.dalam) return;
      const t = performance.now() / 1000;
      basah = Math.max(0, Math.min(1, basah + (hujan() ? 0.004 : -0.002)));
      ctx.save();
      ctx.imageSmoothingEnabled = true;
      air(ctx, id, camX, camY, vw, vh, t);
      if (gugur()) daunTanah(ctx, id, camX, camY, vw, vh);
      if (basah > 0) genangan(ctx, id, map, camX, camY, vw, vh, t);
      ctx.restore();
    },
    // di atas karakter
    atas(ctx, map, id, camX, camY, vw, vh) {
      if (!map || map.dalam) return;
      if (!nyala()) { if (hujan()) hujanTurun(ctx, vw, vh, performance.now() / 1000); return; }
      const t = performance.now() / 1000, n = malam(), k = kuatKabut(id);
      ctx.save();
      ctx.imageSmoothingEnabled = true;
      asap(ctx, id, camX, camY, t);
      if (!hujan() && n < 0.3) { kupu(ctx, map, camX, camY, t); burung(ctx, vw, vh, t); if (!k) awan(ctx, map, camX, camY, t); }
      daunJatuh(ctx, camX, camY, vw, vh, t, gugur() ? 16 : 3);
      if (k) kabut(ctx, camX, camY, vw, vh, t, k);
      if (hujan()) hujanTurun(ctx, vw, vh, t);
      ctx.restore();
    },
    langit(ctx, map, id, warnaMalam, camX, camY, skala, VW, VH) { ctx.save(); langit(ctx, map, id, warnaMalam, camX, camY, skala, VW, VH, performance.now() / 1000); ctx.restore(); }
  };
})();
