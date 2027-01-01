// ==========================================
// CERITA: surat wasiat Kakek dan misi bertahap
// ==========================================
(function () {
  const s = k => (state.stat && state.stat[k]) || 0;
  const benih = (k, n) => () => { state.inventory.seeds[k] = (state.inventory.seeds[k] || 0) + n; };
  const uang = n => () => { state.money += n; };
  const MISI = [
    { nama: 'Tanah yang menunggu', tugas: 'Tanam 3 benih di kebun', maks: 3, kini: () => s('tanam'), hadiah: '5 benih bayam', beri: benih('bayam', 5),
      surat: 'Raka, cucuku.\nKalau surat ini sampai di tanganmu, berarti kamu sudah pulang. Tanah ini tidak butuh orang pintar, ia hanya butuh orang yang mau menyentuhnya tiap hari. Mulailah dari yang kecil: cangkul, tanam, siram.' },
    { nama: 'Panen pertama', tugas: 'Panen 3 sayuran', maks: 3, kini: () => s('panen'), hadiah: 'Rp 20.000', beri: uang(20000),
      surat: 'Dulu panen pertamaku cuma tiga ikat bayam, dan dua di antaranya dimakan ulat. Tapi nenekmu memasaknya seperti hidangan raja. Panen pertama tidak pernah soal jumlah.' },
    { nama: 'Koperasi desa', tugas: 'Setor barang senilai Rp 50.000', maks: 50000, rupiah: true, kini: () => s('setor'), hadiah: 'Rp 25.000', beri: uang(25000),
      surat: 'Kotak setoran di depan rumah itu buatanku bersama bapaknya Budi. Hasil kebun orang sedesa berangkat dari sana. Jangan malu dengan hasil yang sedikit.' },
    { nama: 'Kenal tetangga', tugas: 'Capai 2 hati dengan 3 warga', maks: 3, kini: () => Object.values(state.npcs).filter(n => n.hearts >= 2).length, hadiah: '3 benih cabai dan sepasang anak ayam', beri: () => { benih('cabai', 3)(); for (const jk of ['betina', 'jantan']) if (TERNAK.kelompok('ayam').length < TERNAK.muat('ayam')) TERNAK.tambah('ayam', jk, { akrab: 2 }); },
      surat: 'Di kota orang bertanya "kerja apa?". Di sini orang bertanya "sudah makan?". Sapalah mereka, Le. Rumah tanpa tetangga itu cuma bangunan.' },
    { nama: 'Kandang yang sepi', tugas: 'Beri pakan, minum, dan sikat hewan di satu kandang', maks: 1, kini: () => (s('rawat') || Object.values(state.ternak || {}).some(t => t && t.makan && t.minum && t.rawat) ? 1 : 0), hadiah: 'Rp 75.000 untuk membeli anak hewan', beri: uang(75000),
      surat: 'Dulu kandang itu ramai. Sekarang kosong, dan itu salahku. Isi lagi pelan-pelan, mulai dari anak ayam. Hewan tahu siapa yang sayang. Waktu aku sakit, si sapi belang tidak mau makan dua hari. Jaga mereka baik-baik.' },
    { nama: 'Dapur mengepul', tugas: 'Masak 1 hidangan di dapur rumah', maks: 1, kini: () => s('masak'), hadiah: '2 benih jagung', beri: benih('jagung', 2),
      surat: 'Kompor tua itu masih menyala kalau dielus sedikit. Resep pecel nenekmu ada di kepalamu sendiri: kamu pernah duduk di dapur itu waktu kecil, mencuri kacang.' },
    { nama: 'Pohon untuk cucu', tugas: 'Tanam 1 pohon apel', maks: 1, kini: () => s('pohon'), hadiah: '2 bibit apel', beri: benih('apel', 2),
      surat: 'Sayur ditanam untuk minggu depan, pohon ditanam untuk orang yang belum lahir. Apel di lahan itu kutanam di hari kamu lahir. Sekarang giliranmu.' },
    { nama: 'Melihat kota', tugas: 'Kunjungi Alun-Alun, Selecta, dan Jatim Park', maks: 3, kini: () => ['alun_alun_batu', 'selecta_coban', 'jatim_park_bns'].filter(m => s(`ke_${m}`)).length, hadiah: 'Rp 40.000', beri: uang(40000),
      surat: 'Jangan kira Kakek benci kota. Aku melamar nenekmu di alun-alun, dekat penjual ketan. Pergilah, tapi pulang sebelum larut.' },
    { nama: 'Memperbaiki rumah', tugas: 'Minta Robin merenovasi, atau beli 1 peningkatan', maks: 1, kini: () => Object.values(state.bangun || {}).filter(Boolean).length + TAHAP.jumlah(), hadiah: 'Rp 50.000', beri: uang(50000),
      surat: 'Atapnya bocor sejak dulu dan selalu kubilang "besok". Kalau kamu sempat, perbaiki satu saja. Rumah ini akan berterima kasih dengan caranya sendiri.' },
    { nama: 'Kebanggaan desa', tugas: 'Hasilkan total Rp 1.000.000 dan capai 5 hati dengan 3 warga', maks: 4, kini: () => Math.min(3, Object.values(state.npcs).filter(n => n.hearts >= 5).length) + (s('uang') >= 1000000 ? 1 : 0),
      ket: () => `Penghasilan ${rupiah(Math.min(1000000, s('uang')))} dari Rp 1.000.000, warga akrab ${Math.min(3, Object.values(state.npcs).filter(n => n.hearts >= 5).length)}/3`, hadiah: 'Rp 250.000 dan stamina +20', beri: () => { state.money += 250000; state.warisan = true; },
      surat: 'Ini surat terakhir, Raka. Aku tidak mewariskan tanah, aku mewariskan alasan untuk bangun pagi. Kalau suatu hari desa ini menyebut namamu seperti mereka dulu menyebut namaku, tugasku selesai.' }
  ];
  const TAMAT = 'Raka melipat surat terakhir itu dan menaruhnya di saku.\n\nDi luar, Neng Sari memanggil dari warung, sapi melenguh minta makan, dan bayam menunggu disiram. Tidak ada yang berubah, dan justru itu yang terasa seperti pulang.\n\nTerima kasih sudah menyelesaikan cerita Kakek. Kebunmu tetap bisa dilanjutkan.';

  const no = () => state.misi || 0;
  const surat = i => openModal(`Surat Kakek ${i + 1}: ${MISI[i].nama}`, `"${MISI[i].surat}"\n\n🎯 ${MISI[i].tugas}\n🎁 ${MISI[i].hadiah}`, [], ikon('surat'));
  let menyelesaikan = false;

  function periksa() {
    const pill = document.getElementById('misi-pill'), m = MISI[no()];
    if (!m) { pill.style.display = 'none'; return; }
    const k = Math.min(m.maks, m.kini());
    pill.textContent = `📜 ${m.tugas}${m.maks > 1 && !m.rupiah ? ` (${k}/${m.maks})` : m.rupiah ? ` (${Math.floor(k / m.maks * 100)}%)` : ''}`;
    if (k < m.maks || menyelesaikan || !state.seenIntro) return;
    menyelesaikan = true;
    antre(() => {
      menyelesaikan = false;
      m.beri();
      state.misi = no() + 1;
      playSfx('coin');
      const lagi = MISI[no()];
      openModal(`Misi selesai: ${m.nama}`, `🎁 Raka mendapat ${m.hadiah}.${lagi ? '\n\nAda surat Kakek berikutnya di balik lemari...' : ''}`, lagi ? [{ text: '✉️ Baca surat berikutnya', action: () => surat(no()) }] : [{ text: '✉️ Lihat akhir cerita', action: () => openModal('Warisan Kakek', TAMAT, [], ikon('surat')) }], ikon('surat'));
      saveGame();
      updateHUD();
    });
  }

  // ---------- Tab Catatan ----------
  TAB_MENU.catatan = { emoji: '📜', nama: 'Catatan', isi(w) {
    const m = MISI[no()];
    w.appendChild(elemen('h4', '', m ? `Misi ${no() + 1} dari ${MISI.length}: ${m.nama}` : 'Semua misi Kakek sudah selesai 🎉'));
    if (m) {
      const k = Math.min(m.maks, m.kini()), isi = elemen('i');
      isi.style.width = `${k / m.maks * 100}%`;
      w.append(elemen('div', '', `🎯 ${m.tugas}`), elemen('div', 'mu-bar', null, isi), elemen('div', '', m.ket ? m.ket() : m.rupiah ? `${rupiah(k)} dari ${rupiah(m.maks)}` : `${k} dari ${m.maks}`), elemen('div', '', `🎁 ${m.hadiah}`),
        tombolMenu('✉️ Baca lagi surat Kakek', () => { const i = no(); tutupMenu(); surat(i); }, 'coklat'));
    }
    const lahan = Object.values(state.farmPlots), tanam = lahan.filter(p => p.crop), matang = p => p.age >= CROPS_DB[p.crop].days, N = { sapi: 'Sapi', ayam: 'Ayam', kuda: 'Kuda', kambing: 'Kambing', domba: 'Domba' };
    const t = Object.entries(state.ternak || {}).filter(([k]) => N[k]), o = state.order, a = window.acaraHariIni && acaraHariIni();
    const lapar = t.filter(([k, v]) => TERNAK.kelompok(k).length && (state.ternak.hari !== state.day || !v.makan || !v.minum)).map(([k]) => N[k]);
    const catatan = [
      a && `${a.emoji} Hari ini: ${a.nama}. ${a.ket}`,
      `🌱 Belum disiram: ${tanam.filter(p => !p.watered && !matang(p)).length} tanaman`,
      `🧺 Siap panen: ${tanam.filter(p => matang(p) && p.crop !== 'apel').length} sayuran, ${tanam.filter(p => p.crop === 'apel' && matang(p) && p.petik !== state.day).length} pohon apel`,
      !state.hewan.length ? '🐣 Kandang masih kosong. Rafly di Desa menjual anak hewan.' : lapar.length ? `🌾 Belum diberi makan/minum: ${lapar.join(', ')}` : '✔ Semua hewan sudah diurus',
      state.hewan.length && `🐄 Hewan: ${state.hewan.filter(TERNAK.sudahDewasa).length} dewasa, ${state.hewan.filter(h => !TERNAK.sudahDewasa(h)).length} anak`,
      state.proyek && `🔨 Robin mengerjakan ${TAHAP.namaProyek()}, selesai besok pagi`,
      ...t.filter(([, v]) => v.hasil).map(([k, v]) => `✨ Kandang ${N[k]}: ${v.hasil} hasil siap diambil`),
      `📋 Pesanan koperasi: ${o.qty} ${namaBarang(o.id)} = ${rupiah(o.reward)}${o.done ? ' ✔' : ` (punya ${punyaBarang(o.id)})`}`,
      `📦 Cair besok pagi: ${rupiah(state.shippingBox)}`
    ].filter(Boolean);
    w.appendChild(elemen('h4', '', 'Catatan hari ini'));
    catatan.forEach(c => w.appendChild(elemen('div', '', c)));
    if (no()) {
      w.appendChild(elemen('h4', '', 'Sudah selesai'));
      MISI.slice(0, no()).forEach(q => w.appendChild(elemen('div', '', `✔ ${q.nama}`)));
    }
  } };

  document.addEventListener('DOMContentLoaded', () => {
    const pindah = window.switchMap;
    window.switchMap = (id, x, y) => { pindah(id, x, y); if (!s(`ke_${id}`)) catat(`ke_${id}`); };
    // setiap uang masuk dihitung sebagai penghasilan
    let uangDulu = state.money;
    const hud = window.updateHUD;
    window.updateHUD = () => {
      if (state.money > uangDulu) catat('uang', state.money - uangDulu);
      uangDulu = state.money;
      if (window.hitungStamina) hitungStamina();
      hud();
      periksa();
    };
    updateHUD();
    if (!state.suratPertama) {
      const tunggu = setInterval(() => {
        if (!state.seenIntro) return;
        clearInterval(tunggu);
        state.suratPertama = true;
        antre(() => { surat(no()); saveGame(); });
      }, 500);
    }
  });
  window.MISI = MISI;
})();
