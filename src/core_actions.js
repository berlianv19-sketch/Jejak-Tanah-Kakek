// ==========================================
// MODUL 3: PERGERAKAN PEMAIN, BERTANI, MEMANCING & INTERAKSI
// ==========================================
function getTargetTile() {
  let tx = state.player.x;
  let ty = state.player.y;
  if (state.player.dir === 'up') ty -= 1;
  if (state.player.dir === 'down') ty += 1;
  if (state.player.dir === 'left') tx -= 1;
  if (state.player.dir === 'right') tx += 1;
  return { x: tx, y: ty };
}

// ---------- Batas jalan ----------
// Peta dengan "mask" memakai kotak 12 piksel yang mengikuti bentuk pagar, rumah, pohon, dan sungai
const SEL = 12;
function titikPadat(map, px, py) {
  if (px < 0 || py < 0 || px >= map.width * TILE || py >= map.height * TILE) return true;
  if (!map.mask) return (map.solidTiles || []).includes(map.grid[Math.floor(py / TILE)][Math.floor(px / TILE)]);
  const cx = Math.floor(px / SEL), cy = Math.floor(py / SEL);
  if ((parseInt(map.mask[cy][cx >> 2], 16) >> (3 - (cx & 3))) & 1) return true;
  return !!(map.halangi && map.halangi(px, py)) || ADEGAN.padat(px, py);
}

// Banyaknya titik telapak kaki yang menyentuh benda padat (0 = bebas). x, y dalam petak.
function kakiTerhalang(x, y) {
  const map = getActiveMap();
  const px = x * TILE + 24, py = y * TILE + 42;
  let n = 0;
  const [lebar, atas, bawah] = map.telapak || [9, -6, 2];
  for (const dx of [-lebar, 0, lebar]) for (const dy of [atas, bawah]) if (titikPadat(map, px + dx, py + dy)) n++;
  return n;
}

// Warga tidak menghalangi jalan; Raka bisa lewat di depan atau belakangnya
function isTileBlocked(tx, ty) {
  const map = getActiveMap();
  if (!map || tx < 0 || ty < 0 || tx >= map.width || ty >= map.height) return true;
  return kakiTerhalang(tx, ty) > 0;
}

// Apakah bisa melangkah lurus antara dua petak bersebelahan (pagar tipis ikut dihitung)
function bisaMelangkah(ax, ay, bx, by) {
  if (isTileBlocked(bx, by)) return false;
  for (const t of [0.25, 0.5, 0.75]) if (kakiTerhalang(ax + (bx - ax) * t, ay + (by - ay) * t)) return false;
  return true;
}

// Kalau Raka muncul di dalam benda padat atau kantong buntu, pindahkan ke tempat lega terdekat
function amankanPosisi() {
  const map = getActiveMap();
  // daerah terluas yang saling terhubung, dihitung sekali per peta
  if (!map.utama && map.hitungUtama) map.utama = map.hitungUtama();
  if (!map.utama) {
    const sudah = new Set();
    map.utama = new Set();
    for (let y = 0; y < map.height; y++) for (let x = 0; x < map.width; x++) {
      if (sudah.has(`${x},${y}`) || isTileBlocked(x, y)) continue;
      const daerah = new Set([`${x},${y}`]), antre = [[x, y]];
      for (let i = 0; i < antre.length; i++) {
        const [a, b] = antre[i];
        for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const k = `${a + ox},${b + oy}`;
          if (daerah.has(k) || !bisaMelangkah(a, b, a + ox, b + oy)) continue;
          daerah.add(k);
          antre.push([a + ox, b + oy]);
        }
      }
      daerah.forEach(k => sudah.add(k));
      if (daerah.size > map.utama.size) map.utama = daerah;
    }
  }
  const { x: px, y: py } = state.player;
  if (map.utama.has(`${px},${py}`) && !isTileBlocked(px, py)) return;
  let jarak = Infinity;
  for (const k of map.utama) {
    const [x, y] = k.split(',').map(Number), d = Math.hypot(x - px, y - py);
    if (d >= jarak || x < 1 || y < 1 || x >= map.width - 1 || y >= map.height - 1 || isTileBlocked(x, y)) continue;
    jarak = d;
    state.player.x = visualPlayer.x = x;
    state.player.y = visualPlayer.y = y;
  }
}

