// ==========================================
// KARAKTER UTAMA: RAKA (CHIBI 2.5D + FOTO)
// ==========================================
(function registerRakaCharacter() {
  const RAKA_PAL = {
    K: '#231712', E: '#18181b', e: '#52525b',
    S: '#f1c28b', s: '#d49a5a', W: '#ffffff',
    A: '#94a3b8', O: '#f97316', o: '#c2410c',
    C: '#eab308', c: '#ca8a04', B: '#1d4ed8',
    N: '#78350f', M: '#cbd5e1'
  };

  SPRITES.raka_portrait = bakeSprite([
    '.......EEEEEEEEEE.......','.....EEEEEEEEEEEEEE.....','....EEEEeeEEEEEEEEEE....',
    '....EEEEEEEEEEEEEEEE....','...KEEEEEEEEEEEEEEEEK...','...KESSSSSSSSSSSSSSEK...',
    '...KSSKKSSSSSSSSKKSSK...','...KSSWKSSSSSSSSKWSSK...','....KSSSSSSSSSSSSSSK....',
    '....KSSSSSSssSSSSSSK....','....KSSSSssssssSSSSK....','..CC.KSSSSSSSSSSSSK.CC..',
    '.CCCC.KKSSSSSSSSKK.CCCC.','CccccAAAKKSSSSKKAAAccccC','CcccAAAAooKKKKooAAAAcccC',
    '.CcAAAAoOOoAAoOOoAAAAcC.','.KOOOOOoOOooooOOoOOOOOK.','KOOOKOOOOoOOOOoOOOOKOOOK',
    'KOOoooOOOOoOOoOOOOoooOOK','KOOoooOOOOOKKOOOOOoooOOK','KOOOOOOOOOOKKOOOOOOOOOOK',
    'KOOOOOOOKOOOOOOKOOOOOOOK','KOOOOOOOKOOOOOOKOOOOOOOK','KKKKKKKKKKKKKKKKKKKKKKKK'
  ], RAKA_PAL);

  const rakaPhoto = new Image();
  rakaPhoto.onerror = function () {
    if (!rakaPhoto.dataset.triedJpg) {
      rakaPhoto.dataset.triedJpg = 'true';
      rakaPhoto.src = 'raka_portrait.jpg';
    }
  };
  rakaPhoto.src = 'raka_portrait.png';
  SPRITES.raka_photo = rakaPhoto;

  window.drawRakaPortrait = function (ctx2d, x, y, w, h) {
    ctx2d.imageSmoothingEnabled = false;
    if (SPRITES.raka_photo && SPRITES.raka_photo.complete && SPRITES.raka_photo.naturalWidth > 0) {
      ctx2d.drawImage(SPRITES.raka_photo, x, y, w, h);
    } else {
      ctx2d.drawImage(SPRITES.raka_portrait, x, y, w, h);
    }
  };

  // Sprite Chibi 16x20 (Kepala besar ekspresif + highlight rambut)
  SPRITES.raka_down_0 = bakeSprite([
    '....KKKKKKKK....','...KEEEEEEEEK...','..KEeeEEEEEEEE..','..KEEEEEEEEEEEK.',
    '..KESSSSSSSSSSK.','..KSWKSSSSSWKSK.','..KSSSSSSSSSSSK.','...KSSsssssSSK..',
    '....KKKKKKKKK...','..ccAAKKKKAAcc..','.ccKOOOOOOOOOKcc','.KSOOOOOOOOOOOSK',
    '.KSKooOOOOooOKSK','..KKKBBBBBBKKK..','....KBBBBBBK....','....KBBK.KBBK...',
    '....KBBK.KBBK...','....KNNK.KNNK...','...KKNNK.KNNKK..','...KKKKKKKKKKK..'
  ], RAKA_PAL);

  SPRITES.raka_down_1 = bakeSprite([
    '....KKKKKKKK....','...KEEEEEEEEK...','..KEeeEEEEEEEE..','..KEEEEEEEEEEEK.',
    '..KESSSSSSSSSSK.','..KSWKSSSSSWKSK.','..KSSSSSSSSSSSK.','...KSSsssssSSK..',
    '....KKKKKKKKK...','..ccAAKKKKAAcc..','.ccKOOOOOOOOOKcc','.KSOOOOOOOOOOOSK',
    '.KSKooOOOOooOKSK','..KKKBBBBBBKKK..','....KBBBBBBK....','...KBBK...KBBK..',
    '...KBBK...KBBK..','...KNNK...KNNK..','..KKNNK...KNNKK.','..KKKKKKKKKKKKK.'
  ], RAKA_PAL);

  SPRITES.raka_up_0 = bakeSprite([
    '....KKKKKKKK....','...KEEEEEEEEK...','..KEeeEEEEEEEE..','..KEEEEEEEEEEEK.',
    '..KEEEEEEEEEEEK.','..KEEEEEEEEEEEK.','...KEEEEEEEEK...','....KKKKKKKK....',
    '..CCCCCCCCCCCC..','.KCCCCCCCCCCCCK.','.KSOOOOOOOOOOSK.','..KOOOOOOOOOOK..',
    '...KBBBBBBBBK...','....KBBBBBBK....','....KBBK.KBBK...','....KBBK.KBBK...',
    '....KNNK.KNNK...','...KKNNK.KNNKK..','...KKKKKKKKKKK..','................'
  ], RAKA_PAL);

  SPRITES.raka_up_1 = bakeSprite([
    '....KKKKKKKK....','...KEEEEEEEEK...','..KEeeEEEEEEEE..','..KEEEEEEEEEEEK.',
    '..KEEEEEEEEEEEK.','..KEEEEEEEEEEEK.','...KEEEEEEEEK...','....KKKKKKKK....',
    '..CCCCCCCCCCCC..','.KCCCCCCCCCCCCK.','.KSOOOOOOOOOOSK.','..KOOOOOOOOOOK..',
    '...KBBBBBBBBK...','....KBBBBBBK....','...KBBK...KBBK..','...KBBK...KBBK..',
    '...KNNK...KNNK..','..KKNNK...KNNKK.','..KKKKKKKKKKKKK.','................'
  ], RAKA_PAL);

  SPRITES.raka_left_0 = bakeSprite([
    '....KKKKKKKK....','...KEEEEEEEEK...','..KEeeEEEEEEEE..','..KSSSSSSSSSEK..',
    '..KWKSSSSSSSEK..','..KSSSSSSSSSEK..','...KSSssssEEK...','....KKKKKKKK....',
    '....AKKKKKCC....','...KOOOOOOCCc...','...KOOSSSSCCc...','...KOOOOOOKc....',
    '....KBBBBBBK....','....KBBBBBBK....','....KBBK.KBBK...','....KBBK.KBBK...',
    '....KNNK.KNNK...','...KKNNK.KNNKK..','...KKKKKKKKKKK..','................'
  ], RAKA_PAL);

  SPRITES.raka_left_1 = bakeSprite([
    '....KKKKKKKK....','...KEEEEEEEEK...','..KEeeEEEEEEEE..','..KSSSSSSSSSEK..',
    '..KWKSSSSSSSEK..','..KSSSSSSSSSEK..','...KSSssssEEK...','....KKKKKKKK....',
    '....AKKKKKCC....','...KOOOOOOCCc...','...KOOSSSSCCc...','...KOOOOOOKc....',
    '....KBBBBBBK....','....KBBBBBBK....','...KBBK...KBBK..','...KBBK...KBBK..',
    '...KNNK...KNNK..','..KKNNK...KNNKK.','..KKKKKKKKKKKKK.','................'
  ], RAKA_PAL);

  SPRITES.raka_right_0 = bakeSprite([
    '....KKKKKKKK....','...KEEEEEEEEK...','..EEEEEEEEeeEK..','..KESSSSSSSSSK..',
    '..KESSSSSSSKWK..','..KESSSSSSSSSK..','...KEEssssSSK...','....KKKKKKKK....',
    '....CCKKKKKA....','...cCCOOOOOOK...','...cCCSSSSOOK...','....cKOOOOOOK...',
    '....KBBBBBBK....','....KBBBBBBK....','....KBBK.KBBK...','....KBBK.KBBK...',
    '....KNNK.KNNK...','...KKNNK.KNNKK..','...KKKKKKKKKKK..','................'
  ], RAKA_PAL);

  SPRITES.raka_right_1 = bakeSprite([
    '....KKKKKKKK....','...KEEEEEEEEK...','..EEEEEEEEeeEK..','..KESSSSSSSSSK..',
    '..KESSSSSSSKWK..','..KESSSSSSSSSK..','...KEEssssSSK...','....KKKKKKKK....',
    '....CCKKKKKA....','...cCCOOOOOOK...','...cCCSSSSOOK...','....cKOOOOOOK...',
    '....KBBBBBBK....','....KBBBBBBK....','...KBBK...KBBK..','...KBBK...KBBK..',
    '...KNNK...KNNK..','..KKNNK...KNNKK.','..KKKKKKKKKKKKK.','................'
  ], RAKA_PAL);

  SPRITES.raka_hoe = bakeSprite([
    '....KKKKKKKK....','...KEEEEEEEEK...','..KEeeEEEEEEEE..','..KEEEEEEEEEEEK.',
    '..KESSSSSSSSSSK.','..KSWKSSSSSWKSK.','..KSSSSSSSSSSSK.','...KSSsssssSSK..',
    '....KKKKKKKKK...','..ccAAKKKKAAccKK','.ccKOOOOOOOOOKMK','.KSOOOOOOOOOONHK',
    '..KOOOOOOOOOONK.','...KBBBBBBBBK...','....KBBBBBBK....','...KBBK..KBBK...',
    '...KBBK..KBBK...','...KNNK..KNNK...','..KKNNK..KNNKK..','..KKKKKKKKKKKK..'
  ], RAKA_PAL);
})();
