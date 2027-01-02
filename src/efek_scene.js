// ==========================================
// GERAKAN UNTUK SCENE CERITA: dipakai scene8.js sampai scene17.js
// Semua ukuran memakai satuan gambar 2000x1125.
// ==========================================
window.EFEK = (function () {
  const acak = i => { const s = Math.sin(i * 127.1) * 43758.5453; return s - Math.floor(s); };
  const sisa = (v, n) => ((v % n) + n) % n;
  // gumpalan lembut berbentuk elips
  function lembut(g, x, y, a, b, warna, kuat, putar = 0) {
    const c = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    c.addColorStop(0, `rgba(${warna},${Math.max(0, kuat)})`); c.addColorStop(1, `rgba(${warna},0)`);
    g.save(); g.translate(x, y); g.rotate(putar); g.scale(a, b); g.fillStyle = c; g.fillRect(-1, -1, 2, 2); g.restore();
  }
  const terang = (g, f) => { g.save(); g.globalCompositeOperation = 'lighter'; f(); g.restore(); };
  return {
    acak, lembut, terang,
    // bagian gambar berayun dari titik tumpu (y pangkal)
    ayun(g, im, t, p, pangkal, kuat = 0.006, fase = 0) {
      const a = (Math.sin(t * 1.1 + fase) * 0.7 + Math.sin(t * 2.3 + fase) * 0.3) * kuat;
      g.save(); g.transform(1, 0, -a, 1, a * pangkal, 0);
      g.beginPath(); p.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.closePath(); g.clip();
      g.drawImage(im, 0, 0, 2000, 1125); g.restore();
    },
    // rumput bergelombang: tiap irisan dimiringkan dari pangkalnya
    rumput(g, im, t, x0, x1, atas, bawah = 1125, kuat = 0.035) {
      const k = im.naturalWidth / 2000;
      g.save(); g.beginPath(); g.rect(x0, atas, x1 - x0, bawah - atas); g.clip();
      for (let x = x0; x < x1; x += 10) {
        const a = (Math.sin(t * 1.5 - x * 0.007) * 0.7 + Math.sin(t * 2.7 - x * 0.015) * 0.3) * kuat;
        g.save(); g.transform(1, 0, -a, 1, a * bawah, 0); g.drawImage(im, x * k, atas * k, 12 * k, (bawah - atas) * k, x, atas, 12, bawah - atas); g.restore();
      }
      g.restore();
    },
    kabut(g, t, x0, x1, y0, y1, n = 7, kuat = 0.24, warna = '236,240,238') {
      for (let i = 0; i < n; i++) { const f = sisa(acak(i + 3) + t * (0.009 + acak(i + 20) * 0.009), 1); lembut(g, x0 + f * (x1 - x0), y0 + acak(i + 40) * (y1 - y0), (x1 - x0) * 0.2, 34, warna, kuat * Math.sin(f * Math.PI)); }
    },
    debu(g, t, x0, x1, y0, y1, n = 36, warna = '255,238,180', laju = 10) {
      terang(g, () => { for (let i = 0; i < n; i++) {
        const x = x0 + acak(i + 300) * (x1 - x0) + Math.sin(t * 0.45 + i) * 26, y = y1 - sisa(acak(i + 350) * (y1 - y0) + t * laju * (0.6 + acak(i + 400)), y1 - y0), h = Math.max(0, Math.sin(t * (0.7 + acak(i) * 0.5) + i * 2.1)), r = 1.6 + acak(i + 450) * 2;
        g.fillStyle = `rgba(${warna},${h * 0.2})`; g.beginPath(); g.arc(x, y, r * 2.8, 0, 7); g.fill();
        g.fillStyle = `rgba(${warna},${h * 0.8})`; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
      } });
    },
    daun(g, t, n = 10, warna = ['#a9793a', '#8f6a34', '#b8924a'], laju = 1, y0 = 100) {
      for (let i = 0; i < n; i++) {
        const q = sisa(t / (6.5 + acak(i + 220) * 5) * laju + acak(i + 240), 1), x = -60 + q * 2120, y = y0 + acak(i + 260) * 560 + Math.sin(q * 11 + i) * 46 + q * 260;
        g.save(); g.translate(x, y); g.rotate(q * 15 + i); g.scale(1, 0.35 + 0.5 * Math.abs(Math.sin(q * 20 + i)));
        g.fillStyle = warna[i % warna.length]; g.strokeStyle = 'rgba(50,36,16,.85)'; g.lineWidth = 1.5;
        g.beginPath(); g.moveTo(-11, 0); g.quadraticCurveTo(0, -8, 11, 0); g.quadraticCurveTo(0, 8, -11, 0); g.fill(); g.stroke(); g.restore();
      }
    },
    burung(g, t, x0, x1, y, n = 5) {
      g.strokeStyle = 'rgba(62,54,50,.75)'; g.lineWidth = 3; g.lineCap = 'round';
      for (let i = 0; i < n; i++) {
        const x = x0 + sisa(t * 21 + i * 42, x1 - x0), b = y + (i % 2) * 24 + i * 5 + Math.sin(t * 0.9 + i) * 8, s = 4 + Math.sin(t * 7 + i) * 4;
        g.globalAlpha = Math.max(0, Math.min(1, (x - x0) / 90, (x1 - x) / 90));
        g.beginPath(); g.moveTo(x - 11, b - s); g.quadraticCurveTo(x - 4, b - 2, x, b + 2); g.quadraticCurveTo(x + 4, b - 2, x + 11, b - s); g.stroke();
      }
      g.globalAlpha = 1;
    },
    // nyala lampu minyak atau bohlam
    lampu(g, t, x, y, r, warna = '255,196,100', kuat = 0.34) {
      terang(g, () => lembut(g, x, y, r, r, warna, kuat * (0.88 + 0.07 * Math.sin(t * 8 + x) + 0.05 * Math.sin(t * 13.7 + y))));
    },
    // berkas cahaya dari titik (x, y)
    sinar(g, t, x, y, arah, lebar, panjang, n = 5, kuat = 0.1, warna = '255,232,165') {
      terang(g, () => { for (let i = 0; i < n; i++) { const a = arah + (i / Math.max(1, n - 1) - 0.5) * lebar + Math.sin(t * 0.2 + i) * 0.01, p = panjang / 2; lembut(g, x + Math.cos(a) * p, y + Math.sin(a) * p, p, panjang * 0.035 + i % 3 * 10, warna, kuat * (0.72 + 0.28 * Math.sin(t * 0.8 + i * 1.7)), a); } });
    },
    kilau(g, t, x, y, r = 28, tiap = 4, fase = 0) {
      const q = sisa(t + fase, tiap);
      if (q > 0.85) return;
      const s = Math.sin(q / 0.85 * Math.PI) * r;
      terang(g, () => { g.fillStyle = 'rgba(255,248,220,.95)'; g.beginPath(); g.moveTo(x, y - s); g.quadraticCurveTo(x, y, x + s, y); g.quadraticCurveTo(x, y, x, y + s); g.quadraticCurveTo(x, y, x - s, y); g.quadraticCurveTo(x, y, x, y - s); g.fill(); });
    },
    asap(g, t, x, y, lebar, n = 9, kuat = 0.2) {
      for (let i = 0; i < n; i++) { const q = sisa(t / (3.4 + acak(i) * 1.6) + acak(i + 30), 1); lembut(g, x + (acak(i + 60) - 0.5) * lebar + Math.sin(t * 0.9 + i + q * 4) * 16, y - q * 190, 30 + q * 46, 22 + q * 40, '250,244,230', kuat * Math.sin(q * Math.PI)); }
    },
    airMata(g, t, x, y, fase = 0, jauh = 60) {
      const p = sisa(t + fase, 5) / 2.3;
      if (p > 1) return;
      const Z = y + p * p * jauh, w = Math.sin(p * Math.PI);
      g.fillStyle = `rgba(214,236,250,${0.85 * w})`; g.beginPath(); g.moveTo(x, Z - 9); g.quadraticCurveTo(x + 5, Z + 1, x, Z + 4); g.quadraticCurveTo(x - 5, Z + 1, x, Z - 9); g.fill();
      g.fillStyle = `rgba(255,255,255,${0.9 * w})`; g.beginPath(); g.arc(x - 1, Z, 1.2, 0, 7); g.fill();
    },
    hujan(g, t, n = 190) {
      g.lineCap = 'round';
      for (let i = 0; i < n; i++) {
        const y = sisa(acak(i + 300) * 1300 + t * (1300 + acak(i) * 900), 1300) - 100, x = acak(i + 600) * 2500 - y * 0.36, l = 34 + acak(i + 900) * 50;
        g.strokeStyle = `rgba(196,216,242,${0.16 + acak(i + 50) * 0.3})`; g.lineWidth = 1.5 + acak(i + 70) * 1.8;
        g.beginPath(); g.moveTo(x, y); g.lineTo(x - l * 0.36, y + l); g.stroke();
      }
    },
    percik(g, t, kolam) {
      for (const [x0, x1, y0, y1, n] of kolam) for (let i = 0; i < n; i++) {
        const lama = 0.75, putaran = Math.floor(t / lama + acak(i + x0)), q = sisa(t / lama + acak(i + x0), 1), k = i * 7 + putaran * 13 + x0, x = x0 + acak(k) * (x1 - x0), y = y0 + acak(k + 1) * (y1 - y0);
        g.strokeStyle = `rgba(205,224,246,${0.6 * (1 - q)})`; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, 4 + q * 20, 1.5 + q * 7, 0, 0, 7); g.stroke();
      }
    },
    siram(g, t, x, y, sebar, turun) {
      for (let i = 0; i < 24; i++) { const q = sisa(t / (0.62 + acak(i) * 0.14) + acak(i + 30), 1), X = x + acak(i + 60) * 8 + (16 + acak(i + 120) * sebar) * q, Y = y + acak(i + 90) * 20 + 20 * q + (turun - acak(i + 150) * 20) * q * q; g.strokeStyle = `rgba(205,238,250,${0.85 - q * 0.25})`; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(X, Y); g.lineTo(X - 1.5, Y - 5 - q * 9); g.stroke(); }
    },
    konfeti(g, t, n = 70) {
      const W = ['#e5483b', '#f5c52c', '#3b82c4', '#35a94c', '#f08bb0', '#fff3d6'];
      for (let i = 0; i < n; i++) {
        const q = sisa(t / (6 + acak(i) * 4) + acak(i + 30), 1), x = acak(i + 60) * 2000 + Math.sin(t * 1.3 + i) * 34, y = -30 + q * 1190;
        g.save(); g.translate(x, y); g.rotate(t * (1 + acak(i + 90) * 2) + i); g.scale(1, Math.cos(t * 4 + i * 1.7)); g.fillStyle = W[i % W.length]; g.fillRect(-9, -5, 18, 10); g.restore();
      }
    },
    // tepi memudar, tanda masa lalu
    kenangan(g, kuat = 0.5, warna = '255,236,190') {
      const v = g.createRadialGradient(1000, 540, 620, 1000, 540, 1250);
      v.addColorStop(0, `rgba(${warna},0)`); v.addColorStop(1, `rgba(${warna},${kuat})`);
      g.fillStyle = v; g.fillRect(0, 0, 2000, 1125);
    }
  };
})();
