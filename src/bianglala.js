// ==========================================
// BIANGLALA ALUN-ALUN: berputar, menyala di malam hari, dan bisa dinaiki sampai puncak
// ==========================================
window.BIANGLALA = (function () {
  const RX = 126.7, RY = 139.9, BX = -22, BY = -13, N = 12, G = '#2a1a12';
  function garis(c, x0, y0, x1, y1, w, warna, tepi = 2.6) { c.lineCap = 'round'; c.strokeStyle = G; c.lineWidth = w + tepi; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.strokeStyle = warna; c.lineWidth = w; c.stroke(); }
  function cincin(c, x, y, k, w, warna, terang) {
    c.strokeStyle = G; c.lineWidth = w + 2.8; c.beginPath(); c.ellipse(x, y, RX * k, RY * k, 0, 0, 7); c.stroke();
    c.strokeStyle = warna; c.lineWidth = w; c.stroke();
    c.strokeStyle = terang; c.lineWidth = 1.2; c.beginPath(); c.ellipse(x - 0.8, y - 0.8, RX * k, RY * k, 0, 3.3, 5.6); c.stroke();
  }
  // x, y: poros depan dalam piksel layar
  function gambar(c, x, y, malam) {
    if (x < -240 || x > c.canvas.width + 240) return;
    const t = performance.now() / 1000, p = t * 0.13, bx = x + BX, by = y + BY;
    const titik = (i, a, b, k = 1) => [a + Math.cos(p + i / N * 6.2832) * RX * k, b + Math.sin(p + i / N * 6.2832) * RY * k];
    c.save();
    // kaki belakang
    garis(c, bx, by, x - 97, y + 166, 9, '#c9962a'); garis(c, bx, by, x + 42, y + 138, 9, '#c9962a');
    // lingkar belakang
    for (let i = 0; i < N; i++) { const [a, b] = titik(i, bx, by); garis(c, bx, by, a, b, 2.2, '#7d90b4', 1.6); }
    cincin(c, bx, by, 0.62, 2.2, '#7d90b4', '#a9b8d4'); cincin(c, bx, by, 1, 4.6, '#d9a62c', '#f7dc8a');
    // kabin selalu tegak dan sedikit berayun
    for (let i = 0; i < N; i++) {
      const [a, b] = titik(i, x + BX / 2, y + BY / 2), [d, e] = titik(i, bx, by), [f, g] = titik(i, x, y);
      garis(c, d, e, f, g, 2.4, '#8b93a3', 1.8);
      c.save(); c.translate(a, b); c.rotate(Math.sin(t * 1.3 + i) * 0.035);
      const k = GB[`k${i % 4}`]; if (k.img.naturalWidth) { c.imageSmoothingEnabled = true; c.drawImage(k.img, -k.w / 2, -4, k.w, k.h); }
      if (malam) { c.globalAlpha = 0.5; c.fillStyle = '#ffe9a0'; c.fillRect(-15, 13, 30, 14); c.globalAlpha = 1; }
      c.restore();
    }
    // lingkar depan
    for (let i = 0; i < N; i++) { const [a, b] = titik(i, x, y); garis(c, x, y, a, b, 2.6, '#a9b3cc', 1.8); }
    cincin(c, x, y, 0.62, 2.6, '#a9b3cc', '#dfe6f4'); cincin(c, x, y, 1, 5.6, '#efb92e', '#ffeaa0');
    // kaki depan
    garis(c, x, y, x - 60, y + 197, 12, '#efb92e', 3.4); garis(c, x, y, x + 72, y + 160, 12, '#efb92e', 3.4);
    c.strokeStyle = '#ffe79a'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x - 4, y + 4); c.lineTo(x - 63, y + 195); c.moveTo(x + 3, y + 4); c.lineTo(x + 70, y + 158); c.stroke();
    for (const [r, w] of [[19, G], [16.5, '#efb92e'], [11, '#b98a22'], [8.5, '#f7dc8a']]) { c.fillStyle = w; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
    if (malam) for (let j = 0; j < 48; j++) {
      const s = j / 48 * 6.2832 + p, w = ['#ffe066', '#ff7b7b', '#7bdcff', '#a8ff9e'][(j + Math.floor(t * 5)) % 4], a = x + Math.cos(s) * RX, b = y + Math.sin(s) * RY;
      c.globalAlpha = 0.25; c.fillStyle = w; c.beginPath(); c.arc(a, b, 8, 0, 7); c.fill(); c.globalAlpha = 1; c.beginPath(); c.arc(a, b, 2.8, 0, 7); c.fill();
    }
    c.restore();
  }

  // ---------- Naik: pemandangan seluruh Batu dari dalam kabin ----------
  const KATA = [
    ['Kabinnya mulai naik. Orang-orang di taman tampak makin kecil.', 'Itu Pos Ketan! Dari sini kelihatan antreannya.'],
    ['Angin gunungnya sejuk sekali di atas sini.', 'Lihat, sungai itu mengalir sampai ke desa Kakek!'],
    ['Dari puncak, kebun Kakek cuma setitik hijau. Tapi Raka langsung mengenalinya.', 'Semua yang kita kenal ada di bawah sana, ya.'],
    ['Perlahan kabin turun lagi. Rasanya ingin naik sekali lagi.', 'Terima kasih sudah mengajak naik!']
  ];
  function teman() {
    const n = Object.keys(state.npcs).filter(id => window.ANIM && ANIM[id] && (state.npcs[id].married || state.npcs[id].hearts >= 4) && id !== 'hendra');
    return n.find(id => state.npcs[id].married) || n.find(id => state.npcs[id].map === 'alun_alun_batu') || n[state.day % Math.max(1, n.length)];
  }
  function naik() {
    const layar = elemen('div'), c = elemen('canvas'), kata = elemen('div'), lewati = elemen('button', '', 'Turun ⏭'), g = c.getContext('2d'), kawan = teman(), R = Math.min(1.5, window.devicePixelRatio || 1);
    layar.id = 'naik-bianglala';
    layar.style.cssText = 'position:absolute;inset:0;z-index:40;background:#0d1524;opacity:0;transition:opacity .7s';
    c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%';
    kata.style.cssText = 'position:absolute;left:50%;bottom:16px;transform:translateX(-50%);max-width:76vw;padding:8px 18px;background:#fff8e6;border:3px solid #6b3f1d;border-radius:13px;color:#3b1d0a;font:700 14px/1.4 "Trebuchet MS",system-ui,sans-serif;text-align:center';
    lewati.style.cssText = 'position:absolute;right:14px;top:14px;min-height:40px;padding:0 16px;border-radius:20px;border:2px solid #fff6df;background:rgba(20,14,18,.7);color:#fff6df;font:700 13px "Trebuchet MS",system-ui,sans-serif';
    layar.append(c, kata, lewati);
    document.getElementById('game-container').appendChild(layar);
    setTimeout(() => { layar.style.opacity = 1; }, 20);
    window.suasanaCerita = { lagu: 'gunung', hujan: 0 };
    const malam = state.minutes >= 18 * 60 || state.minutes < 5.5 * 60, senja = !malam && state.minutes >= 16.5 * 60, LAMA = 26, mulai = performance.now(), pesta = window.acaraHariIni && acaraHariIni() && malam;
    let hidup = true, no = -1;
    const selesai = () => {
      if (!hidup) return;
      hidup = false;
      layar.style.opacity = 0;
      window.suasanaCerita = null;
      setTimeout(() => {
        layar.remove();
        state.stamina = Math.min(state.maxStamina, state.stamina + 25);
        catat('bianglala');
        if (kawan && !state.daily.picked.bianglala) { state.daily.picked.bianglala = true; state.npcs[kawan].hearts = Math.min(5, state.npcs[kawan].hearts + 1); showToast(`Segar sekali! +25 ⚡, dan keakraban dengan ${state.npcs[kawan].name} naik.`); }
        else showToast('Kota Batu indah sekali dari atas! (+25 ⚡)');
        advanceTime(30);
        saveGame();
      }, 700);
    };
    lewati.onclick = selesai;
    const acak = n => { const s = Math.sin(n * 91.7) * 4375.5; return s - Math.floor(s); };
    (function bingkai() {
      if (!hidup) return;
      const t = (performance.now() - mulai) / 1000, u = Math.min(1, t / LAMA), tinggi = Math.sin(u * Math.PI) ** 1.25, W = c.width = Math.round(VW * R), H = c.height = Math.round(VH * R), P = window.GAMBAR_WILAYAH;
      if (u >= 1) return selesai();
      const k = Math.min(3, Math.floor(u * 4));
      if (k !== no) { no = k; const dua = kawan && k % 2; kata.textContent = dua ? `${state.npcs[kawan].name}: "${KATA[k][1]}"` : KATA[k][0]; }
      // pemandangan: makin tinggi makin luas
      if (P && P.naturalWidth) {
        const pw = P.naturalWidth, ph = P.naturalHeight, lebar = pw * (0.2 + 0.72 * tinggi), isi = lebar * H / W, cx = pw * (0.735 - 0.235 * tinggi), cy = ph * (0.42 + 0.1 * tinggi);
        const sx = Math.max(0, Math.min(pw - lebar, cx - lebar / 2)), sy = Math.max(0, Math.min(ph - isi, cy - isi / 2));
        g.imageSmoothingQuality = 'high'; g.drawImage(P, sx, sy, lebar, Math.min(ph, isi), 0, 0, W, H);
      }
      if (malam || senja) { g.fillStyle = malam ? 'rgba(12,18,52,.62)' : 'rgba(255,130,50,.2)'; g.fillRect(0, 0, W, H); }
      if (malam) { g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 90; i++) { const x = acak(i) * W, y = acak(i + 200) * H, r = (2 + acak(i + 400) * 4) * R * (1.3 - tinggi * 0.6), q = g.createRadialGradient(x, y, 0, x, y, r * 3); q.addColorStop(0, `rgba(255,${200 + acak(i) * 50 | 0},120,${0.5 + 0.3 * Math.sin(t * 2 + i)})`); q.addColorStop(1, 'rgba(255,180,80,0)'); g.fillStyle = q; g.fillRect(x - r * 3, y - r * 3, r * 6, r * 6); } g.globalCompositeOperation = 'source-over'; }
      // awan lewat di depan
      for (let i = 0; i < 7; i++) { const x = ((acak(i + 9) + t * (0.012 + acak(i) * 0.014)) % 1.4 - 0.2) * W, y = (acak(i + 30) * 0.75 - 0.1 + tinggi * 0.25) * H, s = (40 + acak(i + 50) * 60) * R; g.globalAlpha = tinggi * (malam ? 0.16 : 0.5); g.fillStyle = '#fff'; for (const [a, b, r] of [[0, 0, 1], [0.9, 0.15, 0.75], [-0.9, 0.18, 0.7], [0.35, -0.4, 0.7]]) { g.beginPath(); g.ellipse(x + a * s, y + b * s, s * r, s * r * 0.55, 0, 0, 7); g.fill(); } g.globalAlpha = 1; }
      if (!malam && tinggi > 0.5) for (let i = 0; i < 4; i++) { const x = ((t * 0.05 + acak(i)) % 1.1) * W, y = H * (0.2 + acak(i + 3) * 0.3), f = Math.sin(t * 9 + i * 2) * 5 * R; g.strokeStyle = '#3b3340'; g.lineWidth = 2 * R; g.beginPath(); g.moveTo(x - 9 * R, y - f); g.quadraticCurveTo(x - 4 * R, y - 4 * R, x, y); g.quadraticCurveTo(x + 4 * R, y - 4 * R, x + 9 * R, y - f); g.stroke(); }
      if (pesta) for (let i = 0; i < 5; i++) { const q = (t * 0.45 + acak(i)) % 1, n = Math.floor(t * 0.45 + acak(i)), x = acak(n * 7 + i) * W, y = acak(n * 3 + i) * H * 0.45 + 20, r = q * 70 * R; g.globalAlpha = 1 - q; g.strokeStyle = ['#ffd75e', '#ff8a5c', '#9be36a', '#7fd0ff', '#ff9ccf'][(n + i) % 5]; g.lineWidth = 2.4 * R; for (let j = 0; j < 18; j++) { const s = j / 18 * 6.283; g.beginPath(); g.moveTo(x + Math.cos(s) * r * 0.75, y + Math.sin(s) * r * 0.75); g.lineTo(x + Math.cos(s) * r, y + Math.sin(s) * r); g.stroke(); } g.globalAlpha = 1; }
      // kabin
      const ayun = Math.sin(t * 0.9) * 0.008;
      g.save(); g.translate(W / 2, 0); g.rotate(ayun); g.translate(-W / 2, 0);
      const m = 30 * R, a = 22 * R, b = H * 0.66, warna = '#c8372c';
      g.fillStyle = warna; g.beginPath(); g.rect(-m, -m, W + 2 * m, H + 2 * m); g.roundRect(m, a, W - 2 * m, b - a, 26 * R); g.fill('evenodd');
      g.strokeStyle = '#2a1a12'; g.lineWidth = 5 * R; g.beginPath(); g.roundRect(m, a, W - 2 * m, b - a, 26 * R); g.stroke(); g.strokeStyle = '#f2b23a'; g.lineWidth = 2.4 * R; g.beginPath(); g.roundRect(m - 5 * R, a - 5 * R, W - 2 * m + 10 * R, b - a + 10 * R, 30 * R); g.stroke();
      for (const x of [0.5]) { g.fillStyle = '#2a1a12'; g.fillRect(W * x - 7 * R, a, 14 * R, b - a); g.fillStyle = warna; g.fillRect(W * x - 4.5 * R, a, 9 * R, b - a); }
      g.fillStyle = 'rgba(255,255,255,.13)'; g.beginPath(); g.moveTo(W * 0.1, b); g.lineTo(W * 0.24, a); g.lineTo(W * 0.31, a); g.lineTo(W * 0.17, b); g.fill();
      g.fillStyle = '#8a4b24'; g.strokeStyle = '#2a1a12'; g.lineWidth = 4 * R; g.beginPath(); g.roundRect(W * 0.14, H * 0.83, W * 0.72, H * 0.3, 14 * R); g.fill(); g.stroke();
      const s = H / 412 * 1.55, duduk = (id, x) => { const q = ANIM[id] && ANIM[id].idle.up; if (q) { g.imageSmoothingEnabled = true; g.drawImage(q, 0, 0, 100, 84, x - 75 * s, H * 0.86 - 126 * s, 150 * s, 126 * s); } };
      duduk('raka', W * (kawan ? 0.36 : 0.5)); if (kawan) duduk(kawan, W * 0.64);
      g.fillStyle = '#a8602f'; g.beginPath(); g.roundRect(W * 0.14, H * 0.83, W * 0.72, H * 0.3, 14 * R); g.fill(); g.stroke();
      g.restore();
      requestAnimationFrame(bingkai);
    })();
  }
  return { gambar, naik };
})();
