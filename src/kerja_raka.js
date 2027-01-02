// ==========================================
// GERAK KERJA RAKA: mencangkul, menyiram, menanam, memanen, dan memancing
// Memakai gambar Raka yang sudah ada (raka.js). Yang ditambahkan hanya lengan, alat, dan gerakannya.
// ==========================================
(function () {
  const W = 260, BAWAH = 34, H = 230 + BAWAH, OX = 80, OY = 110;      // gambar Raka 100x120; BAWAH = ruang untuk alat di bawah kaki
  const GARIS = '#2b140d', JINGGA = '#e8681c', GELAP = '#b9440f', KULIT = '#f0b184', KAYU = '#9a5b2c', KAYU2 = '#c98545';
  const JUMLAH = 18, simpan = {};
  const halus = t => (t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t));
  // nilai antara beberapa titik waktu: [[t, nilai], ...]
  const antara = (t, k) => {
    for (let i = 1; i < k.length; i++) if (t <= k[i][0]) { const a = k[i - 1], b = k[i]; return a[1] + (b[1] - a[1]) * halus((t - a[0]) / (b[0] - a[0] || 1)); }
    return k[k.length - 1][1];
  };
  const kanvas = (w = W, h = H) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

  // ---------- Potongan badan: lengan lama dihapus supaya bisa diganti lengan yang bergerak ----------
  const bagian = {};
  function badan(dir) {
    if (bagian[dir]) return bagian[dir];
    const s = ANIM.raka.idle[dir], siap = s instanceof HTMLCanvasElement || (s.complete && s.naturalWidth);
    if (!siap) return null;
    const c = kanvas(100, 120), g = c.getContext('2d');
    g.drawImage(s, 0, 0, 100, 120);
    if (dir === 'right') {
      const d = g.getImageData(34, 80, 18, 20), a = d.data;
      for (let i = 0; i < a.length; i += 4) {
        const kulit = a[i] > 190 && a[i + 1] > 120 && a[i + 2] > 70 && a[i] - a[i + 2] > 40;
        if (kulit) { a[i] = 74; a[i + 1] = 58; a[i + 2] = 52; }
      }
      g.putImageData(d, 34, 80);
    } else { g.clearRect(18, 70, 15, 24); g.clearRect(68, 70, 16, 24); }
    return (bagian[dir] = c);
  }

  // ---------- Alat gambar ----------
  const tali = (g, titik, tebal, warna) => { g.strokeStyle = warna; g.lineWidth = tebal; g.beginPath(); titik.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.stroke(); };
  const batang = (g, titik, tebal, warna) => { tali(g, titik, tebal + 4, GARIS); tali(g, titik, tebal, warna); };
  const isi = (g, titik, warna) => { g.beginPath(); titik.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.closePath(); g.fillStyle = warna; g.fill(); g.strokeStyle = GARIS; g.lineWidth = 2.4; g.stroke(); };
  function lengan(g, bahu, tangan, sisi = 1) {
    const mx = (bahu[0] + tangan[0]) / 2, my = (bahu[1] + tangan[1]) / 2, p = Math.hypot(tangan[0] - bahu[0], tangan[1] - bahu[1]), lekuk = Math.max(0, 30 - p) * 0.5 * sisi;
    const siku = [mx - (tangan[1] - bahu[1]) / (p || 1) * lekuk, my + (tangan[0] - bahu[0]) / (p || 1) * lekuk];
    const gulung = [siku[0] + (tangan[0] - siku[0]) * 0.25, siku[1] + (tangan[1] - siku[1]) * 0.25];
    tali(g, [bahu, siku, tangan], 12, GARIS);
    tali(g, [siku, tangan], 7, KULIT);
    tali(g, [bahu, siku, gulung], 8.5, JINGGA);
    tali(g, [[bahu[0] - 1, bahu[1] + 3], [siku[0] - 1, siku[1] + 3]], 2, GELAP);
    g.fillStyle = GARIS; g.beginPath(); g.arc(...tangan, 6.2, 0, 7); g.fill();
    g.fillStyle = KULIT; g.beginPath(); g.arc(...tangan, 4.4, 0, 7); g.fill();
  }
  const ujung = ([x, y], sudut, p) => [x + Math.cos(sudut) * p, y + Math.sin(sudut) * p];
  // warna mata alat menurut tingkatnya: bawaan, besi, pusaka (perkakas.js)
  const LOGAM = [null, ['#8d8176', '#cfc4b4'], ['#9aa4ad', '#eef3f6'], ['#4f759f', '#b9d3ee'], ['#e0a028', '#ffe79a']];
  let kepala = 'cangkul', tingkat = 1;
  function cangkul(g, pegang, sudut, pjg = 74, lebar = 1) {
    const [gelap, terang] = LOGAM[tingkat] || LOGAM[1];
    const a = ujung(pegang, sudut, -16), b = ujung(pegang, sudut, pjg - 16);
    batang(g, [a, b], 4.5, KAYU2);
    g.save(); g.translate(...b); g.rotate(sudut); g.scale(1, lebar);
    if (kepala === 'kapak') { isi(g, [[-9, -4], [6, -5], [12, 6], [17, 24], [-2, 28], [-12, 20], [-7, 8]], gelap); isi(g, [[17, 24], [-2, 28], [-12, 20], [-8, 17], [0, 22], [14, 18]], terang); }
    else if (kepala === 'beliung') { isi(g, [[-6, -6], [6, -7], [8, 6], [2, 32], [-5, 8]], gelap); isi(g, [[-6, 4], [6, 4], [4, -8], [-3, -32], [-9, -10]], gelap); isi(g, [[5, 17], [2, 32], [-1, 18]], terang); isi(g, [[-4, -18], [-3, -32], [1, -18]], terang); }
    else if (kepala === 'sabit') { isi(g, [[-4, -2], [5, -3], [16, 8], [20, 24], [13, 38], [-2, 44], [8, 32], [10, 20], [6, 10]], gelap); isi(g, [[16, 8], [20, 24], [13, 38], [-2, 44], [11, 35], [15, 23]], terang); }
    else {
      isi(g, [[-5, -5], [5, -6], [9, 8], [6, 27], [-9, 25], [-6, 8]], gelap);
      isi(g, [[-8, 18], [7, 20], [6, 27], [-9, 25]], terang);
    }
    g.restore();
  }
  let catGembor = ['#a9b5bf', '#c9d3da'];
  function gembor(g, x, y, sudut) {
    g.save(); g.translate(x, y); g.rotate(sudut);
    g.strokeStyle = GARIS; g.lineWidth = 6; g.beginPath(); g.arc(-3, -9, 13, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
    g.strokeStyle = '#8f9ba6'; g.lineWidth = 2.6; g.stroke();
    batang(g, [[12, 8], [32, -8]], 4.5, catGembor[0]);
    isi(g, [[29, -15], [39, -8], [35, -2], [27, -9]], catGembor[1]);
    isi(g, [[-15, -9], [13, -9], [16, 15], [-17, 15]], catGembor[0]);
    g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(-11, -5, 5, 16);
    g.fillStyle = 'rgba(60,70,90,.35)'; g.fillRect(8, -7, 6, 20);
    g.restore();
  }
  const tetes = (g, x, y, t, arah) => {
    for (let i = 0; i < 12; i++) {
      const f = (t * 3 + i / 12) % 1, a = x + arah * (4 + f * (10 + (i % 4) * 5)) + (arah ? 0 : (i % 5 - 2) * 4 * f), b = y + f * f * 52 + (i % 3) * 2;
      g.fillStyle = i % 3 ? '#5bb8ea' : '#d8f3ff';
      g.fillRect(a, b, 3, 6);
    }
  };
  const SERPIH = { cangkul: ['#7a4a22', '#a86b35'], kapak: ['#e0a968', '#9a5b2c'], beliung: ['#8f8b88', '#d6d2cc'], sabit: ['#6fae45', '#a5dc6a'] };
  const tanah = (g, x, y, f) => {
    for (let i = 0; i < 9; i++) { const s = (i - 4) * 5; g.fillStyle = SERPIH[kepala][i % 2]; g.fillRect(x + s * (0.4 + f * 1.3), y - Math.sin(f * 3.1) * (16 + (i * 7) % 15), 4.5, 4.5); }
  };
  const kilau = (g, x, y, r) => { g.fillStyle = '#ffe27a'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, q = i % 2 ? r * 0.3 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); };
  const barang = (g, n, x, y, u) => { if (n && window.ikon) g.drawImage(ikon(n), x - u / 2, y - u / 2, u, u); };

  // ---------- Badan menyamping (hadap kanan) ----------
  // condong: badan atas berputar di pinggul; mengembalikan titik bahu setelah berputar
  function samping(g, condong, turun, diantara) {
    const c = badan('right'), hx = OX + 46, hy = OY + 90 + turun;
    g.drawImage(c, 0, 88, 100, 32, OX, OY + 88 + turun, 100, 32 - turun);
    g.save(); g.translate(hx, hy); g.rotate(condong); g.translate(-hx, -hy);
    g.drawImage(c, 0, 0, 100, 92, OX, OY + turun, 100, 92);
    g.restore();
    const dx = OX + 49 - hx, dy = OY + 69 + turun - hy;
    return [hx + dx * Math.cos(condong) - dy * Math.sin(condong), hy + dx * Math.sin(condong) + dy * Math.cos(condong)];
  }
  function tegak(g, dir, turun) {
    const c = badan(dir);
    g.drawImage(c, 0, 92, 100, 28, OX, OY + 92 + turun, 100, 28 - turun);
    g.drawImage(c, 0, 0, 100, 93, OX, OY + turun, 100, 93);
  }
  const BAHU = t => [[OX + 32, OY + 73 + t], [OX + 69, OY + 73 + t]];
  // lengan di depan (hadap bawah) atau di belakang badan (hadap atas)
  function depanBelakang(g, dir, turun, tanganKiri, tanganKanan, alat) {
    const [a, b] = BAHU(turun), kerja = () => { alat(); lengan(g, a, tanganKiri, -1); lengan(g, b, tanganKanan, 1); };
    if (dir === 'up') { kerja(); tegak(g, dir, turun); } else { tegak(g, dir, turun); kerja(); }
  }

  const pakai = (k, aksi) => (g, dir, t, n) => { kepala = k; tingkat = n || 1; GERAK[aksi](g, dir, t, n); kepala = 'cangkul'; tingkat = 1; };
  const GERAK = {
    cangkul(g, dir, t) {
      const s = antara(t, [[0, -0.5], [0.34, -1.95], [0.42, -1.95], [0.58, 0.42], [0.78, 0.34], [1, -0.1]]);
      if (dir === 'right') {
        const condong = antara(t, [[0, 0.05], [0.36, -0.1], [0.58, 0.34], [0.8, 0.3], [1, 0]]), bahu = samping(g, condong, antara(t, [[0, 0], [0.58, 4], [0.8, 3], [1, 0]]));
        const pegang = [antara(t, [[0, OX + 66], [0.36, OX + 62], [0.58, OX + 82], [1, OX + 68]]), antara(t, [[0, OY + 80], [0.36, OY + 50], [0.58, OY + 86], [1, OY + 82]])];
        cangkul(g, pegang, s);
        lengan(g, bahu, ujung(pegang, s, 20)); lengan(g, [bahu[0] - 2, bahu[1] + 2], pegang);
        if (t > 0.56 && t < 0.84) tanah(g, pegang[0] + 52, OY + 116, (t - 0.56) / 0.28);
      } else {
        const naik = antara(t, [[0, 0.3], [0.36, 1], [0.44, 1], [0.58, 0], [0.8, 0.05], [1, 0.3]]), turun = antara(t, [[0, 0], [0.58, 5], [0.8, 4], [1, 0]]), bawah = dir === 'down';
        const y = OY + 84 - naik * 46 + turun, x = OX + 50, arah = bawah ? (naik > 0.55 ? -Math.PI / 2 : Math.PI / 2) : -Math.PI / 2, pjg = bawah ? 20 + Math.abs(naik - 0.55) * 78 : 42 + naik * 30;
        depanBelakang(g, dir, turun, [x - 5, y + 6], [x + 5, y - 6], () => cangkul(g, [x + (bawah ? 0 : 17), y], arah + (bawah ? 0 : 0.35), pjg, 0.75));
        if (t > 0.56 && t < 0.84) tanah(g, x + (bawah ? 4 : 42), bawah ? OY + 138 : OY + 46, (t - 0.56) / 0.28);
      }
    },
    siram(g, dir, t, n) {
      catGembor = n > 3 ? ['#e8ac33', '#ffe79a'] : n > 2 ? ['#5f86b0', '#b9d3ee'] : n > 1 ? ['#a9b5bf', '#dfe7ec'] : ['#a58c70', '#c8b49a'];
      const miring = antara(t, [[0, 0], [0.22, 0.5], [0.85, 0.5], [1, 0]]), ayun = Math.sin(t * 14) * 2;
      if (dir === 'right') {
        const bahu = samping(g, 0.07 + miring * 0.1, 0), x = OX + 76 + ayun, y = OY + 84;
        lengan(g, [bahu[0] - 2, bahu[1] + 1], [x + 7, y - 12]);
        gembor(g, x, y, miring); lengan(g, bahu, [x - 5, y - 19]);
        if (miring > 0.35) tetes(g, x + 35, y + 10, t, 1);
      } else {
        const bawah = dir === 'down', x = OX + (bawah ? 50 : 66) + ayun, y = OY + (bawah ? 92 : 78);
        depanBelakang(g, dir, 0, [x - 12, y - 14], [x + 10, y - 14], () => gembor(g, x, y, bawah ? miring * 0.5 : -0.5 - miring * 0.3));
        if (miring > 0.35) tetes(g, x + 30, y - (bawah ? 2 : 32), t, bawah ? 0.5 : 0.8);
      }
    },
    tanam(g, dir, t) {
      const b = antara(t, [[0, 0], [0.3, 1], [0.7, 1], [1, 0]]);
      if (dir === 'right') {
        const bahu = samping(g, b * 0.62, b * 7), tangan = [OX + 66 + b * 26, OY + 84 + b * 22];
        lengan(g, [bahu[0] - 3, bahu[1] + 2], [tangan[0] - 9, tangan[1] + 1]); lengan(g, bahu, tangan);
        if (t > 0.3 && t < 0.72) for (let i = 0; i < 4; i++) { const f = ((t - 0.3) * 4 + i * 0.25) % 1; g.fillStyle = '#e9d28a'; g.fillRect(tangan[0] + 2 + i * 3, tangan[1] + 4 + f * 12, 3, 4); }
      } else depanBelakang(g, dir, b * 9, [OX + 40, OY + 84 + b * 18], [OX + 60, OY + 84 + b * 18], () => {});
    },
    panen(g, dir, t, n) {
      if (t < 0.62) {
        const b = antara(t, [[0, 0], [0.24, 1], [0.38, 1], [0.6, 0.1]]), tarik = halus((t - 0.3) / 0.3);
        if (dir === 'right') {
          const bahu = samping(g, b * 0.66, b * 7), tangan = [OX + 72 + b * 20, OY + 82 + b * 22];
          lengan(g, [bahu[0] - 3, bahu[1] + 2], [tangan[0] - 9, tangan[1] + 4]);
          if (tarik > 0) barang(g, n, tangan[0] + 8, tangan[1] + 2, 32);
          lengan(g, bahu, tangan);
        } else depanBelakang(g, dir, b * 9, [OX + 38, OY + 84 + b * 18], [OX + 62, OY + 84 + b * 18], () => { if (tarik > 0) barang(g, n, OX + 50, OY + 86 + b * 14, 32); });
      } else {
        // hasil panen diangkat ke atas kepala
        const u = halus((t - 0.62) / 0.14), y = OY + 78 - u * 64, lompat = Math.sin(Math.min(1, (t - 0.62) / 0.2) * Math.PI) * 6;
        g.translate(0, -lompat);
        tegak(g, 'down', 0);
        const [a, b] = BAHU(0);
        lengan(g, a, [OX + 33, y + 10], -1); lengan(g, b, [OX + 68, y + 10], 1);
        barang(g, n, OX + 50, y - 6, 40);
        if (u > 0.8) { const k = 5 + Math.sin(t * 40) * 2; kilau(g, OX + 18, y - 4, k + 3); kilau(g, OX + 84, y - 14, k + 4); kilau(g, OX + 78, y + 18, k); }
        g.translate(0, lompat);
      }
    },
    pancing(g, dir, t, dapat) {
      // 0-0.2 lempar, 0.2-0.72 menunggu, lalu tarik
      const kiri = antara(t, [[0, -0.9], [0.09, -2.3], [0.2, -0.45], [0.6, -0.5], [0.72, -0.38], [0.84, -1.25], [1, -1.15]]), goyang = t > 0.55 && t < 0.72 ? Math.sin(t * 160) * 2.5 : 0;
      const bahuKe = dir === 'right' ? samping(g, antara(t, [[0, 0], [0.09, -0.12], [0.2, 0.08], [0.72, 0.1], [0.84, -0.18], [1, -0.1]]), 0) : null;
      const pegang = dir === 'right' ? [OX + 70, OY + 80] : [OX + (dir === 'down' ? 50 : 62), OY + 82], sudut = dir === 'right' ? kiri : dir === 'down' ? -Math.PI / 2 + 0.55 + (kiri + 0.9) * 0.3 : -Math.PI / 2 + 0.35 + (kiri + 0.9) * 0.25;
      const gambar = () => {
        const a = ujung(pegang, sudut, -14), m = ujung(pegang, sudut, 48), b = ujung(pegang, sudut + (t > 0.72 && dapat ? 0.16 : 0.05), 92);
        g.strokeStyle = GARIS; g.lineWidth = 5.5; g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(...m, ...b); g.stroke();
        g.strokeStyle = KAYU; g.lineWidth = 2.6; g.stroke();
        if (t > 0.14) {
          const naik = halus((t - 0.74) / 0.12), x = b[0] + (dir === 'right' ? 8 : 4) * (1 - naik), dasar = dir === 'up' ? OY + 34 : OY + (dir === 'down' ? 134 : 112), y = dasar + goyang - naik * (dasar - b[1] - 46);
          tali(g, [b, [x, y]], 1.2, 'rgba(255,255,255,.9)');
          if (naik > 0 && dapat) { g.save(); g.translate(x, y + 12); g.rotate(Math.PI / 2 + Math.sin(t * 50) * 0.3); g.drawImage(ikon('ikan'), -18, -18, 36, 36); g.restore(); }
          else { g.fillStyle = GARIS; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); g.fillStyle = '#e5483b'; g.beginPath(); g.arc(x, y, 3.6, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(x - 3, y, 6, 2.4); }
          if (naik < 1) { g.strokeStyle = 'rgba(225,246,255,.8)'; g.lineWidth = 1.6; g.beginPath(); g.ellipse(x, dasar + 4, 8 + (t * 60) % 10, 3 + (t * 20) % 3, 0, 0, 7); g.stroke(); }
          if (t > 0.72 && t < 0.88) for (let i = 0; i < 7; i++) { g.fillStyle = '#bfe9fb'; g.fillRect(x + (i - 3) * 5, dasar - Math.sin((t - 0.72) * 19) * (10 + (i % 3) * 8), 3, 5); }
        }
      };
      if (dir === 'right') { gambar(); lengan(g, [bahuKe[0] - 2, bahuKe[1] + 2], ujung(pegang, sudut, 14)); lengan(g, bahuKe, pegang); }
      else depanBelakang(g, dir, 0, [pegang[0] - 5, pegang[1] + 4], [pegang[0] + 4, pegang[1] - 7], gambar);
    }
  };

  const ayun = GERAK.cangkul;
  Object.assign(GERAK, { cangkul(g, dir, t, n) { tingkat = n || 1; ayun(g, dir, t); }, tebang: pakai('kapak', 'cangkul'), tambang: pakai('beliung', 'cangkul'), sabit: pakai('sabit', 'cangkul') });
  function bingkai(aksi, dir, t, benda) {
    const i = Math.min(JUMLAH * (aksi === 'pancing' ? 2 : 1) - 1, Math.floor(t * JUMLAH * (aksi === 'pancing' ? 2 : 1))), n = JUMLAH * (aksi === 'pancing' ? 2 : 1), kunci = [aksi, dir, i, benda].join();
    if (simpan[kunci]) return simpan[kunci];
    if (!badan(dir === 'left' ? 'right' : dir) || !badan('down')) return null;
    const c = kanvas(), g = c.getContext('2d');
    c.bawah = BAWAH;
    g.lineCap = g.lineJoin = 'round';
    if (dir === 'left') { g.translate(W, 0); g.scale(-1, 1); }
    GERAK[aksi](g, dir === 'left' ? 'right' : dir, (i + 0.5) / n, benda);
    return (simpan[kunci] = c);
  }

  window.KERJA = {
    // lama dalam hitungan frame (60 = satu detik)
    mulai(aksi, lama, benda) { Object.assign(visualPlayer, { aksi, benda, actionTimer: lama, lamaAksi: lama }); },
    sibuk: () => !!visualPlayer.aksi && visualPlayer.actionTimer > 0,
    gambar() {
      const v = visualPlayer;
      return v.aksi && GERAK[v.aksi] ? bingkai(v.aksi, state.player.dir, 1 - Math.max(0, v.actionTimer) / v.lamaAksi, v.benda) : null;
    },
    bingkai
  };
})();
