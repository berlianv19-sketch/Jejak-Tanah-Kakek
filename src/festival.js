// ==========================================
// FESTIVAL: pasar malam, lomba mancing, panen raya, dan petik apel, lengkap dengan permainan dan hadiah
// Tanggalnya ikut kalender di waktu.js.
// ==========================================
(function () {
  const hari = () => (state.day - 1) % 28 + 1, acak = (a, b) => a + Math.random() * (b - a);
  const kupon = n => { if (n) { state.kupon = (state.kupon || 0) + n; playSfx('coin'); } };
  const main = k => { const d = state.daily.picked; d[k] = (d[k] || 0) + 1; }, kali = k => state.daily.picked[k] || 0;

  const S = 'DejaVu Sans, Trebuchet MS, system-ui, sans-serif';
  const oval = (g, x, y, a, b, f, o = '#2a1a12', t = 3) => { g.beginPath(); g.ellipse(x, y, Math.max(0, a), Math.max(0, b), 0, 0, 7); if (f) { g.fillStyle = f; g.fill(); } if (o) { g.strokeStyle = o; g.lineWidth = t; g.stroke(); } };
  const tulis = (g, t, x, y, s, f = '#fff', o = '#2a1a12') => { g.font = `800 ${s}px ${S}`; g.textAlign = 'center'; g.lineJoin = 'round'; if (o) { g.strokeStyle = o; g.lineWidth = s / 5; g.strokeText(t, x, y); } g.fillStyle = f; g.fillText(t, x, y); };
  const langitMalam = (g, t) => { const c = g.createLinearGradient(0, 0, 0, 400); c.addColorStop(0, '#1b1740'); c.addColorStop(1, '#3d2a63'); g.fillStyle = c; g.fillRect(0, 0, 1200, 400); for (let i = 0; i < 26; i++) oval(g, 24 + i * 46, 20 + Math.sin(i * 0.9) * 9, 8, 8, ['#ffe066', '#ff7b7b', '#7bdcff', '#a8ff9e'][(i + Math.floor(t * 4)) % 4], null); };
  // posisi sentuhan di kanvas permainan
  function sentuh(g, f, geser) {
    const c = g.canvas, ke = e => { const r = c.getBoundingClientRect(); f((e.clientX - r.left) / r.width * 1200, (e.clientY - r.top) / r.height * 400); };
    c.style.touchAction = 'none';
    c.onpointerdown = e => { e.preventDefault(); ke(e); };
    if (geser) c.onpointermove = e => { if (e.buttons || e.pointerType !== 'mouse') ke(e); };
  }
  const juara = (nilai, lawan) => lawan.filter(l => l > nilai).length + 1;
  function hadiahLomba(nama, no, hadiah) { state.money += hadiah; catat('festival'); if (no === 1) catat('juara'); playSfx('coin'); return `Raka juara ${no} ${nama}! Hadiah ${rupiah(hadiah)}.${no === 1 ? ' 🏆' : ''}`; }

  // ---------- Lempar balon ----------
  const lemparBalon = () => permainanMini('Lempar Balon', 'Ketuk balon yang naik! Emas bernilai 3, yang hitam mengurangi 2.', '🎈 Mulai melempar', (g, selesai, pesan) => {
    let t = 0, skor = 0, jalan = false, muncul = 0; const B = [], P = [];
    sentuh(g, (x, y) => {
      if (!jalan) return;
      const i = B.findIndex(b => Math.hypot(b.x - x, (b.y - y) * 0.85) < 46);
      P.push({ x, y, t: 0, w: i < 0 ? null : B[i].w });
      if (i < 0) return playSfx('hoe');
      skor = Math.max(0, skor + B[i].n); playSfx(B[i].n > 0 ? 'pop' : 'hoe'); B.splice(i, 1); pesan(`Nilai ${skor}`);
    });
    return { tekan() { jalan = true; }, gambar(dt) {
      langitMalam(g, t);
      if (jalan) { t += dt; muncul -= dt; if (muncul < 0) { muncul = acak(0.28, 0.6); const q = Math.random(), n = q < 0.14 ? 3 : q < 0.3 ? -2 : 1; B.push({ x: acak(70, 1130), y: 450, v: acak(85, 150) + t * 4, n, w: n === 3 ? '#ffc933' : n < 0 ? '#3a3440' : ['#e5483b', '#4a90d9', '#45a85a', '#e77ab0'][Math.floor(acak(0, 4))] }); } }
      for (const b of B) { if (jalan) b.y -= b.v * dt; const x = b.x + Math.sin(b.y / 40) * 10; b.x += 0; g.strokeStyle = '#d8d2c4'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, b.y + 38); g.quadraticCurveTo(x + 8, b.y + 56, x, b.y + 76); g.stroke(); oval(g, x, b.y, 31, 38, b.w); oval(g, x - 11, b.y - 14, 7, 10, 'rgba(255,255,255,.55)', null); if (b.n === 3) tulis(g, '★', x, b.y + 11, 30, '#fff'); }
      for (let i = B.length; i--;) if (B[i].y < -60) B.splice(i, 1);
      for (const p of P) { p.t += dt; for (let i = 0; i < 9; i++) { const s = i / 9 * 6.28, r = 18 + p.t * 150; if (p.w) oval(g, p.x + Math.cos(s) * r, p.y + Math.sin(s) * r, 6 * (1 - p.t * 3), 6 * (1 - p.t * 3), p.w, null); } if (!p.w) tulis(g, '×', p.x, p.y + 12, 40); }
      for (let i = P.length; i--;) if (P[i].t > 0.33) P.splice(i, 1);
      tulis(g, jalan ? `${Math.ceil(20 - t)}` : 'SIAP?', 600, jalan ? 76 : 230, jalan ? 46 : 90);
      if (t >= 20) { const k = Math.floor(skor / 3); kupon(k); selesai(`Nilai ${skor}. Raka mendapat ${k} kupon! (punya ${state.kupon || 0})`); }
    } };
  });

  // ---------- Pancing bebek ----------
  const pancingBebek = () => permainanMini('Pancing Bebek', 'Tekan tombol saat kail tepat di atas bebek. Lima kali kesempatan!', '🎣 Turunkan kail', (g, selesai, pesan) => {
    let t = 0, sisa = 5, dapat = 0, kail = 0, angkat = null, kx = 600; const D = [0, 1, 2, 3, 4, 5, 6].map(i => ({ p: i / 7, n: [1, 1, 2, 1, 3, 1, 2][i], ada: true }));
    return { tekan() { if (kail || !sisa) return; kail = 0.001; sisa--; playSfx('water'); }, gambar(dt) {
      t += dt; langitMalam(g, t);
      oval(g, 600, 285, 520, 92, '#2f7f9e', '#2a1a12', 6); oval(g, 600, 280, 500, 80, '#58a9c4', null);
      for (let i = 0; i < 8; i++) { g.strokeStyle = 'rgba(225,246,252,.5)'; g.lineWidth = 3; g.beginPath(); g.ellipse(250 + i * 100 + Math.sin(t + i) * 20, 270 + (i % 3) * 22, 30, 6, 0, 0.3, 2.6); g.stroke(); }
      if (!kail) kx = 600 + Math.sin(t * 1.25) * 430;
      for (const d of D) {
        d.p = (d.p + dt * 0.075) % 1; if (!d.ada) continue;
        const s = d.p * 6.283; d.x = 600 + Math.cos(s) * 430; d.y = 280 + Math.sin(s) * 52; d.z = Math.sin(s);
      }
      if (kail) {
        kail += dt * 1.5;
        if (!angkat && kail > 0.5) { const d = D.filter(q => q.ada && Math.abs(q.x - kx) < 48).sort((a, b) => b.z - a.z)[0]; if (d) { angkat = d; d.ada = false; dapat += d.n; playSfx('coin'); pesan(`Dapat! Nomor ${d.n}. Sisa ${sisa} kali.`); } else { angkat = { n: 0 }; playSfx('hoe'); pesan(`Lolos... Sisa ${sisa} kali.`); } }
        if (kail >= 1) { if (angkat && angkat.n) { const q = angkat; setTimeout(() => { q.ada = true; }, 2200); } kail = 0; angkat = null; if (!sisa) { kupon(dapat); return selesai(`Raka mendapat ${dapat} kupon! (punya ${state.kupon || 0})`); } }
      }
      const bebek = (x, y, k) => { oval(g, x, y, 34, 22, '#ffd94a'); oval(g, x + 24 * k, y - 24, 17, 16, '#ffd94a'); g.fillStyle = '#f0762a'; g.strokeStyle = '#2a1a12'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 39 * k, y - 27); g.lineTo(x + 56 * k, y - 21); g.lineTo(x + 39 * k, y - 16); g.closePath(); g.fill(); g.stroke(); oval(g, x + 28 * k, y - 27, 2.6, 3, '#2a1a12', null); oval(g, x - 6 * k, y - 3, 15, 9, '#f2b92e', '#b07c12', 2); };
      for (const d of D.filter(q => q.ada && q.x).sort((a, b) => a.y - b.y)) bebek(d.x, d.y + Math.sin(t * 3 + d.p * 20) * 3, d.z > 0 ? -1 : 1);
      const dalam = kail ? Math.sin(Math.min(1, kail) * Math.PI) : 0, ky = 110 + dalam * 150;
      g.strokeStyle = '#f5ecd8'; g.lineWidth = 3; g.beginPath(); g.moveTo(kx, 46); g.lineTo(kx, ky); g.stroke(); g.strokeStyle = '#d5dae0'; g.lineWidth = 6; g.beginPath(); g.arc(kx - 8, ky + 4, 9, 0, 3.3); g.stroke();
      if (angkat && angkat.n && kail > 0.5) { bebek(kx, ky + 34, 1); tulis(g, `+${angkat.n}`, kx + 64, ky + 10, 40, '#ffe066'); }
      for (let i = 0; i < 5; i++) oval(g, 60 + i * 30, 376, 9, 9, i < sisa ? '#ffd94a' : '#4a3f63');
      tulis(g, `${dapat} kupon`, 1090, 384, 28);
    } };
  });

  // ---------- Lomba panen: tangkap sayuran ----------
  const lombaPanen = () => permainanMini('Lomba Panen', 'Geser jari untuk menggerakkan keranjang. Hindari sayuran busuk!', '🧺 Mulai panen', (g, selesai, pesan) => {
    let t = 0, x = 600, tx = 600, skor = 0, jalan = false, muncul = 0; const J = [], L = [acak(19, 27), acak(15, 31)].map(Math.round), K = [['🥕', 1], ['🌽', 1], ['🥬', 1], ['🍅', 1], ['🍎', 2], ['⭐', 5], ['🍂', -3]];
    sentuh(g, a => { tx = a; jalan = true; }, true);
    return { tekan() { jalan = true; }, gambar(dt) {
      const c = g.createLinearGradient(0, 0, 0, 400); c.addColorStop(0, '#9fd8ef'); c.addColorStop(0.62, '#d7efc0'); c.addColorStop(0.63, '#8dbb4c'); c.addColorStop(1, '#6f9c38'); g.fillStyle = c; g.fillRect(0, 0, 1200, 400);
      for (let i = 0; i < 9; i++) { g.fillStyle = '#7b4a26'; g.beginPath(); g.ellipse(70 + i * 134, 372, 62, 12, 0, 0, 7); g.fill(); }
      if (jalan) { t += dt; muncul -= dt; if (muncul < 0) { muncul = Math.max(0.24, 0.62 - t * 0.014); const q = Math.random(), k = q < 0.05 ? K[5] : q < 0.24 ? K[6] : K[Math.floor(acak(0, 5))]; J.push({ x: acak(60, 1140), y: -30, v: acak(150, 220) + t * 5, k, r: acak(0, 6) }); } }
      x += (tx - x) * Math.min(1, dt * 13);
      for (let i = J.length; i--;) {
        const j = J[i]; j.y += j.v * dt; j.r += dt * 2;
        g.save(); g.translate(j.x, j.y); g.rotate(Math.sin(j.r) * 0.4); g.font = '46px system-ui, "Noto Color Emoji"'; g.textAlign = 'center'; g.fillText(j.k[0], 0, 16); g.restore();
        if (j.y > 300 && j.y < 350 && Math.abs(j.x - x) < 74) { skor = Math.max(0, skor + j.k[1]); playSfx(j.k[1] > 0 ? 'pop' : 'hoe'); J.splice(i, 1); pesan(`Nilai Raka ${skor}`); } else if (j.y > 420) J.splice(i, 1);
      }
      g.lineWidth = 5; g.strokeStyle = '#2a1a12'; g.fillStyle = '#c58a45'; g.beginPath(); g.moveTo(x - 72, 318); g.lineTo(x + 72, 318); g.lineTo(x + 54, 374); g.lineTo(x - 54, 374); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = '#8a5a2a'; g.lineWidth = 3; for (let i = -2; i < 3; i++) { g.beginPath(); g.moveTo(x + i * 27, 320); g.lineTo(x + i * 21, 372); g.stroke(); } oval(g, x, 318, 73, 11, '#e0a65c', '#2a1a12', 5);
      tulis(g, jalan ? `${Math.ceil(24 - t)}` : 'SIAP?', 600, jalan ? 60 : 200, jalan ? 46 : 90);
      if (t >= 24) { const no = juara(skor, L); main('lombaPanen'); selesai(`${hadiahLomba('Lomba Panen', no, [120000, 50000, 20000][no - 1])} Nilai: Raka ${skor}, Robin ${L[0]}, Rafly ${L[1]}.`); }
    } };
  });

  // ---------- Lomba mancing ----------
  const lombaMancing = () => permainanMini('Lomba Mancing', 'Ketuk tombol berulang supaya kotak hijau tetap menutupi ikan!', '🎣 TARIK!', (g, selesai, pesan) => {
    let t = 0, y = 0.5, v = 0, ik = 0.5, tuju = 0.5, ganti = 0, maju = 0.25, berat = 0, ke = 1, jalan = false, jeda = 0, akhir = ''; const B = [acak(2.2, 5.2), acak(1.8, 6)].map(n => Math.round(n * 10) / 10), N = ['Wader', 'Nila', 'Ikan Mas', 'Gurame Raksasa'];
    const besar = () => [0.7, 1.4, 2.3, 3.6][Math.min(3, ke - 1)];
    return { tekan() { jalan = true; v -= 0.48; playSfx('pop'); }, gambar(dt) {
      const c = g.createLinearGradient(0, 0, 0, 400); c.addColorStop(0, '#a9dcef'); c.addColorStop(0.3, '#cfeccb'); c.addColorStop(0.31, '#4f9dba'); c.addColorStop(1, '#1f5b78'); g.fillStyle = c; g.fillRect(0, 0, 1200, 400);
      for (let i = 0; i < 14; i++) { g.strokeStyle = 'rgba(220,244,250,.35)'; g.lineWidth = 4; g.beginPath(); g.moveTo((i * 97 + t * 30) % 1200, 150 + i * 17); g.lineTo((i * 97 + t * 30) % 1200 + 60, 150 + i * 17); g.stroke(); }
      if (jeda > 0) { jeda -= dt; tulis(g, akhir, 420, 90, 42, '#ffe066'); if (jeda <= 0) { maju = 0.25; ik = tuju = 0.5; y = 0.5; v = 0; } }
      else if (jalan) {
        t += dt; v += 1.25 * dt; v *= 1 - dt * 1.1; y = Math.max(0, Math.min(1, y + v * dt)); if (y <= 0 || y >= 1) v *= -0.25;
        if ((ganti -= dt) < 0) { ganti = acak(0.5, 1.3) / (0.8 + ke * 0.18) * 1.15; tuju = acak(0.08, 0.92); }
        ik += (tuju - ik) * Math.min(1, dt * (1.3 + ke * 0.35) * 0.85);
        const kena = Math.abs(ik - y) < 0.18; maju += (kena ? 0.3 : -0.17) * dt;
        if (maju >= 1) { const k = Math.round(besar() * acak(0.85, 1.25) * 10) / 10; berat = Math.round((berat + k) * 10) / 10; state.inventory.fish++; catat('ikan'); akhir = `${N[Math.min(3, ke - 1)]} ${k} kg!`; ke++; jeda = 1.3; playSfx('coin'); pesan(`Total tangkapan Raka: ${berat} kg`); }
        else if (maju <= 0) { akhir = 'Lepas...'; jeda = 1; playSfx('hoe'); }
      }
      // ikan dan garis pancing
      const fx = 420 + Math.sin(t * 2.2) * 120, fy = 190 + ik * 160, r = 26 + ke * 7; g.strokeStyle = '#f5ecd8'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(140, 50); g.quadraticCurveTo(300, 70, fx - r, fy); g.stroke();
      g.save(); g.translate(fx, fy); g.scale(-1, 1); g.rotate(Math.sin(t * 9) * 0.1); oval(g, 0, 0, r, r * 0.52, ['#9ec6d8', '#7fa86b', '#f0913a', '#8a6fb0'][Math.min(3, ke - 1)]); g.fillStyle = '#d86f2a'; g.beginPath(); g.moveTo(-r + 4, 0); g.lineTo(-r - 24, -18); g.lineTo(-r - 24, 18); g.closePath(); g.fill(); g.stroke(); oval(g, r * 0.55, -5, 4, 4, '#fff', '#2a1a12', 2); g.restore();
      // tiang tarikan
      g.fillStyle = '#f6e7cb'; g.strokeStyle = '#2a1a12'; g.lineWidth = 5; g.beginPath(); g.roundRect(900, 30, 74, 340, 14); g.fill(); g.stroke(); g.fillStyle = Math.abs(ik - y) < 0.18 ? '#4fc06a' : '#9ccf8a'; g.beginPath(); g.roundRect(907, 38 + y * 216, 60, 108, 10); g.fill(); g.font = '40px system-ui, "Noto Color Emoji"'; g.textAlign = 'center'; g.fillText('🐟', 937, 106 + ik * 216);
      g.fillStyle = '#42210b'; g.beginPath(); g.roundRect(1010, 30, 34, 340, 10); g.fill(); g.fillStyle = maju > 0.6 ? '#4ade80' : maju > 0.3 ? '#facc15' : '#ef4444'; g.beginPath(); g.roundRect(1015, 365 - 330 * Math.max(0, Math.min(1, maju)), 24, 330 * Math.max(0, Math.min(1, maju)), 8); g.fill();
      tulis(g, jalan ? `${Math.max(0, Math.ceil(40 - t))} detik` : 'Ketuk TARIK!', 200, 372, 34);
      if (t >= 40 && jeda <= 0) { const no = juara(berat, B); main('lombaMancing'); selesai(`${hadiahLomba('Lomba Mancing', no, [120000, 50000, 20000][no - 1])} Raka ${berat} kg, Budi ${B[0]} kg, Rafly ${B[1]} kg.`); }
    } };
  });

  // ---------- Petik apel ----------
  const petikApel = () => permainanMini('Petik Apel', 'Ketuk apel yang MERAH. Yang hijau belum matang, yang cokelat sudah busuk!', '🍎 Mulai memetik', (g, selesai, pesan) => {
    let t = 0, skor = 0, jalan = false, muncul = 0; const A = [], L = [acak(11, 19), acak(9, 22)].map(Math.round), Q = [], tempat = [];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 9; j++) { const s = j / 9 * 6.28 + i, r = j % 3 ? 0.72 : 0.34; tempat.push([210 + i * 390 + Math.cos(s) * 150 * r, 150 + Math.sin(s) * 108 * r]); }
    sentuh(g, (x, y) => { if (!jalan) return; const i = A.findIndex(a => Math.hypot(a.x - x, a.y - y) < 42); if (i < 0) return; const u = A[i].u, n = u < 1.1 ? -1 : u < 2.9 ? 1 : -2; skor = Math.max(0, skor + n); Q.push({ x: A[i].x, y: A[i].y, n, t: 0 }); A.splice(i, 1); playSfx(n > 0 ? 'pop' : 'hoe'); pesan(`Apel merah: ${skor}`); });
    return { tekan() { jalan = true; }, gambar(dt) {
      const c = g.createLinearGradient(0, 0, 0, 400); c.addColorStop(0, '#a5dbf2'); c.addColorStop(0.75, '#dff2c8'); c.addColorStop(0.76, '#8fbf4d'); c.addColorStop(1, '#6f9c38'); g.fillStyle = c; g.fillRect(0, 0, 1200, 400);
      for (let i = 0; i < 3; i++) { const x = 210 + i * 390; oval(g, x, 372, 120, 14, 'rgba(40,60,20,.35)', null); g.fillStyle = '#8a5a2e'; g.strokeStyle = '#2a1a12'; g.lineWidth = 5; g.beginPath(); g.moveTo(x - 20, 240); g.lineTo(x - 30, 372); g.lineTo(x + 30, 372); g.lineTo(x + 20, 240); g.fill(); g.stroke(); for (const [a, b, r] of [[-100, 30, 78], [100, 30, 78], [0, -18, 108], [-50, 70, 74], [56, 68, 74]]) oval(g, x + a, 150 + b * 0.9, r + 3, r * 0.82 + 3, '#1f4717', null); for (const [a, b, r, f] of [[-100, 30, 78, '#4b8a33'], [100, 30, 78, '#478431'], [-50, 70, 74, '#427c2e'], [56, 68, 74, '#427c2e'], [0, -18, 108, '#5b9d3c'], [-30, -40, 56, '#6fb04a']]) oval(g, x + a, 150 + b * 0.9, r, r * 0.82, f, null); }
      if (jalan) { t += dt; muncul -= dt; if (muncul < 0) { muncul = Math.max(0.3, 0.75 - t * 0.016); const k = tempat.filter(p => !A.some(a => a.x === p[0] && a.y === p[1])); if (k.length) { const p = k[Math.floor(acak(0, k.length))]; A.push({ x: p[0], y: p[1], u: 0 }); } } }
      for (let i = A.length; i--;) { const a = A[i]; if (jalan) a.u += dt * (0.9 + t * 0.016); if (a.u > 4.2) { A.splice(i, 1); continue; } const s = Math.min(1, a.u * 3) * 25, f = a.u < 1.1 ? '#a8c93a' : a.u < 2.9 ? '#e5382b' : '#7a5230'; g.strokeStyle = '#4a2f16'; g.lineWidth = 4; g.beginPath(); g.moveTo(a.x, a.y - s + 3); g.lineTo(a.x + 4, a.y - s - 9); g.stroke(); oval(g, a.x, a.y, s, s * 0.95, f, '#2a1a12', 4); oval(g, a.x - s * 0.35, a.y - s * 0.4, s * 0.24, s * 0.3, 'rgba(255,255,255,.6)', null); }
      for (let i = Q.length; i--;) { const q = Q[i]; q.t += dt; tulis(g, q.n > 0 ? '+1' : q.n, q.x, q.y - q.t * 70, 38, q.n > 0 ? '#ffe066' : '#ff8a7a'); if (q.t > 0.6) Q.splice(i, 1); }
      tulis(g, jalan ? `${Math.ceil(25 - t)}` : 'SIAP?', 600, jalan ? 385 : 230, jalan ? 40 : 90);
      if (t >= 25) { const no = juara(skor, L), n = Math.min(12, Math.ceil(skor / 2)); main('petikApel'); state.inventory.crops.apel += n; selesai(`${hadiahLomba('Petik Apel', no, [100000, 45000, 20000][no - 1])} Raka ${skor}, Indah ${L[0]}, Inara ${L[1]}. Apel +${n}.`); }
    } };
  });

  // ---------- Stan ----------
  const bayarMain = (nama, teks, k, batas, harga, mulai, gb) => openModal(nama, teks, [{ text: `▶️ Main (${rupiah(harga)}) | sisa ${Math.max(0, batas - kali(k))} kali`, action: () => {
    closeModal();
    if (kali(k) >= batas) return showToast('Sudah cukup untuk malam ini. Giliran yang lain, ya!');
    buy(harga, 'Semoga beruntung!', () => { main(k); mulai(); });
  } }], GB.potret(gb));
  const lomba = (nama, teks, k, mulai, gb) => openModal(nama, teks, [{ text: '🏁 Ikut lomba (-10 ⚡)', action: () => { closeModal(); if (kali(k)) return showToast('Raka sudah ikut lomba ini hari ini.'); if (consumeStamina(10)) mulai(); } }], GB.potret(gb));
  function tukar() {
    const H = [['🧸 Boneka Beruang', 8, () => { state.inventory.crops.boneka++; }], ['🪣 Pupuk x3', 4, () => { state.inventory.crops.pupuk = (state.inventory.crops.pupuk || 0) + 3; }], ['🌱 Bibit Apel x2', 6, () => { state.inventory.seeds.apel += 2; }], ['💰 Uang Rp 25.000', 5, () => { state.money += 25000; }]];
    openModal('Tukar Kupon', `Kupon Raka: ${state.kupon || 0}. Kupon didapat dari stan permainan dan tidak hangus.`, H.map(([n, k, f]) => ({ text: `${n} (${k} kupon)`, action: () => { if ((state.kupon || 0) < k) return showToast('Kuponnya belum cukup.'); state.kupon -= k; f(); playSfx('coin'); showToast(`${n} masuk tas!`); saveGame(); updateHUD(); tukar(); } })), GB.potret('hadiah'));
  }
  const STAN = [
    [7, 'alun_alun_batu', 'balon', 25.2, 16.1, [17, 24], () => bayarMain('Lempar Balon', '"Dua puluh detik, pecahkan sebanyak-banyaknya!"', 'balon', 4, 5000, lemparBalon, 'balon')],
    [7, 'alun_alun_batu', 'bebek', 27.9, 16.1, [17, 24], () => bayarMain('Pancing Bebek', '"Di perut bebeknya ada nomor. Nomor tiga paling susah!"', 'bebek', 4, 5000, pancingBebek, 'bebek')],
    [7, 'alun_alun_batu', 'hadiah', 10.8, 17.7, [17, 24], tukar],
    [11, 'desa_kakek', 'mancing', 8.2, 12.9, [7, 17], () => lomba('Lomba Mancing', '"Empat puluh detik, tangkapan terberat yang menang! Lawannya Kang Budi dan Rafly."', 'lombaMancing', lombaMancing, 'mancing')],
    [14, 'desa_kakek', 'panen', 25.8, 17.5, [7, 18], () => lomba('Lomba Panen', '"Tangkap sayurannya sebanyak mungkin. Robin dan Rafly sudah pemanasan, lho!"', 'lombaPanen', lombaPanen, 'panen')],
    [21, 'selecta_coban', 'apel', 24.5, 11.9, [7, 18], () => lomba('Lomba Petik Apel', '"Dua puluh lima detik! Hanya yang merah, ya. Indah dan Inara juga ikut."', 'petikApel', petikApel, 'apel')]
  ];
  const buka = s => hari() === s[0] && state.minutes >= s[5][0] * 60 && state.minutes < s[5][1] * 60;

  document.addEventListener('DOMContentLoaded', () => {
    ITEMS.boneka = { name: 'Boneka Beruang', price: 15000 };
    INFO.boneka = ['🧸', 'Boneka dari stan pasar malam. Banyak warga yang menyukainya sebagai hadiah.', 0];
    state.inventory.crops.boneka = state.inventory.crops.boneka || 0;
    for (const id of ['kanaya', 'inara', 'angel', 'zahra', 'indah']) SUKA[id][0].push('boneka');
    for (const s of STAN) BENDA_PETA.tambah(s[1], { gb: s[2], x: s[3], y: s[4], ada: () => buka(s), padat: [112, 26], sapa: s[6], lampu: [0, -50, 160], tetap: true });
    // untaian lampu di jalan tengah saat pasar malam
    BENDA_PETA.tambah('alun_alun_batu', { x: 27, y: 15.2, ada: () => buka(STAN[0]), gambar(c, x, y) {
      const t = performance.now() / 1000;
      for (const [x0, x1, y0] of [[-190, 190, -96], [-780, -560, -40]]) { c.strokeStyle = '#3a2a20'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i <= 12; i++) c[i ? 'lineTo' : 'moveTo'](x + x0 + (x1 - x0) * i / 12, y + y0 + Math.sin(i / 12 * 9.42) ** 2 * 18); c.stroke(); for (let i = 0; i <= 12; i++) { const a = x + x0 + (x1 - x0) * i / 12, b = y + y0 + Math.sin(i / 12 * 9.42) ** 2 * 18 + 6, w = ['#ffd75e', '#ff8a5c', '#9be36a', '#7fd0ff', '#ff9ccf'][(i + Math.floor(t * 2)) % 5]; c.globalAlpha = 0.3; c.fillStyle = w; c.beginPath(); c.arc(a, b, 12, 0, 7); c.fill(); c.globalAlpha = 1; c.beginPath(); c.arc(a, b, 4.5, 0, 7); c.fill(); } }
    } });
    // warga desa berkumpul di dekat lomba
    const lama = window.jobAcara;
    window.jobAcara = (id, npc) => {
      const s = STAN.find(s => s[1] === npc.map && s[0] !== 7 && buka(s));
      if (!s) return lama && lama(id, npc);
      const i = ['sari', 'budi', 'inara', 'kanaya', 'rafly', 'robin', 'indah', 'angel', 'zahra'].indexOf(id);
      return i < 0 ? null : { at: [Math.round(s[3]) - 3 + i % 6, Math.round(s[4]) + 1 + i % 2], dir: 'up', teks: '📣 Menonton lomba', gerak: true };
    };
  });
  window.FESTIVAL = { lemparBalon, pancingBebek, lombaPanen, lombaMancing, petikApel, tukar };
})();
