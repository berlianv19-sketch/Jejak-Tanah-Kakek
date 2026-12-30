// ==========================================
// KARAKTER INARA (NPC & CALON ISTRI RAKA)
// ==========================================
(function registerInara() {
  const INARA_PAL = {
    K: '#1e1610', // Outline
    E: '#18181b', // Rambut hitam
    e: '#3f3f46', // Highlight rambut
    G: '#09090b', // Lensa kacamata hitam
    g: '#52525b', // Kilau kacamata
    S: '#eab676', // Kulit
    s: '#d49a5a', // Bayangan kulit / bibir
    L: '#e11d48', // Bibir merah muda
    Y: '#facc15', // Anting & kalung emas
    P: '#f9a8d4', // Kemeja pink
    p: '#f472b6', // Kerah & lipatan pink
    W: '#ffffff', // Motif putih pada kemeja / tas
    D: '#27272a', // Celana gelap
    N: '#92400e', // Sandal cokelat
    T: '#f5deb3'  // Tas jinjing krem
  };

  // Potret Dialog Inara 24x24 (Rambut dikuncir, kacamata hitam, kalung emas, kemeja pink bermotif)
  const INARA_PORTRAIT = bakeSprite([
    '.......EEEEEEEEEE.......',
    '.....EEEEEEEEEEEEEE.....',
    '....EEEEeeEEEEEEEEEE....',
    '...KEEEEEEEEEEEEEEEEE...',
    '...KESSSSSSSSSSSSSSEK...',
    '..KKGGGGGGKKKKGGGGGGKK..',
    '.YKKGggggGKKKKGggggGKKY.',
    '..KKGGGGGGKKKKGGGGGGKK..',
    '...KSSSSSSSSSSSSSSSSK...',
    '....KSSSSSSssSSSSSSK....',
    '....KSSSSSSLLSSSSSSK....',
    '.....KSSSSSSSSSSSSK.....',
    '......KKSSSSSSSSKK......',
    '....ppKKSSYYYYSSKKpp....',
    '..pPPPpKSSSSSSSSKpPPPp..',
    '.KPPWPPpKKKKKKKKpPPWPPK.',
    '.KPPPPPPpPPPPPPpPPPPPPK.',
    'KPPPKPPPPpPPPPpPPPPKPPPK',
    'KPPWWPPPPPpPPpPPPPWWPPPK',
    'KPPPPPPPPPPKKPPPPPPPPPPK',
    'KPPWPPPPPPPKKPPPPPPWPPPK',
    'KPPPPPPPKPPKKPPKPPPPPPPK',
    'KPPPPPPWWPPKKPPWWPPPPPPK',
    'KKKKKKKKKKKKKKKKKKKKKKKK'
  ], INARA_PAL);

  // Sprite Inara di Peta 16x16
  const INARA_SPRITE = bakeSprite([
    '.....EEEEEE.....',
    '....EEEEEEEE....',
    '...ESSSSSSSSE...',
    '..KKGGGGGGGGKK..',
    '...KSSSSSSSSK...',
    '....KSSLLSSK....',
    '...ppKKKKKKpp...',
    '..KPPWPPPPWPPK..',
    '.KSPPPPPPPPPPSK.',
    '.KSKPPWPPWPPKSK.',
    '.TT.KDDDDDDK....',
    '.TT.KDDDDDDK....',
    '....KDDK.KDDK...',
    '....KNNK.KNNK...',
    '................',
    '................'
  ], INARA_PAL);

  SPRITES.inara_portrait = INARA_PORTRAIT;
  SPRITES.inara = INARA_SPRITE;
})();

function ensureInaraInState(gameState) {
  if (!gameState.npcs.inara) {
    gameState.npcs.inara = {
      name: 'Inara',
      hearts: 1,
      talkedToday: false,
      married: false,
      x: 13,
      y: 5,
      quote: '"Eh, kamu Raka yang baru pulang dari kota itu ya? Salam kenal, aku Inara!"'
    };
  }
}

function getInaraDialogData(gameState) {
  ensureInaraInState(gameState);
  const inara = gameState.npcs.inara;

  let quote = inara.quote;
  if (inara.married) {
    quote = '"Selamat pagi, Mas Raka sayang! Jangan lupa sarapan dan jaga kesehatan di kebun ya ❤️"';
  } else if (inara.hearts >= 5) {
    quote = '"Aku selalu merasa tenang setiap di dekatmu, Mas Raka. Rasanya desa ini jauh lebih indah sejak kamu pulang..."';
  } else if (inara.hearts >= 3) {
    quote = '"Mas Raka rajin banget ngurus kebun Kakek! Kapan-kapan kita jalan sore bareng di pinggir sungai yuk."';
  } else if (inara.hearts === 2) {
    quote = '"Kemeja oranyemu khas banget, Mas! Senang deh ngobrol sama orang pekerja keras kayak kamu."';
  }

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
        } else {
          showToast('Raka sudah mengobrol lama dengan Inara hari ini.');
        }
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
        } else {
          showToast('Tas Raka belum ada hasil panen atau ikan untuk diberikan.');
        }
        document.getElementById('modal').classList.add('hidden');
      }
    }
  ];

  // Opsi melamar jika sudah 5 Hati & belum menikah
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
        } else {
          showToast('Kumpulkan tabungan Rp 100.000 dulu untuk mahar pernikahan!');
        }
      }
    });
  }

  return {
    title: inara.married ? 'Inara (Istri Raka)' : 'Inara',
    quote,
    actions,
    portrait: SPRITES.inara_portrait,
    hearts: inara.hearts
  };
}
