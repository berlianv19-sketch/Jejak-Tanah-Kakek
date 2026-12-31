// ==========================================
// KARAKTER UTAMA: RAKA (FOTO + PIXEL ART)
// ==========================================
(function registerRakaCharacter() {
  const RAKA_PAL = {
    K: '#1e1610', E: '#18181b', e: '#3f3f46',
    S: '#eab676', s: '#d49a5a', W: '#ffffff',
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

  SPRITES.raka_down_0 = bakeSprite([
    '................','.....EEEEEE.....','....EEEEEEEE....','...KEEEEEEEEK...',
    '...KSSSSSSSSK...','...KSSKSSKSSK...','....KSSssSSK....','..ccAAKKKKAAcc..',
    '.ccKOOOOOOOOOKcc','.KSOOOOOOOOOOOSK','.KSKooOOOOooOKSK','....KBBBBBBK....',
    '....KBBK.KBBK...','....KBBK.KBBK...','....KNNK.KNNK...','...KKNNK.KNNKK..'
  ], RAKA_PAL);

  SPRITES.raka_down_1 = bakeSprite([
    '................','.....EEEEEE.....','....EEEEEEEE....','...KEEEEEEEEK...',
    '...KSSSSSSSSK...','...KSSKSSKSSK...','....KSSssSSK....','..ccAAKKKKAAcc..',
    '.ccKOOOOOOOOOKcc','.KSOOOOOOOOOOOSK','.KSKooOOOOooOKSK','....KBBBBBBK....',
    '...KBBK...KBBK..','...KBBK...KBBK..','...KNNK...KNNK..','..KKNNK...KNNKK.'
  ], RAKA_PAL);

  SPRITES.raka_up_0 = bakeSprite([
    '................','.....EEEEEE.....','....EEEEEEEE....','...KEEEEEEEEK...',
    '...KEEEEEEEEK...','....KEEEEEEK....','...CCKKKKKKCC...','..CCCCCCCCCCCC..',
    '.KCCCCCCCCCCCCK.','.KSOOOOOOOOOOSK.','..KOOOOOOOOOOK..','....KBBBBBBK....',
    '....KBBK.KBBK...','....KBBK.KBBK...','....KNNK.KNNK...','...KKNNK.KNNKK..'
  ], RAKA_PAL);

  SPRITES.raka_up_1 = bakeSprite([
    '................','.....EEEEEE.....','....EEEEEEEE....','...KEEEEEEEEK...',
    '...KEEEEEEEEK...','....KEEEEEEK....','...CCKKKKKKCC...','..CCCCCCCCCCCC..',
    '.KCCCCCCCCCCCCK.','.KSOOOOOOOOOOSK.','..KOOOOOOOOOOK..','....KBBBBBBK....',
    '...KBBK...KBBK..','...KBBK...KBBK..','...KNNK...KNNK..','..KKNNK...KNNKK.'
  ], RAKA_PAL);

  SPRITES.raka_left_0 = bakeSprite([
    '................','.....EEEEEE.....','....EEEEEEEE....','...KSSSSSSSEK...',
    '...KSKSSSSSEK...','....KSSSSSSK....','....AKKKKKCC....','...KOOOOOOCCc...',
    '...KOOSSSSCCc...','...KOOOOOOKc....','....KBBBBBBK....','....KBBK.KBBK...',
    '....KBBK.KBBK...','....KNNK.KNNK...','...KKNNK.KNNKK..','................'
  ], RAKA_PAL);

  SPRITES.raka_left_1 = bakeSprite([
    '................','.....EEEEEE.....','....EEEEEEEE....','...KSSSSSSSEK...',
    '...KSKSSSSSEK...','....KSSSSSSK....','....AKKKKKCC....','...KOOOOOOCCc...',
    '...KOOSSSSCCc...','...KOOOOOOKc....','....KBBBBBBK....','...KBBK...KBBK..',
    '...KBBK...KBBK..','...KNNK...KNNK..','..KKNNK...KNNKK.','................'
  ], RAKA_PAL);

  SPRITES.raka_right_0 = bakeSprite([
    '................','.....EEEEEE.....','....EEEEEEEE....','...KESSSSSSSK...',
    '...KESSSSSKSK...','....KSSSSSSK....','....CCKKKKKA....','...cCCOOOOOOK...',
    '...cCCSSSSOOK...','....cKOOOOOOK...','....KBBBBBBK....','....KBBK.KBBK...',
    '....KBBK.KBBK...','....KNNK.KNNK...','...KKNNK.KNNKK..','................'
  ], RAKA_PAL);

  SPRITES.raka_right_1 = bakeSprite([
    '................','.....EEEEEE.....','....EEEEEEEE....','...KESSSSSSSK...',
    '...KESSSSSKSK...','....KSSSSSSK....','....CCKKKKKA....','...cCCOOOOOOK...',
    '...cCCSSSSOOK...','....cKOOOOOOK...','....KBBBBBBK....','...KBBK...KBBK..',
    '...KBBK...KBBK..','...KNNK...KNNK..','..KKNNK...KNNKK.','................'
  ], RAKA_PAL);

  SPRITES.raka_hoe = bakeSprite([
    '................','.....EEEEEE.....','....EEEEEEEE....','...KEEEEEEEEK...',
    '...KSSSSSSSSK...','...KSSKSSKSSK...','....KSSssSSK....','..ccAAKKKKAAccKK',
    '.ccKOOOOOOOOOKMK','.KSOOOOOOOOOONHK','..KOOOOOOOOOONK.','....KBBBBBBK....',
    '...KBBK..KBBK...','...KBBK..KBBK...','...KNNK..KNNK...','..KKNNK..KNNKK..'
  ], RAKA_PAL);
})();
