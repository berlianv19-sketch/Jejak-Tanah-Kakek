// ==========================================
// ALUR CERITA: kontrak 4 musim, kunjungan Pak Hendra, 7 potongan resep, dan akhir cerita
// Scene yang gambarnya belum ada (sceneN.js) memakai gambar pengganti dari scene lain.
// ==========================================
(function () {
  const MUSIM = 28, BATAS = MUSIM * 4;
  // total setoran koperasi sampai akhir musim 1, 2, 3, 4
  const TINGKAT = { santai: ['Santai', 300000, 1000000, 2200000, 4000000], seimbang: ['Seimbang', 450000, 1900000, 4800000, 9000000], menantang: ['Menantang', 600000, 3000000, 8000000, 16000000] };
  const TARGET = [0, 0, 0, 0];
  const BAB = ['Tanah yang Tidur', 'Hujan dan Tetangga', 'Utang Kakek', 'Campuran ke-7'];
  const H = 'PAK HENDRA';

  // ---------- Keadaan cerita ----------
  const baru = !state.seenIntro && state.day === 1;
  if (!state.cerita) {
    // simpanan lama: kontrak mulai di awal musim berikutnya supaya adil
    const t = (state.day - 1) % MUSIM;
    state.cerita = { mulai: baru || !t ? state.day : state.day + MUSIM - t, setorAwal: null, resep: {}, lihat: {}, perpanjang: 0 };
  }
  const c = state.cerita;
  // kontrak yang sudah berjalan tetap memakai target lama; permainan baru memakai target seimbang. Bisa diganti di Menu, tab Atur
  c.tingkat = c.tingkat || (baru ? 'seimbang' : 'santai');
  const pasangTarget = () => TARGET.splice(0, 4, ...TINGKAT[c.tingkat].slice(1));
  pasangTarget();
  window.TINGKAT_KONTRAK = { nama: () => TINGKAT[c.tingkat][0], akhir: () => TARGET[3], ganti() { const k = Object.keys(TINGKAT); c.tingkat = k[(k.indexOf(c.tingkat) + 1) % k.length]; pasangTarget(); } };
  const setor = () => (state.stat && state.stat.setor) || 0;
  const hari = () => state.day - c.mulai + 1; // hari ke berapa sejak kontrak berlaku
  const bab = () => Math.max(1, Math.min(4, Math.floor((hari() - 1) / MUSIM) + 1));
  const total = () => (c.setorAwal == null ? 0 : setor() - c.setorAwal);
  const akhirMusim = () => (hari() <= BATAS ? bab() * MUSIM : BATAS + c.perpanjang * MUSIM);
  const jumlah = () => RESEP.filter((r, i) => c.resep[i]).length;
  const rp = n => `Rp ${Math.round(n).toLocaleString('id-ID')}`;

  // ---------- Tujuh potongan resep ----------
  const kerja = (tenaga, menit) => () => { if (!consumeStamina(tenaga)) return false; advanceTime(menit); return true; };
  const serah = (b, n) => () => {
    if (punyaBarang(b) < n) { showToast(`Belum cukup. Raka baru punya ${punyaBarang(b)} dari ${n} ${namaBarang(b).toLowerCase()}.`); return false; }
    kurangiBarang(b, n);
    return true;
  };
  const RESEP = [
    { dari: ['robin'], bab: 1, bahan: 'Sekam bakar', emoji: '🔥', petunjuk: 'Robin sering membantu Kakek di belakang gudang.',
      tanya: '"Campuran? Kakekmu dulu sering menyuruhku membakar sekam padi. Katanya buat tanah. Ayo, sekalian bantu aku bakar hari ini."', tombol: '🔥 Bantu membakar sekam (-20 ⚡, 1 jam)', syarat: kerja(20, 60),
      catatan: 'Sekam dibakar sampai hitam, jangan sampai jadi abu. Tanah butuh ruang untuk bernapas.' },
    { dari: ['rafly'], bab: 1, bahan: 'Kotoran ternak matang', emoji: '🪣', petunjuk: 'Rafly tahu dari mana pupuk kandang Kakek berasal.',
      tanya: '"Kakekmu cuma mau kotoran yang sudah didiamkan 40 hari. Aku simpan catatannya, tapi dia berpesan: berikan hanya pada orang yang mau memelihara hewan."', tombol: '🐣 Tunjukkan hewan peliharaan Raka', syarat: () => { if (state.hewan.length) return true; showToast('Raka belum punya hewan. Beli satu dulu dari Rafly.'); return false; },
      catatan: 'Yang masih panas membunuh akar. Sabar 40 hari, baru ia memberi makan.' },
    { dari: ['sari', 'budi'], bab: 2, bahan: 'Air cucian beras', emoji: '🍚', petunjuk: 'Ada yang selalu menyisihkan air beras dari dapur warungnya.',
      tanya: '"Oh, jadi itu sebabnya Kakek tiap pagi minta air cucian beras dari warung! Kertasnya ada di dapur. Bawakan saya 3 bayam buat sayur bening, nanti saya carikan."', tombol: '🥬 Serahkan 3 bayam', syarat: serah('bayam', 3),
      catatan: 'Air pertama dibuang, air kedua disimpan semalam. Jangan ada yang terbuang dari dapur.' },
    { dari: ['kanaya'], bab: 2, bahan: 'Kulit telur', emoji: '🥚', petunjuk: 'Kanaya pernah menumbuk sesuatu yang putih untuk Kakek.',
      tanya: '"Waktu kecil aku dibayar permen untuk menumbuk kulit telur di teras Kakek. Aku mau buat kue hari ini. Kalau kamu bawa 3 telur, kulitnya kita tumbuk bareng lagi, ya?"', tombol: '🥚 Serahkan 3 telur', syarat: serah('telur', 3),
      catatan: 'Ditumbuk sehalus tepung. Buah yang kuat dimulai dari tulang yang kuat.' },
    { dari: ['indah'], bab: 3, bahan: 'Daun dan bunga gugur', emoji: '🍂', petunjuk: 'Di Selecta, Indah menyimpan karung daun milik Kakek.',
      tanya: '"Kakekmu setiap bulan ke sini, hanya untuk mengambil daun dan bunga yang sudah gugur. Aku pernah bertanya kenapa, beliau cuma tersenyum. Mau bantu aku menyapunya?"', tombol: '🍂 Menyapu daun gugur (-20 ⚡, 1 jam)', syarat: kerja(20, 60),
      catatan: 'Ambil hanya yang sudah jatuh. Yang gugur pun masih bisa menghidupi.' },
    { dari: ['inara'], bab: 3, bahan: 'Apel jatuh yang difermentasi', emoji: '🍎', petunjuk: 'Inara ingat bau asam manis dari gentong Kakek.',
      tanya: '"Gentong itu? Isinya apel jatuh, Mas! Aku yang disuruh mengaduk. Bawa 5 apel, nanti kutunjukkan caranya sampai berbuih."', tombol: '🍎 Serahkan 5 apel', syarat: serah('apel', 5),
      catatan: 'Tujuh hari ditutup kain. Kalau sudah berbau manis asam, ia hidup.' },
    { dari: ['angel', 'zahra'], bab: 4, bahan: 'Tanah dari bawah pohon apel', emoji: '🌳', petunjuk: 'Stoples ketujuh kosong. Mungkin ada yang pernah memotretnya.',
      tanya: '"Aku menemukan foto lama di pasar loak Alun-Alun. Lihat, ini Kakekmu, kan? Beliau berlutut di bawah pohon apel, menggenggam tanahnya."', tombol: '📷 Lihat fotonya baik-baik', syarat: () => true,
      catatan: 'Di tanah inilah ia hidup. Semua campuran gagal tanpa segenggam tanah yang masih ingat caranya hidup.' }
  ];
  const giliran = id => RESEP.findIndex((r, i) => r.dari.includes(id) && !c.resep[i] && !(i === 6 && c.foto));

  function tanyaResep(id, i, potret) {
    const r = RESEP[i], npc = state.npcs[id], kembali = [{ text: '↩ Nanti saja', action: () => closeModal() }];
    if (npc.hearts < 3) return openModal(npc.name, '"Campuran Kakek? Hmm... itu titipan, aku tidak bisa sembarangan cerita. Kita lebih akrab dulu, ya."\n\n(Butuh 3 hati)', kembali, potret, npc.hearts);
    if (i === 6 && jumlah() < 6) return openModal(npc.name, `"Aku sepertinya pernah lihat sesuatu soal itu. Kumpulkan dulu yang lain, nanti kita cocokkan."\n\n(Potongan resep ${jumlah()} dari 6)`, kembali, potret, npc.hearts);
    openModal(npc.name, r.tanya, [{ text: r.tombol, action: () => {
      if (!r.syarat()) return;
      if (i === 6) {
        c.foto = true;
        playSfx('coin');
        return openModal('Foto lama Kakek', 'Di balik foto itu ada tulisan kecil:\n"Hari Raka lahir. Yang ketujuh ada di bawahnya."\n\n🎯 Pulanglah ke Tanah Kakek dan gali tanah di bawah pohon apel.', [], potret);
      }
      dapat(i, potret);
    } }, ...kembali], potret, npc.hearts);
  }
  function dapat(i, potret) {
    c.resep[i] = state.day;
    playSfx('coin');
    openModal(`Potongan resep ${jumlah()} dari 7`, `${RESEP[i].emoji} ${RESEP[i].bahan}\n\n"${RESEP[i].catatan}"\n\n${jumlah() < 7 ? 'Lihat semua potongan di Menu, tab Kontrak.' : 'Semua potongan sudah lengkap! Tidurlah malam ini. Besok warga akan datang untuk meracik bersama.'}`, [], potret || ikon('surat'));
    saveGame();
  }

  // ---------- Naskah scene ----------
  // dari: scene pengganti selama gambar aslinya belum ada
  const NASKAH = {
    8: { nama: 'Sobekan kertas', teks: () => ['Di balik lipatan surat itu terselip secarik kertas kusam.', ['TULISAN KAKEK', '"Campuran ke-7, jangan beri tahu siapa pun..."'], 'Bagian bawahnya sobek.'] },
    9: { nama: 'Kunjungan pertama', dari: 6, teks: lulus => ['Musim pertama berakhir. Mobil hitam itu kembali berhenti di depan pagar.', [H, lulus ? '"Hm. Sudah ada yang tumbuh rupanya."' : '"Cuma segini? Saya kira Anda lebih serius."'], ['RAKA', '"Ini baru musim pertama, Pak."'], [H, '"Masih ada tiga musim. Tanah tidak bisa ditipu, Mas Raka."']] },
    10: { nama: 'Malam badai', dari: 5, gelap: 'rgba(8,14,36,.6)', rintik: true, hujan: 0.13, teks: () => ['Malam itu badai turun dari gunung. Angin merobek pagar, dan air menggenangi lahan.', ['RAKA', '"Tanamannya... semuanya bisa hanyut!"'], ['ROBIN', '"Pegang ujung terpalnya! Rafly, Kang Budi, sebelah sana!"'], 'Sampai subuh, tidak seorang pun pulang.'] },
    11: { nama: 'Buku catatan Kakek', dari: 2, teks: () => ['Saat membereskan gudang setelah badai, Raka menemukan sebuah buku di balik papan dinding.', ['CATATAN KAKEK', '"Campuran pertama gagal. Kedua gagal. Keenam, hampir..."'], 'Tujuh stoples berjajar di meja. Yang ketujuh kosong.', ['CATATAN KAKEK', '"Resepnya kutitipkan pada orang-orang yang kupercaya. Masing-masing satu."']] },
    12: { nama: 'Koper Pak Hendra', dari: 6, teks: () => [[H, '"Saya dengar Anda menemukan catatan lama Kakek Anda."'], [H, '"Perusahaan saya mau membeli resep itu. Isi koper ini cukup untuk membeli rumah di kota."'], 'Raka menatap buku di tangannya lama sekali.'] },
    13: { nama: 'Utang Kakek', dari: 3, teks: () => [['KANG BUDI', '"Sudah waktunya kamu tahu, Rak. Dulu kebun apel sedesa mati. Tanahnya rusak, dan semua orang terlilit utang."'], ['KANG BUDI', '"Kakekmu menjaminkan tanahnya untuk melunasi utang kami semua."'], ['RAKA', '"Lalu kenapa harus satu tahun?"'], ['KANG BUDI', '"Kakekmu sendiri yang meminta. Katanya, tanah butuh empat musim untuk pulih. Dan dia yakin kamu akan pulang."']] },
    14: { nama: 'Anak yang disekolahkan Kakek', dari: 3, teks: () => [['NENG SARI', '"Kamu tahu siapa anak di foto ini? Itu Hendra."'], ['NENG SARI', '"Kebun ayahnya yang pertama mati. Kakekmu yang membiayai sekolahnya sampai ke kota."'], ['RAKA', '"Pak Hendra... orang sini?"'], ['NENG SARI', '"Dia tidak pernah mau mengakuinya. Mungkin malu. Mungkin sakit hati."']] },
    15: { nama: 'Campuran ke-7', dari: 7, teks: () => ['Sore itu seluruh desa datang, masing-masing membawa satu bahan.', ['ROBIN', '"Jadi selama ini kita semua memegang satu potong? Dasar Kakek."'], 'Di balik buku catatan, Raka menemukan sobekan kertas yang hilang.', ['TULISAN KAKEK', '"...sebelum tanah ini hidup lagi. Setelah itu, beri tahu semua orang."']] },
    16: { nama: 'Kontrak yang dirobek', dari: 7, teks: susulan => [susulan ? 'Pagi itu seluruh desa berkumpul di bawah pohon apel. Pak Hendra datang sekali lagi.' : 'Batas waktunya tiba. Seluruh desa berkumpul di bawah pohon apel.', [H, '"Ayah saya kehilangan kebunnya di desa ini. Saya kira tanah di sini sudah mati."'], ['RAKA', '"Kakek tidak pernah berpikir begitu. Resep ini untuk semua orang, Pak. Termasuk Bapak."'], 'Pak Hendra diam lama. Lalu ia merobek kontrak itu menjadi dua.'] },
    17: { nama: 'Bibit baru', dari: 3, teks: () => ['Musim berikutnya, Raka menanam bibit baru di dekat pohonnya.', ['ANAK DESA', '"Pohon ini punya siapa, Mas?"'], ['RAKA', '"Punya kamu. Nanti kalian besar bersama. Jaga dia baik-baik, ya."']] },
    19: { nama: 'Tanah yang selamat', dari: 9, teks: () => ['Batas waktunya tiba, dan kotak setoran penuh.', [H, '"Anda menang, Mas Raka. Tanah ini tetap milik keluarga Anda."'], 'Tanah Kakek selamat. Tapi stoples ketujuh masih menunggu diisi.'] },
    18: { nama: 'Kesempatan kedua', dari: 7, teks: () => ['Batas waktunya tiba, tapi hasilnya belum cukup.', ['ROBIN', '"Kami semua patungan. Ini untuk memperpanjang satu musim."'], [H, '"...Satu musim. Kakek Anda juga dulu pernah memberi saya kesempatan."'], ['RAKA', '"Terima kasih. Saya tidak akan menyia-nyiakannya."']] }
  };
  window.NASKAH = NASKAH;
  const scene = (n, isi) => ({ scene: n, isi });
  function mainkan(daftar, lalu) {
    daftar.forEach(d => { c.lihat[d.scene] = d.isi === undefined ? true : d.isi || 1; });
    saveGame();
    antre(() => PEMBUKA.putar(lalu, daftar));
  }

  // ---------- Pak Hendra ----------
  const potret = rasa => (window.FOTO_HENDRA ? FOTO_HENDRA[rasa] || FOTO_HENDRA.utama : SPRITES.budi);
  function penilaian(n) {
    const lulus = total() >= TARGET[n - 1], hadiah = [50000, 100000, 150000][n - 1];
    c.nilai = Object.assign({}, c.nilai, { [n]: lulus });
    if (lulus) { state.money += hadiah; updateHUD(); }
    const kata = lulus
      ? ['"Lumayan. Jangan puas dulu."', '"Saya akui, ini di luar perkiraan saya."', '"Kebun ini... mengingatkan saya pada sesuatu. Sudahlah."'][n - 1]
      : ['"Dengan hasil begini, sebaiknya Anda mulai berkemas."', '"Waktu Anda tinggal setengah, Mas Raka."', '"Satu musim lagi. Saya sungguh berharap Anda punya rencana."'][n - 1];
    openModal('Pak Hendra', `📑 Penilaian musim ke-${n}\n\n${kata}\n\n📦 Total setoran: ${rp(total())} dari ${rp(TARGET[n - 1])}\n${lulus ? `✔ Target tercapai. Warga memberi Raka ${rp(hadiah)} untuk modal.` : '✘ Target musim ini belum tercapai. Masih bisa dikejar, yang dihitung adalah total di akhir musim keempat.'}\n\n🎯 Target berikutnya: ${rp(TARGET[n])}`, [], potret(lulus ? 'utama' : 'serius'));
  }

  // ---------- Peristiwa tiap pagi ----------
  const hati = (...ids) => ids.forEach(id => { const n = state.npcs[id]; if (n) n.hearts = Math.min(5, n.hearts + 1); });
  function akhirTerbaik() {
    const susulan = c.tamat === 'b' || c.perpanjang > 0;
    c.tamat = 'a';
    sceneLalu(16, susulan, 'pesta');
    for (const id in state.npcs) state.npcs[id].hearts = 5;
  }
  function tamatCerita() {
    mainkan([scene(17)], () => openModal('Tanah Kakek Hidup Lagi', 'Resep Campuran ke-7 kini dipakai seluruh desa.\n\n"Kalau suatu hari desa ini menyebut namamu seperti mereka dulu menyebut namaku, tugasku selesai."\n\n🎁 Semua warga kini sangat akrab dengan Raka.\nCeritanya tamat, tapi kebunmu tetap bisa dilanjutkan.', [], ikon('surat')));
  }
  const adegan = (id, opsi = {}) => antre(() => ADEGAN.mulai(id, opsi)); // adegan_cerita.js
  // gambar cerita, lalu adegan di dalam game. state.adegan dicatat dulu supaya adegannya tidak hilang kalau game ditutup di tengah gambar
  function sceneLalu(n, isi, id) {
    state.adegan = id; delete state.adeganOpsi;
    mainkan([scene(n, isi)], () => ADEGAN.mulai(id, {}));
  }
  // dipanggil setelah adegan di dalam game selesai atau dilewati
  function lanjut(apa, o = {}) {
    if (apa === 'nilai') return o.n === 1 ? mainkan([scene(9, o.lulus)], () => penilaian(1)) : antre(() => penilaian(o.n));
    if (apa === 'koper') return mainkan([scene(12)], () => openModal('Pak Hendra', '"Jadi bagaimana, Mas Raka? Tanda tangan di sini, dan semua selesai hari ini."', [
      { text: '✋ "Resep ini tidak dijual."', action: () => openModal('Pak Hendra', '"Persis seperti Kakek Anda." Ia menutup koper itu, dan untuk sesaat suaranya terdengar lega.', [], potret('senang')) },
      { text: '🤔 "Beri saya waktu berpikir."', action: () => openModal('Pak Hendra', '"Silakan. Tapi musim tidak menunggu siapa pun." Malamnya Raka membuka lagi surat Kakek, dan ia sudah tahu jawabannya.', [], potret('licik')) }
    ], potret('licik')));
    if (apa === 'racik') return antre(() => openModal('Campuran ke-7 berhasil!', '🌱 Mulai sekarang, tanaman yang rajin disiram mendapat tambahan satu hari tumbuh setiap dua hari.', [], ikon('pupuk')));
    if (apa === 'pesta') return tamatCerita();
    if (apa === 'badai') {
      hati('robin', 'rafly', 'budi');
      const rusak = (o.rusak || []).length;
      antre(() => openModal('Robin', `⛈️ Pagi setelah badai\n\n${o.lolos ? `${o.lolos} bagian lahan tidak sempat ditutup.${rusak ? ` ${rusak} tanaman rusak diterjang air.` : ' Untungnya tidak ada tanaman yang rusak.'}` : 'Lahan selamat berkat bantuan warga.'}\n\n❤️ Keakraban dengan Robin, Rafly, dan Kang Budi naik 1 hati.\n🌧️ Semua tanaman sudah tersiram.`, [], SPRITES.robin));
      saveGame();
    }
  }
  const PERISTIWA = [
    { id: 'n1', hari: 29, main: () => adegan('kunjungan', { n: 1, lulus: total() >= TARGET[0] }) },
    { id: 'badai', hari: 36, main: () => sceneLalu(10, undefined, 'badai') },
    { id: 'gudang', hari: 43, main() { c.buku = true; mainkan([scene(11)], () => openModal('Buku catatan Kakek', `Sekarang Raka punya petunjuk untuk semua potongan resep.\n\n📜 Terkumpul ${jumlah()} dari 7. Buka Menu, tab Kontrak, untuk membaca petunjuknya.`, [], ikon('surat'))); } },
    { id: 'n2', hari: 57, main: () => adegan('kunjungan', { n: 2, lulus: total() >= TARGET[1] }) },
    { id: 'koper', hari: 64, main: () => adegan('koper') },
    { id: 'utang', hari: 72, main: () => { hati('budi'); mainkan([scene(13)]); } },
    { id: 'hendra', hari: 79, main: () => { hati('sari'); mainkan([scene(14)]); } },
    { id: 'n3', hari: 85, main: () => adegan('kunjungan', { n: 3, lulus: total() >= TARGET[2] }) }
  ];
  function pagi() {
    if (hari() < 1) return;
    if (c.setorAwal == null) {
      c.setorAwal = setor();
      antre(() => openModal('Kontrak mulai berlaku', `"Mulai hari ini, empat musim, Mas Raka."\n\n🎯 Setor hasil kebun ke koperasi sampai total ${rp(TARGET[3])} dalam ${BATAS} hari.\nPerkembangannya ada di Menu, tab Kontrak.`, [], potret('utama')));
    }
    // satu peristiwa cerita per pagi
    const p = PERISTIWA.find(q => !c[`p_${q.id}`] && hari() >= q.hari);
    if (p) { c[`p_${p.id}`] = true; p.main(); return; }
    if (jumlah() === 7 && !c.racik) {
      c.racik = true;
      return sceneLalu(15, undefined, 'racik');
    }
    if (hari() > BATAS && c.tamat !== 'a') {
      if (total() >= TARGET[3]) {
        if (c.racik) return akhirTerbaik();
        if (c.tamat !== 'b') { c.tamat = 'b'; return mainkan([scene(19)], () => openModal('Tanah Kakek Selamat', `Kontraknya selesai dan tanah ini aman.\n\n📜 Potongan resep baru ${jumlah()} dari 7. Lengkapi semuanya untuk melihat akhir cerita yang sebenarnya.`, [], ikon('surat'))); }
      } else if (hari() > BATAS + c.perpanjang * MUSIM) {
        c.perpanjang++;
        return mainkan([scene(18)], () => openModal('Satu musim lagi', `Batas waktu diperpanjang ${MUSIM} hari. Kebun dan semua barang Raka tetap utuh.\n\n📦 Total setoran: ${rp(total())} dari ${rp(TARGET[3])}`, [], SPRITES.robin));
      }
    }
    const sisa = akhirMusim() - hari() + 1;
    if (!c.tamat && [7, 3, 1].includes(sisa)) setTimeout(() => showToast(`📑 ${sisa === 1 ? 'Besok' : `${sisa} hari lagi`} Pak Hendra datang menilai. Setoran ${rp(total())} dari ${rp(TARGET[bab() - 1])}.`), 6200);
  }

  // ---------- Tab Kontrak ----------
  function isiTab(w) {
    const bar = (a, b) => { const i = elemen('i'); i.style.width = `${Math.min(100, a / b * 100)}%`; return elemen('div', 'mu-bar', null, i); };
    if (hari() < 1) w.append(elemen('h4', '', '📑 Kontrak Pak Hendra'), elemen('div', '', `Kontrak 4 musim mulai berlaku ${1 - hari()} hari lagi, di awal musim berikutnya.`));
    else if (c.tamat === 'a') w.append(elemen('h4', '', '🌳 Tanah Kakek hidup lagi'), elemen('div', '', 'Kontraknya sudah dirobek. Cerita utama selesai!'));
    else if (c.tamat === 'b') w.append(elemen('h4', '', '✔ Tanah Kakek selamat'), elemen('div', '', 'Target kontrak tercapai. Lengkapi resep Kakek untuk melihat akhir cerita yang sebenarnya.'));
    else {
      const t = TARGET[bab() - 1], sisa = akhirMusim() - hari() + 1;
      w.append(elemen('h4', '', `📑 Bab ${bab()}: ${BAB[bab() - 1]}`), elemen('div', '', `Musim ${bab()} dari 4${c.perpanjang ? ` (diperpanjang ${c.perpanjang} musim)` : ''}, Pak Hendra menilai ${sisa} hari lagi`),
        elemen('div', '', `📦 Total setoran koperasi: ${rp(total())} dari ${rp(t)}`), bar(total(), t));
      if (bab() < 4) w.appendChild(elemen('div', '', `🎯 Target akhir musim keempat: ${rp(TARGET[3])}`));
    }
    w.append(elemen('h4', '', `📜 Resep Campuran ke-7 (${jumlah()} dari 7)`), elemen('div', '', c.racik ? '"Campuran ke-7, jangan beri tahu siapa pun... sebelum tanah ini hidup lagi. Setelah itu, beri tahu semua orang."' : '"Campuran ke-7, jangan beri tahu siapa pun..."'));
    RESEP.forEach((r, i) => {
      const buka = c.buku || bab() >= r.bab, siap = bab() >= r.bab;
      const ket = c.resep[i] ? `"${r.catatan}"` : i === 6 && c.foto ? 'Gali tanah di bawah pohon apel di Tanah Kakek.' : buka ? `${r.petunjuk}${siap ? '' : ` (mulai Bab ${r.bab})`}` : 'Belum ada petunjuk.';
      w.appendChild(elemen('div', 'mu-kartu', null, elemen('span', 'ct-no', c.resep[i] ? r.emoji : '❔'), elemen('div', '', null, elemen('b', '', c.resep[i] ? `${i + 1}. ${r.bahan}` : `${i + 1}. Belum ditemukan`), elemen('div', '', ket))));
    });
    const lihat = Object.keys(c.lihat).map(Number).sort((a, b) => a - b);
    if (window.PEMBUKA && lihat.length) {
      w.appendChild(elemen('h4', '', '🎬 Tonton lagi'));
      const d = elemen('div', 'mu-dua');
      lihat.forEach(n => d.appendChild(tombolMenu(NASKAH[n].nama, () => PEMBUKA.putar(null, [scene(n, c.lihat[n] === 1 ? false : c.lihat[n])]), 'coklat')));
      // adegan penutup bisa dimainkan lagi
      for (const [id, nama, ada] of [['racik', '🫙 Meracik bersama', c.racik], ['pesta', '🎉 Pesta warga', c.tamat === 'a']])
        if (ada && !ADEGAN.aktif()) d.appendChild(tombolMenu(nama, () => { tutupMenu(); ADEGAN.mulai(id, { ulang: true }); }));
      w.appendChild(d);
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    const css = document.createElement('style');
    css.textContent = '.ct-no { flex:none; width:38px; height:38px; display:flex; align-items:center; justify-content:center; font-size:22px; background:#ead0a0; border:2px solid #b5834c; border-radius:7px; }';
    document.head.appendChild(css);
    TAB_MENU.kontrak = { emoji: '📑', nama: 'Kontrak', isi: isiTab };
    if (hari() >= 1 && c.setorAwal == null) c.setorAwal = baru ? 0 : setor();

    // pilihan bertanya soal resep di percakapan warga
    const buka = window.openModal;
    window.openModal = (judul, teks, pilihan = [], potret = null, h = null) => {
      const nama = String(judul || '').replace(/ \(.*/, ''), id = Object.keys(state.npcs).find(k => state.npcs[k].name === nama);
      if (id && Array.isArray(pilihan) && pilihan.some(p => /Ngobrol/i.test(p.text)) && c.sobek && hari() >= 1) {
        const i = giliran(id);
        if (i >= 0 && bab() >= RESEP[i].bab) pilihan = [{ text: '📜 Tanya soal campuran Kakek', action: () => tanyaResep(id, i, potret) }, ...pilihan];
      }
      buka(judul, teks, pilihan, potret, h);
    };

    const tidur = window.sleepNextDay;
    window.sleepNextDay = pingsan => {
      const disiram = Object.values(state.farmPlots).filter(p => p && p.crop && p.watered);
      tidur(pingsan);
      if (c.racik && state.day % 2 === 0) disiram.forEach(p => { p.age = (p.age || 0) + 1; });
      pagi();
      saveGame();
    };

    // tanah di bawah pohon apel kelahiran Raka
    const pindah = window.switchMap;
    window.switchMap = (id, x, y) => {
      pindah(id, x, y);
      if (id === 'tanah_kakek' && c.foto && !c.resep[6]) antre(function gali() {
        openModal('Pohon apel Raka', 'Pohon ini ditanam Kakek di hari Raka lahir. Tanah di bawahnya gelap, gembur, dan harum, tidak seperti tanah lain di desa.', [
          { text: '🌳 Ambil segenggam tanah (-10 ⚡)', action: () => { if (consumeStamina(10)) dapat(6, SPRITES.raka_portrait); } },
          { text: '↩ Nanti saja', action: () => closeModal() }
        ], SPRITES.raka_portrait);
      });
    };

    // sobekan kertas ditemukan setelah surat pertama dibaca
    const tunggu = setInterval(() => {
      if (!state.seenIntro || !state.suratPertama || c.sobek || uiOpen()) { if (c.sobek) clearInterval(tunggu); return; }
      clearInterval(tunggu);
      c.sobek = true;
      antre(() => openModal('Sobekan kertas', `${SCENE[8] ? 'Raka masih menyimpan sobekan kertas dari balik surat Kakek:' : 'Di balik lipatan surat Kakek terselip sobekan kertas kusam:'}\n\n"Campuran ke-7, jangan beri tahu siapa pun..."\n\n🎯 Tanyakan kepada warga yang sudah akrab, mulai dari Robin dan Rafly.\n📑 ${hari() >= 1 ? `Pak Hendra datang menilai di akhir musim. Setor hasil kebun senilai ${rp(TARGET[0])} ke koperasi sebelum itu.` : 'Kontrak Pak Hendra mulai berlaku di awal musim berikutnya.'} Lihat di Menu, tab Kontrak.`, [], ikon('surat')));
      saveGame();
    }, 900);
  });
  window.CERITA = { lanjut, RESEP, TARGET, hari, bab, total, jumlah, pagi, tanyaResep };
})();
