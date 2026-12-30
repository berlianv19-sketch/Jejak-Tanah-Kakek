// ==========================================
// MODUL 3: GERAKAN, ALAT & AKSI INTERAKSI
// ==========================================
const TOOLS = [
  { id: 'hoe', label: 'Cangkul Kakek', icon: 'tool_hoe' },
  { id: 'water', label: 'Gembor Air', icon: 'tool_water' },
  { id: 'bayam_seed', label: 'Bibit Bayam', icon: 'tool_seed' },
  { id: 'cabai_seed', label: 'Bibit Cabai', icon: 'tool_seed' },
  { id: 'jagung_seed', label: 'Bibit Jagung', icon: 'tool_seed' },
  { id: 'hand', label: 'Tangan Kosong', icon: 'tool_hand' }
];
let currentToolIndex = 0;

function movePlayer(dir) {
  if (!document.getElementById('modal').classList.contains('hidden')) return;
  if (!document.getElementById('intro-screen').classList.contains('hidden')) return;

  const activeMap = getActiveMap();
  state.player.dir = dir;
  let nx = state.player.x;
  let ny = state.player.y;
  if (dir === 'up') ny--;
  if (dir === 'down') ny++;
  if (dir === 'left') nx--;
  if (dir === 'right') nx++;

  if (nx < 0 || ny < 0 || nx >= activeMap.width || ny >= activeMap.height) return;
  if (activeMap.solidTiles.includes(activeMap.grid[ny][nx])) return;

  for (let id in state.npcs) {
    const npc = state.npcs[id];
    if ((npc.map || 'desa_kakek') === state.currentMap && npc.x === nx && npc.y === ny) return;
  }

  state.player.x = nx;
  state.player.y = ny;
  visualPlayer.walkFrame = (visualPlayer.walkFrame + 1) % 2;

  if (typeof activeMap.onStep === 'function') {
    activeMap.onStep(nx, ny, state);
  }
}

function getTargetTile() {
  let tx = state.player.x;
  let ty = state.player.y;
  if (state.player.dir === 'up') ty--;
  if (state.player.dir === 'down') ty++;
  if (state.player.dir === 'left') tx--;
  if (state.player.dir === 'right') tx++;
  return { x: tx, y: ty };
}

