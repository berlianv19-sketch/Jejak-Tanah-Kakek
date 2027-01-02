// ==========================================
// MENU UTAMA: Tas, Warga, Catatan, Bangun, Kalender, Atur
// ==========================================
(function () {
  const css = document.createElement('style');
  css.textContent = `
  #menu-utama, #mini { position:absolute; inset:0; z-index:28; display:flex; align-items:center; justify-content:center; background:rgba(15,10,5,.68); padding:8px max(14px, env(safe-area-inset-left)); }
  .mu-box { width:min(100%,720px); height:min(94dvh,440px); display:flex; flex-direction:column; background:var(--wood-bg); border:4px solid var(--wood-border); box-shadow:inset 0 0 0 3px var(--wood-inner),0 6px 0 #2e1506; border-radius:10px; padding:8px; color:var(--wood-dark); }
  .mu-tabs { display:flex; gap:4px; margin-bottom:7px; }
  .mu-tabs button { flex:1; min-width:0; height:36px; border:2px solid #a8743f; border-radius:7px; background:#ead0a0; color:var(--wood-dark); padding:0 1px; font-size:9.5px; letter-spacing:-.2px; font-weight:900; white-space:nowrap; overflow:hidden; }
  .mu-tabs button.aktif { background:#fde68a; border-color:#16a34a; box-shadow:inset 0 0 0 1px #16a34a; }
  .mu-tabs .mu-x { flex:0 0 36px; background:#dc2626; color:#fff; border-color:#7f1d1d; font-size:14px; }
  .mu-isi { flex:1; min-height:0; overflow-y:auto; -webkit-overflow-scrolling:touch; font-size:11px; font-weight:700; line-height:1.4; }
  .mu-isi h4 { font-size:12px; margin:8px 0 4px; color:#5c2d0c; } .mu-isi h4:first-child { margin-top:0; }
  .mu-tas { display:flex; gap:8px; height:100%; }
  .mu-grid { flex:1; display:grid; grid-template-columns:repeat(auto-fill,minmax(56px,1fr)); grid-auto-rows:60px; gap:5px; overflow-y:auto; align-content:start; padding:2px; }
  .mu-brg { position:relative; background:#fff8eb; border:2px solid #b5834c; border-radius:7px; } .mu-brg.pilih { border-color:#16a34a; background:#fde68a; }
  .mu-brg canvas { width:42px; height:42px; margin:3px auto 0; } .mu-brg b { position:absolute; right:3px; bottom:1px; font-size:11px; color:#3b1d0a; text-shadow:0 0 2px #fff,0 0 2px #fff; }
  .mu-det { width:210px; background:#fff8eb; border:2px solid #b5834c; border-radius:8px; padding:8px; overflow-y:auto; text-align:center; } .mu-det>canvas { width:60px; height:60px; margin:0 auto; }
  .mu-det p { font-size:10px; margin:5px 0; text-align:left; }
  .mu-btn { display:block; width:100%; margin-top:5px; padding:8px 6px; border:2px solid #1b5e29; border-radius:6px; background:#35a94c; color:#fff; font-size:10px; font-weight:900; } .mu-btn.coklat { background:#a8642f; border-color:#5c2d0c; } .mu-btn.merah { background:#dc2626; border-color:#7f1d1d; } .mu-btn:disabled { background:#b9aa90; border-color:#8d8068; }
  .mu-kartu { display:flex; gap:9px; align-items:center; background:#fff8eb; border:2px solid #b5834c; border-radius:8px; padding:6px 8px; margin-bottom:6px; } .mu-kartu>canvas { width:54px; height:54px; border:2px solid var(--wood-border); border-radius:6px; background:#bae6fd; flex-shrink:0; } .mu-kartu>div { flex:1; min-width:0; } .mu-kartu small { display:block; font-size:10px; color:#6b4423; } .mu-kartu .mu-btn { width:118px; margin:0; flex-shrink:0; }
  .mu-dua { display:grid; grid-template-columns:1fr 1fr; gap:0 8px; }
  .mu-bar { height:10px; border:2px solid var(--wood-border); border-radius:5px; background:#42210b; overflow:hidden; margin:4px 0; } .mu-bar i { display:block; height:100%; background:#4ade80; }
  .mu-kal { margin-bottom:8px; grid-auto-rows:38px; display:grid; grid-template-columns:repeat(7,1fr); gap:4px; } .mu-kal div { background:#fff8eb; border:2px solid #cfa56d; border-radius:6px; min-height:36px; padding:2px 4px; font-size:10px; } .mu-kal .kini { border-color:#16a34a; background:#fde68a; } .mu-kal .lewat { opacity:.5; } .mu-kal span { float:right; font-size:14px; }
  .mu-atur { display:flex; align-items:center; justify-content:space-between; gap:10px; background:#fff8eb; border:2px solid #b5834c; border-radius:8px; padding:8px 10px; margin-bottom:6px; } .mu-atur .mu-btn { width:110px; margin:0; } .mu-atur input { width:170px; accent-color:#16a34a; }
  #btn-tas canvas { width:32px; height:32px; margin:auto; } #btn-tas { display:flex; align-items:center; position:relative; } #btn-tas.baru::after { content:'!'; position:absolute; right:-6px; top:-6px; width:17px; height:17px; border-radius:50%; background:#dc2626; color:#fff; font-size:11px; font-weight:900; line-height:17px; }
  #misi-pill { position:absolute; left:184px; top:33px; max-width:min(300px,38vw); pointer-events:auto; background:rgba(43,22,8,.86); border:2px solid #facc15; color:#fef3c7; border-radius:9px; padding:3px 9px; font-size:10px; font-weight:bold; text-align:left; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  #mini .mu-box { width:min(100%,640px); height:auto; align-items:stretch; text-align:center; } #mini canvas { width:100%; border:3px solid var(--wood-border); border-radius:6px; } #mini h3 { font-size:14px; margin-bottom:4px; } #mini p { font-size:11px; font-weight:700; margin:5px 0; } #mini .mu-btn { font-size:15px; padding:13px; touch-action:manipulation; }`;
  document.head.appendChild(css);

  const el = window.elemen = (tag, kelas, isi, ...anak) => {
    const e = document.createElement(tag);
    if (kelas) e.className = kelas;
    if (isi != null) e.textContent = isi;
    anak.flat().forEach(a => a && e.appendChild(a));
    return e;
  };
  const tombol = window.tombolMenu = (teks, aksi, kelas = '', mati = false) => {
    const b = el('button', `mu-btn ${kelas}`, teks);
    b.disabled = mati;
    b.onclick = () => { aksi(); saveGame(); updateHUD(); };
    return b;
  };
  const rp = window.rupiah = n => `Rp ${Math.round(n).toLocaleString('id-ID')}`;

  const wadah = document.getElementById('game-container');
  const layar = el('div', 'hidden');
  layar.id = 'menu-utama';
  wadah.appendChild(layar);
  const TAB = window.TAB_MENU = {};
  let kini = 'tas', setor = false, pilihan = null;

  function gambar() {
    layar.innerHTML = '';
    const isi = el('div', 'mu-isi'), tabs = el('div', 'mu-tabs');
    for (const id of ['tujuan', 'tas', 'warga', 'catatan', 'kontrak', 'bangun', 'album', 'kalender', 'atur']) {
      if (layar.classList.contains('judul') && id !== kini) continue; // dibuka dari layar judul
      if (!TAB[id] || (setor && id !== 'tas')) continue;
      const b = el('button', id === kini ? 'aktif' : '', `${TAB[id].emoji} ${setor ? 'Pilih barang untuk disetor' : TAB[id].nama}`);
      b.onclick = () => { kini = id; playSfx('pop'); gambar(); };
      tabs.appendChild(b);
    }
    const x = el('button', 'mu-x', '✕');
    x.onclick = tutupMenu;
    tabs.appendChild(x);
    TAB[kini].isi(isi);
    layar.appendChild(el('div', 'mu-box', null, tabs, isi));
  }
  window.segarkanMenu = () => { if (!layar.classList.contains('hidden')) { const a = layar.querySelector('.mu-isi'), t = a.scrollTop; gambar(); layar.querySelector('.mu-isi').scrollTop = t; } };
  window.bukaMenu = (tab = 'tas', modeSetor = false, paksa = false) => {
    if (uiOpen() && !paksa) return;
    kini = tab;
    setor = modeSetor;
    gambar();
    layar.classList.remove('hidden');
    document.getElementById('btn-tas').classList.remove('baru');
  };
  window.tutupMenu = () => { yakin = 0; layar.classList.add('hidden'); layar.classList.remove('judul'); setor = false; saveGame(); updateHUD(); };

  // ---------- Tas ----------
  const harga = b => (b === 'ikan' ? FISH_PRICE : ITEMS[b].price);
  const KELOMPOK = [
    ['semua', '🎒', 'Semua'], ['alat', '🔧', 'Alat'], ['panen', '🥬', 'Panen'], ['ternak', '🐟', 'Ternak & ikan'], ['bahan', '🪵', 'Bahan'], ['permata', '💎', 'Batu mulia'],
    ['masakan', '🍳', 'Masakan'], ['kerajinan', '🎁', 'Kerajinan'], ['benih', '🌱', 'Benih']];
  const JENIS_BARANG = { telur: 'ternak', susu: 'ternak', susukambing: 'ternak', wol: 'ternak', ikan: 'ternak', pupuk: 'bahan', stroberi: 'panen', apel: 'panen', kayu: 'bahan', batu: 'bahan', besi: 'bahan', bijihemas: 'bahan', arang: 'bahan', batangbesi: 'bahan', baja: 'bahan', emas: 'bahan', serat: 'bahan', jamur: 'bahan', madu: 'bahan', anggrek: 'bahan', airsumber: 'bahan', kuarsa: 'permata', akik: 'permata', kecubung: 'permata', batubulan: 'permata', boneka: 'kerajinan', ukiran: 'kerajinan', gelang: 'kerajinan', kalung: 'kerajinan', penyiram: 'kerajinan', orangsawah: 'kerajinan', potbunga: 'kerajinan', lampukebun: 'kerajinan', bangkukebun: 'kerajinan' };
  const jenisBarang = b => (b.startsWith('b_') ? 'benih' : b.startsWith('alat_') ? 'alat' : JENIS_BARANG[b] || (CROPS_DB[b] ? 'panen' : 'masakan'));
  const gayaTas = el('style');
  gayaTas.textContent = '.mu-tasluar { display:flex; flex-direction:column; height:100%; gap:5px; } .mu-tasluar .mu-tas { flex:1; min-height:0; } .mu-kel { display:flex; gap:4px; overflow-x:auto; flex:none; padding-bottom:2px; } .mu-kel button { flex:none; height:30px; padding:0 9px; border:2px solid #b5834c; border-radius:15px; background:#fff8eb; color:#3b1d0a; font-size:10px; font-weight:900; white-space:nowrap; } .mu-kel button.aktif { background:#16a34a; border-color:#0f5f2d; color:#fff; } .mu-brg em { position:absolute; left:2px; top:0; font-style:normal; font-size:12px; } .mu-sekali { flex:none; margin:0; }';
  gayaTas.textContent += ' .mu-brg .pk-tahan { position:absolute; left:3px; right:3px; bottom:3px; margin:0; height:8px; } .mu-brg .pk-tahan em { display:none; }';
  document.head.appendChild(gayaTas);
  let kelompok = 'semua', yakin = 0;
  TAB.tas = { emoji: '🎒', nama: 'Tas', isi(w) {
    const benih = setor ? [] : Object.keys(CROPS_DB).filter(k => state.inventory.seeds[k] > 0).map(k => `b_${k}`), alat = setor ? [] : Object.keys(PERKAKAS.ALAT).filter(k => PERKAKAS.punya(k)).map(k => `alat_${k}`);
    const urut = KELOMPOK.map(k => k[0]), semua = [...Object.keys(ITEMS).filter(b => punyaBarang(b) > 0), ...(punyaBarang('ikan') > 0 ? ['ikan'] : []), ...benih, ...alat].sort((a, b) => urut.indexOf(jenisBarang(a)) - urut.indexOf(jenisBarang(b)));
    if (!semua.length) { w.appendChild(el('p', '', setor ? 'Belum ada barang yang bisa disetor.' : 'Tas masih kosong. Panen kebun, memancing, atau rawat hewan dulu, ya.')); return; }
    if (kelompok !== 'semua' && !semua.some(b => jenisBarang(b) === kelompok)) kelompok = 'semua';
    const barang = kelompok === 'semua' ? semua.filter(b => !b.startsWith('alat_')) : semua.filter(b => jenisBarang(b) === kelompok);
    if (!barang.length) barang.push(...semua);
    if (!barang.includes(pilihan)) pilihan = barang[0];
    const baris = el('div', 'mu-kel');
    for (const [id, emoji, nama] of KELOMPOK) {
      if (id !== 'semua' && !semua.some(b => jenisBarang(b) === id)) continue;
      const k = el('button', id === kelompok ? 'aktif' : '', `${emoji} ${nama}`);
      k.onclick = () => { kelompok = id; yakin = 0; pilihan = null; playSfx('pop'); segarkanMenu(); };
      baris.appendChild(k);
    }
    const grid = el('div', 'mu-grid'), det = el('div', 'mu-det');
    const gbr = b => (b.startsWith('alat_') ? `${b.slice(5)}${PERKAKAS.tingkat(b.slice(5))}` : b);
    const jumlah = b => (b.startsWith('alat_') ? 1 : b.startsWith('b_') ? state.inventory.seeds[b.slice(2)] : punyaBarang(b));
    for (const b of barang) {
      const k = el('button', `mu-brg ${b === pilihan ? 'pilih' : ''}`, null, ikonEl(gbr(b)), PERKAKAS.terkunci(b) && el('em', '', '🔒'), b.startsWith('alat_') && PERKAKAS.bilah(b.slice(5)), !b.startsWith('alat_') && el('b', '', `x${jumlah(b)}`));
      k.onclick = () => { pilihan = b; yakin = 0; segarkanMenu(); };
      grid.appendChild(k);
    }
    const b = pilihan, n = jumlah(b);
    det.appendChild(ikonEl(gbr(b)));
    if (b.startsWith('alat_')) {
      const k = b.slice(5), t = PERKAKAS.tingkat(k), d = PERKAKAS.ALAT[k];
      det.append(el('h4', '', PERKAKAS.nama(k)), PERKAKAS.bilah(k), el('p', '', `${'⭐'.repeat(t)} Bahan: ${PERKAKAS.BAHAN_ALAT[t]}${PERKAKAS.D[k].kuat ? `, diperkuat ${PERKAKAS.D[k].kuat}x` : ''}`), el('p', '', d.ket[t]), el('p', '', 'Kalau daya tahannya habis, alat ini patah. Perbaiki atau perkuat di Meja Kerja.'), tombol('✋ Pegang', () => { PERKAKAS.pegang(k); tutupMenu(); }));
    } else if (b.startsWith('b_')) {
      const c = CROPS_DB[b.slice(2)];
      det.append(el('h4', '', `Benih ${c.name}`), el('p', '', b === 'b_apel' ? 'Ditanam di Lahan Pohon: cangkul 5 kotak berbentuk plus dulu.' : `Panen setelah ${c.days} kali disiram.`),
        tombol('🌱 Siapkan untuk ditanam', () => { state.selectedSeed = b.slice(2); currentToolIndex = 1; tutupMenu(); showToast(`Benih ${c.name} siap ditanam.`); }));
    } else {
      const info = INFO[b] || ['📦', '', 0], naik = b !== 'ikan' && ITEMS[b].dasar && ITEMS[b].price > ITEMS[b].dasar, kunci = PERKAKAS.terkunci(b);
      det.append(el('h4', '', `${namaBarang(b)} (${n})`), el('p', '', info[1]), el('p', '', `Harga setor: ${rp(harga(b))}${naik ? ' 📈 sedang naik' : ''}`));
      if (setor) {
        const jual = j => { kurangiBarang(b, j); state.shippingBox += harga(b) * j; catat('setor', harga(b) * j); playSfx('coin'); showToast(`${j} ${namaBarang(b)} disetor. Cair besok pagi.`); segarkanMenu(); };
        det.append(tombol(`Setor 1 (+${rp(harga(b))})`, () => jual(1)), tombol(`Setor semua (+${rp(harga(b) * n)})`, () => jual(n), 'coklat'));
      } else {
        if (PERKAKAS.PERABOT.includes(b)) det.append(tombol('📍 Pasang di depan Raka', () => { tutupMenu(); PERKAKAS.pasang(b); }));
        if (info[2]) det.append(tombol(`😋 Makan (+${info[2]} ⚡)`, () => {
          if (state.stamina >= state.maxStamina) return showToast('Stamina masih penuh.');
          kurangiBarang(b);
          state.stamina = Math.min(state.maxStamina, state.stamina + info[2]);
          playSfx('pop');
          showToast(`Nyam! Stamina +${info[2]}.`);
          segarkanMenu();
        }));
        if (b === 'pupuk') det.append(tombol('🌾 Sebar ke lahan', () => {
          const t = Object.values(state.farmPlots).filter(p => p.crop && p.age < CROPS_DB[p.crop].days).slice(0, 3);
          if (!t.length) return showToast('Tidak ada tanaman yang perlu dipupuk.');
          t.forEach(p => p.age++);
          kurangiBarang(b);
          playSfx('hoe');
          showToast(`${t.length} tanaman tumbuh lebih cepat!`);
          segarkanMenu();
        }));
      }
      det.append(tombol(kunci ? '🔓 Boleh dijual lagi' : '🔒 Simpan, jangan dijual', () => { if (kunci) delete PERKAKAS.KUNCI[b]; else PERKAKAS.KUNCI[b] = true; playSfx('pop'); showToast(kunci ? `${namaBarang(b)} ikut terjual lagi.` : `${namaBarang(b)} tidak akan ikut saat jual sekaligus.`); segarkanMenu(); }, 'coklat'));
    }
    const isi = el('div', 'mu-tasluar', null, baris, el('div', 'mu-tas', null, grid, det));
    if (setor) {
      // jual sekaligus: satu kelompok, barang yang dikunci dilewati, dan harus ditekan dua kali
      const dijual = barang.filter(q => !PERKAKAS.terkunci(q) && !(kelompok === 'semua' && (jenisBarang(q) === 'bahan' || PERKAKAS.PERABOT.includes(q)))), total = dijual.reduce((a, q) => a + harga(q) * jumlah(q), 0), nama = kelompok === 'semua' ? 'semua kecuali bahan' : KELOMPOK.find(k => k[0] === kelompok)[2].toLowerCase();
      isi.appendChild(tombol(!dijual.length ? '🔒 Semua barang di kelompok ini disimpan' : yakin ? `⚠️ Yakin? Tekan sekali lagi untuk menyetor ${dijual.length} jenis barang (+${rp(total)})` : `🧺 Setor sekaligus: ${nama} (+${rp(total)})`, () => {
        if (!yakin) { yakin = 1; playSfx('pop'); return segarkanMenu(); }
        yakin = 0;
        dijual.forEach(q => kurangiBarang(q, jumlah(q)));
        state.shippingBox += total; catat('setor', total);
        playSfx('coin'); showToast(`Disetor sekaligus: +${rp(total)}. Cair besok pagi.`);
        segarkanMenu();
      }, `mu-sekali ${yakin ? 'merah' : ''}`, !dijual.length));
    }
    w.appendChild(isi);
  } };

  // ---------- Warga ----------
  TAB.warga = { emoji: '👥', nama: 'Warga', isi(w) {
    const dua = el('div', 'mu-dua');
    for (const id in state.npcs) {
      const n = state.npcs[id], c = el('canvas');
      c.width = c.height = 156;
      const img = potretWarga(id);
      if (img) { const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0, 156, 156); }
      const tahu = (state.tahu || {})[id] || {}, suka = (SUKA[id] || [[]])[0].map(b => (tahu[b] === 2 || n.hearts >= 4 ? `${INFO[b][0]} ${namaBarang(b)}` : '❓')).join(', ');
      dua.appendChild(el('div', 'mu-kartu', null, c, el('div', '', null, el('b', '', n.name + (n.married ? ' 💍' : '')), el('small', '', '❤️'.repeat(n.hearts) + '🤍'.repeat(5 - n.hearts)),
        el('small', '', `📍 ${(MAPS_REGISTRY[n.map] || {}).title || ''}`), el('small', '', `Kesukaan: ${suka}`), el('small', '', `Hari ini: ngobrol ${n.talkedToday ? '✔' : '✘'}  hadiah ${n.giftedToday ? '✔' : '✘'}`))));
    }
    w.append(dua, el('p', '', 'Kesukaan warga terbuka setelah diberi hadiah yang tepat atau saat keakraban 4 hati.'));
  } };

  // ---------- Atur ----------
  const atur = window.atur = Object.assign({ musik: 60, efek: true, suasana: true, waktu: true }, state.atur || {});
  state.atur = atur;
  TAB.atur = { emoji: '⚙️', nama: 'Atur', isi(w) {
    const geser = el('input');
    Object.assign(geser, { type: 'range', min: 0, max: 100, value: atur.musik });
    geser.oninput = () => { atur.musik = Number(geser.value); if (window.volumeMusik) volumeMusik(); };
    geser.onchange = () => saveGame();
    const saklar = (nama, kunci) => el('div', 'mu-atur', null, el('span', '', nama), tombol(atur[kunci] ? 'NYALA' : 'MATI', () => { atur[kunci] = !atur[kunci]; segarkanMenu(); }, atur[kunci] ? '' : 'coklat'));
    w.append(el('div', 'mu-atur', null, el('span', '', '🎵 Musik & suara alam'), geser), saklar('🔔 Suara efek', 'efek'), saklar('🍃 Efek suasana (matikan bila HP terasa berat)', 'suasana'), saklar('⏰ Waktu berjalan sendiri', 'waktu'),
      el('div', 'mu-atur', null, el('span', '', '💾 Permainan tersimpan otomatis'), tombol('Simpan', () => showToast('Permainan tersimpan.'))),
      ...(layar.classList.contains('judul') ? [] : [el('div', 'mu-atur', null, el('span', '', '🏠 Layar judul'), tombol('Ke judul', () => setTimeout(keLayarJudul, 0), 'coklat')),
      el('div', 'mu-atur', null, el('span', '', '🗑️ Mulai dari awal (simpanan dihapus)'), tombol('Mulai ulang', () => setTimeout(() => {
        tutupMenu();
        openModal('Mulai ulang?', 'Semua uang, tanaman, dan keakraban akan hilang dan tidak bisa dikembalikan.', [{ text: '🗑️ Ya, hapus dan mulai dari awal', action: () => {
          window.saveGame = () => {};
          try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
          location.reload();
        } }], ikon('surat'));
      }, 0), 'merah'))]));
  } };

  // tombol tas di layar & penanda misi
  const tas = el('button', 'round-btn', null, ikonEl('tas'));
  tas.id = 'btn-tas';
  tas.onclick = () => bukaMenu('tas');
  document.querySelector('.hud-right').insertBefore(tas, document.getElementById('hud-location'));
  const pill = el('button', '');
  pill.id = 'misi-pill';
  pill.onclick = () => bukaMenu('tujuan');
  document.getElementById('hud').appendChild(pill);
  window.addEventListener('keydown', e => { if (e.key === 'i' || e.key === 'Escape') { if (layar.classList.contains('hidden')) { if (e.key === 'i') bukaMenu('tas'); } else tutupMenu(); } });

  // antrean pesan penting: muncul satu per satu saat layar sedang kosong
  const antrean = [];
  window.antre = buka => antrean.push(buka);
  setInterval(() => { if (antrean.length && !uiOpen() && !(window.ADEGAN && ADEGAN.aktif())) antrean.shift()(); }, 400);
})();