// Petak yang akan dikenai tombol AKSI: lahan persis di depan, atau benda terdekat di arah hadap
function petakAksi() {
  const tugas = window.ADEGAN && ADEGAN.sasaran();
  if (tugas) return { ...tugas, aktif: true };
  const map = getActiveMap(), depan = getTargetTile();
  const kode = (x, y) => (map.grid[y] || [])[x];
  const jenis = map.interaksi || [];
  if (state.currentMap === 'tanah_kakek' && kode(depan.x, depan.y) === 1) return { ...depan, aktif: true };
  const [fx, fy] = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[state.player.dir];
  for (const [maju, samping] of [[0.7, 0], [1.2, 0], [1.2, -0.6], [1.2, 0.6], [1.8, 0], [2.3, 0]]) {
    const x = Math.round(visualPlayer.x + fx * maju + fy * samping), y = Math.round(visualPlayer.y + fy * maju + fx * samping);
    if (jenis.includes(kode(x, y))) return { x, y, aktif: true };
  }
  return { ...depan, aktif: false };
}

function consumeStamina(cost) {
  if (state.stamina < cost) {
    showToast('Stamina Raka habis! Istirahat di rumah atau jajan dulu.');
    return false;
  }
  state.stamina -= cost;
  updateHUD();
  return true;
}

// Dipanggil setelah aksi selesai, supaya aksi terakhir tidak hangus
function checkFaint() {
  if (state.stamina <= 0) sleepNextDay(true);
}

// Kerja harian: tiap pekerjaan hanya sekali per hari
function doJob(id, cost, minutes, pay) {
  if (state.daily.jobs[id]) return showToast('Pekerjaan ini sudah diambil hari ini.');
  if (state.stamina < cost) return showToast('Raka terlalu lelah untuk bekerja!');
  state.daily.jobs[id] = true;
  state.stamina -= cost;
  state.money += pay;
  spawnFloatingText(state.player.x, state.player.y, `+Rp ${pay.toLocaleString('id-ID')}`);
  showToast(`Kerja selesai! Upah Rp ${pay.toLocaleString('id-ID')}.`);
  playSfx('coin');
  advanceTime(minutes);
}

function fish(x, y) {
  const joran = PERKAKAS.tingkat('joran');
  if (!consumeStamina([10, 8, 6][joran])) return;
  if (joran) PERKAKAS.pegang('joran');
  playSfx('water');
  const dapat = Math.random() < [0.72, 0.86, 0.96][joran];
  KERJA.mulai('pancing', 130, dapat ? 1 : 0);
  if (dapat) { state.inventory.fish += 1; catat('ikan'); }
  // hasilnya diumumkan saat joran ditarik
  setTimeout(() => {
    if (dapat) {
      playSfx('coin');
      spawnParticles(x, y, '#38bdf8', 12);
      spawnFloatingText(x, y, '+1 Ikan Segar!', '#38bdf8');
      showToast('Dapat 1 ikan segar!');
    } else {
      spawnFloatingText(x, y, 'Belum dapat...', '#cbd5e1');
      showToast('Ikannya lepas! Coba pancing lagi.');
    }
    updateHUD();
  }, 1700);
  advanceTime(30);
}

function buy(price, message, apply) {
  if (state.money < price) return showToast('Uang Raka tidak cukup!');
  state.money -= price;
  apply();
  playSfx('coin');
  showToast(message);
}

function closeModal() {
  document.getElementById('modal').classList.add('hidden');
}

