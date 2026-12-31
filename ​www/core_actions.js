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

function isTileBlocked(tx, ty) {
  const activeMap = getActiveMap();
  if (!activeMap) return true;
  if (tx < 0 || ty < 0 || tx >= activeMap.width || ty >= activeMap.height) return true;

  const tile = activeMap.grid[ty][tx];
  if (activeMap.solidTiles && activeMap.solidTiles.includes(tile)) return true;

  for (const id in state.npcs) {
    const npc = state.npcs[id];
    if ((npc.map || 'desa_kakek') === state.currentMap && npc.x === tx && npc.y === ty) {
      return true;
    }
  }
  return false;
}

function movePlayer(dir) {
  const modal = document.getElementById('modal');
  const intro = document.getElementById('intro-screen');
  if ((modal && !modal.classList.contains('hidden')) || (intro && !intro.classList.contains('hidden'))) {
    return;
  }

  state.player.dir = dir;
  visualPlayer.walkFrame = visualPlayer.walkFrame === 0 ? 1 : 0;

  const next = getTargetTile();
  if (!isTileBlocked(next.x, next.y)) {
    state.player.x = next.x;
    state.player.y = next.y;

    const activeMap = getActiveMap();
    if (activeMap && typeof activeMap.onStep === 'function') {
      activeMap.onStep(next.x, next.y);
    }
  }
}

function consumeStamina(cost) {
  if (state.stamina < cost) {
    showToast('Stamina Raka habis! Istirahat di Gubuk Kakek atau jajan dulu.');
    return false;
  }
  state.stamina -= cost;
  updateHUD();
  if (state.stamina <= 0) {
    sleepNextDay(true);
    return false;
  }
  return true;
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
  if (npc.hearts >= 5) {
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
          advanceTime(15);
          playSfx('pop');
          spawnFloatingText(npc.x, npc.y, '+❤️ Akrab', '#f472b6');
          showToast(`Keakraban dengan ${npc.name} meningkat (${npc.hearts}/5 ❤️)!`);
        } else {
          showToast(`Sudah mengobrol dengan ${npc.name} hari ini.`);
        }
        document.getElementById('modal').classList.add('hidden');
      }
    },
    {
      text: `🎁 Beri Hasil Panen / Ikan (Stok: ${state.inventory.harvest + state.inventory.fish})`,
      action: () => {
        if (state.inventory.harvest > 0) {
          state.inventory.harvest--;
          npc.hearts = Math.min(5, npc.hearts + 1);
          playSfx('coin');
          spawnFloatingText(npc.x, npc.y, '+❤️ Terima Kasih!', '#fde047');
          showToast(`${npc.name} senang menerima hasil panen segar!`);
        } else if (state.inventory.fish > 0) {
          state.inventory.fish--;
          npc.hearts = Math.min(5, npc.hearts + 1);
          playSfx('coin');
          spawnFloatingText(npc.x, npc.y, '+❤️ Terima Kasih!', '#fde047');
          showToast(`${npc.name} senang menerima ikan segar!`);
        } else {
          showToast('Belum ada hasil panen atau ikan di tas Raka.');
        }
        document.getElementById('modal').classList.add('hidden');
      }
    }
  ];

  openModal(npc.name, quote, actions, SPRITES[id], npc.hearts);
}

