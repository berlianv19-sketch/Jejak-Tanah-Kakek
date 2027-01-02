// ==========================================
// CERITA PEMBUKA: memutar scene1.js, scene2.js, dan seterusnya secara berurutan.
// Tiap scene punya file sendiri; scene yang filenya belum ada dilewati.
// ==========================================
window.SCENE = window.SCENE || {};
(function () {
  const gaya = document.createElement('style');
  gaya.textContent = `
#cerita { position: fixed; inset: 0; z-index: 9000; background: #000; overflow: hidden; touch-action: none; user-select: none; -webkit-user-select: none; }
#cerita-teks span { font-family: inherit; }
#cerita-teks .nama { font-family: 'Trebuchet MS', system-ui, sans-serif; }
#cerita.hidden { display: none; }
#cerita.usai { opacity: 0; transition: opacity .6s; pointer-events: none; }
#cerita-layar { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; transition: opacity .7s; }
#cerita.tampak #cerita-layar { opacity: 1; }
#cerita-bawah { position: absolute; left: 0; right: 0; bottom: 0; height: 46%; background: linear-gradient(transparent, rgba(8,6,10,.82)); pointer-events: none; }
#cerita-teks { position: absolute; left: 50%; bottom: max(20px, env(safe-area-inset-bottom)); transform: translateX(-50%); width: min(720px, 84vw); min-height: 58px; text-align: center; color: #fff6df; font: 600 clamp(15px, 4.6vh, 24px)/1.45 Georgia, 'Noto Serif', serif; text-shadow: 0 2px 4px #000, 0 0 10px #000; white-space: pre-line; pointer-events: none; }
#cerita-teks .belum { visibility: hidden; }
#cerita-teks .nama { display: block; font: 800 .68em/1.5 'Trebuchet MS', system-ui, sans-serif; letter-spacing: .08em; color: #ffd166; }
#cerita-lanjut { position: absolute; right: 26px; bottom: 20px; color: #ffe7a8; font-size: 20px; opacity: 0; pointer-events: none; }
#cerita-lanjut.siap { opacity: 1; animation: cerita-turun 1s ease-in-out infinite; }
@keyframes cerita-turun { 50% { transform: translateY(6px); } }
#cerita-lewati { position: absolute; right: max(14px, env(safe-area-inset-right)); top: 12px; min-height: 42px; padding: 0 16px; border-radius: 21px; border: 2px solid rgba(255,246,223,.55); background: rgba(20,14,18,.6); color: #fff6df; font: 700 14px 'Trebuchet MS', system-ui, sans-serif; }`;
  document.head.appendChild(gaya);

  const buat = (tag, id, isi) => { const e = document.createElement(tag); e.id = id; if (isi) e.textContent = isi; return e; };
  const layar = buat('div', 'cerita'), papan = buat('canvas', 'cerita-layar'), teks = buat('div', 'cerita-teks'), lanjut = buat('div', 'cerita-lanjut', '▼'), lewati = buat('button', 'cerita-lewati', 'Lewati ⏭');
  layar.className = 'hidden';
  layar.append(papan, buat('div', 'cerita-bawah'), teks, lanjut, lewati);
  document.body.appendChild(layar);

  let urutan = [], ke = 0, baris = 0, scene = null, mulaiScene = 0, mulaiBaris = 0, penuh = false, selesai = null, sibuk = false, jeda = 0;
  const HURUF = 30; // huruf per detik

  function pasangBaris() {
    const b = scene.teks[baris], [nama, isi] = Array.isArray(b) ? b : ['', b];
    teks.innerHTML = '';
    if (nama) { const n = document.createElement('span'); n.className = 'nama'; n.textContent = nama; teks.append(n); }
    const a = document.createElement('span'), c = document.createElement('span');
    c.className = 'belum'; c.textContent = isi;
    teks.append(a, c);
    teks.isi = isi; teks.a = a; teks.c = c;
    mulaiBaris = performance.now() + (baris ? 0 : 900);
    penuh = false;
    lanjut.classList.remove('siap');
  }
  function tulis(kini) {
    if (penuh) return;
    const n = Math.max(0, Math.floor((kini - mulaiBaris) / 1000 * HURUF)), isi = teks.isi;
    if (n >= isi.length) { penuh = true; lanjut.classList.add('siap'); }
    if (teks.a.textContent.length !== Math.min(n, isi.length)) { teks.a.textContent = isi.slice(0, n); teks.c.textContent = isi.slice(n); }
  }

  const halus = t => t * t * (3 - 2 * t);
  function gambar(kini) {
    const w = Math.round(Math.min(1600, layar.clientWidth * (window.devicePixelRatio || 1))), h = Math.round(w * layar.clientHeight / Math.max(1, layar.clientWidth));
    if (papan.width !== w || papan.height !== h) { papan.width = w; papan.height = h; }
    const g = papan.getContext('2d'), s = scene, im = s.img, t = (kini - mulaiScene) / 1000;
    if (!im.naturalWidth || !w) return;
    // kamera: [titik tengah x, y, perbesaran] dalam satuan gambar, bergerak pelan dari awal ke akhir
    const p = halus(Math.min(1, t / (s.lama || 14))), [x, y, z] = s.kamera[0].map((v, i) => v + (s.kamera[1][i] - v) * p);
    const k = Math.max(w / s.u, h / s.v) * z, lw = w / k, lh = h / k;
    const X = Math.max(0, Math.min(s.u - lw, x - lw / 2)), Y = Math.max(0, Math.min(s.v - lh, y - lh / 2));
    g.setTransform(k, 0, 0, k, -X * k, -Y * k);
    g.imageSmoothingQuality = 'high';
    g.drawImage(im, 0, 0, s.u, s.v);
    if (s.hidup) { g.save(); s.hidup(g, t); g.restore(); }
  }

  function bukaScene() {
    scene = SCENE[urutan[ke]];
    if (!scene.img) { scene.img = new Image(); scene.img.src = scene.gambar; }
    const berikut = SCENE[urutan[ke + 1]];
    if (berikut && !berikut.img) { berikut.img = new Image(); berikut.img.src = berikut.gambar; }
    baris = 0;
    mulaiScene = performance.now();
    window.suasanaCerita = { lagu: scene.lagu, hujan: scene.hujan || 0 };
    pasangBaris();
    requestAnimationFrame(() => layar.classList.add('tampak'));
  }
  function gelapkan(lalu) {
    sibuk = true;
    layar.classList.remove('tampak');
    lanjut.classList.remove('siap');
    teks.innerHTML = '';
    penuh = true;
    clearTimeout(jeda);
    jeda = setTimeout(() => { sibuk = false; lalu(); }, 720);
  }
  function tutup() {
    window.suasanaCerita = null;
    const f = selesai;
    selesai = null;
    if (f) f();
    layar.classList.add('usai'); // layar hitam memudar ke permainan
    jeda = setTimeout(() => layar.classList.add('hidden'), 620);
    sibuk = true;
  }
  function maju() {
    if (sibuk) return;
    if (!penuh) { mulaiBaris = -1e9; return; }
    if (++baris < scene.teks.length) return pasangBaris();
    gelapkan(() => (++ke < urutan.length ? bukaScene() : tutup()));
  }
  function putar(kini) {
    if (layar.classList.contains('hidden')) return;
    requestAnimationFrame(putar);
    if (!sibuk) tulis(kini);
    gambar(kini);
  }

  window.PEMBUKA = {
    ada: () => Object.keys(SCENE).length > 0,
    putar(f) {
      urutan = Object.keys(SCENE).map(Number).sort((a, b) => a - b);
      if (!urutan.length) return f && f();
      selesai = f; ke = 0; sibuk = false;
      clearTimeout(jeda);
      layar.classList.remove('hidden', 'tampak', 'usai');
      bukaScene();
      requestAnimationFrame(putar);
    },
    lewati() { if (!sibuk) gelapkan(tutup); }
  };
  layar.addEventListener('pointerdown', e => { if (e.target !== lewati) maju(); });
  lewati.onclick = () => PEMBUKA.lewati();
  window.addEventListener('keydown', e => {
    if (layar.classList.contains('hidden')) return;
    e.stopImmediatePropagation();
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); maju(); }
    if (e.key === 'Escape') PEMBUKA.lewati();
  }, true);
})();