function handleInteract() {
  const activeMap = getActiveMap();
  const { x, y } = getTargetTile();
  if (x < 0 || y < 0 || x >= activeMap.width || y >= activeMap.height) return;

  // 1. Interaksi dengan Semua NPC (Bawaan maupun Karakter Baru)
  for (let id in state.npcs) {
    const npc = state.npcs[id];
    if ((npc.map || 'desa_kakek') === state.currentMap && npc.x === x && npc.y === y) {
      playSfx('pop');
      const pluginCfg = window.GAME_PLUGINS.npcs[id];
      if (pluginCfg && typeof pluginCfg.getDialog === 'function') {
        const d = pluginCfg.getDialog(state, npc);
        openModal(d.title, d.quote, d.actions, d.portrait, d.hearts);
        return;
      }

      const npcPhoto = SPRITES[`${id}_photo`];
      const activeNpcPortrait = (npcPhoto && npcPhoto.complete && npcPhoto.naturalWidth > 0)
        ? npcPhoto
        : (SPRITES[`${id}_portrait`] || SPRITES[id]);

      openModal(npc.name, npc.quote, [
        {
          text: '💬 Sapa & Ngobrol Santai (+Hubungan)',
          action: () => {
            if (!npc.talkedToday) {
              npc.talkedToday = true;
              npc.hearts = Math.min(5, npc.hearts + 1);
              advanceTime(20);
              playSfx('pop');
              spawnFloatingText(npc.x, npc.y, '+❤️ Akrab', '#f472b6');
              showToast(`Keakraban Raka & ${npc.name} bertambah!`);
            } else showToast('Raka sudah mengobrol dengannya hari ini.');
            document.getElementById('modal').classList.add('hidden');
          }
        },
        {
          text: `🎁 Beri Panen / Ikan (Stok: ${state.inventory.harvest + state.inventory.fish})`,
          action: () => {
            if (state.inventory.harvest > 0) {
              state.inventory.harvest--;
              npc.hearts = Math.min(5, npc.hearts + 1);
              playSfx('coin');
              spawnFloatingText(npc.x, npc.y, '+❤️ Senang', '#f472b6');
              showToast(`${npc.name} senang menerima panen kebun Kakek!`);
            } else if (state.inventory.fish > 0) {
              state.inventory.fish--;
              npc.hearts = Math.min(5, npc.hearts + 1);
              playSfx('coin');
              spawnFloatingText(npc.x, npc.y, '+❤️ Senang', '#f472b6');
              showToast(`${npc.name} senang menerima ikan segar!`);
            } else showToast('Tas Raka belum berisi hasil panen atau ikan.');
            document.getElementById('modal').classList.add('hidden');
          }
        }
      ], activeNpcPortrait, npc.hearts);
      return;
    }
  }

  const tile = activeMap.grid[y][x];

  // 2. Interaksi Peta Tambahan
  if (typeof activeMap.onInteract === 'function') {
    if (activeMap.onInteract(tile, x, y, state)) return;
  }

  // 3. Interaksi Bangunan, Sungai & Kebun
  if (tile === 4) {
    openModal('Gubuk Kayu Kakek', 'Tempat Raka beristirahat memulihkan stamina dan mencairkan uang kotak setoran besok pagi.', [
      { text: '🛏️ Tidur Sampai Besok Pagi & Simpan', action: () => { document.getElementById('modal').classList.add('hidden'); sleepNextDay(false); } }
    ], SPRITES.raka_portrait);
    return;
  }
  if (tile === 5) {
    openModal('Kotak Setoran Pengepul', `Tersimpan untuk cair besok pagi: Rp ${state.shippingBox.toLocaleString('id-ID')}\nHasil Panen: ${state.inventory.harvest} | Ikan Sungai: ${state.inventory.fish}`, [
      {
        text: '🌾 Setor Semua Hasil Panen (Rp 16.000/ikat)',
        action: () => {
          if (state.inventory.harvest > 0) {
            const val = state.inventory.harvest * 16000;
            state.shippingBox += val; state.inventory.harvest = 0; playSfx('coin');
            spawnFloatingText(x, y, `+Rp ${val.toLocaleString('id-ID')}`);
            showToast('Hasil panen masuk ke kotak setoran!');
          } else showToast('Tidak ada hasil panen di tas.');
          document.getElementById('modal').classList.add('hidden');
        }
      },
      {
        text: '🐟 Setor Semua Ikan Sungai (Rp 11.000/ekor)',
        action: () => {
          if (state.inventory.fish > 0) {
            const val = state.inventory.fish * 11000;
            state.shippingBox += val; state.inventory.fish = 0; playSfx('coin');
            spawnFloatingText(x, y, `+Rp ${val.toLocaleString('id-ID')}`);
            showToast('Ikan masuk ke kotak setoran!');
          } else showToast('Tidak ada ikan di tas.');
          document.getElementById('modal').classList.add('hidden');
        }
      }
    ], SPRITES.raka_portrait);
    return;
  }
  if (tile === 6) {
    openModal('Warung Pojok Neng Sari', 'Beli benih tanaman baru atau makan nasi pecel hangat untuk tenaga Raka.', [
      { text: '🌱 Beli Bibit Bayam (Rp 5.000)', action: () => { if (state.money >= 5000) { state.money -= 5000; state.inventory.bayam_seed++; playSfx('coin'); showToast('Membeli 1 Bibit Bayam'); } else showToast('Uang Raka tidak cukup!'); } },
      { text: '🌶️ Beli Bibit Cabai Rawit (Rp 10.000)', action: () => { if (state.money >= 10000) { state.money -= 10000; state.inventory.cabai_seed++; playSfx('coin'); showToast('Membeli 1 Bibit Cabai Rawit'); } else showToast('Uang Raka tidak cukup!'); } },
      { text: '🌽 Beli Bibit Jagung Manis (Rp 15.000)', action: () => { if (state.money >= 15000) { state.money -= 15000; state.inventory.jagung_seed++; playSfx('coin'); showToast('Membeli 1 Bibit Jagung Manis'); } else showToast('Uang Raka tidak cukup!'); } },
      { text: '🍛 Makan Nasi Pecel (+55 Stamina | Rp 10.000)', action: () => { if (state.money >= 10000) { state.money -= 10000; state.stamina = Math.min(state.maxStamina, state.stamina + 55); playSfx('pop'); spawnFloatingText(state.player.x, state.player.y, '+55 ⚡', '#4ade80'); showToast('Tenaga Raka pulih +55!'); } else showToast('Uang Raka tidak cukup!'); } }
    ], SPRITES.sari);
    return;
  }
  if (tile === 7) {
    openModal('Papan Lowongan Kerja Kota', 'Ambil kerja harian untuk mendapatkan upah tunai cepat:', [
      { text: '🅿️ Jaga Parkir & Angkut (-25 ⚡, 2 Jam -> +Rp 25.000)', action: () => { if (state.stamina >= 25) { state.stamina -= 25; state.money += 25000; advanceTime(120); playSfx('coin'); spawnFloatingText(state.player.x, state.player.y, '+Rp 25.000'); showToast('Upah cair! Raka mendapat Rp 25.000'); document.getElementById('modal').classList.add('hidden'); } else showToast('Raka terlalu lelah untuk bekerja!'); } },
      { text: '📦 Kurir Paket Keliling (-40 ⚡, 3 Jam -> +Rp 45.000)', action: () => { if (state.stamina >= 40) { state.stamina -= 40; state.money += 45000; advanceTime(180); playSfx('coin'); spawnFloatingText(state.player.x, state.player.y, '+Rp 45.000'); showToast('Semua paket terkirim! +Rp 45.000'); document.getElementById('modal').classList.add('hidden'); } else showToast('Raka terlalu lelah untuk bekerja!'); } }
    ], SPRITES.budi);
    return;
  }
  if (tile === 3) {
    if (state.stamina < 10) return showToast('Raka terlalu lelah memancing!');
    state.stamina -= 10; advanceTime(30); playSfx('water'); spawnParticles(x, y, '#7dd3fc', 10);
    if (Math.random() > 0.35) { state.inventory.fish++; spawnFloatingText(x, y, '+1 Ikan', '#38bdf8'); showToast('Strike! Dapat 1 Ikan Sungai!'); }
    else showToast('Umpan disambar ikan kecil, lepas...');
    updateHUD(); saveGame();
    return;
  }
  if (tile === 1) {
    const key = `${x},${y}`;
    let plot = state.farmPlots[key] || { tilled: false, watered: false, crop: null, age: 0 };
    const tool = TOOLS[currentToolIndex].id;

    if (plot.crop && plot.age >= CROPS_DB[plot.crop].days) {
      state.inventory.harvest++; playSfx('coin'); spawnParticles(x, y, '#fde047', 12);
      spawnFloatingText(x, y, `+1 ${CROPS_DB[plot.crop].name}`);
      showToast(`Panen ${CROPS_DB[plot.crop].name} berhasil!`);
      state.farmPlots[key] = { tilled: true, watered: false, crop: null, age: 0 };
      advanceTime(10); updateHUD(); saveGame();
      return;
    }

    if (tool === 'hoe') {
      if (state.stamina < 5) return showToast('Tenaga Raka habis!');
      state.stamina -= 5; plot.tilled = true; visualPlayer.actionTimer = 14; playSfx('hoe');
      spawnParticles(x, y, '#92400e', 8); advanceTime(10); showToast('Tanah dicangkul.');
    } else if (tool === 'water') {
      if (!plot.tilled) return showToast('Cangkul tanahnya dulu!');
      if (state.stamina < 5) return showToast('Tenaga Raka habis!');
      state.stamina -= 5; plot.watered = true; playSfx('water');
      spawnParticles(x, y, '#38bdf8', 10); advanceTime(10); showToast('Tanaman disiram air.');
    } else if (tool.endsWith('_seed')) {
      const cropKey = tool.replace('_seed', '');
      if (!plot.tilled) return showToast('Cangkul tanahnya dulu!');
      if (plot.crop) return showToast('Sudah ada tanaman di petak ini.');
      if (state.inventory[tool] <= 0) return showToast('Stok bibit habis! Beli di Warung.');
      state.inventory[tool]--; plot.crop = cropKey; plot.age = 0; playSfx('pop');
      spawnParticles(x, y, '#4ade80', 8); advanceTime(10); showToast(`Menanam ${CROPS_DB[cropKey].name}.`);
    } else showToast('Pilih Cangkul, Bibit, atau Gembor di tombol Ganti Alat.');

    state.farmPlots[key] = plot; updateHUD(); saveGame();
  }
}