function openShippingBox(x, y) {
  const inv = state.inventory;
  const o = state.order;
  const rp = n => `Rp ${n.toLocaleString('id-ID')}`;
  const cropValue = Object.keys(ITEMS).filter(k => !ITEMS[k].masakan && !PERKAKAS.terkunci(k)).reduce((t, k) => t + inv.crops[k] * ITEMS[k].price, 0);
  const have = o.id === 'ikan' ? inv.fish : inv.crops[o.id];
  const orderName = o.id === 'ikan' ? 'Ikan' : ITEMS[o.id].name;
  const list = Object.keys(ITEMS).filter(k => inv.crops[k] > 0).map(k => `${ITEMS[k].name} ${inv.crops[k]}`).join(' | ') || 'Tas kosong';
  const deposit = (value, clear) => {
    if (value <= 0) return showToast('Tidak ada yang bisa disetor.');
    state.shippingBox += value;
    catat('setor', value);
    clear();
    playSfx('coin');
    spawnFloatingText(x, y, `+${rp(value)}`);
    showToast('Masuk kotak setoran! Cair besok pagi.');
  };
  openModal('Kotak Setoran Koperasi Desa',
    `${list} | Ikan ${inv.fish}\nCair besok: ${rp(state.shippingBox)}\nPesanan hari ini: ${o.qty} ${orderName} = ${rp(o.reward)}${o.done ? ' (selesai ✔)' : ''}`,
    [
      { text: '🎒 Pilih barang satu per satu', action: () => { closeModal(); bukaMenu('tas', true); } },
      { text: `🥬 Setor Semua Hasil Kebun & Ternak (+${rp(cropValue)})`, action: () => {
        deposit(cropValue, () => { for (const k in inv.crops) if (!ITEMS[k].masakan && !PERKAKAS.terkunci(k)) inv.crops[k] = 0; });
        closeModal();
      } },
      { text: `🐟 Setor Semua Ikan (+${rp(inv.fish * FISH_PRICE)})`, action: () => {
        deposit(inv.fish * FISH_PRICE, () => { inv.fish = 0; });
        closeModal();
      } },
      { text: `📋 Kirim Pesanan (${have}/${o.qty} ${orderName})`, action: () => {
        if (o.done) showToast('Pesanan hari ini sudah dikirim.');
        else if (have < o.qty) showToast('Barang pesanan belum cukup.');
        else {
          if (o.id === 'ikan') inv.fish -= o.qty; else inv.crops[o.id] -= o.qty;
          state.money += o.reward;
          catat('setor', o.reward);
          o.done = true;
          playSfx('coin');
          showToast(`Pesanan terkirim! +${rp(o.reward)}`);
        }
        closeModal();
      } }
    ], SPRITES.budi);
}

function openShop() {
  const s = state.inventory.seeds;
  const seed = (id, icon) => ({
    text: `${icon} Benih ${CROPS_DB[id].name} (Rp ${CROPS_DB[id].seedPrice.toLocaleString('id-ID')})`,
    action: () => {
      buy(CROPS_DB[id].seedPrice, `Membeli 1 benih ${CROPS_DB[id].name}.`, () => { s[id]++; state.selectedSeed = id; });
      closeModal();
    }
  });
  const upgrade = (key, label, price) => ({
    text: state.upgrades[key] ? `✔ ${label} dimiliki` : `${label} (Rp ${price.toLocaleString('id-ID')})`,
    action: () => {
      if (!state.upgrades[key]) buy(price, `${label.split(':')[0]} dibeli!`, () => { state.upgrades[key] = true; });
      closeModal();
    }
  });
  const bungkus = (id, harga) => ({ text: `${INFO[id][0]} ${ITEMS[id].name}, dibungkus (Rp ${harga.toLocaleString('id-ID')})`, action: () => { buy(harga, `${ITEMS[id].name} masuk tas.`, () => { state.inventory.crops[id]++; }); closeModal(); } });
  openModal('Warung Pojok Desa',
    `Stok benih: ${Object.keys(CROPS_DB).filter(k => s[k] > 0).map(k => `${CROPS_DB[k].name.split(' ')[0]} ${s[k]}`).join(' | ') || 'kosong'}`,
    [
      ...Object.keys(CROPS_DB).map(k => seed(k, k === 'bayam' ? '🌱' : INFO[k][0])),
      { text: '☕ Kopi & Gorengan (+55 ⚡ | Rp 8.000)', action: () => {
        buy(8000, 'Mantap! Stamina pulih +55!', () => { state.stamina = Math.min(state.maxStamina, state.stamina + 55); });
        closeModal();
      } },
      bungkus('kopi', 5000), bungkus('pisgor', 6000),
      upgrade('hoe', '⛏️ Cangkul Besi: hemat stamina', 150000),
      upgrade('can', '🚿 Gembor Besar: siram 3 petak', 120000)
    ], SPRITES.sari);
}

// Petak yang kena siram: 1, atau 3 berjajar dengan Gembor Besar
function wateringTargets(x, y) {
  const keys = [`${x},${y}`];
  if (PERKAKAS.tingkat('water') > 2) return PERKAKAS.kotak9(x, y).map(k => state.farmPlots[k]).filter(p => p && p.tilled && !p.watered);
  if (state.upgrades.can) {
    const vertical = state.player.dir === 'up' || state.player.dir === 'down';
    keys.push(vertical ? `${x - 1},${y}` : `${x},${y - 1}`, vertical ? `${x + 1},${y}` : `${x},${y + 1}`);
  }
  return keys.map(k => state.farmPlots[k]).filter(p => p && p.tilled && !p.watered);
}

