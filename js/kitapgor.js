/* KİTAP GÖRÜNTÜLEYİCİ — ders kitabını uygulamanın içinde, dersin sayfasında açar.
   Kaynak: 2, 3, 5, 6. sınıf → MEB'in resmî PDF'i (cdn.eba.gov.tr, CORS açık, yalnız istenen sayfa indirilir).
           4, 7, 8. sınıf (ya da başka yayınevi) → öğretmenin kendi seçtiği PDF; yalnız bu cihazda (IndexedDB) saklanır, sunucuya gitmez.
   PDF çizimi: pdf.js 3.11.174 (Mozilla, Apache 2.0) js/vendor/ — gerektiğinde yüklenir. */
(function () {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const TUR = { dk: 'Ders kitabı', ck: 'Çalışma kitabı', ok: 'Öğretmen kılavuzu' };

  /* ---------- pdf.js tembel yükleme ---------- */
  let yukP = null;
  const script = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error(src + ' yüklenemedi')); document.head.appendChild(s); });
  function pdfjs() {
    if (yukP) return yukP;
    yukP = script('js/vendor/pdf.min.js').then(async () => {
      const L = window.pdfjsLib;
      if (location.protocol === 'file:') await script('js/vendor/pdf.worker.min.js'); // file:// içinde Worker açılamaz → aynı iş parçacığında çalışır
      else L.GlobalWorkerOptions.workerSrc = 'js/vendor/pdf.worker.min.js';
      return L;
    });
    return yukP;
  }

  /* ---------- yerel PDF deposu (IndexedDB) ---------- */
  const db = () => new Promise((ok, no) => { const r = indexedDB.open('ing-kitap', 1); r.onupgradeneeded = () => r.result.createObjectStore('pdf'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const dbIs = (mod, f) => db().then(d => new Promise((ok, no) => { const t = d.transaction('pdf', mod), q = f(t.objectStore('pdf')); t.oncomplete = () => ok(q && q.result); t.onerror = () => no(t.error); }));
  const yerelAl = k => dbIs('readonly', s => s.get(k));
  const yerelYaz = (k, v) => dbIs('readwrite', s => s.put(v, k));
  const yerelSil = k => dbIs('readwrite', s => s.delete(k));

  const anahtar = (s, tur) => s + '-' + (tur || 'dk');
  const resmi = (s, tur) => { const K = window.KITAP && KITAP[s]; return K && K.url && K.url[tur || 'dk'] || null; };
  const belgeler = {};
  async function belge(s, tur) {
    const k = anahtar(s, tur); if (belgeler[k]) return belgeler[k];
    const L = await pdfjs(), yer = await yerelAl(k).catch(() => null);
    let src;
    if (yer && yer.blob) src = { data: new Uint8Array(await yer.blob.arrayBuffer()) };
    else if (resmi(s, tur)) src = { url: resmi(s, tur), disableAutoFetch: true, disableStream: true, rangeChunkSize: 262144 };
    else return null;
    belgeler[k] = L.getDocument(src).promise.catch(e => { delete belgeler[k]; throw e; });
    return belgeler[k];
  }
  const varMi = async (s, tur) => !!resmi(s, tur) || !!(await yerelAl(anahtar(s, tur)).catch(() => null));

  /* sayfayı tuvale çiz: kutuya sığdır (genişlik ya da tüm sayfa) */
  async function ciz(tuval, s, tur, no, mod) {
    const d = await belge(s, tur); if (!d) throw new Error('PDF yok');
    no = Math.max(1, Math.min(d.numPages, no | 0));
    const p = await d.getPage(no), kutu = tuval.parentElement, v1 = p.getViewport({ scale: 1 });
    const gW = kutu.clientWidth - 8, gH = kutu.clientHeight - 8;
    const olcek = (mod === 'genislik' ? gW / v1.width : Math.min(gW / v1.width, gH / v1.height)) * (tuval._yak || 1);
    const dpr = Math.min(2, window.devicePixelRatio || 1), v = p.getViewport({ scale: olcek * dpr });
    tuval.width = v.width; tuval.height = v.height; tuval.style.width = (v.width / dpr) + 'px'; tuval.style.height = (v.height / dpr) + 'px';
    if (tuval._gorev) { try { tuval._gorev.cancel(); } catch (e) { } }
    tuval._gorev = p.render({ canvasContext: tuval.getContext('2d'), viewport: v });
    await tuval._gorev.promise.catch(e => { if (e && e.name !== 'RenderingCancelledException') throw e; });
    return { no, toplam: d.numPages };
  }

  /* ---------- PDF seçme (4, 7, 8 ya da kendi kitabı) ---------- */
  function dosyaSec(s, tur) {
    return new Promise(ok => {
      const i = document.createElement('input'); i.type = 'file'; i.accept = 'application/pdf,.pdf';
      i.onchange = async () => { const f = i.files[0]; if (!f) return ok(false);
        await yerelYaz(anahtar(s, tur), { ad: f.name, boyut: f.size, tarih: Date.now(), blob: f }); delete belgeler[anahtar(s, tur)]; ok(true); };
      i.click();
    });
  }

  /* ---------- tam ekran görüntüleyici (öğretmen) ---------- */
  let G = null; // { s, tur, no, bas, son, mod }
  const basili = (s, tur, no) => tur === 'dk' && window.KITAP && KITAP[s] ? no - KITAP[s].kayma : no;
  async function ac(s, tur, bas, son) {
    tur = tur || 'dk'; kapat();
    G = { s, tur, no: bas || 1, bas, son, mod: 'sayfa' };
    const el = document.createElement('div'); el.className = 'kg-perde'; el.id = 'kg-perde';
    el.innerHTML = `<div class="kg-cubuk"><b>📖 ${s}. sınıf · ${TUR[tur]}</b><span class="kg-bilgi"></span>
      <div class="kg-dug"><button data-kg="once" title="Önceki sayfa (←)">◀</button><span class="kg-no"></span><button data-kg="sonra" title="Sonraki sayfa (→)">▶</button>
      <button data-kg="mod" title="Sayfaya / genişliğe sığdır">↔</button><button data-kg="az" title="Küçült">−</button><button data-kg="cok" title="Büyüt">+</button>
      ${window.KG.tahta ? '<button data-kg="tahta" class="ana" title="Bu sayfayı öğrenci ekranında göster">🖥️ Tahtada göster</button>' : ''}
      <button data-kg="kapat" title="Kapat (Esc)">✕</button></div></div>
      <div class="kg-alan"><canvas></canvas><div class="kg-durum"></div></div>`;
    document.body.appendChild(el);
    el.querySelectorAll('[data-kg]').forEach(b => b.onclick = () => islem(b.dataset.kg));
    document.addEventListener('keydown', tus);
    if (!(await varMi(s, tur))) return bos(el);
    goster();
  }
  function bos(el) {
    el.querySelector('.kg-alan').innerHTML = `<div class="kg-bos"><h2>Kitabın PDF'ini bir kez seçin</h2>
      <p>${G.s}. sınıfın kitabının resmî çevrimiçi adresi yok. Elinizdeki PDF'i seçin; <b>yalnız bu cihazda saklanır</b>, hiçbir yere gönderilmez. Sonra her ders doğru sayfada açılır, internet olmadan da.</p>
      <button class="btn ana" data-kgsec>📂 PDF seç</button></div>`;
    el.querySelector('[data-kgsec]').onclick = async () => { if (await dosyaSec(G.s, G.tur)) { el.querySelector('.kg-alan').innerHTML = '<canvas></canvas><div class="kg-durum"></div>'; goster(); } };
  }
  async function goster() {
    const el = document.getElementById('kg-perde'); if (!el || !G) return; const t = el.querySelector('canvas'), dr = el.querySelector('.kg-durum');
    dr.textContent = 'Sayfa yükleniyor…'; t._yak = G.yak || 1;
    try { const r = await ciz(t, G.s, G.tur, G.no, G.mod); G.no = r.no; G.toplam = r.toplam; dr.textContent = '';
      el.querySelector('.kg-no').textContent = `s. ${basili(G.s, G.tur, G.no)}`;
      el.querySelector('.kg-bilgi').textContent = G.bas ? `Bu ders: s. ${basili(G.s, G.tur, G.bas)}${G.son > G.bas ? '–' + basili(G.s, G.tur, G.son) : ''}` : '';
    } catch (e) { dr.innerHTML = `Kitap açılamadı (${esc(e.message)}). İnternet bağlantısını kontrol edin${resmi(G.s, G.tur) ? '' : ' ya da PDF\'i yeniden seçin'}.`; }
  }
  function islem(x) {
    if (!G) return;
    if (x === 'once' && G.no > 1) { G.no--; goster(); }
    if (x === 'sonra' && (!G.toplam || G.no < G.toplam)) { G.no++; goster(); }
    if (x === 'mod') { G.mod = G.mod === 'sayfa' ? 'genislik' : 'sayfa'; G.yak = 1; goster(); }
    if (x === 'cok') { G.yak = Math.min(3, (G.yak || 1) * 1.25); goster(); }
    if (x === 'az') { G.yak = Math.max(0.5, (G.yak || 1) / 1.25); goster(); }
    if (x === 'tahta' && window.KG.tahta) window.KG.tahta(G.s, G.tur, G.no);
    if (x === 'kapat') kapat();
  }
  const tus = e => { if (!G) return; if (e.key === 'Escape') kapat(); if (e.key === 'ArrowRight') islem('sonra'); if (e.key === 'ArrowLeft') islem('once'); };
  function kapat() { const el = document.getElementById('kg-perde'); if (el) el.remove(); G = null; document.removeEventListener('keydown', tus); }

  /* [data-kitapac="s|tur|bas|son"] olan her düğme görüntüleyiciyi açar */
  document.addEventListener('click', e => { const b = e.target.closest('[data-kitapac]'); if (!b) return; e.preventDefault();
    const [s, tur, bas, son] = b.dataset.kitapac.split('|'); ac(+s, tur, +bas, +son); });

  window.addEventListener('hashchange', () => { if (!location.hash.startsWith('#ders/')) window.KG.tahta = null; kapat(); });
  window.KG = { ac, kapat, ciz, belge, varMi, dosyaSec, yerelAl, yerelSil, resmi, anahtar, tahta: null };
})();