function handleInteract() {
  const modal = document.getElementById('modal');
  if (modal && !modal.classList.contains('hidden')) {
    modal.classList.add('hidden');
    return;
  }

  const activeMap = getActiveMap();
  if (!activeMap) return;

  const target = getTargetTile();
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
  if (state.currentMap === 'desa_kakek') {
    // Pintu Gubuk Kakek -> Masuk ke Interior Rumah 2.5D
    if (tile === 4) {
      playSfx('pop');
      switchMap('interior_kakek', 2, 5);
      showToast('Masuk ke dalam Gubuk Kakek.');
      return;
    }

    // Kotak Setoran Hasil Panen & Ikan
    if (tile === 5) {
      openModal(
        'Kotak Setoran Koperasi Desa',
        `Masukkan hasil panen atau ikan ke kotak untuk dicairkan otomatis besok pagi.\nSaldo tertunda: Rp ${state.shippingBox.toLocaleString('id-ID')}`,
        [
          {
            text: `🥬 Setor Semua Panen (${state.inventory.harvest} ikat -> +Rp ${(state.inventory.harvest * 22000).toLocaleString('id-ID')})`,
            action: () => {
              if (state.inventory.harvest > 0) {
                const gain = state.inventory.harvest * 22000;
                state.shippingBox += gain;
                state.inventory.harvest = 0;
                playSfx('coin');
                spawnFloatingText(target.x, target.y, `+Rp ${gain.toLocaleString('id-ID')}`);
                showToast('Hasil panen masuk kotak setoran! Cair besok pagi.');
              } else {
                showToast('Tidak ada hasil panen di tas.');
              }
              document.getElementById('modal').classList.add('hidden');
            }
          },
          {
            text: `🐟 Setor Semua Ikan (${state.inventory.fish} ekor -> +Rp ${(state.inventory.fish * 18000).toLocaleString('id-ID')})`,
            action: () => {
              if (state.inventory.fish > 0) {
                const gain = state.inventory.fish * 18000;
                state.shippingBox += gain;
                state.inventory.fish = 0;
                playSfx('coin');
                spawnFloatingText(target.x, target.y, `+Rp ${gain.toLocaleString('id-ID')}`);
                showToast('Ikan masuk kotak setoran! Cair besok pagi.');
              } else {
                showToast('Tidak ada ikan di tas.');
              }
              document.getElementById('modal').classList.add('hidden');
            }
          }
        ],
        SPRITES.budi
      );
      return;
    }

    // Warung Pojok (Beli Benih & Jajan Penambah Stamina)
    if (tile === 6) {
      openModal(
        'Warung Pojok Desa',
        `Stok Benih Raka:\n• Bayam: ${state.inventory.seeds.bayam} | Cabai: ${state.inventory.seeds.cabai} | Jagung: ${state.inventory.seeds.jagung}`,
        [
          {
            text: '🌱 Beli Benih Bayam (Rp 5.000)',
            action: () => {
              if (state.money >= 5000) {
                state.money -= 5000;
                state.inventory.seeds.bayam++;
                state.selectedSeed = 'bayam';
                playSfx('coin');
                showToast('Membeli 1 Benih Bayam Kampung.');
              } else showToast('Uang Raka tidak cukup!');
              document.getElementById('modal').classList.add('hidden');
            }
          },
          {
            text: '🌶️ Beli Benih Cabai (Rp 10.000)',
            action: () => {
              if (state.money >= 10000) {
                state.money -= 10000;
                state.inventory.seeds.cabai++;
                state.selectedSeed = 'cabai';
                playSfx('coin');
                showToast('Membeli 1 Benih Cabai Rawit.');
              } else showToast('Uang Raka tidak cukup!');
              document.getElementById('modal').classList.add('hidden');
            }
          },
          {
            text: '🌽 Beli Benih Jagung (Rp 15.000)',
            action: () => {
              if (state.money >= 15000) {
                state.money -= 15000;
                state.inventory.seeds.jagung++;
                state.selectedSeed = 'jagung';
                playSfx('coin');
                showToast('Membeli 1 Benih Jagung Manis.');
              } else showToast('Uang Raka tidak cukup!');
              document.getElementById('modal').classList.add('hidden');
            }
          },
          {
            text: '☕ Kopi Tubruk & Gorengan (+55 ⚡ | Rp 8.000)',
            action: () => {
              if (state.money >= 8000) {
                state.money -= 8000;
                state.stamina = Math.min(state.maxStamina, state.stamina + 55);
                playSfx('pop');
                spawnFloatingText(state.player.x, state.player.y, '+55 ⚡', '#4ade80');
                showToast('Mantap! Stamina Raka pulih +55!');
              } else showToast('Uang Raka tidak cukup!');
              document.getElementById('modal').classList.add('hidden');
            }
          }
        ],
        SPRITES.sari
      );
      return;
    }

    // Papan Lowongan Kerja Desa
    if (tile === 7) {
      openModal(
        'Papan Kerja Harian Desa',
        'Ambil pekerjaan serabutan warga sekitar untuk menambah modal bertani:',
        [
          {
            text: '📦 Bantu Angkut Hasil Kebun (-25 ⚡, 2 Jam -> +Rp 30.000)',
            action: () => {
              if (state.stamina >= 25) {
                state.stamina -= 25;
                state.money += 30000;
                advanceTime(120);
                playSfx('coin');
                spawnFloatingText(state.player.x, state.player.y, '+Rp 30.000');
                showToast('Kerja selesai! Raka mendapat upah Rp 30.000!');
              } else showToast('Raka terlalu lelah untuk bekerja!');
              document.getElementById('modal').classList.add('hidden');
            }
          },
          {
            text: '🧹 Bersihkan Saluran Irigasi Desa (-35 ⚡, 3 Jam -> +Rp 48.000)',
            action: () => {
              if (state.stamina >= 35) {
                state.stamina -= 35;
                state.money += 48000;
                advanceTime(180);
                playSfx('coin');
                spawnFloatingText(state.player.x, state.player.y, '+Rp 48.000');
                showToast('Saluran bersih! Raka mendapat upah Rp 48.000!');
              } else showToast('Raka terlalu lelah untuk bekerja!');
              document.getElementById('modal').classList.add('hidden');
            }
          }
        ],
        SPRITES.budi
      );
      return;
    }

    // Memancing di Sungai Desa (Tile 3)
    if (tile === 3) {
      if (!consumeStamina(10)) return;
      visualPlayer.actionTimer = 14;
      advanceTime(30);
      playSfx('water');
      if (Math.random() < 0.72) {
        state.inventory.fish += 1;
        spawnParticles(target.x, target.y, '#38bdf8', 12);
        spawnFloatingText(target.x, target.y, '+1 Ikan Segar!', '#38bdf8');
        showToast('Dapat 1 Ikan Sungai segar!');
      } else {
        spawnFloatingText(target.x, target.y, 'Belum dapat...', '#cbd5e1');
        showToast('Ikannya lepas! Coba pancing lagi.');
      }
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
          state.inventory.harvest += 1;
          delete state.farmPlots[key];
          visualPlayer.actionTimer = 12;
          playSfx('coin');
          spawnParticles(target.x, target.y, '#fde047', 14);
          spawnFloatingText(target.x, target.y, `+1 ${cropInfo.name}!`, '#4ade80');
          showToast(`Panen berhasil! +1 ${cropInfo.name} masuk tas.`);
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
        if (!consumeStamina(6)) return;
        state.farmPlots[key] = { tilled: true, watered: false, crop: null, age: 0 };
        visualPlayer.actionTimer = 14;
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
        const seedOrder = ['bayam', 'cabai', 'jagung'];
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
        plot.age = 0;
        visualPlayer.actionTimer = 10;
        advanceTime(10);
        playSfx('pop');
        spawnParticles(target.x, target.y, '#4ade80', 10);
        showToast(`Menanam ${CROPS_DB[seedType].name}. Jangan lupa disiram!`);
      } else if (tool === 'water') {
        if (!plot || !plot.tilled) {
          showToast('Tidak ada petak tanah cangkulan di depan Raka.');
          return;
        }
        if (plot.watered) {
          showToast('Petak tanah ini sudah basah disiram hari ini.');
          return;
        }
        if (!consumeStamina(4)) return;
        plot.watered = true;
        visualPlayer.actionTimer = 12;
        advanceTime(10);
        playSfx('water');
        spawnParticles(target.x, target.y, '#38bdf8', 12);
        showToast('Tanah disiram! Tanaman akan tumbuh besok pagi.');
      } else {
        showToast('Gunakan Cangkul, Benih, atau Ember Siram untuk mengolah lahan.');
      }

      saveGame();
      updateHUD();
    }
  }
}
