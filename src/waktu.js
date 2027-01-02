// ==========================================
// WAKTU BERJALAN, MUSIM, KALENDER & ACARA DESA
// ==========================================
(function () {
  const DETIK_PER_MENIT = 1; // 1 menit di game = 1 detik sungguhan
  const tanggal = (h = state.day) => (h - 1) % 28 + 1;
  const MUSIM = {
    kemarau: { nama: 'Musim Kemarau', emoji: '☀️', hujan: 0.08, naik: ['cabai', 'tomat', 'buncis', 'apel'], ket: 'Jarang hujan, jadi rajin-rajinlah menyiram. Harga cabai, tomat, buncis, dan apel naik 25%.' },
    hujan: { nama: 'Musim Hujan', emoji: '🌧️', hujan: 0.5, naik: ['bayam', 'jagung', 'kubis', 'wortel'], ket: 'Sering hujan dan lahan tersiram sendiri. Harga bayam, jagung, kubis, dan wortel naik 25%.' }
  };
  const musim = (h = state.day) => MUSIM[Math.floor((h - 1) / 28) % 2 ? 'hujan' : 'kemarau'];
  window.peluangHujan = () => musim().hujan;

  const ACARA = {
    7: { emoji: '🎡', nama: 'Pasar Malam', ket: 'Alun-Alun, mulai jam 17.00. Lempar gelang, lempar balon, pancing bebek, dan tukar kupon!', peta: 'alun_alun_batu', jam: [17, 24], x: 690, y: 850, warna: ['#6d3fb0', '#f5c52c'], tenda: 'LEMPAR GELANG' },
    11: { emoji: '🎣', nama: 'Lomba Mancing', ket: 'Dekat jembatan Desa Kakek, jam 07.00 sampai 17.00.' },
    14: { emoji: '🌾', nama: 'Panen Raya', ket: 'Harga setoran naik 50%, dan ada Lomba Panen di Desa Kakek sampai jam 18.00.' },
    17: { emoji: '🏁', nama: 'Lomba Agustusan', ket: 'Balap karung di Desa Kakek, jam 07.00 sampai 17.00.', peta: 'desa_kakek', jam: [7, 17], x: 1240, y: 838, warna: ['#e5483b', '#ffffff'], tenda: 'BALAP KARUNG' },
    21: { emoji: '🍎', nama: 'Festival Petik Apel', ket: 'Lomba petik apel di Selecta sampai jam 18.00. Hari ini boleh memetik 15 apel.' },
    28: { emoji: '🍛', nama: 'Kenduri Desa', ket: 'Makan bersama di Desa Kakek, jam 15.00 sampai 21.00.', peta: 'desa_kakek', jam: [15, 21], x: 1240, y: 838, warna: ['#2f9e57', '#fff3d6'], tenda: 'KENDURI' }
  };
  window.acaraHariIni = () => ACARA[tanggal()];
  window.acaraBesok = () => ACARA[tanggal(state.day + 1)];
  const aktif = () => {
    const a = acaraHariIni(), jam = state.minutes / 60;
    return a && a.peta && jam >= a.jam[0] && jam < a.jam[1] ? a : null;
  };

  // harga mengikuti musim dan Panen Raya
  function hitungHarga() {
    for (const k in ITEMS) {
      const i = ITEMS[k];
      i.dasar = i.dasar || i.price;
      i.price = Math.round(i.dasar * (musim().naik.includes(k) ? 1.25 : 1) * (tanggal() === 14 ? 1.5 : 1) / 100) * 100;
    }
    APPLE_LIMIT = tanggal() === 21 ? 15 : 5;
  }

  TAB_MENU.kalender = { emoji: '📅', nama: 'Kalender', isi(w) {
    const t = tanggal(), m = musim(), k = elemen('div', 'mu-kal');
    w.append(elemen('h4', '', `${m.emoji} ${m.nama}, hari ${t} dari 28`), elemen('div', '', m.ket));
    for (let i = 1; i <= 28; i++) k.appendChild(elemen('div', i === t ? 'kini' : i < t ? 'lewat' : '', String(i), ACARA[i] && elemen('span', '', ACARA[i].emoji)));
    w.append(elemen('h4', '', 'Acara'), k);
    for (const i in ACARA) w.appendChild(elemen('div', '', `${ACARA[i].emoji} Hari ${i}: ${ACARA[i].nama}. ${ACARA[i].ket}`));
  } };

  // ---------- Permainan kecil ----------
  const layar = elemen('div', 'hidden');
  layar.id = 'mini';
  document.getElementById('game-container').appendChild(layar);
  function mini(judul, petunjuk, teksTombol, mulai) {
    const c = elemen('canvas'), p = elemen('p', '', petunjuk), b = elemen('button', 'mu-btn', teksTombol);
    c.width = 1200; c.height = 400;
    layar.innerHTML = '';
    layar.appendChild(elemen('div', 'mu-box', null, elemen('h3', '', judul), c, p, b));
    layar.classList.remove('hidden');
    let jalan = true, dulu = performance.now();
    const selesai = pesan => {
      jalan = false;
      p.textContent = pesan;
      b.textContent = 'Selesai';
      b.onpointerdown = null;
      setTimeout(() => { b.onclick = () => { layar.classList.add('hidden'); saveGame(); updateHUD(); }; }, 500);
    };
    const m = mulai(c.getContext('2d'), selesai, t => { p.textContent = t; });
    b.onpointerdown = e => { e.preventDefault(); if (jalan) m.tekan(); };
    (function bingkai() {
      if (!jalan) return;
      const kini = performance.now();
      m.gambar(Math.min(0.05, (kini - dulu) / 1000));
      dulu = kini;
      requestAnimationFrame(bingkai);
    })();
  }

  window.permainanMini = mini;
  const tanah = (g, warna) => { g.fillStyle = warna; g.fillRect(0, 0, 1200, 400); };
  window.balapKarung = () => mini('Balap Karung', 'Ketuk LOMPAT secepat mungkin sampai garis akhir!', '🦘 LOMPAT!', (g, selesai) => {
    const P = [['raka', 0, 0], ['budi', 0, 1 / (8.6 + Math.random() * 1.6)], ['kanaya', 0, 1 / (8.2 + Math.random() * 2.2)]];
    let t = -2, lompat = 0;
    return {
      tekan() { if (t > 0) { P[0][1] += 1 / 38; lompat = 1; playSfx('pop'); } },
      gambar(dt) {
        t += dt;
        lompat = Math.max(0, lompat - dt * 5);
        if (t > 0) for (const p of P.slice(1)) p[1] += p[2] * dt * (0.75 + Math.sin(t * 2 + p[2] * 90) * 0.35 + 0.25);
        tanah(g, '#7fb552');
        for (let i = 0; i < 3; i++) { g.fillStyle = i % 2 ? '#d9b36c' : '#e2c07e'; g.fillRect(0, 75 + i * 108, 1200, 100); }
        for (let y = 0; y < 13; y++) for (let x = 0; x < 2; x++) { g.fillStyle = (x + y) % 2 ? '#222' : '#fff'; g.fillRect(1090 + x * 25, 75 + y * 25, 25, 25); }
        for (let i = 0; i < 24; i++) { g.fillStyle = i % 2 ? '#fff' : '#e5483b'; g.beginPath(); g.moveTo(i * 50, 8); g.lineTo(i * 50 + 50, 8); g.lineTo(i * 50 + 25, 48); g.fill(); }
        P.forEach(([id, maju], i) => {
          const x = 40 + Math.min(1, maju) * 1030, naik = i ? Math.abs(Math.sin(t * 7 + i)) * 26 * (t > 0) : Math.sin(lompat * Math.PI) * 30, y = 168 + i * 108 - naik;
          const img = ANIM[id].idle.right;
          g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(x + 50, 168 + i * 108, 34, 9, 0, 0, 7); g.fill();
          g.drawImage(img, x, y - 118, 100, 120);
          g.fillStyle = '#c9a063'; g.strokeStyle = '#5c3a17'; g.lineWidth = 4;
          g.beginPath(); g.roundRect(x + 22, y - 52, 56, 52, 12); g.fill(); g.stroke();
        });
        if (t < 0) { g.fillStyle = '#3b1d0a'; g.font = 'bold 110px monospace'; g.textAlign = 'center'; g.fillText(t < -1 ? 'SIAP' : 'AWAS', 600, 240); }
        if (P.some(p => p[1] >= 1)) {
          const juara = P.filter(p => p[1] > P[0][1]).length + 1, hadiah = [100000, 40000, 15000][juara - 1];
          state.daily.picked.acara = true;
          state.money += hadiah;
          playSfx('coin');
          selesai(`Raka juara ${juara}! Hadiah ${rupiah(hadiah)}.`);
        }
      }
    };
  });

  window.lemparGelang = () => mini('Lempar Gelang', 'Tekan LEMPAR saat penanda berada di kotak hijau. Tiga kali lemparan!', '⭕ LEMPAR!', (g, selesai, pesan) => {
    let t = Math.random() * 6, sisa = 3, kena = 0, pusat = 0.3 + Math.random() * 0.4, jeda = 0, terakhir = null;
    const letak = () => 0.5 + Math.sin(t * (2.6 + (3 - sisa) * 0.9)) * 0.46;
    return {
      tekan() {
        if (jeda > 0 || !sisa) return;
        const tepat = Math.abs(letak() - pusat) < 0.075;
        sisa--;
        jeda = 0.8;
        terakhir = tepat;
        if (tepat) kena++;
        playSfx(tepat ? 'coin' : 'hoe');
        pesan(tepat ? 'Masuk!' : 'Meleset...');
      },
      gambar(dt) {
        if (jeda > 0) {
          jeda -= dt;
          if (jeda <= 0) {
            if (!sisa) {
              const hadiah = [0, 5000, 15000, 50000][kena];
              state.money += hadiah;
              return selesai(hadiah ? `${kena} gelang masuk! Hadiah ${rupiah(hadiah)}.` : 'Belum beruntung. Coba lagi lain kali!');
            }
            pusat = 0.15 + Math.random() * 0.7;
          }
        } else t += dt;
        tanah(g, '#2c2350');
        for (let i = 0; i < 20; i++) { g.fillStyle = ['#ffe066', '#ff7b7b', '#7bdcff', '#a8ff9e'][(i + Math.floor(t * 4)) % 4]; g.beginPath(); g.arc(30 + i * 60, 30 + Math.sin(i) * 8, 10, 0, 7); g.fill(); }
        for (let i = 0; i < 3; i++) {
          const x = 360 + i * 240, isi = i < 3 - sisa;
          g.fillStyle = ['#35a94c', '#3b82c4', '#e5483b'][i]; g.beginPath(); g.roundRect(x - 26, 110, 52, 130, 14); g.fill(); g.fillRect(x - 11, 74, 22, 44);
          if (isi && i < kena) { g.strokeStyle = '#ffe066'; g.lineWidth = 12; g.beginPath(); g.ellipse(x, 130, 44, 14, 0, 0, 7); g.stroke(); }
        }
        g.fillStyle = '#f6e7cb'; g.fillRect(100, 300, 1000, 50);
        g.fillStyle = '#35a94c'; g.fillRect(100 + (pusat - 0.075) * 1000, 300, 150, 50);
        g.fillStyle = jeda > 0 ? (terakhir ? '#16a34a' : '#dc2626') : '#3b1d0a'; g.fillRect(100 + letak() * 1000 - 8, 284, 16, 82);
      }
    };
  });

  const KATA_ACARA = {
    7: () => openModal('Lempar Gelang', '"Ayo, Mas! Tiga gelang masuk semua, bawa pulang Rp 50.000!"', [{ text: `⭕ Main (Rp 5.000) | sisa ${3 - (state.daily.gelang || 0)} kali`, action: () => {
      closeModal();
      if ((state.daily.gelang || 0) >= 3) return showToast('Sudah 3 kali main malam ini. Kasih giliran yang lain, ya!');
      buy(5000, 'Semoga beruntung!', () => { state.daily.gelang = (state.daily.gelang || 0) + 1; lemparGelang(); });
    } }], ikon('tenda')),
    17: () => openModal('Lomba Balap Karung', '"Peserta berikutnya: Raka! Lawannya Kang Budi dan Kanaya."', [{ text: '🏁 Ikut lomba (-10 ⚡)', action: () => {
      closeModal();
      if (state.daily.picked.acara) return showToast('Raka sudah ikut lomba hari ini.');
      if (consumeStamina(10)) balapKarung();
    } }], ikon('tenda')),
    28: () => openModal('Kenduri Desa', '"Duduk sini, Rak! Makan bareng, jangan sungkan."', [{ text: '🍛 Makan bersama warga', action: () => {
      closeModal();
      if (state.daily.picked.acara) return showToast('Raka sudah kenyang. Perutnya tidak muat lagi!');
      state.daily.picked.acara = true;
      state.stamina = state.maxStamina;
      for (const id in state.npcs) state.npcs[id].hearts = Math.min(5, state.npcs[id].hearts + 1);
      playSfx('coin');
      showToast('Stamina penuh, dan keakraban dengan semua warga naik 1 hati!');
      advanceTime(45);
    } }], ikon('tenda'))
  };

  // warga desa berkumpul di tenda saat ada acara di desa
  window.jobAcara = (id, npc) => {
    const a = aktif();
    if (!a || npc.map !== a.peta) return null;
    const i = ['sari', 'budi', 'inara', 'kanaya'].indexOf(id);
    return { at: [Math.round(a.x / TILE) + [-2, 1, -1, 2][i], 15 + (i % 2)], dir: 'down', teks: tanggal() === 28 ? '🍛 Makan bersama' : '📣 Menonton lomba', gerak: true };
  };

  function pasangTenda(id) {
    const map = MAPS_REGISTRY[id], halang = map.halangi, aktor = map.actors, sapa = map.sapa;
    const ada = () => { const a = aktif(); return a && a.peta === id ? a : null; };
    map.halangi = function (px, py) {
      if (halang && halang.call(map, px, py)) return true;
      const a = map.utama && ada();
      return !!a && Math.abs(px - a.x) < 52 && py > a.y - 30 && py < a.y + 2;
    };
    map.actors = function (camX, camY, jeda) {
      const d = aktor ? aktor.call(map, camX, camY, jeda) : [], a = ada();
      if (a) d.push({ y: a.y / TILE - 42 / 48, draw() {
        const g = document.getElementById('gameCanvas').getContext('2d'), x = camX + a.x, y = camY + a.y, G = '#3b1d0a';
        g.save();
        g.lineWidth = 3; g.strokeStyle = G; g.lineJoin = 'round';
        g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(x, y, 62, 9, 0, 0, 7); g.fill();
        g.fillStyle = '#5b3a1e'; g.fillRect(x - 50, y - 70, 6, 70); g.fillRect(x + 44, y - 70, 6, 70);
        g.fillStyle = '#a8642f'; g.beginPath(); g.rect(x - 46, y - 32, 92, 30); g.fill(); g.stroke();
        for (let i = 0; i < 6; i++) { g.fillStyle = a.warna[i % 2]; g.beginPath(); g.moveTo(x - 10 + i * 20 / 6, y - 118); g.lineTo(x + 10 - (5 - i) * 20 / 6, y - 118); g.lineTo(x - 62 + (i + 1) * 124 / 6, y - 76); g.lineTo(x - 62 + i * 124 / 6, y - 76); g.fill(); g.beginPath(); g.arc(x - 62 + (i + 0.5) * 124 / 6, y - 76, 124 / 12, 0, Math.PI); g.fill(); }
        g.beginPath(); g.moveTo(x - 62, y - 76); g.lineTo(x - 10, y - 118); g.lineTo(x + 10, y - 118); g.lineTo(x + 62, y - 76); g.stroke();
        for (let i = 0; i < 14; i++) {
          const u = i / 13, lx = x - 130 + u * 260, ly = y - 104 + Math.sin(u * Math.PI) * 20 - (Math.abs(u - 0.5) < 0.24 ? 30 : 0);
          g.fillStyle = ['#ffe066', '#ff7b7b', '#7bdcff', '#a8ff9e'][(i + Math.floor(Date.now() / 300)) % 4];
          g.beginPath(); g.moveTo(lx - 6, ly); g.lineTo(lx + 6, ly); g.lineTo(lx, ly + 11); g.fill();
        }
        g.font = 'bold 11px monospace'; g.textAlign = 'center';
        g.fillStyle = '#fff3d6'; g.fillRect(x - 44, y - 27, 88, 16); g.fillStyle = G; g.fillText(a.tenda.length > 12 ? a.tenda.slice(0, 13) : a.tenda, x, y - 15, 84);
        g.restore();
      } });
      return d;
    };
    map.sapa = tepat => {
      const a = ada(), px = visualPlayer.x * TILE + 24, py = visualPlayer.y * TILE + 42;
      if (a && Math.abs(px - a.x) < 92 && Math.abs(py - a.y + 2) < 76) { playSfx('pop'); KATA_ACARA[tanggal()](); return true; }
      return sapa ? sapa.call(map, tepat) : false;
    };
  }

  document.addEventListener('DOMContentLoaded', () => {
    hitungHarga();
    pasangTenda('desa_kakek');
    pasangTenda('alun_alun_batu');
    const tidur = window.sleepNextDay;
    window.sleepNextDay = pingsan => {
      tidur(pingsan);
      if (state.bangun && state.bangun.irigasi) waterAllPlots();
      if (window.hitungStamina) { hitungStamina(); state.stamina = pingsan ? Math.floor(state.maxStamina * 0.65) : state.maxStamina; }
      hitungHarga();
      const a = acaraHariIni(), besok = ACARA[tanggal(state.day + 1)], m = musim();
      if (tanggal() === 1) antre(() => openModal(`${m.emoji} ${m.nama} tiba!`, m.ket, [], ikon('b_jagung')));
      if (a) antre(() => openModal(`${a.emoji} ${a.nama}`, `Hari ini ada ${a.nama}!\n${a.ket}`, [], ikon('tenda')));
      else if (besok) setTimeout(() => showToast(`${besok.emoji} Besok ada ${besok.nama}!`), 3200);
      saveGame();
      updateHUD();
    };

    // jam berjalan; berhenti saat menu, dialog, atau aplikasi ditutup
    let dulu = performance.now(), sisa = 0;
    setInterval(() => {
      const kini = performance.now(), dt = Math.min(1, (kini - dulu) / 1000);
      dulu = kini;
      if (!atur.waktu || !state.seenIntro || document.hidden || uiOpen()) return;
      sisa += dt;
      if (sisa < DETIK_PER_MENIT) return;
      sisa -= DETIK_PER_MENIT;
      advanceTime(1);
      if (state.minutes === 1320) showToast('🌙 Sudah jam 10 malam. Sebaiknya Raka segera pulang.');
      if (state.minutes === 1410) showToast('😴 Mata Raka berat sekali... Sebentar lagi tengah malam.');
      if (state.minutes % 15 === 0) saveGame();
    }, 200);
  });
})();
