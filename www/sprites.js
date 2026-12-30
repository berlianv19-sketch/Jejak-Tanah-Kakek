function bakeSprite(rows, palette) {
  const h = rows.length;
  const w = rows[0].length;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const ch = rows[y][x];
      if (palette[ch]) {
        g.fillStyle = palette[ch];
        g.fillRect(x, y, 1, 1);
      }
    }
  }
  return c;
}

function flipSpriteH(spriteCanvas) {
  const c = document.createElement('canvas');
  c.width = spriteCanvas.width;
  c.height = spriteCanvas.height;
  const g = c.getContext('2d');
  g.translate(c.width, 0);
  g.scale(-1, 1);
  g.drawImage(spriteCanvas, 0, 0);
  return c;
}

const PAL = {
  K: '#1e1610', E: '#27272a', e: '#3f3f46',
  H: '#eab308', h: '#ca8a04', t: '#854d0e',
  S: '#eab676', s: '#d49a5a',
  O: '#f97316', o: '#c2410c',
  A: '#94a3b8', a: '#64748b',
  D: '#334155', d: '#1e293b',
  N: '#78350f', n: '#451a03',
  P: '#f472b6', p: '#db2777',
  W: '#f8fafc', G: '#15803d', g: '#166534',
  R: '#ef4444', Y: '#fde047',
  L: '#4ade80', l: '#16a34a',
  M: '#9a3412', m: '#7c2d12',
  C: '#38bdf8', c: '#0284c7', Z: '#cbd5e1'
};

const RAKA_LEFT_0 = bakeSprite([
  '.....HHHH.......','...HHHHHHHH.....','.HHHHHHHHHHHH...','hhhhhhhhhhhhhh..',
  '....KKKKKKKK....','...KSSSSSSSEK...','...KSKSSSSSEK...','...KSSSSSSSEK...',
  '....KSSSSSEK....','....AAKKKKKK....','...KOOOWWOOOK...','...KOOOSSOOOK...',
  '....KOOSSOOOK...','....KDDDDDDK....','.....KDDDDK.....','.....KNNNNK.....'
], PAL);

const RAKA_LEFT_1 = bakeSprite([
  '.....HHHH.......','...HHHHHHHH.....','.HHHHHHHHHHHH...','hhhhhhhhhhhhhh..',
  '....KKKKKKKK....','...KSSSSSSSEK...','...KSKSSSSSEK...','...KSSSSSSSEK...',
  '....KSSSSSEK....','....AAKKKKKK....','...KOOOWWOOOK...','...KOOOSSOOOK...',
  '....KOOSSOOOK...','....KDDDDDDK....','...KDDK..KDDK...','..KNNK....KNNK..'
], PAL);

