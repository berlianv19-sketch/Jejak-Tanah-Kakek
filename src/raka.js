// ==========================================
// SPRITE RAKA (kemeja oranye) - ganti dengan sprite asli bila ada
// ==========================================
(function () {
  const P = { K: '#231712', H: '#3b2416', S: '#f1c28b', s: '#d49a5a', W: '#ffffff',
    O: '#f97316', o: '#c2410c', A: '#9ca3af', C: '#c9a45c', D: '#334155', N: '#78350f' };
  const head = {
    down: ['....KKKKKKKK....','...KHHHHHHHHK...','..KHHHHHHHHHHK..','..KHSSSSSSSSHK..',
           '..KSSKWSSKWSSK..','..KSSSSSSSSSSK..','...KSSSssSSSK...','....KKKKKKKK....'],
    up:   ['....KKKKKKKK....','...KHHHHHHHHK...','..KHHHHHHHHHHK..','..KHHHHHHHHHHK..',
           '..KHHHHHHHHHHK..','..KHHHHHHHHHHK..','...KHHHHHHHHK...','....KKKKKKKK....'],
    left: ['....KKKKKKKK....','...KHHHHHHHHK...','..KHHHHHHHHHHK..','..KSSSSSHHHHHK..',
           '..KKWSSSSHHHHK..','..KSSSSSSSHHHK..','...KSsSSSSHHK...','....KKKKKKKK....']
  };
  const body = ['...KOAAAAAAOK...','..KOOOOAAOOOOK..','.KSOOOOooOOOOSK.','.KSKOOOooOOOKSK.',
                '..KKOOOooOOOKK..','...KDDDDDDDDK...','...KDDDDDDDDK...'];
  const legs = [
    ['...KDDK..KDDK...','...KDDK..KDDK...','...KNNK..KNNK...','..KNNNK..KNNNK..','..KKKKK..KKKKK..'],
    ['...KDDK..KDDK...','...KDDK..KNNK...','...KNNK..KNNNK..','..KNNNK..KKKKK..','..KKKKK.........']
  ];
  // caping terlihat dari belakang
  const caping = ['.....KCCCCK.....','...KCCCCCCCCK...','..KCCCCCCCCCCK..','..KCCCCCCCCCCK..','...KCCCCCCCCK...'];
  const flip = rows => rows.map(r => r.split('').reverse().join(''));
  for (let f = 0; f < 2; f++) {
    for (const dir of ['down', 'up', 'left']) {
      const torso = dir === 'up' ? [...caping, ...body.slice(5)] : body;
      SPRITES[`raka_${dir}_${f}`] = bakeSprite([...head[dir], ...torso, ...legs[f]], P);
    }
    SPRITES[`raka_right_${f}`] = bakeSprite(flip([...head.left, ...body, ...legs[f]]), P);
  }
  SPRITES.raka_hoe = SPRITES.raka_down_1;
  SPRITES.raka_portrait = bakeSprite([...head.down, ...body.slice(0, 6)], P);
  const photo = new Image();
  photo.addEventListener('load', () => {
    SPRITES.raka_portrait = photo;
    if (typeof drawIntroPreview === 'function') drawIntroPreview();
  });
  photo.src = 'raka_portrait.png';
})();
