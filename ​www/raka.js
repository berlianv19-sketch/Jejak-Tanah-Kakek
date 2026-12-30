// ==========================================
// KARAKTER UTAMA: RAKA (AUTO-PLUGIN)
// ==========================================
(function registerRakaCharacter() {
  const RAKA_PAL = {
    K: '#1e1610', // Outline hitam
    C: '#eab308', // Caping jerami kuning
    c: '#ca8a04', // Bayangan caping
    E: '#18181b', // Rambut hitam
    S: '#eab676', // Kulit sawo matang
    s: '#d49a5a', // Bayangan kulit / hidung
    W: '#ffffff', // Kilau mata
    O: '#f97316', // Kemeja oranye khas Raka
    o: '#c2410c', // Kerah & lipatan oranye
    B: '#1d4ed8', // Celana denim biru
    N: '#78350f', // Sandal kulit / gagang cangkul
    M: '#94a3b8'  // Mata cangkul besi
  };

  // Potret Dialog & Prolog Raka (24x24)
  SPRITES.raka_portrait = bakeSprite([
    '..........KKKK..........',
    '........KKCCCCKK........',
    '......KKCCCCCCCCKK......',
    '....KKCCCCCCCCCCCCKK....',
    '..KKCCCCCCCCCCCCCCCCKK..',
    '.KccccccccccccccccccccK.',
    'KKKKKKKKKKKKKKKKKKKKKKKK',
    '...KEEEEEEEEEEEEEEEEK...',
    '...KESSSSSSSSSSSSSSEK...',
    '...KSSKKSSSSSSSSKKSSK...',
    '...KSSWKSSSSSSSSKWSSK...',
    '....KSSSSSSSSSSSSSSK....',
    '....KSSSSSSssSSSSSSK....',
    '.....KSSSSKKKKSSSSK.....',
    '......KKSSSSSSSSKK......',
    '....ooKKSSSSSSSSKKoo....',
    '..oOOOoKSSSSSSSSKoOOOo..',
    '.KOOOOOoKKKKKKKKoOOOOOK.',
    '.KOOOOOOoOOOOOOoOOOOOOK.',
    'KOOOKOOOOoOOOOoOOOOKOOOK',
    'KOOOOOOOOOoOOoOOOOOOOOOK',
    'KOOOOOOOOOOKKOOOOOOOOOOK',
    'KOOOOOOOKOOOOOOKOOOOOOOK',
    'KKKKKKKKKKKKKKKKKKKKKKKK'
  ], RAKA_PAL);

  // Jalan Menghadap Bawah (2 Frame)
  SPRITES.raka_down_0 = bakeSprite([
    '......KKKK......',
    '....KKCCCCKK....',
    '..KKCCCCCCCCKK..',
    '.KccccccccccccK.',
    '.KKKKKKKKKKKKKK.',
    '...KSSSSSSSSK...',
    '...KSSKSSKSSK...',
    '....KSSSSSSK....',
    '...ooKKKKKKoo...',
    '..KOOOOOOOOOOK..',
    '.KSOOOOOOOOOOSK.',
    '.KSKOOOOOOOOKSK.',
    '....KBBBBBBK....',
    '....KBBK.KBBK...',
    '....KNNK.KNNK...',
    '................'
  ], RAKA_PAL);

  SPRITES.raka_down_1 = bakeSprite([
    '......KKKK......',
    '....KKCCCCKK....',
    '..KKCCCCCCCCKK..',
    '.KccccccccccccK.',
    '.KKKKKKKKKKKKKK.',
    '...KSSSSSSSSK...',
    '...KSSKSSKSSK...',
    '....KSSSSSSK....',
    '...ooKKKKKKoo...',
    '..KOOOOOOOOOOK..',
    '.KSOOOOOOOOOOSK.',
    '.KSKOOOOOOOOKSK.',
    '....KBBBBBBK....',
    '...KBBK...KBBK..',
    '...KNNK...KNNK..',
    '................'
  ], RAKA_PAL);

  // Jalan Menghadap Atas (2 Frame)
  SPRITES.raka_up_0 = bakeSprite([
    '......KKKK......',
    '....KKCCCCKK....',
    '..KKCCCCCCCCKK..',
    '.KccccccccccccK.',
    '.KKKKKKKKKKKKKK.',
    '...KEEEEEEEEK...',
    '...KEEEEEEEEK...',
    '....KEEEEEEK....',
    '...ooKKKKKKoo...',
    '..KOOOOOOOOOOK..',
    '.KSOOOOOOOOOOSK.',
    '.KSKOOOOOOOOKSK.',
    '....KBBBBBBK....',
    '....KBBK.KBBK...',
    '....KNNK.KNNK...',
    '................'
  ], RAKA_PAL);

  SPRITES.raka_up_1 = bakeSprite([
    '......KKKK......',
    '....KKCCCCKK....',
    '..KKCCCCCCCCKK..',
    '.KccccccccccccK.',
    '.KKKKKKKKKKKKKK.',
    '...KEEEEEEEEK...',
    '...KEEEEEEEEK...',
    '....KEEEEEEK....',
    '...ooKKKKKKoo...',
    '..KOOOOOOOOOOK..',
    '.KSOOOOOOOOOOSK.',
    '.KSKOOOOOOOOKSK.',
    '....KBBBBBBK....',
    '...KBBK...KBBK..',
    '...KNNK...KNNK..',
    '................'
  ], RAKA_PAL);

  // Jalan Menghadap Kiri (2 Frame)
  SPRITES.raka_left_0 = bakeSprite([
    '......KKKK......',
    '....KKCCCCKK....',
    '..KKCCCCCCCCKK..',
    '.KccccccccccccK.',
    '.KKKKKKKKKKKKKK.',
    '...KSSSSSSSEK...',
    '...KSKSSSSSEK...',
    '....KSSSSSSK....',
    '....oKKKKKKo....',
    '...KOOOOOOOOK...',
    '...KOOSSSSOOK...',
    '...KOOOOOOOOK...',
    '....KBBBBBBK....',
    '....KBBK.KBBK...',
    '....KNNK.KNNK...',
    '................'
  ], RAKA_PAL);

  SPRITES.raka_left_1 = bakeSprite([
    '......KKKK......',
    '....KKCCCCKK....',
    '..KKCCCCCCCCKK..',
    '.KccccccccccccK.',
    '.KKKKKKKKKKKKKK.',
    '...KSSSSSSSEK...',
    '...KSKSSSSSEK...',
    '....KSSSSSSK....',
    '....oKKKKKKo....',
    '...KOOOOOOOOK...',
    '...KOOSSSSOOK...',
    '...KOOOOOOOOK...',
    '....KBBBBBBK....',
    '...KBBK...KBBK..',
    '...KNNK...KNNK..',
    '................'
  ], RAKA_PAL);

  // Jalan Menghadap Kanan (2 Frame)
  SPRITES.raka_right_0 = bakeSprite([
    '......KKKK......',
    '....KKCCCCKK....',
    '..KKCCCCCCCCKK..',
    '.KccccccccccccK.',
    '.KKKKKKKKKKKKKK.',
    '...KESSSSSSSK...',
    '...KESSSSSKSK...',
    '....KSSSSSSK....',
    '....oKKKKKKo....',
    '...KOOOOOOOOK...',
    '...KOOSSSSOOK...',
    '...KOOOOOOOOK...',
    '....KBBBBBBK....',
    '....KBBK.KBBK...',
    '....KNNK.KNNK...',
    '................'
  ], RAKA_PAL);

  SPRITES.raka_right_1 = bakeSprite([
    '......KKKK......',
    '....KKCCCCKK....',
    '..KKCCCCCCCCKK..',
    '.KccccccccccccK.',
    '.KKKKKKKKKKKKKK.',
    '...KESSSSSSSK...',
    '...KESSSSSKSK...',
    '....KSSSSSSK....',
    '....oKKKKKKo....',
    '...KOOOOOOOOK...',
    '...KOOSSSSOOK...',
    '...KOOOOOOOOK...',
    '....KBBBBBBK....',
    '...KBBK...KBBK..',
    '...KNNK...KNNK..',
    '................'
  ], RAKA_PAL);

  // Animasi Raka Mencangkul
  SPRITES.raka_hoe = bakeSprite([
    '......KKKK......',
    '....KKCCCCKK....',
    '..KKCCCCCCCCKK..',
    '.KccccccccccccK.',
    '.KKKKKKKKKKKKKK.',
    '...KSSSSSSSSK...',
    '...KSSKSSKSSK...',
    '....KSSSSSSK....',
    '...ooKKKKKKoo.KK',
    '..KOOOOOOOOOOKMK',
    '.KSOOOOOOOOOSNHK',
    '..KOOOOOOOOONK..',
    '....KBBBBBBK....',
    '...KBBK..KBBK...',
    '...KNNK..KNNK...',
    '................'
  ], RAKA_PAL);

  // Metadata Pemain Utama untuk Sistem Plugin
  window.GAME_PLUGINS = window.GAME_PLUGINS || { npcs: {}, maps: {} };
  window.GAME_PLUGINS.player = {
    id: 'raka',
    name: 'RAKA',
    portrait: SPRITES.raka_portrait
  };
})();
