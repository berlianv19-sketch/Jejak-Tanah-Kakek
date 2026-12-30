// ==========================================
// PLUGIN KARAKTER: INDAH (FOTO + PIXEL ART)
// ==========================================
(function () {
  const INDAH_PAL = {
    K: '#1e1610', // Outline
    H: '#18181b', // Hijab hitam
    h: '#3f3f46', // Lipatan hijab
    G: '#27272a', // Bingkai kacamata tipis
    S: '#eab676', // Kulit sawo matang
    s: '#d49a5a', // Bayangan kulit
    W: '#ffffff', // Kilau mata / kemeja putih
    C: '#9c7c73', // Outer coat cokelat keunguan
    c: '#7c5e56', // Lipatan coat
    B: '#7dd3fc', // Kemeja kotak-kotak biru muda
    D: '#1e293b', // Rok / celana panjang gelap
    N: '#78350f'  // Sepatu
  };

  // Cadangan Pixel-Art Potret Indah (24x24) sesuai foto asli
  SPRITES.indah_portrait = bakeSprite([
    '.......HHHHHHHHHH.......',
    '.....HHHHHHHHHHHHHH.....',
    '....HHHHHhHHHHHHHHHH....',
    '...KHHHHHHHHHHHHHHHHK...',
    '...KHSSSSSSSSSSSSSSHK...',
    '..KGGGGGGKKKKGGGGGGKHK..',
    '.KHGSSSSGKKKKGSSSSGHK...',
    '..KGGGGGGKKKKGGGGGGKHK..',
    '...KHSSSSSSSSSSSSSSHK...',
    '....KHSSSSSssSSSSSHK....',
    '....KHSSSSKKKKSSSSHK....',
    '.....KHHSSSSSSSSHHK.....',
    '......KHHHHHHHHHHK......',
    '....ccKKHHHHHHHHKKcc....',
    '..cCCCcKHHBBBBHHKcCCCc..',
    '.KCCCCcKHHBWWBHHKcCCCCK.',
    '.KCCCCCcKHHHHHHKcCCCCCK.',
    'KCCCKCCCcKHHHHKcCCCKCCCK',
    'KCCCCCCCCcKHHKcCCCCCCCCK',
    'KCCCCCCCCCcKKcCCCCCCCCCK',
    'KCCCCCCCCCCKKCCCCCCCCCCK',
    'KCCCCCCCKCCCCCCKCCCCCCCK',
    'KCCCCCCCKCCCCCCKCCCCCCCK',
    'KKKKKKKKKKKKKKKKKKKKKKKK'
  ], INDAH_PAL);

  // Muat Foto Potret PNG/JPG Indah
  const indahPhoto = new Image();
  indahPhoto.onerror = function () {
    if (!indahPhoto.dataset.triedJpg) {
      indahPhoto.dataset.triedJpg = 'true';
      indahPhoto.src = 'indah_portrait.jpg';
    }
  };
  indahPhoto.src = 'indah_portrait.png';
  SPRITES.indah_photo = indahPhoto;

  // Sprite Indah di Peta (16x16 - Menapak Penuh)
  SPRITES.indah = bakeSprite([
    '................',
    '.....HHHHHH.....',
    '....HHHHHHHH....',
    '...KHSSSSSSHK...',
    '..KGGSSKKSSGGK..',
    '...KHSSSSSSHK...',
    '....KHHssHHK....',
    '...ccHHHHHHcc...',
    '..KCCCHBBBCCCK..',
    '.KSCCCHWBWCCCSK.',
    '.KSKCCCHHHCCKSK.',
    '....KCCCCCCK....',
    '....KDDDDDDK....',
    '....KDDK.KDDK...',
    '....KNNK.KNNK...',
    '...KKNNK.KNNKK..'
  ], INDAH_PAL);

  // Daftarkan Indah ke Sistem Karakter Otomatis
  registerNPC('indah', {
    defaultState: {
      name: 'Indah',
      tag: 'INDAH',
      tagColor: '#d8b4fe',
      map: 'desa_kakek',
      hearts: 1,
      talkedToday: false,
      x: 9,
      y: 10,
      quote: '"Halo Raka! Senang lihat lahan Kakek mulai terawat lagi. Aku suka jalan-jalan dekat air terjun di hulu sungai."'
    },
    getDialog(gameState, indah) {
      let quote = indah.quote;
      if (indah.hearts >= 5) {
        quote = '"Raka, setiap mengobrol denganmu rasanya selalu menenangkan. Jangan lupa istirahat cukup ya!"';
      } else if (indah.hearts >= 3) {
        quote = '"Hasil kebunmu makin subur aja, Rak! Kapan-kapan kita bertukar resep masakan desa yuk."';
      } else if (indah.hearts === 2) {
        quote = '"Suasana desa jadi lebih hidup sejak kamu pulang merantau, Raka."';
      }

      const actions = [
        {
          text: '💬 Sapa & Ngobrol Santai (+❤️)',
          action: () => {
            if (!indah.talkedToday) {
              indah.talkedToday = true;
              indah.hearts = Math.min(5, indah.hearts + 1);
              advanceTime(20);
              playSfx('pop');
              spawnFloatingText(indah.x, indah.y, '+❤️ Akrab', '#d8b4fe');
              showToast(`Keakraban Raka & Indah meningkat (${indah.hearts}/5 ❤️)!`);
            } else {
              showToast('Raka sudah mengobrol lama dengan Indah hari ini.');
            }
            document.getElementById('modal').classList.add('hidden');
          }
        },
        {
          text: `🎁 Beri Hadiah Panen / Ikan (Stok: ${gameState.inventory.harvest + gameState.inventory.fish})`,
          action: () => {
            if (gameState.inventory.harvest > 0) {
              gameState.inventory.harvest--;
              indah.hearts = Math.min(5, indah.hearts + 1);
              playSfx('coin');
              spawnFloatingText(indah.x, indah.y, '+❤️ Suka!', '#d8b4fe');
              showToast(`Indah senang menerima hasil panen segar! (${indah.hearts}/5 ❤️)`);
            } else if (gameState.inventory.fish > 0) {
              gameState.inventory.fish--;
              indah.hearts = Math.min(5, indah.hearts + 1);
              playSfx('coin');
              spawnFloatingText(indah.x, indah.y, '+❤️ Suka!', '#d8b4fe');
              showToast(`Indah senang menerima ikan sungai segar! (${indah.hearts}/5 ❤️)`);
            } else {
              showToast('Tas Raka belum berisi hasil panen atau ikan.');
            }
            document.getElementById('modal').classList.add('hidden');
          }
        }
      ];

      const activePortrait = (SPRITES.indah_photo && SPRITES.indah_photo.complete && SPRITES.indah_photo.naturalWidth > 0)
        ? SPRITES.indah_photo
        : SPRITES.indah_portrait;

      return {
        title: 'Indah',
        quote,
        actions,
        portrait: activePortrait,
        hearts: indah.hearts
      };
    }
  });
})();
