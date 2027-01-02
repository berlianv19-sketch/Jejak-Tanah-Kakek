// ==========================================
// CADANGAN SIMPANAN: kode yang bisa disalin ke WhatsApp atau catatan, dan salinan otomatis tiap hari
// ==========================================
window.CADANGAN = (function () {
  const AWAL = 'JTK1.', SLOT = n => `${SAVE_KEY}_cad${n}`, SEBELUM = `${SAVE_KEY}_sebelum`;
  const baca = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, tulis = (k, v) => { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } };
  const keB64 = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); };
  const dariB64 = t => Uint8Array.from(atob(t), c => c.charCodeAt(0));
  const alir = async (u, A) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(A)).arrayBuffer());
  async function buat() {
    saveGame();
    const u = new TextEncoder().encode(JSON.stringify(state));
    if (window.CompressionStream) try { return `${AWAL}z${keB64(await alir(u, new CompressionStream('gzip')))}`; } catch (e) {}
    return `${AWAL}p${keB64(u)}`;
  }
  async function buka(kode) {
    const t = String(kode || '').replace(/\s+/g, '');
    if (!t.startsWith(AWAL)) throw new Error('kode');
    let u = dariB64(t.slice(AWAL.length + 1));
    if (t[AWAL.length] === 'z') u = await alir(u, new DecompressionStream('gzip'));
    return periksa(new TextDecoder().decode(u));
  }
  function periksa(teks) {
    const s = JSON.parse(teks);
    if (!s || typeof s !== 'object' || !(s.day >= 1) || typeof s.money !== 'number' || !s.player || !s.inventory || !s.npcs) throw new Error('isi');
    return s;
  }
  function pasang(s) {
    const kini = baca(SAVE_KEY);
    if (kini) tulis(SEBELUM, kini);
    window.saveGame = () => {};
    if (!tulis(SAVE_KEY, JSON.stringify(s))) return showToast('Penyimpanan HP penuh. Simpanan tidak jadi dipasang.');
    location.reload();
  }
  const ringkas = s => `Hari ke-${s.day}, ${rupiah(s.money)}, rumah tahap ${s.rumah || 1}`;
  async function salin(teks) {
    try { await navigator.clipboard.writeText(teks); return true; } catch (e) {}
    const k = elemen('textarea'); k.value = teks; k.style.cssText = 'position:fixed;left:0;top:0;opacity:0'; document.body.appendChild(k); k.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
    k.remove(); return ok;
  }
  const kotak = (nilai, bacaSaja) => { const k = elemen('textarea'); k.value = nilai; k.readOnly = bacaSaja; k.placeholder = 'Tempel kode cadangan di sini'; k.style.cssText = 'grid-column:1/-1;width:100%;height:78px;font:600 11px monospace;padding:7px;border:3px solid #7c4a24;border-radius:7px;background:#fffdf5;color:#3b1d0a;word-break:break-all;user-select:text;-webkit-user-select:text'; ['keydown', 'keyup'].forEach(e => k.addEventListener(e, v => v.stopPropagation())); return k; };

  async function layarBuat() {
    const kode = await buat(), k = kotak(kode, true);
    tutupMenu();
    openModal('Cadangkan simpanan', `${ringkas(state)}\n\nSalin kode ini, lalu kirim ke WhatsApp sendiri atau simpan di Catatan. Kalau ganti HP atau game terhapus, tempel kodenya di menu Pulihkan.`, [
      { text: '📋 Salin kode', action: async () => { const ok = await salin(kode); showToast(ok ? 'Kode tersalin. Tempel di WhatsApp atau Catatan, ya!' : 'Tekan lama kotak kode, lalu pilih Salin.'); if (!ok) { k.focus(); k.select(); } } },
      { text: '✔ Selesai', action: () => closeModal() }], ikon('surat'));
    document.getElementById('modal-actions').prepend(k);
  }
  const yakin = (s, dari) => openModal('Pakai simpanan ini?', `${dari}\n${ringkas(s)}\n\nPermainan sekarang (${ringkas(state)}) akan diganti, tapi masih bisa dikembalikan lewat menu Pulihkan.`, [{ text: '✔ Ya, pakai', action: () => pasang(s) }, { text: '↩ Batal', action: () => closeModal() }], ikon('surat'));
  function layarPulih() {
    document.body.classList.add('pulih');
    const k = kotak('', false), pilihan = [{ text: '📥 Pulihkan dari kode', action: async () => { try { yakin(await buka(k.value), 'Dari kode cadangan:'); } catch (e) { playSfx('hoe'); document.getElementById('modal-text').textContent = '❌ Kodenya tidak lengkap atau salah. Salin ulang seluruhnya, dari JTK1 sampai akhir, lalu tempel lagi.'; } } }];
    for (const [kunci, nama] of [[SLOT(0), 'Salinan otomatis'], [SLOT(1), 'Salinan otomatis'], [SLOT(2), 'Salinan otomatis'], [SEBELUM, 'Sebelum pemulihan terakhir']]) { try { const s = periksa(baca(kunci)); pilihan.push({ text: `🕘 ${nama}: ${ringkas(s)}`, hari: s.day, action: () => yakin(s, `${nama}:`) }); } catch (e) {} }
    tutupMenu();
    openModal('Pulihkan simpanan', 'Tempel kode cadangan, atau pilih salinan yang dibuat otomatis di HP ini setiap ganti hari.', [pilihan[0], ...pilihan.slice(1).sort((a, b) => b.hari - a.hari), { text: '↩ Tutup', action: () => closeModal() }], ikon('surat'));
    document.getElementById('modal-actions').prepend(k);
  }
  document.addEventListener('DOMContentLoaded', () => {
    // kotak dialog harus tampil di atas layar judul
    const css = elemen('style'); css.textContent = 'body.pulih #modal, body.pulih #toast { z-index:5000 !important; }'; document.head.appendChild(css);
    const tab = TAB_MENU.atur.isi;
    TAB_MENU.atur.isi = w => {
      tab(w);
      // di layar judul (misalnya setelah ganti HP) cukup tombol Pulihkan
      if (document.getElementById('menu-utama').classList.contains('judul')) return void w.append(elemen('h4', '', '💾 Cadangan simpanan'), elemen('div', 'mu-atur', null, elemen('span', '', 'Pulihkan dari kode cadangan'), tombolMenu('Pulihkan', () => setTimeout(layarPulih, 0), 'coklat')));
      w.append(elemen('h4', '', '💾 Cadangan simpanan'),
        elemen('div', 'mu-atur', null, elemen('span', '', 'Buat kode cadangan (supaya aman kalau ganti HP)'), tombolMenu('Cadangkan', () => setTimeout(layarBuat, 0))),
        elemen('div', 'mu-atur', null, elemen('span', '', 'Pulihkan dari kode atau salinan otomatis'), tombolMenu('Pulihkan', () => setTimeout(layarPulih, 0), 'coklat')));
      if (window.TINGKAT_KONTRAK && state.cerita && !state.cerita.tamat) {
        const T = TINGKAT_KONTRAK;
        w.append(elemen('h4', '', '📑 Target Pak Hendra'), elemen('div', 'mu-atur', null, elemen('span', '', `${T.nama()}: total ${rupiah(T.akhir())}`), tombolMenu('Ganti', () => { T.ganti(); segarkanMenu(); }, 'coklat')));
      }
    };
    const tidur = window.sleepNextDay;
    window.sleepNextDay = pingsan => { tidur(pingsan); saveGame(); const kini = baca(SAVE_KEY); if (kini) tulis(SLOT(state.day % 3), kini); };
  });
  return { buat, buka, pasang, periksa };
})();