function interactWithNPC(id) {
  const npc = state.npcs[id];
  if (!npc) return;

  // Cek apakah NPC berasal dari plugin (Inara / Indah)
  if (NPCS_REGISTRY[id] && typeof NPCS_REGISTRY[id].getDialog === 'function') {
    const dlg = NPCS_REGISTRY[id].getDialog(state, npc);
    openModal(dlg.title, dlg.quote, dlg.actions, dlg.portrait, dlg.hearts);
    return;
  }

  // Dialog Warga Bawaan (Neng Sari & Kang Budi)
  let quote = npc.quote;
  const kata = window.KATA && KATA[id];
  if (kata) {
    const tingkat = Object.keys(kata).filter(h => npc.hearts >= Number(h)).pop();
    const pilihan = tingkat > 1 ? kata[tingkat] : [npc.quote, ...kata[1]];
    quote = pilihan[(state.day + npc.hearts) % pilihan.length];
  } else if (npc.hearts >= 5) {
    quote = `"Wah, Raka sudah jadi kebanggaan ${npc.name} dan seluruh warga desa sekarang!"`;
  } else if (npc.hearts >= 3) {
    quote = `"Senang melihat kebun Kakek kembali hidup di tanganmu, Raka!"`;
  }

  const actions = [
    {
      text: '💬 Sapa & Ngobrol Akrab (+❤️)',
      action: () => {
        if (!npc.talkedToday) {
          npc.talkedToday = true;
          npc.hearts = Math.min(5, npc.hearts + 1);
          playSfx('pop');
          spawnFloatingText(npc.x, npc.y, '+❤️ Akrab', '#f472b6');
          showToast(`Keakraban dengan ${npc.name} meningkat (${npc.hearts}/5 ❤️)!`);
          advanceTime(15);
        } else {
          showToast(`Sudah mengobrol dengan ${npc.name} hari ini.`);
        }
        closeModal();
      }
    },
    {
      text: `🎁 Beri Hasil Panen / Ikan (Stok: ${cropTotal() + state.inventory.fish})`,
      action: () => { giveGift(npc, '#fde047'); closeModal(); }
    }
  ];

  const pasangan = state.npcs[npc.pasangan];
  openModal(pasangan ? `${npc.name} (${id === 'sari' ? 'Istri' : 'Suami'} ${pasangan.name})` : npc.name, quote, actions, SPRITES[id], npc.hearts);
}

function handleInteract() {
  performInteract();
  checkFaint();
}

