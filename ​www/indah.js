// ==========================================
// PLUGIN KARAKTER: INDAH (CHIBI 2.5D + FOTO)
// ==========================================
(function () {
  const INDAH_PAL = {
    K: '#231712', H: '#18181b', h: '#52525b',
    G: '#27272a', S: '#f1c28b', s: '#d49a5a',
    W: '#ffffff', C: '#9c7c73', c: '#7c5e56',
    B: '#7dd3fc', D: '#1e293b', N: '#78350f'
  };

  SPRITES.indah_portrait = bakeSprite([
    '.......HHHHHHHHHH.......','.....HHHHHHHHHHHHHH.....','....HHHHHhHHHHHHHHHH....',
    '...KHHHHHHHHHHHHHHHHK...','...KHSSSSSSSSSSSSSSHK...','..KGGGGGGKKKKGGGGGGKHK..',
    '.KHGSSSSGKKKKGSSSSGHK...','..KGGGGGGKKKKGGGGGGKHK..','...KHSSSSSSSSSSSSSSHK...',
    '....KHSSSSSssSSSSSHK....','....KHSSSSKKKKSSSSHK....','.....KHHSSSSSSSSHHK.....',
    '......KHHHHHHHHHHK......','....ccKKHHHHHHHHKKcc....','..cCCCcKHHBBBBHHKcCCCc..',
    '.KCCCCcKHHBWWBHHKcCCCCK.','.KCCCCCcKHHHHHHKcCCCCCK.','KCCCKCCCcKHHHHKcCCCKCCCK',
    'KCCCCCCCCcKHHKcCCCCCCCCK','KCCCCCCCCCcKKcCCCCCCCCCK','KCCCCCCCCCCKKCCCCCCCCCCK',
    'KCCCCCCCKCCCCCCKCCCCCCCK','KCCCCCCCKCCCCCCKCCCCCCCK','KKKKKKKKKKKKKKKKKKKKKKKK'
  ], INDAH_PAL);

  const indahPhoto = new Image();
  indahPhoto.onerror = function () {
    if (!indahPhoto.dataset.triedJpg) {
      indahPhoto.dataset.triedJpg = 'true';
      indahPhoto.src = 'indah_portrait.jpg';
    }
  };
  indahPhoto.src = 'indah_portrait.png';
  SPRITES.indah_photo = indahPhoto;

  // Chibi 16x20 Indah
  SPRITES.indah = bakeSprite([
    '....KKKKKKKK....','...KHHHHHHHHK...','..KHhhHHHHHHHH..','.KHHSSSSSSSSHHK.',
    '.KHGWSSKKSSWGHK.','.KHHSSSSSSSSHHK.','..KHHSSssSSHHK..','...KKKKKKKKKK...',
    '...ccHHHHHHcc...','..KCCCHBBBCCCK..','.KSCCCHWBWCCCSK.','.KSKCCCHHHCCKSK.',
    '..KKKCCCCCCKKK..','....KDDDDDDK....','....KDDK.KDDK...','....KDDK.KDDK...',
    '....KNNK.KNNK...','...KKNNK.KNNKK..','...KKKKKKKKKKK..','................'
  ], INDAH_PAL);

  registerNPC('indah', {
    defaultState: {
      name: 'Indah',
      tag: 'INDAH',
      tagColor: '#d8b4fe',
      map: 'selecta_coban',
      hearts: 1,
      talkedToday: false,
      x: 7,
      y: 6,
      quote: '"Halo Raka! Aku sering bersantai menikmati sejuknya Air Terjun Coban Rais di sini."'
    },
    getDialog(gameState, indah) {
      let quote = indah.quote;
      if (indah.hearts >= 5) quote = '"Raka, setiap mengobrol denganmu rasanya selalu menenangkan. Jangan lupa istirahat cukup ya!"';
      else if (indah.hearts >= 3) quote = '"Hasil kebunmu makin subur aja, Rak! Kapan-kapan kita bertukar resep masakan desa yuk."';
      else if (indah.hearts === 2) quote = '"Suasana desa jadi lebih hidup sejak kamu pulang merantau, Raka."';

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
            } else showToast('Raka sudah mengobrol lama dengan Indah hari ini.');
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
            } else showToast('Tas Raka belum berisi hasil panen atau ikan.');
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
