// ==========================================
// KARAKTER UTAMA: RAKA (FOTO + PIXEL ART)
// ==========================================
(function registerRakaCharacter() {
  const RAKA_PAL = {
    K: '#1e1610', // Outline
    E: '#18181b', // Rambut hitam cepak
    e: '#3f3f46', // Highlight rambut
    S: '#eab676', // Kulit sawo matang
    s: '#d49a5a', // Bayangan kulit / kumis tipis
    W: '#ffffff', // Kilau mata
    A: '#94a3b8', // Kerah dalam abu-abu
    O: '#f97316', // Kemeja oranye
    o: '#c2410c', // Lipatan & saku kemeja oranye
    C: '#eab308', // Caping tersampir di punggung
    c: '#ca8a04', // Bayangan caping
    B: '#1d4ed8', // Celana biru
    N: '#78350f', // Sandal & gagang cangkul
    M: '#cbd5e1'  // Mata cangkul
  };

  // Cadangan Pixel-Art Potret Raka (24x24) sesuai foto asli
  SPRITES.raka_portrait = bakeSprite([
    '.......EEEEEEEEEE.......',
    '.....EEEEEEEEEEEEEE.....',
    '....EEEEeeEEEEEEEEEE....',
    '....EEEEEEEEEEEEEEEE....',
    '...KEEEEEEEEEEEEEEEEK...',
    '...KESSSSSSSSSSSSSSEK...',
    '...KSSKKSSSSSSSSKKSSK...',
    '...KSSWKSSSSSSSSKWSSK...',
    '....KSSSSSSSSSSSSSSK....',
    '....KSSSSSSssSSSSSSK....',
    '....KSSSSssssssSSSSK....',
    '..CC.KSSSSSSSSSSSSK.CC..',
    '.CCCC.KKSSSSSSSSKK.CCCC.',
    'CccccAAAKKSSSSKKAAAccccC',
    'CcccAAAAooKKKKooAAAAcccC',
    '.CcAAAAoOOoAAoOOoAAAAcC.',
    '.KOOOOOoOOooooOOoOOOOOK.',
    'KOOOKOOOOoOOOOoOOOOKOOOK',
    'KOOoooOOOOoOOoOOOOoooOOK',
    'KOOoooOOOOOKKOOOOOoooOOK',
    'KOOOOOOOOOOKKOOOOOOOOOOK',
    'KOOOOOOOKOOOOOOKOOOOOOOK',
    'KOOOOOOOKOOOOOOKOOOOOOOK',
    'KKKKKKKKKKKKKKKKKKKKKKKK'
  ], RAKA_PAL);

  // Muat Foto Potret PNG Raka Resolusi Tinggi
  const rakaPhoto = new Image();
  rakaPhoto.src = 'raka_portrait.png';
  SPRITES.raka_photo = rakaPhoto;

  // Helper menggambar potret Raka (prioritas foto PNG, fallback ke pixel art)
  window.drawRakaPortrait = function (ctx2d, x, y, w, h) {
    ctx2d.imageSmoothingEnabled = false;
    if (SPRITES.raka_photo && SPRITES.raka_photo.complete && SPRITES.raka_photo.naturalWidth > 0) {
      ctx2d.drawImage(SPRITES.raka_photo, x, y, w, h);
    } else {
      ctx2d.drawImage(SPRITES.raka_portrait, x, y, w, h);
    }
  };

  // Sprite Jalan Menghadap Bawah (2 Frame)
  SPRITES.raka_down_0 = bakeSprite([
    '.....EEEEEE.....','....EEEEEEEE....','...KEEEEEEEEK...','...KSSSSSSSSK...',
    '...KSSKSSKSSK...','....KSSssSSK....','..ccAAKKKKAAcc..','.ccKOOOOOOOOOKcc',
    '.KSOOOOOOOOOOOSK','.KSKooOOOOooOKSK','....KBBBBBBK....','....KBBK.KBBK...',
    '....KNNK.KNNK...','................','................','................'
  ], RAKA_PAL);

  SPRITES.raka_down_1 = bakeSprite([
    '.....EEEEEE.....','....EEEEEEEE....','...KEEEEEEEEK...','...KSSSSSSSSK...',
    '...KSSKSSKSSK...','....KSSssSSK....','..ccAAKKKKAAcc..','.ccKOOOOOOOOOKcc',
    '.KSOOOOOOOOOOOSK','.KSKooOOOOooOKSK','....KBBBBBBK....','...KBBK...KBBK..',
    '...KNNK...KNNK..','................','................','................'
  ], RAKA_PAL);

  // Sprite Jalan Menghadap Atas
  SPRITES.raka_up_0 = bakeSprite([
    '.....EEEEEE.....','....EEEEEEEE....','...KEEEEEEEEK...','...KEEEEEEEEK...',
    '....KEEEEEEK....','...CCKKKKKKCC...','..CCCCCCCCCCCC..','.KCCCCCCCCCCCCK.',
    '.KSOOOOOOOOOOSK.','..KOOOOOOOOOOK..','....KBBBBBBK....','....KBBK.KBBK...',
    '....KNNK.KNNK...','................','................','................'
  ], RAKA_PAL);

  SPRITES.raka_up_1 = bakeSprite([
    '.....EEEEEE.....','....EEEEEEEE....','...KEEEEEEEEK...','...KEEEEEEEEK...',
    '....KEEEEEEK....','...CCKKKKKKCC...','..CCCCCCCCCCCC..','.KCCCCCCCCCCCCK.',
    '.KSOOOOOOOOOOSK.','..KOOOOOOOOOOK..','....KBBBBBBK....','...KBBK...KBBK..',
    '...KNNK...KNNK..','................','................','................'
  ], RAKA_PAL);

  // Sprite Jalan Menghadap Kiri
  SPRITES.raka_left_0 = bakeSprite([
    '.....EEEEEE.....','....EEEEEEEE....','...KSSSSSSSEK...','...KSKSSSSSEK...',
    '....KSSSSSSK....','....AKKKKKCC....','...KOOOOOOCCc...','...KOOSSSSCCc...',
    '...KOOOOOOKc....','....KBBBBBBK....','....KBBK.KBBK...','....KNNK.KNNK...',
    '................','................','................','................'
  ], RAKA_PAL);

  SPRITES.raka_left_1 = bakeSprite([
    '.....EEEEEE.....','....EEEEEEEE....','...KSSSSSSSEK...','...KSKSSSSSEK...',
    '....KSSSSSSK....','....AKKKKKCC....','...KOOOOOOCCc...','...KOOSSSSCCc...',
    '...KOOOOOOKc....','....KBBBBBBK....','...KBBK...KBBK..','...KNNK...KNNK..',
    '................','................','................','................'
  ], RAKA_PAL);

  // Sprite Jalan Menghadap Kanan
  SPRITES.raka_right_0 = bakeSprite([
    '.....EEEEEE.....','....EEEEEEEE....','...KESSSSSSSK...','...KESSSSSKSK...',
    '....KSSSSSSK....','....CCKKKKKA....','...cCCOOOOOOK...','...cCCSSSSOOK...',
    '....cKOOOOOOK...','....KBBBBBBK....','....KBBK.KBBK...','....KNNK.KNNK...',
    '................','................','................','................'
  ], RAKA_PAL);

  SPRITES.raka_right_1 = bakeSprite([
    '.....EEEEEE.....','....EEEEEEEE....','...KESSSSSSSK...','...KESSSSSKSK...',
    '....KSSSSSSK....','....CCKKKKKA....','...cCCOOOOOOK...','...cCCSSSSOOK...',
    '....cKOOOOOOK...','....KBBBBBBK....','...KBBK...KBBK..','...KNNK...KNNK..',
    '................','................','................','................'
  ], RAKA_PAL);

  // Sprite Raka Mencangkul
  SPRITES.raka_hoe = bakeSprite([
    '.....EEEEEE.....','....EEEEEEEE....','...KEEEEEEEEK...','...KSSSSSSSSK...',
    '...KSSKSSKSSK...','....KSSssSSK....','..ccAAKKKKAAccKK','.ccKOOOOOOOOOKMK',
    '.KSOOOOOOOOOONHK','..KOOOOOOOOOONK.','....KBBBBBBK....','...KBBK..KBBK...',
    '...KNNK..KNNK...','................','................','................'
  ], RAKA_PAL);

  window.GAME_PLUGINS = window.GAME_PLUGINS || { npcs: {}, maps: {} };
  window.GAME_PLUGINS.player = {
    id: 'raka',
    name: 'RAKA',
    portrait: SPRITES.raka_portrait
  };
})();
