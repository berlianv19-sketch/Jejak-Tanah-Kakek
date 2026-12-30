// ==========================================
// PLUGIN KARAKTER: INARA (FOTO + PIXEL ART)
// ==========================================
(function () {
  const INARA_PAL = {
    K: '#1e1610', E: '#18181b', e: '#3f3f46',
    G: '#09090b', g: '#52525b', S: '#eab676', s: '#d49a5a',
    L: '#e11d48', Y: '#facc15', P: '#f9a8d4', p: '#f472b6',
    W: '#ffffff', D: '#27272a', N: '#92400e', T: '#f5deb3'
  };

  // Cadangan Pixel-Art Potret Inara (24x24)
  SPRITES.inara_portrait = bakeSprite([
    '.......EEEEEEEEEE.......','.....EEEEEEEEEEEEEE.....','....EEEEeeEEEEEEEEEE....',
    '...KEEEEEEEEEEEEEEEEE...','...KESSSSSSSSSSSSSSEK...','..KKGGGGGGKKKKGGGGGGKK..',
    '.YKKGggggGKKKKGggggGKKY.','..KKGGGGGGKKKKGGGGGGKK..','...KSSSSSSSSSSSSSSSSK...',
    '....KSSSSSSssSSSSSSK....','....KSSSSSSLLSSSSSSK....','.....KSSSSSSSSSSSSK.....',
    '......KKSSSSSSSSKK......','....ppKKSSYYYYSSKKpp....','..pPPPpKSSSSSSSSKpPPPp..',
    '.KPPWPPpKKKKKKKKpPPWPPK.','.KPPPPPPpPPPPPPpPPPPPPK.','KPPPKPPPPpPPPPpPPPPKPPPK',
    'KPPWWPPPPPpPPpPPPPWWPPPK','KPPPPPPPPPPKKPPPPPPPPPPK','KPPWPPPPPPPKKPPPPPPWPPPK',
    'KPPPPPPPKPPKKPPKPPPPPPPK','KPPPPPPWWPPKKPPWWPPPPPPK','KKKKKKKKKKKKKKKKKKKKKKKK'
  ], INARA_PAL);

  // Muat Foto Potret Inara (otomatis cek .png lalu .jpg)
  const inaraPhoto = new Image();
  inaraPhoto.onerror = function () {
    if (!inaraPhoto.dataset.triedJpg) {
      inaraPhoto.dataset.triedJpg = 'true';
      inaraPhoto.src = 'inara_portrait.jpg';
    }
  };
  inaraPhoto.src = 'inara_portrait.png';
  SPRITES.inara_photo = inaraPhoto;

  // Sprite Inara di Peta (16x16)
  SPRITES.inara = bakeSprite([
    '.....EEEEEE.....','....EEEEEEEE....','...ESSSSSSSSE...','..KKGGGGGGGGKK..',
    '...KSSSSSSSSK...','....KSSLLSSK....','...ppKKKKKKpp...','..KPPWPPPPWPPK..',
    '.KSPPPPPPPPPPSK.','.KSKPPWPPWPPKSK.','.TT.KDDDDDDK....','.TT.KDDDDDDK....',
    '....KDDK.KDDK...','....KNNK.KNNK...','................','................'
  ], INARA_PAL);

  window.GAME_PLUGINS = window.GAME_PLUGINS || { npcs: {}, maps: {} };
  window.GAME_PLUGINS.npcs['inara'] = {
    defaultState: {
      name: 'Inara',
      tag: 'INARA',
      tagColor: '#f9a8d4',
      map: 'desa_kakek',
      hearts: 1,
      talkedToday: false,
      married: false,
      x: 13,
      y: 5,
      quote: '"Eh, kamu Raka yang baru pulang dari kota itu ya? Salam kenal, aku Inara!"'
    },
    onNewDay(gameState, inara) {
      if (inara.married) {
        gameState.maxStamina = 120;
        return 'Sarapan buatan Inara (Max ⚡120)!';
      }
      return '';
    },
    getDialog(gameState, inara) {
      let quote = inara.quote;
      if (inara.married) quote = '"Selamat pagi, Mas Raka sayang! Jangan lupa sarapan dan jaga kesehatan di kebun ya ❤️"';
      else if (inara.hearts >= 5) quote = '"Aku selalu merasa tenang setiap di dekatmu, Mas Raka. Desa ini jauh lebih indah sejak kamu pulang..."';
      else if (inara.hearts >= 3) quote = '"Mas Raka rajin banget ngurus kebun Kakek! Kapan-kapan kita jalan sore bareng di pinggir sungai yuk."';
      else if (inara.hearts === 2) quote = '"Kemeja oranyemu khas banget, Mas! Senang deh ngobrol sama orang pekerja keras kayak kamu."';

      const actions = [
        {
          text: inara.married ? '💕 Mengobrol Mesra dengan Istri' : '💬 Sapa & Ngobrol Dekat (+❤️)',
          action: () => {
            if (!inara.talkedToday) {
              inara.talkedToday = true;
              inara.hearts = Math.min(5, inara.hearts + 1);
              advanceTime(20);
              playSfx('pop');
              spawnFloatingText(inara.x, inara.y, inara.married ? '+💕 Sayang' : '+❤️ Akrab', '#f472b6');
              showToast(inara.married ? 'Inara tersenyum bahagia memeluk lengan Raka!' : `Kedekatan Raka & Inara meningkat (${inara.hearts}/5 ❤️)!`);
            } else showToast('Raka sudah mengobrol lama dengan Inara hari ini.');
            document.getElementById('modal').classList.add('hidden');
          }
        },
        {
          text: `🎁 Beri Hadiah Panen / Ikan (Stok: ${gameState.inventory.harvest + gameState.inventory.fish})`,
          action: () => {
            if (gameState.inventory.harvest > 0) {
              gameState.inventory.harvest--;
              inara.hearts = Math.min(5, inara.hearts + 1);
              playSfx('coin');
              spawnFloatingText(inara.x, inara.y, '+❤️ Suka!', '#f472b6');
              showToast(`Inara senang menerima hasil panen segar! (${inara.hearts}/5 ❤️)`);
            } else if (gameState.inventory.fish > 0) {
              gameState.inventory.fish--;
              inara.hearts = Math.min(5, inara.hearts + 1);
              playSfx('coin');
              spawnFloatingText(inara.x, inara.y, '+❤️ Suka!', '#f472b6');
              showToast(`Inara senang menerima ikan segar! (${inara.hearts}/5 ❤️)`);
            } else showToast('Tas Raka belum ada hasil panen atau ikan.');
            document.getElementById('modal').classList.add('hidden');
          }
        }
      ];

      if (!inara.married && inara.hearts >= 5) {
        actions.push({
          text: '💍 Lamar Inara Menjadi Istri (Mahar Rp 100.000)',
          action: () => {
            if (gameState.money >= 100000) {
              gameState.money -= 100000;
              inara.married = true;
              inara.x = 7;
              inara.y = 3;
              playSfx('coin');
              spawnParticles(inara.x, inara.y, '#f472b6', 18);
              spawnFloatingText(inara.x, inara.y, '💍 MENIKAH!', '#fde047');
              showToast('Selamat! Inara resmi menjadi istri Raka dan pindah ke Gubuk Kakek!');
              document.getElementById('modal').classList.add('hidden');
            } else showToast('Kumpulkan tabungan Rp 100.000 dulu untuk mahar pernikahan!');
          }
        });
      }

      // Gunakan foto PNG Inara jika sudah terunggah, atau fallback ke pixel art
      const activePortrait = (SPRITES.inara_photo && SPRITES.inara_photo.complete && SPRITES.inara_photo.naturalWidth > 0)
        ? SPRITES.inara_photo
        : SPRITES.inara_portrait;

      return {
        title: inara.married ? 'Inara (Istri Raka)' : 'Inara',
        quote,
        actions,
        portrait: activePortrait,
        hearts: inara.hearts
      };
    }
  };
})();
