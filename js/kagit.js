/* ÇALIŞMA KÂĞITLARI — "öğretmen kitabı" düzeni.
   Her kâğıt TAM SAYFA (A4) bir öğrenci sayfası + arkasından AYNI SAYFANIN kırmızı kalemle çözülmüş öğretmen kopyası.
   Cevaplar kâğıdın içinde, yazılacağı yerde durur (.cvp / .dogru, data-s = soru no):
     öğrenci sayfası → gizli; öğretmen sayfası (.ogretmen) → kırmızı el yazısı; tahtada çöz → dokunulan sorunun cevabı belirir (.acik).
   İçerik ünitenin elle hazırlanmış kelime/cümle/sohbetinden üretilir; tohum sabit → önizleme = baskı = tahta. */
(function () {
  const O = ORTAK, esc = O.esc;
  const cvp = (n, t) => `<span class="cvp" data-s="${n}">${esc(t)}</span>`;
  const sec = (n, l, dogru) => l.map((x, j) => `<span class="sec-k ${x === dogru ? 'dogru' : ''}" ${x === dogru ? `data-s="${n}"` : ''}>${'abcd'[j]}) ${esc(x)}</span>`).join(' ');
  const soru = (n, ic, sinif) => `<li class="soru ${sinif || ''}" data-soru="${n}">${ic}</li>`;
  const ust = (s, un, u, ad) => `<header class="a4-ust"><div><b>English · ${s}. Sınıf</b> — Unit ${u + 1}: ${esc(un.ad)}</div><div class="ad-satir">Name: ______________ &nbsp;Class: _____ &nbsp;Date: ________</div></header>
    <div class="kagit-bant"><span>${ARKADAS[s] ? ARKADAS[s].simge : '⭐'}</span><b>${esc(ad)}</b></div>`;
  const alt = '<footer class="a4-alt">✦ Claude · ünitenin kendi içeriğinden hazırlanmış özgün çalışma kâğıdı · Öğretmenler Odası · English</footer>';
  // öğrenci sayfası + aynı sayfanın öğretmen (kırmızı kalem) kopyası
  const cift = (ic, s, un, u, ad, tur) => `<section class="a4 tam" data-kagit="${tur}">${ust(s, un, u, ad)}<div class="kagit-govde">${ic}</div>${alt}</section>
    <section class="a4 tam cevap ogretmen" data-kagit="${tur}">${ust(s, un, u, ad)}<div class="ogretmen-not">✎ Öğretmen kopyası · cevaplar kırmızı</div><div class="kagit-govde">${ic}</div>${alt}</section>`;
  const kelimeTek = k => /^[a-z]{3,12}$/i.test(k.en);

  /* ---------- 1) Etkinlik kâğıdı ---------- */
  function etkinlik(s, u, t) {
    const un = O.unite(s, u), ks = un.kelimeler; let n = 0;
    const es = ks.slice(0, 8), harf = O.karistir(es, t + 1);
    const { g, yer } = OYUN.izgaraUret(ks.map(k => k.en), 10, t + 3);
    const yaz = O.karistir(ks.filter(kelimeTek), t + 5).slice(0, 4);
    const cs = un.cumle.o.slice(1, 4).map((c, i) => ({ c, p: O.karistir(c.split(' '), t + c.length + i) }));
    const sh = un.sohbet.slice(0, 3);
    const N = g.length;
    const cizgi = yer.map(p => { n; const x1 = p.x + .5, y1 = p.y + .5, x2 = p.x + p.dx * (p.w.length - 1) + .5, y2 = p.y + p.dy * (p.w.length - 1) + .5; return `<line class="cvp-cizgi" pathLength="1" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`; });
    let ic = `<div class="blok"><h3>1. Match the pictures and the words. Write the letters.</h3>
      <ol class="k-esle">${es.map(k => soru(++n, `<span class="emo">${k.e}</span><span class="kutu">${cvp(n, 'abcdefgh'[harf.indexOf(k)])}</span>`)).join('')}</ol>
      <p class="k-banka">${harf.map((k, j) => `<b>${'abcdefgh'[j]})</b> ${esc(k.en)}`).join(' &nbsp; ')}</p></div>`;
    const avNo = ++n;
    ic += `<div class="blok iki"><div class="soru" data-soru="${avNo}"><h3>2. Find the words.</h3><div class="k-av"><div class="av-kap"><table class="av-tablo">${g.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>
        <svg class="av-cizgi" viewBox="0 0 ${N} ${N}" preserveAspectRatio="none" data-s="${avNo}">${cizgi.join('')}</svg></div>
        <ul>${yer.map(p => { const k = ks.find(x => x.en.toUpperCase().replace(/[^A-Z]/g, '') === p.w); return `<li>${k ? k.e : ''} ${esc(k ? k.en : p.w.toLowerCase())}</li>`; }).join('')}</ul></div></div>
      <div><h3>3. Look and write.</h3><ol class="k-yaz">${yaz.map(k => soru(++n, `<span class="emo">${k.e}</span><span class="ycz">${cvp(n, k.en)}</span>`)).join('')}</ol></div></div>`;
    ic += `<div class="blok"><h3>4. Put the words in order.</h3><ol class="k-sira">${cs.map(x => soru(++n, `<span class="karisik">${x.p.map(esc).join(' / ')}</span><span class="ycz">${cvp(n, x.c)}</span>`)).join('')}</ol></div>`;
    ic += `<div class="blok"><h3>5. Chat with ${esc(ARKADAS[s].ad)} ${ARKADAS[s].simge}. Circle the best answer.</h3><ol class="k-sohbet">${sh.map((x, i) => soru(++n, `<b>${esc(ARKADAS[s].ad)}:</b> ${esc(x[0])}<br>${sec(n, O.karistir([x[1], x[2], x[3]], t + x[0].length + i), x[1])}`)).join('')}</ol></div>`;
    ic += `<div class="blok"><h3>6. Write about you. Use: <i>${esc(un.cumle.k)}</i></h3><ol class="k-serbest">${[0, 1].map(i => soru(++n, `<span class="ycz">${cvp(n, 'Örnek: ' + (un.cumle.o[i] || ''))}</span>`)).join('')}</ol></div>`;
    return cift(ic, s, un, u, 'Activity sheet', 'etkinlik');
  }

  /* ---------- 2) Kelime ve cümle çalışması ---------- */
  const kac = x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  function kelimeCumle(s, u, t) {
    const un = O.unite(s, u), ks = un.kelimeler, ark = ARKADAS[s]; let n = 0, b = 0;
    const bos = [];
    un.cumle.o.forEach(c => { const k = ks.filter(x => new RegExp('\\b' + kac(x.en) + '\\b', 'i').test(c)).sort((a, z) => z.en.length - a.en.length)[0];
      if (k && !bos.some(x => x.k === k)) { const m = c.match(new RegExp('\\b' + kac(k.en) + '\\b', 'i')); bos.push({ c, k, on: c.slice(0, m.index), son: c.slice(m.index + m[0].length), ger: m[0] }); } });
    const banka = O.karistir(bos.map(x => x.k.en).concat(O.sec(ks.filter(k => !bos.some(x => x.k === k)).map(k => k.en), 1)), t + 1);
    const sor = un.sohbet.map(x => ({ q: x[0], a: x[1] })), cev = O.karistir(sor, t + 2);
    const kar = O.karistir(ks.filter(kelimeTek), t + 3).slice(0, 6).map((k, i) => { let h = O.karistir(k.en.toLowerCase().split(''), t + 9 + i); if (h.join('') === k.en.toLowerCase()) h = h.reverse(); return { k, h }; });
    let ic = '';
    if (bos.length) ic += `<div class="blok"><h3>${++b}. Fill in the blanks. Use the words in the box.</h3><p class="td-banka">${banka.map(esc).join(' · ')}</p>
      <ol class="k-bos">${bos.map(x => soru(++n, `<span class="emo-k">${x.k.e}</span> ${esc(x.on)}<span class="bosluk">${cvp(n, x.ger)}</span>${esc(x.son)}`)).join('')}</ol></div>`;
    ic += `<div class="blok"><h3>${++b}. Match the questions and the answers. Write the letters.</h3><div class="cik-esle"><ol>${sor.map(x => soru(++n, `<span class="kutu">${cvp(n, 'abcd'[cev.indexOf(x)])}</span> ${esc(ark.ad)}: ${esc(x.q)}`)).join('')}</ol>
      <ol type="a">${cev.map(x => `<li>${esc(x.a)}</li>`).join('')}</ol></div></div>`;
    if (kar.length) ic += `<div class="blok"><h3>${++b}. Unscramble the words.</h3><ol class="k-kar">${kar.map(x => soru(++n, `<span class="emo">${x.k.e}</span> <b>${x.h.join(' ')}</b><span class="ycz">${cvp(n, x.k.en)}</span>`)).join('')}</ol></div>`;
    ic += `<div class="blok"><h3>${++b}. Write two sentences. Use: <i>${esc(un.cumle.k)}</i></h3><ol class="k-serbest">${[0, 1].map(i => soru(++n, `<span class="ycz">${cvp(n, 'Örnek: ' + (un.cumle.o[i + 1] || un.cumle.o[0]))}</span>`)).join('')}</ol></div>`;
    return cift(ic, s, un, u, 'Words & sentences', 'kelime');
  }

  /* ---------- 3) Yazılıya hazırlık ---------- */
  function yazili(s, u, t) {
    const un = O.unite(s, u), ks = un.kelimeler, ark = ARKADAS[s]; let n = 0;
    let ic = `<div class="blok"><h3>A. Vocabulary (V) — Choose the correct word.</h3><ol class="k-sohbet">${O.karistir(ks, t).slice(0, 4).map((k, i) => {
      const l = O.karistir([k.en, ...O.sec(ks.filter(x => x !== k).map(x => x.en), 3)], t + i); return soru(++n, `“${esc(k.tr)}” ${k.e} — ${sec(n, l, k.en)}`); }).join('')}</ol></div>`;
    ic += `<div class="blok"><h3>B. Reading (R) — Complete the dialogues.</h3><ol class="k-sohbet">${un.sohbet.map((x, i) => soru(++n, `<i>${esc(ark.ad)}:</i> ${esc(x[0])}<br><i>You:</i> ________<br>${sec(n, O.karistir([x[1], x[2], x[3]], t + 7 + i), x[1])}`)).join('')}</ol></div>`;
    ic += `<div class="blok"><h3>C. Grammar (G) — Put the words in order.</h3><ol class="k-sira">${un.cumle.o.slice(1, 4).map((c, i) => soru(++n, `<span class="karisik">${O.karistir(c.split(' '), t + 13 + i).map(esc).join(' / ')}</span><span class="ycz">${cvp(n, c)}</span>`)).join('')}</ol></div>`;
    ic += `<div class="blok"><h3>D. Writing (W) — Write 4–5 sentences to ${esc(ark.ad)} about ${esc(un.ad.toLowerCase())}. Use: <i>${esc(un.cumle.k)}</i></h3><ol class="k-serbest">${[0, 1, 2].map(i => soru(++n, `<span class="ycz">${cvp(n, i === 0 ? 'Puanlama: içerik 4 · kalıp 3 · kelime 2 · yazım 1 = 10' : 'Örnek: ' + (un.cumle.o[i - 1] || ''))}</span>`)).join('')}</ol></div>`;
    return cift(ic, s, un, u, 'Exam practice', 'yazili');
  }

  /* ---------- 4) Tema sonu değerlendirme (öğrenci + kırmızı kopya + rubrik sayfası) ---------- */
  function tema(s, u) {
    const T = DEGERLENDIRME.kur(s, u), un = T.un; let n = 0;
    let ic = `<div class="blok"><h3>1. Listen and circle. 🎧</h3><ol class="td-dinle">${T.dinleme.map(x => soru(++n, x.sec.map((k, j) => `<span class="${j === x.d ? 'dogru' : ''}" ${j === x.d ? `data-s="${n}"` : ''}>${'abcd'[j]}) <i>${k.e}</i></span>`).join(''))).join('')}</ol></div>`;
    ic += `<div class="blok"><h3>2. Read and circle the best answer. 📖</h3><ol class="k-sohbet">${T.okuma.map(x => soru(++n, `<b>${esc(ARKADAS[s].ad)}:</b> ${esc(x.q)}<br>${sec(n, x.sec, x.sec[x.d])}`)).join('')}</ol></div>`;
    ic += s <= 4 ? `<div class="blok"><h3>3. Look and write. ✍️</h3><p class="td-banka">${O.karistir(T.yazmaK.map(k => k.en), s + u).map(esc).join(' · ')}</p><ol class="k-yaz">${T.yazmaK.map(k => soru(++n, `<span class="emo">${k.e}</span><span class="ycz">${cvp(n, k.en)}</span>`)).join('')}</ol></div>`
      : `<div class="blok"><h3>3. Write 3–5 sentences about you. ✍️ <small>Use: <i>${esc(un.cumle.k)}</i></small></h3><ol class="k-serbest">${[0, 1, 2].map(i => soru(++n, `<span class="ycz">${cvp(n, i === 0 ? 'Rubrik: görev · kalıp-kelime · yazım (0–3)' : 'Örnek: ' + (un.cumle.o[i - 1] || ''))}</span>`)).join('')}</ol></div>`;
    ic += `<div class="blok"><h3>4. Speaking 🗣️ — your teacher will talk to you.</h3><ol class="k-serbest">${un.sohbet.map(x => soru(++n, `${esc(x[0])} <span class="cvp-ic">${cvp(n, '→ ' + x[1])}</span>`)).join('')}</ol></div>`;
    return cift(ic, s, un, u, 'Unit assessment', 'tema') + DEGERLENDIRME.anahtar(s, u).replace('<section class="a4 tema-d">', '<section class="a4 tema-d cevap">');
  }

  /* ---------- TAHTADA ÇÖZ: dokunulan sorunun cevabı kırmızı kalemle belirir ---------- */
  let Z = null; // { sayfalar: [html], i, acik: Set }
  function coz(html, baslik) {
    const d = document.createElement('div'); d.innerHTML = html;
    const sayfalar = [...d.children].filter(x => x.matches('section.a4.tam:not(.cevap)')).map(x => x.outerHTML); if (!sayfalar.length) return;
    kapat(); Z = { sayfalar, i: 0, acik: new Set(), mod: 'sayfa', odak: O.ayar('cozOdak', true), odakS: null, mesgul: false };
    const el = document.createElement('div'); el.id = 'coz-perde'; el.className = 'coz-perde';
    el.innerHTML = `<div class="coz-cubuk"><b>🖍️ ${esc(baslik || 'Tahtada çöz')}</b><span class="coz-ipucu">Bir soruya dokunun: cevabı kâğıdın üstünde belirir.</span>
      <div class="coz-dug"><button data-z="once" title="Önceki sayfa">◀</button><span class="coz-no"></span><button data-z="sonra" title="Sonraki sayfa">▶</button>
      <button data-z="geri" title="Son cevabı gizle">↶</button><button data-z="ileri" class="ana" title="Sıradaki cevap (Boşluk)">Sonraki cevap ▶</button>
      <button data-z="hepsi">Tümü</button><button data-z="sil">Temizle</button><button data-z="odak" class="odak-dug" title="Soru büyüyerek öne gelsin">🔍 Odak</button><button data-z="mod" title="Tüm sayfa / genişliğe sığdır">↕↔</button><button data-z="tam" title="Tam ekran (F)">⛶</button><button data-z="kapat" title="Kapat (Esc)">✕</button></div></div><div class="coz-alan"><div class="coz-olcek"></div></div>`;
    document.body.appendChild(el);
    el.querySelectorAll('[data-z]').forEach(b => b.onclick = () => islem(b.dataset.z));
    el.querySelector('.coz-alan').onclick = e => { if (Z.odakS) return odakKapat(); const q = e.target.closest('[data-soru]'); if (!q) return; const s = q.dataset.soru;
      if (Z.acik.has(s)) { Z.acik.delete(s); uygula(); } else odakAc(s); };
    dugmeGuncelle();
    document.addEventListener('keydown', tus); window.addEventListener('resize', sigdir); ciz(); tamEkran(true);
  }
  // tarayıcı tam ekranı: menüler ve adres çubuğu gizlenir, kâğıt ekranı doldurur (tahtada)
  function tamEkran(ac) { const el = document.getElementById('coz-perde'); try {
    if (ac && el && !document.fullscreenElement && el.requestFullscreen) el.requestFullscreen().then(() => setTimeout(sigdir, 120)).catch(() => { });
    else if (!ac && document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => { }); } catch (e) { } }
  const el_alan = () => document.querySelector('#coz-perde .coz-alan');
  const sorular = () => [...document.querySelectorAll('#coz-perde .coz-olcek [data-soru]')].map(x => x.dataset.soru);
  function ciz() { odakSil(); const el = document.getElementById('coz-perde'); el.querySelector('.coz-olcek').innerHTML = Z.sayfalar[Z.i]; el.querySelector('.coz-no').textContent = `${Z.i + 1}/${Z.sayfalar.length}`; Z.acik = new Set(); uygula(); sigdir(); }
  function uygula() { const k = document.querySelector('#coz-perde .coz-olcek'); if (!k) return;
    k.querySelectorAll('[data-s]').forEach(x => x.classList.toggle('acik', Z.acik.has(x.dataset.s)));
    k.querySelectorAll('[data-soru]').forEach(x => x.classList.toggle('cozuldu', Z.acik.has(x.dataset.soru))); }
  // kâğıdı alana sığdır: 'sayfa' = tüm sayfa ekranda, 'genislik' = genişliği doldur (kaydırılır). Kap, ölçeklenmiş boyutu alır → kesilme olmaz.
  function sigdir() { const el = document.getElementById('coz-perde'); if (!el || !Z) return; const a = el.querySelector('.coz-alan'), o = el.querySelector('.coz-olcek'), s = o.firstElementChild; if (!s) return;
    s.style.transform = 'none'; const w = s.offsetWidth, h = s.offsetHeight, kw = (a.clientWidth - 24) / w, k = Z.mod === 'genislik' ? kw : Math.min(kw, (a.clientHeight - 16) / h);
    s.style.transformOrigin = '0 0'; s.style.transform = `scale(${k})`; o.style.width = w * k + 'px'; o.style.height = h * k + 'px'; a.classList.toggle('kaydir', Z.mod === 'genislik'); }
  function islem(x) {
    if (!Z) return; const l = sorular();
    if (x === 'ileri') { if (Z.mesgul) return; if (Z.odakS) return odakKapat().then(() => islem('ileri'));
      const s = l.find(q => !Z.acik.has(q)); if (s) return odakAc(s); if (Z.i < Z.sayfalar.length - 1) { Z.i++; return ciz(); } }
    if (x === 'odak') { Z.odak = !Z.odak; O.ayarYaz('cozOdak', Z.odak); return dugmeGuncelle(); }
    if (Z.odakS && x !== 'kapat') { odakSil(); }
    if (x === 'geri') { const s = [...l].reverse().find(q => Z.acik.has(q)); if (s) Z.acik.delete(s); }
    if (x === 'hepsi') l.forEach(q => Z.acik.add(q));
    if (x === 'sil') Z.acik.clear();
    if (x === 'once' && Z.i > 0) { Z.i--; return ciz(); }
    if (x === 'sonra' && Z.i < Z.sayfalar.length - 1) { Z.i++; return ciz(); }
    if (x === 'kapat') return kapat();
    if (x === 'tam') return tamEkran(!document.fullscreenElement);
    if (x === 'mod') { Z.mod = Z.mod === 'genislik' ? 'sayfa' : 'genislik'; el_alan().scrollTop = 0; return sigdir(); }
    uygula();
  }
  const tus = e => { if (!Z) return; if (e.key === 'Escape') { if (Z.odakS) { e.preventDefault(); return odakKapat(); } kapat(); } else if (e.key === ' ' || e.key === 'ArrowDown') { e.preventDefault(); islem('ileri'); } else if (e.key === 'ArrowUp' || e.key === 'Backspace') islem('geri'); else if (e.key === 'ArrowRight') islem('sonra'); else if (e.key === 'f' || e.key === 'F') islem('tam'); else if (e.key === 'ArrowLeft') islem('once'); };
  /* ---------- ODAK: soru büyüyerek öne gelir, cevap kırmızı kalemle yazılır, yerine döner ---------- */
  const azHareket = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const bekle = ms => new Promise(r => setTimeout(r, ms));
  function dugmeGuncelle() { const b = document.querySelector('#coz-perde .odak-dug'); if (b) { b.classList.toggle('acik', !!Z.odak); b.textContent = Z.odak ? '🔍 Odak: açık' : '🔍 Odak: kapalı'; } }
  function konum(q, w) { const r = q.getBoundingClientRect(); return { x: r.left, y: r.top, k: r.width / w }; }
  async function odakAc(s) {
    const q = document.querySelector(`#coz-perde .coz-olcek [data-soru="${s}"]`); if (!q) return;
    if (!Z.odak) { Z.acik.add(s); return uygula(); }
    Z.mesgul = true; Z.odakS = s;
    const perde = document.getElementById('coz-perde'), w = q.offsetWidth, h = q.offsetHeight, bas = konum(q, w);
    const kat = document.createElement('div'); kat.className = 'odak-kat'; perde.appendChild(kat);
    const kap = document.createElement('section'); kap.className = 'a4 tam odak-kap';
    const ebeveyn = q.parentElement.cloneNode(false); if (ebeveyn.tagName === 'OL') ebeveyn.start = [...q.parentElement.children].indexOf(q) + 1;
    const kopya = q.cloneNode(true); kopya.querySelectorAll('[data-s]').forEach(x => x.classList.remove('acik')); ebeveyn.appendChild(kopya); kap.appendChild(ebeveyn);
    kap.style.width = w + 'px'; perde.appendChild(kap); q.classList.add('odakta'); kat.onclick = kap.onclick = () => odakKapat();
    const k = Math.min(innerWidth * 0.86 / w, innerHeight * 0.6 / Math.max(h, 1), 4.2), hedef = { x: (innerWidth - w * k) / 2, y: (innerHeight - kap.offsetHeight * k) / 2 + 24, k };
    const tr = p => `translate(${p.x}px, ${p.y}px) scale(${p.k})`;
    Z.odakEl = { kap, kat, q, bas, hedef, tr };
    if (azHareket()) { kap.style.transform = tr(hedef); kat.style.opacity = 1; }
    else { kap.animate([{ transform: tr(bas) }, { transform: tr(hedef) }], { duration: 480, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' }); kat.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, fill: 'forwards' }); await bekle(520); }
    kap.style.transform = tr(hedef);
    kopya.querySelectorAll(`[data-s="${s}"]`).forEach(x => x.classList.add('acik', 'yaz'));
    await bekle(azHareket() ? 0 : 900); Z.mesgul = false;
  }
  async function odakKapat() {
    const o = Z.odakEl; if (!o || Z.mesgul) return; Z.mesgul = true; const s = Z.odakS, son = konum(o.q, o.q.offsetWidth);
    if (!azHareket()) { o.kap.animate([{ transform: o.tr(o.hedef) }, { transform: o.tr(son) }], { duration: 420, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' }); o.kat.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 380, fill: 'forwards' }); await bekle(430); }
    Z.acik.add(s); uygula(); odakSil(); Z.mesgul = false;
  }
  function odakSil() { const o = Z && Z.odakEl; if (!o) return; o.q.classList.remove('odakta'); o.kap.remove(); o.kat.remove(); Z.odakEl = null; Z.odakS = null; }

  function kapat() { const el = document.getElementById('coz-perde'); if (el) { if (document.fullscreenElement === el) tamEkran(false); el.remove(); } Z = null; document.removeEventListener('keydown', tus); window.removeEventListener('resize', sigdir); }
  window.addEventListener('hashchange', kapat);
  document.addEventListener('fullscreenchange', () => setTimeout(sigdir, 120)); // Esc ile tam ekrandan çıkınca ölçek yenilensin

  window.KAGIT = { etkinlik, kelimeCumle, yazili, tema, coz, kapat };
})();
