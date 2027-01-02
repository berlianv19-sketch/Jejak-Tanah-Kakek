// ==========================================
// MUSIK & SUARA ALAM (dibuat langsung oleh game, tanpa file audio)
// ==========================================
(function () {
  // tangga nada mirip slendro, 5 nada per gembyang
  const SLENDRO = [1, 1.148, 1.32, 1.516, 1.741];
  const nada = (dasar, i) => dasar * SLENDRO[((i % 5) + 5) % 5] * 2 ** Math.floor(i / 5);
  // lagu: nada pokok per ketukan (x = diam), disusun A A B A
  const LAGU = {
    desa: { dasar: 262, ketuk: 0.46, a: [2, 'x', 3, 4, 3, 'x', 1, 'x', 0, 1, 2, 'x', 1, 'x', 'x', 'x'], b: [4, 'x', 5, 'x', 4, 3, 2, 'x', 3, 2, 1, 'x', 0, 'x', 'x', 'x'] },
    rumah: { dasar: 220, ketuk: 0.62, a: [0, 'x', 2, 'x', 3, 'x', 2, 'x', 1, 'x', 2, 'x', 0, 'x', 'x', 'x'], b: [3, 'x', 4, 'x', 2, 'x', 3, 'x', 1, 'x', 0, 'x', 0, 'x', 'x', 'x'] },
    kota: { dasar: 294, ketuk: 0.25, kendang: true, a: [0, 2, 3, 2, 4, 'x', 3, 2, 5, 4, 3, 'x', 2, 3, 'x', 'x'], b: [5, 'x', 5, 4, 3, 4, 5, 'x', 4, 3, 2, 1, 0, 'x', 2, 'x'] },
    pesta: { dasar: 262, ketuk: 0.21, kendang: true, a: [4, 'x', 4, 3, 2, 'x', 3, 4, 5, 'x', 4, 3, 2, 3, 'x', 'x'], b: [2, 2, 3, 'x', 4, 4, 5, 'x', 4, 3, 2, 1, 0, 'x', 0, 'x'] },
    sendu: { dasar: 196, ketuk: 0.72, a: [2, 'x', 'x', 1, 'x', 'x', 0, 'x', 'x', 'x', 1, 'x', -1, 'x', 'x', 'x'], b: [3, 'x', 'x', 2, 'x', 'x', 1, 'x', 0, 'x', 'x', 'x', -2, 'x', 'x', 'x'] },
    gunung: { dasar: 247, ketuk: 0.52, a: [4, 'x', 'x', 5, 'x', 3, 'x', 'x', 2, 'x', 3, 'x', 'x', 'x', 'x', 'x'], b: [1, 'x', 2, 'x', 4, 'x', 'x', 5, 'x', 'x', 4, 'x', 2, 'x', 'x', 'x'] }
  };
  const TEMPAT = { coban_rais: 'gunung', gua_kakek: 'sendu', sumber_wangi: 'gunung', desa_kakek: 'desa', tanah_kakek: 'desa', interior_kakek: 'rumah', dalam_ayam: 'desa', dalam_kambing: 'desa', dalam_sapi: 'desa', dalam_domba: 'desa', dalam_kuda: 'desa', alun_alun_batu: 'kota', jatim_park_bns: 'kota', selecta_coban: 'gunung' };

  let ac = null, induk, musik, alam = {}, langkah = 0, berikut = 0, lagu = null, kicau = 0;
  const malam = () => state.minutes >= 18.5 * 60 || state.minutes < 5 * 60;

  function mulai() {
    if (!audioCtx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; audioCtx = new A(); }
    if (audioCtx.state === 'suspended') audioCtx.resume();
    if (ac) return;
    ac = audioCtx;
    induk = ac.createGain();
    induk.connect(ac.destination);
    musik = ac.createGain();
    musik.connect(induk);
    volumeMusik();
    // satu derau dipakai untuk hujan, air terjun, dan keramaian
    const buf = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    for (const [n, tipe, f, q] of [['hujan', 'highpass', 2200, 0.3], ['air', 'lowpass', 900, 0.4], ['ramai', 'bandpass', 480, 0.9]]) {
      const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain();
      s.buffer = buf; s.loop = true;
      fl.type = tipe; fl.frequency.value = f; fl.Q.value = q;
      g.gain.value = 0;
      s.connect(fl); fl.connect(g); g.connect(induk);
      s.start(0, Math.random() * 2);
      alam[n] = g;
    }
    berikut = ac.currentTime + 0.2;
  }
  window.volumeMusik = () => { if (ac) induk.gain.setTargetAtTime((atur.musik / 100) ** 1.5, ac.currentTime, 0.1); };

  function bunyi(f, t, lama, keras, tipe = 'sine', ke = musik) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = tipe;
    o.frequency.value = f;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(keras, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0005, t + lama);
    o.connect(g); g.connect(ke);
    o.start(t); o.stop(t + lama + 0.02);
    return o;
  }
  // bilah logam: nada pokok, pelayangan, dan denting atas
  const saron = (f, t, v) => { bunyi(f, t, 1.5, v); bunyi(f * 1.006, t, 1.3, v * 0.6); bunyi(f * 2.76, t, 0.28, v * 0.3); };
  const gong = (f, t) => { bunyi(f, t, 4.5, 0.2); bunyi(f * 1.01, t, 4, 0.14); bunyi(f * 2, t, 1.6, 0.05); };
  const kendang = (t, v, f) => bunyi(f, t, 0.16, v).frequency.exponentialRampToValueAtTime(f * 0.5, t + 0.14);

  function jadwal() {
    if (!ac || ac.state !== 'running') return;
    const nama = (window.suasanaCerita && suasanaCerita.lagu) || ADEGAN.lagu() || TEMPAT[state.currentMap] || (/^(rumah|kantor)_/.test(state.currentMap) ? 'rumah' : 'desa'), L = LAGU[nama], m = malam();
    if (lagu !== nama) { lagu = nama; langkah = 0; berikut = Math.max(berikut, ac.currentTime + 0.6); }
    if (berikut < ac.currentTime) berikut = ac.currentTime + 0.05;
    const ketuk = L.ketuk * (m && !L.kendang ? 1.25 : 1);
    while (berikut < ac.currentTime + 0.6) {
      const bagian = Math.floor(langkah / 16) % 8, i = langkah % 16, baris = [L.a, L.a, L.b, L.a][bagian % 4], n = baris[i];
      if (i === 0 && bagian % 2 === 0) gong(L.dasar / 4, berikut);
      // setiap putaran kedua lebih sepi supaya tidak membosankan
      const sepi = bagian >= 4 && bagian < 6;
      if (n !== 'x' && !sepi) saron(nada(L.dasar, n), berikut, m ? 0.075 : 0.1);
      if (i % 4 === 2 && !(m && !L.kendang)) bunyi(nada(L.dasar * 2, baris.slice(0, i + 1).filter(q => q !== 'x').pop() || 0), berikut, 0.7, 0.03, 'triangle');
      if (i % 8 === 0) bunyi(nada(L.dasar / 2, [0, 3, 2, 0][bagian % 4]), berikut, 1.8, 0.07, 'triangle');
      if (L.kendang && !sepi) { if (i % 8 === 0 || i % 8 === 5) kendang(berikut, 0.16, 120); if (i % 4 === 2) kendang(berikut, 0.07, 260); }
      langkah++;
      berikut += ketuk;
    }
  }

  function suaraAlam() {
    if (!ac || ac.state !== 'running') return;
    const t = ac.currentTime, peta = state.currentMap, dalam = !!getActiveMap().dalam, kota = TEMPAT[peta] === 'kota', m = malam();
    if (window.suasanaCerita) { // cerita pembuka punya suara sendiri
      alam.hujan.gain.setTargetAtTime(suasanaCerita.hujan, t, 0.6);
      alam.air.gain.setTargetAtTime(0, t, 0.3); alam.ramai.gain.setTargetAtTime(0, t, 0.3);
      return;
    }
    const jauh = peta === 'selecta_coban' ? Math.hypot(visualPlayer.x - 8, visualPlayer.y - 19) : 99;
    alam.hujan.gain.setTargetAtTime(state.weather === 'hujan' ? (dalam ? 0.02 : 0.07) : 0, t, 0.8);
    alam.air.gain.setTargetAtTime(peta === 'selecta_coban' ? Math.max(0.02, 0.3 - jauh * 0.018) : 0, t, 0.5);
    alam.ramai.gain.setTargetAtTime(kota && state.weather !== 'hujan' ? (state.minutes > 21 * 60 || state.minutes < 300 ? 0.02 : 0.07) : 0, t, 1);
    if (t < kicau || dalam || state.weather === 'hujan') return;
    if (m && !kota) {
      // jangkrik
      const f = 4100 + Math.random() * 500;
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) bunyi(f, t + i * 0.28 + j * 0.05, 0.04, 0.018, 'sine', induk);
      kicau = t + 1.1 + Math.random() * 1.6;
    } else if (!m && !kota) {
      // burung
      const f = 2100 + Math.random() * 1300, n = 2 + Math.floor(Math.random() * 3);
      for (let i = 0; i < n; i++) bunyi(f, t + i * 0.15, 0.12, 0.022, 'sine', induk).frequency.linearRampToValueAtTime(f * (Math.random() < 0.5 ? 1.35 : 0.8), t + i * 0.15 + 0.1);
      kicau = t + 3.5 + Math.random() * 6;
    }
  }

  const efek = window.playSfx;
  window.playSfx = jenis => { if (atur.efek) efek(jenis); };
  document.addEventListener('pointerdown', mulai);
  document.addEventListener('keydown', mulai);
  document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : ac.resume(); });
  setInterval(() => { jadwal(); suaraAlam(); }, 200);
  window.statusMusik = () => ({ jalan: !!ac && ac.state, langkah, lagu });
})();