const SPRITES = {
  raka_portrait: bakeSprite([
    '........EEEEEEEE........','......EEEEEEEEEEEE......','.....EEEEeeEEEEEEEE.....',
    '.....EEEEEEEEEEEEEE.....','....KEEEEEEEEEEEEEEK....','....KESSSSSSSSSSSSEK....',
    '....KSSKKSSSSSSKKSSK....','....KSSSSSSSSSSSSSSK....','....KSSSSSSssSSSSSSK....',
    '...hhKSSSSssssSSSSKhh...','..hhhHKSSSSSSSSSSKHHhh..','.hhhhHHKSSSSSSSSKHHHhhh.',
    '.hhhHHHHtKKKKKKtHHHHhhh.','.hhAAAtKKAAAAAAKKtAAAhh.','.hOOOOOtAAAAAAAAtOOOOOh.',
    '..KOOOOOtAAAAAAtOOOOOK..','.KOOOOOOOtKKKKtOOOOOOOK.','.KOOOWWOOOtKKtOOOOOOOOOK.',
    '.KOOooooOOOKKOOOooooOOOK.','KSSoOOOOoOOKKOOoOOOOoOSSK','KSSoOOOOoOOKKOOoOOOOoOSSK',
    'KSSOOOOOOOOKKOOOOOOOOOSSK','KSSOOOOOOOOKKOOOOOOOOOSSK','KKKKKKKKKKKKKKKKKKKKKKKKK'
  ], PAL),
  raka_down_0: bakeSprite([
    '......HHHH......','....HHHHHHHH....','..HHHHHHHHHHHH..','.hhhhhhhhhhhhhh.',
    '...KKKKKKKKKK...','...KSSSSSSSSK...','...KSKSSSSKSK...','...KSSSSSSSSK...',
    '....KSSssSSK....','..AAKKKKKKKKAA..','.KOOoOAAAAOoOOK.','.KOOooOOOOooOOK.',
    '.KSOOOOOOOOOOSK.','..KDDDDDDDDDDK..','...KDDK..KDDK...','...KNNK..KNNK...'
  ], PAL),
  raka_down_1: bakeSprite([
    '......HHHH......','....HHHHHHHH....','..HHHHHHHHHHHH..','.hhhhhhhhhhhhhh.',
    '...KKKKKKKKKK...','...KSSSSSSSSK...','...KSKSSSSKSK...','...KSSSSSSSSK...',
    '....KSSssSSK....','..AAKKKKKKKKAA..','.KOOoOAAAAOoOOK.','.KOOooOOOOooOOK.',
    '.KSOOOOOOOOOOSK.','..KDDDDDDDDDDK..','..KDDK....KDDK..','..KNNK....KNNK..'
  ], PAL),
  raka_up_0: bakeSprite([
    '......HHHH......','....HHHHHHHH....','..HHHHHHHHHHHH..','.hhhhhhhhhhhhhh.',
    '...KEEEEEEEEK...','...KEEEEEEEEK...','....KEEEEEEK....','..AAKKKKKKKKAA..',
    '.KOOOOOOOOOOOOK.','.KOOoOOOOOOoOOK.','.KSOOOOOOOOOOSK.','..KDDDDDDDDDDK..',
    '...KDDK..KDDK...','...KNNK..KNNK...','................','................'
  ], PAL),
  raka_up_1: bakeSprite([
    '......HHHH......','....HHHHHHHH....','..HHHHHHHHHHHH..','.hhhhhhhhhhhhhh.',
    '...KEEEEEEEEK...','...KEEEEEEEEK...','....KEEEEEEK....','..AAKKKKKKKKAA..',
    '.KOOOOOOOOOOOOK.','.KOOoOOOOOOoOOK.','.KSOOOOOOOOOOSK.','..KDDDDDDDDDDK..',
    '..KDDK....KDDK..','..KNNK....KNNK..','................','................'
  ], PAL),
  raka_left_0: RAKA_LEFT_0,
  raka_left_1: RAKA_LEFT_1,
  raka_right_0: flipSpriteH(RAKA_LEFT_0),
  raka_right_1: flipSpriteH(RAKA_LEFT_1),
  raka_hoe: bakeSprite([
    '......HHHH......','....HHHHHHHH....','..HHHHHHHHHHHH..','.hhhhhhhhhhhhhh.',
    '...KKKKKKKKKK...','...KSSSSSSSSK...','...KSKSSSSKSK...','...KSSSSSSSSK...',
    '....KSSssSSK....','..AAKKKKKKKKAA..','.KOOoOAAAAOoOOK.','.KOOooOOOOooOOK.',
    '.KSOOOOOOOOOMMM.','..KDDDDDDDDDMZZ.','...KDDK..KDDMZZ.','...KNNK..KNNK...'
  ], PAL),
  sari: bakeSprite([
    '.....PPPPPP.....','....PPPPPPPP....','...PPSSSSSSPP...','...PPSKSSKSPP...',
    '...PPSSSSSSPP...','....PPssssPP....','...pppppppppp...','..KppppppppppK..',
    '..KSppWWWWppSK..','..KSKpWWWWpKSK..','....pppppppp....','....pppppppp....',
    '....pppppppp....','.....KK..KK.....','.....nn..nn.....','................'
  ], PAL),
  budi: bakeSprite([
    '.....AAAAAA.....','....ASSSSSSA....','....KSKSSKSK....','....KSSSSSSK....',
    '.....KssssK.....','...OOOOOOOOOO...','..KGGGGGGGGGGK..','..KSgGGGGGGgSK..',
    '..KSKGGGGGGKSK..','....DDDDDDDD....','....DDDDDDDD....','....DDK..KDD....',
    '....nnK..Knn....','................','................','................'
  ], PAL),
  tree: bakeSprite([
    '.....lLLLLl.....','...lLLLLLLLLl...','..lLLLlLLlLLLl..','.lLLLLLLLLLLLLl.',
    '.lLLlLLLLLLlLLl.','..llLLLLLLLLll..','...llllllllll...','.....llMMll.....',
    '......KMMK......','......KMmK......','......KMMK......','......KMmK......',
    '......KMMK......','.....KMMMMK.....','....KmmMMmmK....','................'
  ], PAL),
  crop_sprout: bakeSprite([
    '................','................','................','................',
    '................','................','................','......LL.LL.....',
    '.....LLLLLLL....','......lLLLl.....','.......ll.......','.......ll.......',
    '................','................','................','................'
  ], PAL),
  crop_bayam: bakeSprite([
    '................','................','....LL....LL....','...LLLL..LLLL...',
    '..LLLLLLLLLLLL..','..lLLLLLLLLLLl..','...lLLlLLlLLl...','....llLLLLll....',
    '.....lLLLLl.....','......llll......','.......ll.......','................',
    '................','................','................','................'
  ], PAL),
  crop_cabai: bakeSprite([
    '................','......llll......','....llllllll....','...lLLlLLlLLl...',
    '..lLRRlLLlRRll..','..lLRRlLLlRRll..','...llRllllRll...','....llLLLLll....',
    '.....lLRRl......','......llR.......','.......ll.......','................',
    '................','................','................','................'
  ], PAL),
  crop_jagung: bakeSprite([
    '.......LL.......','......LLLL......','.....lYYYYl.....','....LlYYYYlL....',
    '...LLlYYYYlLL...','...LLlYYYYlLL...','....LlYYYYlL....','.....llllll.....',
    '....LLlLLlLL....','.....llLLll.....','.......ll.......','.......ll.......',
    '................','................','................','................'
  ], PAL),
  tool_hoe: bakeSprite([
    '..........ZZZZ..','.........ZZZZZ..','........ZZZ..Z..','.......MM.......',
    '......MM........','.....MM.........','....MM..........','...MM...........',
    '..MM............','.MM.............','................','................',
    '................','................','................','................'
  ], PAL),
  tool_water: bakeSprite([
    '................','......KKKK......','.....KCCCCK.....','....KCccccCK....',
    '...KCccccccCK...','..CCccccccccCK..','.CC.KccccccCK...','....KccccccCK...',
    '.....KKKKKKK....','................','................','................',
    '................','................','................','................'
  ], PAL),
  tool_seed: bakeSprite([
    '................','....KKKKKKKK....','...KYYYYYYYYK...','...KYllllllYK...',
    '...KYlLLLLlYK...','...KYlLLLLlYK...','...KYllllllYK...','...KYYYYYYYYK...',
    '....KKKKKKKK....','................','................','................',
    '................','................','................','................'
  ], PAL),
  tool_hand: bakeSprite([
    '................','.....SS..SS.....','....SSSSSSSS....','....SSSSSSSS....',
    '...SSSSSSSSSS...','....SSSSSSSS....','.....SSSSSS.....','......ssss......',
    '................','................','................','................',
    '................','................','................','................'
  ], PAL)
};
