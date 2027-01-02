// ==========================================
// RUMAH WARGA: tiap karakter punya rumah di Desa Kakek. Siang mereka beraktivitas, malam pulang dan bisa dikunjungi.
// Gambar ruangannya memakai gambar dari rumah.js dengan warna dinding masing-masing.
// ==========================================
(function () {
  // isi: ruangan di rumah.js, dinding: warna cat, tanda: letak papan nama (petak), depan: petak di depan pintu
  const RUMAH = {
    robin: { nama: 'Rumah Robin', warga: ['robin'], isi: 'r2', dinding: [214, 190, 160], depan: [10, 9], ucap: 'Maaf berantakan, serbuk kayunya belum sempat kusapu.' },
    inara: { nama: 'Rumah Inara', warga: ['inara'], isi: 'r3', dinding: [188, 212, 240], depan: [13, 18], ucap: 'Masuk, Raka! Maaf banyak kamera, ini studio fotoku.' },
    kanaya: { nama: 'Rumah Kanaya', warga: ['kanaya'], isi: 'r2', dinding: [222, 198, 240], depan: [28, 15], ucap: 'Eh, Raka! Anggap saja rumah sendiri, aku ambilkan camilan.' },
    sari: { nama: 'Rumah Sari & Budi', warga: ['sari', 'budi'], isi: 'r3', dinding: [250, 214, 176], depan: [19, 23], ucap: 'Ayo makan dulu, Nak Raka. Jangan sungkan.' },
    rafly: { nama: 'Rumah Rafly', warga: ['rafly'], isi: 'r2', dinding: [240, 222, 150], depan: [26, 23], ucap: 'Santai saja, Rak. Kambingnya sudah tidur semua.' },
    indah: { nama: 'Rumah Indah', warga: ['indah'], isi: 'r3', dinding: [176, 226, 212], depan: [1, 23], ucap: 'Selamat datang. Dari sini suara sungainya terdengar, lho.' },
    hendra: { nama: 'Kediaman Pak Hendra', warga: ['hendra'], isi: 'r4', dinding: [240, 228, 200], depan: [25, 29], ucap: 'Lepas sepatunya. Lantai ini marmer Italia.' },
    angel: { nama: 'Penginapan Angel & Zahra', warga: ['angel', 'zahra'], isi: 'r4', dinding: [248, 206, 208], depan: [3, 30], ucap: 'Asyik, ada tamu! Lihat foto-foto liburan kami, yuk.' }
  };
  // rumah yang punya ruangan sendiri (rumah_khas.js): kegiatan pemilik, tempat tidurnya, dan kata-kata perabotnya
  const KHAS = {
    hendra: { tidur: 'tangga', kerja: [['perapian', '🔥 Memandangi foto lama', 'left'], ['sofa', '☕ Minum kopi'], ['piano', '🎹 Bermain piano'], ['meja', '🍎 Mengupas apel']],
      kata: { perapian: 'Di atas perapian ada foto kecil: seorang anak dengan tas sekolah. Bingkainya sengaja dimiringkan ke dinding.', tangga: 'Tangga marmer menuju kamar atas. Tidak sopan kalau naik tanpa izin.', piano: 'Piano besar yang mengilap. Raka menekan satu tuts. Ting!', bangku: 'Bangku piano berlapis beludru merah.', tanaman: 'Pohon palem hias dalam pot marmer.' } },
    robin: { tidur: 'bangku', kerja: [['mejakerja', '🪚 Menghaluskan kayu', 'up'], ['perapian', '🔥 Menghangatkan badan', 'right'], ['meja', '📐 Menggambar denah'], ['papan', '🪵 Memilih papan', 'left']],
      kata: { papan: 'Papan kayu pinus, sudah diserut halus.', mejakerja: 'Meja kerja Robin. Tang, palu, dan serutan berjajar rapi.', bangku: 'Bangku panjang buatan Robin sendiri. Kokoh!', perapian: 'Tungku besi. Hangat sekali untuk malam di Batu.', tumpukan: 'Sisa kayu untuk bahan mainan anak-anak desa.' } },
    rafly: { tidur: 'jerami', kerja: [['kaleng', '🥛 Menakar susu', 'left'], ['jerami', '🌾 Merapikan jerami', 'up'], ['rak', '🧴 Menata obat ternak', 'right'], ['meja', '🍵 Minum teh']],
      kata: { kaleng: 'Kaleng susu segar, siap dikirim ke KUD besok pagi.', garpu: 'Garpu jerami. Gagangnya sudah mengilap karena sering dipakai.', jerami: 'Jerami kering. Empuk dan harum matahari.', kotak: 'Kotak es berisi vaksin ternak.', rak: 'Rak vitamin dan obat ternak. Semuanya diberi label.', sepatu: 'Sepatu bot Rafly. Masih ada lumpurnya.' } },
    kanaya: { tidur: 'kasur', kerja: [['rak', '📚 Memilih buku', 'up'], ['lemari', '👗 Merapikan baju', 'up'], ['cermin', '🪞 Bercermin', 'up'], ['tanaman1', '🪴 Menyiram tanaman', 'left']],
      kata: { tanaman1: 'Tanaman hias Kanaya. Daunnya selalu dilap setiap pagi.', rak: 'Rak novel Kanaya. Separuhnya kisah tentang desa.', lemari: 'Lemari baju. Rapi dan wangi lavender.', cermin: 'Cermin tinggi. Raka merapikan rambutnya sebentar.' } },
    inara: { tidur: 'mejabelajar', kerja: [['mejabelajar', '💻 Mengedit foto', 'right'], ['tripod3', '📷 Menyetel kamera'], ['tas', '🎒 Menyiapkan tas', 'up'], ['meja', '🍵 Minum teh']],
      kata: { tripod1: 'Kamera besar di atas tripod. Jangan sampai tersenggol!', tripod2: 'Tripod kecil untuk memotret bunga dari dekat.', tripod3: 'Kamera perekam. Lampu kecilnya berkedip.', kamera: 'Kamera kesayangan Inara.', mejabelajar: 'Laptop Inara. Ada foto kebun Kakek di layarnya.', tas: 'Ransel dan tas kamera, siap dibawa keliling Batu.' } }
  };
  const ruang = k => (window.RUANG_KHAS && RUANG_KHAS[k]) || DATA_RUMAH[RUMAH[k].isi];
  const rumahnya = {};
  for (const k in RUMAH) RUMAH[k].warga.forEach(id => { rumahnya[id] = k; });
  const peta = k => `rumah_${k}`;

  // cat dinding: hanya bagian dinding berwarna krem yang diganti
  function cat(d, [r, g, b]) {
    const c = document.createElement('canvas'), i = new Image();
    i.onload = () => {
      c.width = i.width; c.height = i.height;
      const x = c.getContext('2d');
      x.drawImage(i, 0, 0);
      try {
        const p = x.getImageData(0, 0, c.width, c.height), a = p.data;
        for (let n = 0; n < a.length; n += 4) {
          const R = a[n], G = a[n + 1], B = a[n + 2];
          if (R > 135 && R >= G && R - G < 36 && G - B > 8 && R - B > 18 && R - B < 92) { const t = R / 236; a[n] = r * t; a[n + 1] = g * t; a[n + 2] = b * t; }
        }
        x.putImageData(p, 0, 0);
      } catch (e) {}
    };
    i.src = d.data;
    return c;
  }

  const ada = (k, id) => state.npcs[id] && state.npcs[id].map === peta(k);
  const tuan = k => RUMAH[k].warga.find(id => ada(k, id));

  function aksi(k, tile, x, y) {
    const m = MAPS_REGISTRY[peta(k)], nama = m.benda(x, y), R = RUMAH[k], t = tuan(k), pemilik = state.npcs[t || R.warga[0]];
    if (tile === 4) showToast(`Kasur ${pemilik.name}. Raka tidur di rumah Kakek saja, ya.`);
    else if (['meja', 'sofa', 'mejakopi', 'kompor', 'dapur', 'kursi1', 'kursi2', 'bantal'].includes(nama)) {
      if (!t) showToast(`${pemilik.name} sedang keluar. Datang lagi malam hari, ya.`);
      else if (state.daily.picked[`tamu_${k}`]) showToast(`Hari ini sudah bertamu di ${R.nama}.`);
      else {
        state.daily.picked[`tamu_${k}`] = true;
        state.stamina = Math.min(state.maxStamina, state.stamina + 15);
        R.warga.forEach(id => { if (ada(k, id)) state.npcs[id].hearts = Math.min(5, state.npcs[id].hearts + 1); });
        playSfx('coin');
        spawnFloatingText(state.npcs[t].x, state.npcs[t].y - 1, '+❤️ Bertamu', '#f472b6');
        advanceTime(20);
        openModal(pemilik.name, `"${R.ucap}"\n🍵 Minum teh dan makan camilan bersama. Stamina +15, makin akrab!`, [], potretWarga(t), pemilik.hearts);
      }
    } else if (tile === 16) showToast(`📺 ${ramalanBesok() === 'hujan' ? 'Siaran cuaca: besok diperkirakan hujan.' : 'Siaran cuaca: besok diperkirakan cerah.'}`);
    else showToast((KHAS[k] && ruang(k) !== DATA_RUMAH[RUMAH[k].isi] && KHAS[k].kata[nama]) || (nama === 'mandi' ? 'Kamar mandinya wangi dan bersih.' : `Perabot ${R.nama} tertata rapi.`));
    return true;
  }

  for (const k in RUMAH) {
    const d = ruang(k), khas = d !== DATA_RUMAH[RUMAH[k].isi];
    let gambar = null;
    buatRuang(peta(k), peta(k), khas ? d : Object.defineProperty({ ...d }, 'img', { get: () => gambar || (gambar = cat(d, RUMAH[k].dinding)) }), {
      judul: RUMAH[k].nama, skala: 1.7,
      aksi: (tile, x, y) => aksi(k, tile, x, y),
      keluar() { switchMap('desa_kakek', ...RUMAH[k].depan); state.player.dir = 'down'; showToast(`Keluar dari ${RUMAH[k].nama}.`); }
    });
  }

  window.masukRumahWarga = k => {
    if (!RUMAH[k]) return false;
    playSfx('pop');
    aturWarga();
    switchMap(peta(k), ...MAPS_REGISTRY[peta(k)].muncul);
    state.player.dir = 'up';
    showToast(tuan(k) || malam() ? `"${RUMAH[k].ucap}"` : `${RUMAH[k].nama} sedang kosong. Pemiliknya pulang malam hari.`);
    return true;
  };

  // papan nama hanya gambar (tidak menghalangi jalan), muncul saat Raka mendekat
  window.papanRumah = tanda => {
    for (const k in RUMAH) {
      const [x, y] = RUMAH[k].depan;
      if (Math.hypot(visualPlayer.x - x, visualPlayer.y - y) < 3.6) tanda(Math.max(x + 0.5, RUMAH[k].nama.length * 0.07 + 0.2), y - 2.3, `🏠 ${RUMAH[k].nama}`);
    }
  };

  // ---------- Kegiatan di dalam rumah ----------
  const tidur = () => state.minutes >= 22 * 60 || state.minutes < 5 * 60;
  const tempat = (k, urut) => {
    const m = MAPS_REGISTRY[peta(k)], punya = n => ruang(k).objek.some(o => o[0] === n), T = (n, teks, dir = 'down') => ({ at: m.dekat(n), dir, teks });
    if (KHAS[k] && punya(KHAS[k].tidur) && punya(KHAS[k].kerja[0][0])) return tidur() ? [T(KHAS[k].tidur, '💤 Mengantuk')] : KHAS[k].kerja.map(a => T(...a));
    if (tidur()) return [T(urut && punya('sofa') ? 'sofa' : 'kasur', '💤 Mengantuk')];
    const daftar = [T('kompor', '🍳 Memasak', 'up'), T(punya('tv') ? 'tv' : 'meja', '📺 Menonton TV'), T('meja', '🍵 Minum teh'), T('lemari', '👕 Merapikan baju', 'up')];
    if (punya('mejabelajar')) daftar.push(T('mejabelajar', '📖 Membaca', 'up'));
    return urut ? daftar.reverse() : daftar;
  };
  window.kegiatanWarga = (id, map) => {
    const k = rumahnya[id];
    return k && map === peta(k) && MAPS_REGISTRY[map].utama ? tempat(k, RUMAH[k].warga.indexOf(id)) : null;
  };
  // petak awal di dalam rumah (dipakai rapikanWarga)
  window.titikWarga = (id, map) => { const d = kegiatanWarga(id, map); return d && d[0].at; };

  // ---------- Pulang malam, berangkat pagi ----------
  const malam = () => state.minutes >= 20 * 60 || state.minutes < 6 * 60;
  const jalan = id => { try { return walkers[id]; } catch (e) { return null; } }; // walkers ada di game.js
  const lupakan = id => { if (jalan(id)) delete walkers[id]; };
  function aturWarga() {
    for (const id in rumahnya) {
      const n = state.npcs[id], k = rumahnya[id];
      if (!n || n.married) continue;
      const diRumah = n.map === peta(k), lihat = n.map === state.currentMap;
      if (malam() && !diRumah) {
        if (window.jobAcara && jobAcara(id, n)) continue;
        const [x, y] = RUMAH[k].depan, w = lihat && jalan(id);
        if (w) {
          // masih terlihat Raka: jalan kaki dulu sampai pintu, atau tunggu Raka menjauh
          const dekat = Math.hypot(w.x - visualPlayer.x, w.y - visualPlayer.y) < 2;
          if (n.map === 'desa_kakek' && Math.hypot(w.x - x, w.y - y) > 1.3) {
            if (!w.pulang || (!w.path.length && !dekat && w.pulang < 4)) {
              w.pulang = (w.pulang || 0) + 1;
              w.path = cariRute(Math.round(w.x), Math.round(w.y), x, y);
              w.job = { dir: 'up', teks: '🏠 Pulang' };
              w.wait = 60;
            }
            if (w.path.length || dekat) continue;
          } else if (n.map !== 'desa_kakek' && dekat) continue;
          delete w.pulang;
        }
        lupakan(id);
        n.asal = [n.map, n.x, n.y];
        n.x = n.y = -1; // tempat berdirinya dipilih rapikanWarga saat Raka masuk
        n.map = peta(k);
        if (n.map === state.currentMap) rapikanWarga();
      } else if (!malam() && diRumah && !lihat) {
        const a = n.asal || [NPCS_REGISTRY[id].defaultState.map || 'desa_kakek', NPCS_REGISTRY[id].defaultState.x, NPCS_REGISTRY[id].defaultState.y];
        // pagi hari warga desa muncul di depan rumahnya
        [n.map, n.x, n.y] = a[0] === 'desa_kakek' ? ['desa_kakek', RUMAH[k].depan[0] + RUMAH[k].warga.indexOf(id), RUMAH[k].depan[1]] : a;
        delete n.asal;
        lupakan(id);
        if (n.map === state.currentMap) rapikanWarga();
      }
    }
  }
  window.aturWarga = aturWarga;
  const pindah = window.switchMap;
  window.switchMap = (...a) => { aturWarga(); pindah(...a); };
  setInterval(() => { if (!document.hidden) aturWarga(); }, 1000);
})();