function performInteract() {
  const worldmap = document.getElementById('worldmap');
  if (worldmap && !worldmap.classList.contains('hidden')) return;
  const modal = document.getElementById('modal');
  if (modal && !modal.classList.contains('hidden')) {
    modal.classList.add('hidden');
    return;
  }

  const activeMap = getActiveMap();
  if (!activeMap) return;

  const target = petakAksi();
  if (target.x < 0 || target.y < 0 || target.x >= activeMap.width || target.y >= activeMap.height) return;

  // 1. Cek Interaksi dengan NPC di depan Raka
  for (const id in state.npcs) {
    const npc = state.npcs[id];
    if ((npc.map || 'desa_kakek') === state.currentMap && npc.x === target.x && npc.y === target.y) {
      interactWithNPC(id);
      return;
    }
  }

  const tile = activeMap.grid[target.y][target.x];

  // 2. Cek Interaksi Khusus Peta Aktif (Interior Rumah, Alun-Alun, Wisata, dll)
  if (typeof activeMap.onInteract === 'function') {
    const handled = activeMap.onInteract(tile, target.x, target.y, state);
    if (handled) {
      saveGame();
      updateHUD();
      return;
    }
  }

  // 3. Interaksi Khusus Desa Warisan Kakek
  if (['desa_kakek', 'tanah_kakek', 'kebun_kakek'].includes(state.currentMap)) {
    // Pintu rumah Kakek
    if (tile === 4) {
      playSfx('pop');
      switchMap('interior_kakek', 2, 5);
      showToast(`Masuk ke dalam ${NAMA_RUMAH[state.rumah]}.`);
      return;
    }

    if (tile === 5) return openShippingBox(target.x, target.y);
    if (tile === 6) return openShop();

    if (tile === 7) {
      const job = (id, text, cost, minutes, pay) => ({
        text, action: () => { doJob(id, cost, minutes, pay); closeModal(); }
      });
      openModal('Papan Kerja Harian Desa', 'Tiap pekerjaan bisa diambil sekali sehari:', [
        job('angkut', '📦 Angkut Hasil Kebun (-25 ⚡, 2 Jam, +Rp 30.000)', 25, 120, 30000),
        job('irigasi', '🧹 Bersihkan Irigasi (-35 ⚡, 3 Jam, +Rp 48.000)', 35, 180, 48000)
      ], SPRITES.budi);
      return;
    }

    if (tile === 3) {
      fish(target.x, target.y);
      saveGame();
      updateHUD();
      return;
    }

    // Lahan Pertanian Kakek (Tile 1)
    if (tile === 1) {
      const key = `${target.x},${target.y}`;
      let plot = state.farmPlots[key];
      const tool = TOOLS[currentToolIndex].id;

      // Panen jika tanaman sudah matang (bisa dengan alat apa saja)
      if (plot && plot.crop) {
        const cropInfo = CROPS_DB[plot.crop];
        if (cropInfo && plot.age >= cropInfo.days) {
          if (tool === 'sabit') return PERKAKAS.panenSabit(target.x, target.y); // perkakas.js
          const banyak = PERKAKAS.hasilPanen(target.x, target.y);
          state.inventory.crops[plot.crop] += banyak;
          delete state.farmPlots[key];
          catat('panen', banyak);
          KERJA.mulai('panen', 72, INFO[plot.crop] ? plot.crop : 'bayam');
          playSfx('coin');
          spawnParticles(target.x, target.y, '#fde047', 14);
          spawnFloatingText(target.x, target.y, `+${banyak} ${cropInfo.name}!`, '#4ade80');
          showToast(banyak > 1 ? `Panen berlipat! +${banyak} ${cropInfo.name}. Orang-orangan sawahnya manjur!` : `Panen berhasil! +1 ${cropInfo.name} masuk tas.`);
          saveGame();
          updateHUD();
          return;
        }
      }

      if (tool === 'hoe') {
        if (plot && plot.tilled) {
          showToast('Tanah ini sudah dicangkul gembur.');
          return;
        }
        const level = PERKAKAS.tingkat('hoe');
        if (!consumeStamina(level > 1 ? 3 : 6)) return;
        // cangkul pusaka mengolah tiga petak berjajar sekaligus
        for (const k of level > 2 ? PERKAKAS.baris3(target.x, target.y) : [key]) if (!(state.farmPlots[k] && state.farmPlots[k].tilled)) state.farmPlots[k] = { tilled: true, watered: state.weather === 'hujan', crop: null, age: 0 };
        KERJA.mulai('cangkul', 46, level);
        advanceTime(15);
        playSfx('hoe');
        spawnParticles(target.x, target.y, '#b45309', 10);
        showToast('Tanah berhasil dicangkul!');
      } else if (tool === 'seed') {
        if (!plot || !plot.tilled) {
          showToast('Cangkul tanahnya terlebih dahulu sebelum menanam benih!');
          return;
        }
        if (plot.crop) {
          showToast('Petak ini sudah ditanami.');
          return;
        }
        const seedOrder = Object.keys(CROPS_DB).filter(k => k !== 'apel');
        let seedType = state.selectedSeed;
        if ((state.inventory.seeds[seedType] || 0) <= 0) {
          seedType = seedOrder.find(s => (state.inventory.seeds[s] || 0) > 0);
        }
        if (!seedType) {
          showToast('Benih habis! Beli benih dulu di Warung Pojok.');
          return;
        }
        if (!consumeStamina(4)) return;
        state.inventory.seeds[seedType]--;
        state.selectedSeed = seedType;
        plot.crop = seedType;
        catat('tanam');
        plot.age = 0;
        KERJA.mulai('tanam', 40);
        advanceTime(10);
        playSfx('pop');
        spawnParticles(target.x, target.y, '#4ade80', 10);
        showToast(`Menanam ${CROPS_DB[seedType].name}. Jangan lupa disiram!`);
      } else if (tool === 'water') {
        if (!plot || !plot.tilled) {
          showToast('Tidak ada petak tanah cangkulan di depan Raka.');
          return;
        }
        const targets = wateringTargets(target.x, target.y);
        if (!targets.length) {
          showToast('Petak tanah ini sudah basah disiram hari ini.');
          return;
        }
        if (!consumeStamina(4)) return;
        targets.forEach(p => { p.watered = true; });
        KERJA.mulai('siram', 52, PERKAKAS.tingkat('water'));
        advanceTime(10);
        playSfx('water');
        spawnParticles(target.x, target.y, '#38bdf8', 12);
        showToast('Tanah disiram! Tanaman akan tumbuh besok pagi.');
      } else {
        showToast(tool === 'sabit' ? 'Belum ada yang siap panen di sini.' : 'Gunakan Cangkul, Benih, atau Siram untuk mengolah lahan.');
      }

      saveGame();
      updateHUD();
    }
  }
}
