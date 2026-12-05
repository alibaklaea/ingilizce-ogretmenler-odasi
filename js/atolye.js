/* MATERYAL ATÖLYESİ — ortak öğretmenin raporu 1 (Materyal Hazırlama Atölyesi) ve 5 (materyal türleri).
   Ünitenin kendi kelime/sohbet içeriğinden: çengel bulmaca, çizgi hikâye, grafik (anket) soruları; yapay zekâ çıktısı ya da boş kâğıt.
   Her kâğıt ekranda DÜZENLENEBİLİR (metne tıklayıp yazılır), öğrenci sayfası + cevaplı öğretmen sayfası birlikte basılır, arşive kaydedilir.
   Erişilebilirlik (İngiltere Disleksi Derneği BDA stil rehberi, UDL): disleksi dostu baskı = tırnaksız yazı, büyük punto, 1,5 satır aralığı, krem zemin. */
(function () {
  const O = ORTAK, $ = O.$, esc = O.esc, U = window.UYGULAMA, SAYFA = U.SAYFA, EK = U.EK;
  const TUR = {
    bulmaca: { ikon: '🧩', ad: 'Çengel bulmaca', acik: 'Ünite kelimeleriyle otomatik yerleşen bulmaca; ipucu resim + Türkçe ya da yalnız resim.' },
    hikaye: { ikon: '💬', ad: 'Çizgi hikâye', acik: 'Ünitenin sohbetinden 4 kareli hikâye; konuşma balonları tam, yarı boş ya da tamamen boş.' },
    grafik: { ikon: '📊', ad: 'Grafik soruları', acik: 'Sınıf anketi grafiği + 5 soru (LGS tarzı tablo/grafik okuma), cevap anahtarlı.' },
    bos: { ikon: '📄', ad: 'Boş kâğıt / kendi kâğıdım', acik: 'Başlıklı boş A4; istediğinizi yazın, yapıştırın, düzenleyin.' }
  };
  const ust = (s, un, alt) => `<header class="a4-ust"><div><b>English · ${s}. Sınıf</b> — ${esc(un.ad)} · ${alt}</div><div>Name: ____________ Class: ____ Date: ______</div></header>`;
  const altBilgi = '<footer class="a4-alt">✦ Ünitenin kendi içeriğinden hazırlanmış özgün materyal · Öğretmenler Odası · English</footer>';

  /* ---------- çengel bulmaca ---------- */
  // iki kelimelik ifadeler bulmaca usulüyle bitişik yazılır, ipucunda harf deseni verilir: wake up → WAKEUP (4, 2)
  const harfler = en => en.toLowerCase().replace(/ /g, ''), desen = en => en.trim().split(/\s+/).map(x => x.length).join(', ');
  function bulmacaKur(kelimeler, tohum) { // birkaç farklı sırayla dener, en çok kelime yerleşeni seçer
    let en = null; for (let d = 0; d < 24; d++) { const r = bulmacaDene(kelimeler, tohum + d * 7919); if (r && (!en || r.yer.length > en.yer.length || (r.yer.length === en.yer.length && r.gen * r.yuk < en.gen * en.yuk))) en = r; } return en;
  }
  function bulmacaDene(kelimeler, tohum) {
    const l = O.karistir(kelimeler.filter(k => /^[a-z]+( [a-z]+){0,2}$/i.test(k.en.trim()) && harfler(k.en).length >= 3 && harfler(k.en).length <= 13), tohum).slice(0, 12).sort((a, b) => harfler(b.en).length - harfler(a.en).length);
    const H = new Map(), key = (x, y) => x + ',' + y, yer = [];
    const uygun = (w, x, y, d) => { let kesis = 0;
      for (let i = -1; i <= w.length; i++) { const cx = x + (d ? 0 : i), cy = y + (d ? i : 0), c = H.get(key(cx, cy));
        if (i < 0 || i === w.length) { if (c) return -1; continue; }
        if (c) { if (c !== w[i]) return -1; kesis++; continue; }
        const n1 = H.get(d ? key(cx - 1, cy) : key(cx, cy - 1)), n2 = H.get(d ? key(cx + 1, cy) : key(cx, cy + 1)); if (n1 || n2) return -1; }
      return kesis; };
    const koy = (k, x, y, d) => { const w = harfler(k.en); for (let i = 0; i < w.length; i++) H.set(key(x + (d ? 0 : i), y + (d ? i : 0)), w[i]); yer.push({ k, w, x, y, d }); };
    if (!l.length) return null; koy(l[0], 0, 0, 0);
    for (const k of l.slice(1)) { const w = harfler(k.en); let en = null;
      for (const p of yer) for (let i = 0; i < p.w.length; i++) for (let j = 0; j < w.length; j++) { if (p.w[i] !== w[j]) continue;
        const d = p.d ? 0 : 1, x = p.x + (p.d ? 0 : i) - (d ? 0 : j), y = p.y + (p.d ? i : 0) - (d ? j : 0), s = uygun(w, x, y, d);
        if (s > 0 && (!en || s > en.s)) en = { x, y, d, s }; }
      if (en) koy(k, en.x, en.y, en.d); }
    const xs = [...H.keys()].map(k => +k.split(',')[0]), ys = [...H.keys()].map(k => +k.split(',')[1]), x0 = Math.min(...xs), y0 = Math.min(...ys);
    const gen = Math.max(...xs) - x0 + 1, yuk = Math.max(...ys) - y0 + 1;
    yer.forEach(p => { p.x -= x0; p.y -= y0; });
    const basla = [...new Set(yer.map(p => p.y * 100 + p.x))].sort((a, b) => a - b); yer.forEach(p => p.no = basla.indexOf(p.y * 100 + p.x) + 1);
    const izgara = Array.from({ length: yuk }, () => Array(gen).fill(null)); yer.forEach(p => { for (let i = 0; i < p.w.length; i++) izgara[p.y + (p.d ? i : 0)][p.x + (p.d ? 0 : i)] = p.w[i]; });
    return { yer, izgara, gen, yuk };
  }
  function bulmacaHTML(s, un, t, ipucu) {
    const b = bulmacaKur(un.kelimeler, t); if (!b) return '<p>Bu ünitede bulmacaya uygun kelime yok.</p>';
    const no = {}; b.yer.forEach(p => no[p.y + ',' + p.x] = p.no);
    const tablo = cevap => `<table class="at-bulmaca" style="--n:${b.gen}">${b.izgara.map((r, y) => `<tr>${r.map((c, x) => c ? `<td class="dolu">${no[y + ',' + x] ? `<sup>${no[y + ',' + x]}</sup>` : ''}${cevap ? `<span class="kirmizi">${c}</span>` : ''}</td>` : '<td></td>').join('')}</tr>`).join('')}</table>`;
    const ip = p => (ipucu !== 'tr' ? p.k.e + ' ' : '') + (ipucu !== 'emo' ? esc(p.k.tr) : '') + ` (${desen(p.k.en)})`;
    const liste = d => b.yer.filter(p => p.d === d).sort((a, c) => a.no - c.no).map(p => `<li value="${p.no}">${ip(p)}</li>`).join('');
    const ipucuHTML = `<div class="at-ipucu"><div><h3>➡️ Across</h3><ol>${liste(0)}</ol></div><div><h3>⬇️ Down</h3><ol>${liste(1)}</ol></div></div>`;
    return `<section class="a4 tam">${ust(s, un, 'Crossword')}<h3>Look at the clues and complete the crossword.</h3>${tablo(false)}${ipucuHTML}${altBilgi}</section>
      <section class="a4 tam cevap ogretmen">${ust(s, un, 'Crossword — cevap anahtarı')}${tablo(true)}<p class="kirmizi">${b.yer.sort((a, c) => a.no - c.no).map(p => `${p.no}${p.d ? '↓' : '→'} ${p.w}`).join(' · ')}</p>${altBilgi}</section>`;
  }

  /* ---------- çizgi hikâye ---------- */
  function hikayeHTML(s, un, t, kip) {
    const ark = ARKADAS[s], ben = s <= 4 ? '🧒' : '🙋', sahne = O.karistir(un.kelimeler.filter(k => k.e), t).map(k => k.e);
    const kare = (tr, i, cevapli) => { const a = kip === 'bos' && !cevapli ? '' : esc(tr[0]), b = (kip === 'yari' || kip === 'bos') && !cevapli ? '' : esc(tr[1]);
      return `<div class="at-kare"><span class="at-no">${i + 1}</span><span class="at-sahne">${sahne[i % sahne.length] || ''}</span>
        <div class="at-balon sol ${a ? '' : 'yaz'}">${a || '&nbsp;'}</div><div class="at-balon sag ${b ? '' : 'yaz'} ${cevapli && kip !== 'tam' ? 'kirmizi' : ''}">${b || '&nbsp;'}</div>
        <div class="at-kisiler"><span>${ark.simge}<small>${esc(ark.ad)}</small></span><span>${ben}<small>You</small></span></div></div>`; };
    const sor = un.sohbet.slice(0, 4), yon = kip === 'tam' ? 'Read the comic. Act it out with a friend.' : kip === 'yari' ? `Read what ${ark.ad} says. Write your answers in the speech bubbles.` : 'Write a new conversation in the speech bubbles. Use the words of the unit.';
    return `<section class="a4 tam">${ust(s, un, 'Comic')}<h3>${esc(yon)}</h3><div class="at-hikaye">${sor.map((tr, i) => kare(tr, i, false)).join('')}</div>
      <p class="at-kelime">Word box: ${un.kelimeler.slice(0, 10).map(k => esc(k.en)).join(' · ')}</p>${altBilgi}</section>
      ${kip === 'tam' ? '' : `<section class="a4 tam cevap ogretmen">${ust(s, un, 'Comic — örnek cevaplar')}<div class="at-hikaye">${sor.map((tr, i) => kare(tr, i, true)).join('')}</div>${kip === 'bos' ? '<p class="kirmizi">Bu sürümde öğrenciler kendi diyaloglarını yazar; yukarıdaki diyalog örnektir.</p>' : ''}${altBilgi}</section>`}`;
  }

  /* ---------- grafik (anket) soruları ---------- */
  // anket yalnız AD olan kelimelerden kurulur; ünitede yeterli ad yoksa konulu hazır anket (yemek, hayvan, spor, ders)
  const ANKET = [['What is your favourite food?', '🍎 apple|🍌 banana|🍕 pizza|🥪 sandwich|🍰 cake'], ['What is your favourite animal?', '🐶 dog|🐱 cat|🐴 horse|🐄 cow|🐑 sheep'],
    ['What is your favourite sport?', '⚽ football|🏀 basketball|🏐 volleyball|🎾 tennis|🏊 swimming'], ['What is your favourite school subject?', '➗ maths|🔬 science|🎨 art|🎵 music|🌍 English']];
  function grafikVeri(un, t) {
    const ad = window.SINAVM && SINAVM.SOMUT ? un.kelimeler.filter(k => k.e && SINAVM.SOMUT.has(k.en.toLowerCase())) : [];
    let l, baslik;
    if (ad.length >= 4) { l = O.karistir(ad, t).slice(0, 5); baslik = 'Which one do you like most?'; }
    else { const a = ANKET[t % ANKET.length]; baslik = a[0]; l = a[1].split('|').map(x => { const [e, ...w] = x.split(' '); return { e, en: w.join(' '), tr: '' }; }); }
    const say = O.karistir([2, 3, 4, 5, 6, 7, 8, 9], t + 7).slice(0, l.length), v = l.map((k, i) => ({ k, n: say[i] })); v.baslik = baslik; return v;
  }
  function grafikSVG(v, kirmizi) {
    const G = 520, Y = 260, m = 9, bw = 64, ara = (G - 60) / v.length;
    return `<svg class="at-grafik" viewBox="0 0 ${G} ${Y + 70}" role="img" aria-label="Survey bar chart">
      ${Array.from({ length: m + 1 }, (_, i) => `<line x1="40" x2="${G - 10}" y1="${Y - i * Y / m / 1.08}" y2="${Y - i * Y / m / 1.08}" stroke="#d6dbe3" stroke-width="1"/><text x="30" y="${Y - i * Y / m / 1.08 + 4}" font-size="12" text-anchor="end">${i}</text>`).join('')}
      ${v.map((d, i) => { const x = 50 + i * ara + (ara - bw) / 2, h = d.n * Y / m / 1.08; return `<rect x="${x}" y="${Y - h}" width="${bw}" height="${h}" rx="4" fill="${['#2563eb', '#16a34a', '#f59e0b', '#9333ea', '#0891b2'][i]}"/>
        ${kirmizi ? `<text x="${x + bw / 2}" y="${Y - h - 6}" font-size="15" text-anchor="middle" fill="#c00000" font-weight="700">${d.n}</text>` : ''}
        <text x="${x + bw / 2}" y="${Y + 26}" font-size="22" text-anchor="middle">${d.k.e}</text><text x="${x + bw / 2}" y="${Y + 48}" font-size="13" text-anchor="middle">${esc(d.k.en)}</text>`; }).join('')}
      <text x="12" y="${Y / 2}" font-size="12" transform="rotate(-90 12 ${Y / 2})" text-anchor="middle">students</text></svg>`;
  }
  function grafikSorular(v, t) {
    const sir = v.slice().sort((a, b) => b.n - a.n), top = v.reduce((a, d) => a + d.n, 0), har = 'ABCD', S = [];
    const sec = (dogru, digerleri, k) => { const l = O.karistir([dogru].concat(digerleri.slice(0, 3)), t + k); return { l, c: har[l.indexOf(dogru)] }; };
    let q = sec(sir[0].k.en, sir.slice(1).map(d => d.k.en), 1); S.push({ s: 'Which one is the most popular in the class?', ...q });
    const x = v[(t >> 1) % v.length]; q = sec(String(x.n), [x.n + 1, x.n - 1, x.n + 2].map(String), 2); S.push({ s: `How many students chose “${x.k.en}”?`, ...q });
    q = sec(String(top), [top + 2, top - 3, top + 5].map(String), 3); S.push({ s: 'How many students answered the survey in total?', ...q });
    const a = sir[1], b = sir[sir.length - 1], c = sir[2] || sir[1];
    const dogru = `More students chose “${a.k.en}” than “${b.k.en}”.`, yanlis = [`“${b.k.en}” is the most popular.`, `Nobody chose “${c.k.en}”.`, `The same number of students chose “${sir[0].k.en}” and “${b.k.en}”.`];
    q = sec(dogru, yanlis, 4); S.push({ s: 'Which of the following is TRUE according to the chart?', ...q });
    const fark = sir[0].n - b.n; q = sec(String(fark), [fark + 1, fark + 2, fark > 1 ? fark - 1 : fark + 3].map(String), 5);
    S.push({ s: `How many more students chose “${sir[0].k.en}” than “${b.k.en}”?`, ...q });
    return S;
  }
  function grafikHTML(s, un, t) {
    const v = grafikVeri(un, t); if (v.length < 4) return '<p>Bu ünitede grafik için yeterli resimli kelime yok.</p>';
    const S = grafikSorular(v, t), soru = (k) => `<ol class="at-sorular">${S.map(x => `<li><p>${esc(x.s)}</p><div class="at-sec">${x.l.map((o, j) => `<span class="${k && 'ABCD'[j] === x.c ? 'kirmizi dogru-k' : ''}">${'ABCD'[j]}) ${esc(o)}</span>`).join('')}</div></li>`).join('')}</ol>`;
    return `<section class="a4 tam">${ust(s, un, 'Class survey')}<h3>Our class did a survey: “${esc(v.baslik)}” Look at the chart and answer the questions.</h3>${grafikSVG(v)}${soru(false)}${altBilgi}</section>
      <section class="a4 tam cevap ogretmen">${ust(s, un, 'Class survey — cevap anahtarı')}${grafikSVG(v, true)}${soru(true)}<p class="kirmizi">${S.map((x, i) => `${i + 1}) ${x.c}`).join(' · ')}</p>${altBilgi}</section>`;
  }
  const bosHTML = (s, un) => `<section class="a4 tam">${ust(s, un, 'Worksheet')}<h3>Title — buraya tıklayıp yazın</h3><p>Yönergeyi ve soruları yazın ya da başka bir yerden yapıştırın.</p><ol><li>&nbsp;</li><li>&nbsp;</li><li>&nbsp;</li></ol>${altBilgi}</section>
    <section class="a4 tam cevap ogretmen">${ust(s, un, 'Cevap anahtarı')}<ol class="kirmizi"><li>&nbsp;</li></ol>${altBilgi}</section>`;

  /* ---------- güvenli kayıt (yalnız biçim; betik/olay/iframe atılır) ---------- */
  function temizle(html) {
    const d = new DOMParser().parseFromString('<div>' + html + '</div>', 'text/html');
    d.querySelectorAll('script,iframe,object,embed,link,meta,style,form,input,button').forEach(x => x.remove());
    d.querySelectorAll('*').forEach(x => [...x.attributes].forEach(a => { const v = a.value.replace(/[\u0000- ]|&#\d+;?|&#x[0-9a-f]+;?/gi, '');
      const urlAlani = /^(href|src|xlink:href|action|formaction|srcset|poster|background)$/i.test(a.name);
      if (/^on/i.test(a.name) || /(java|vb)script:/i.test(v) || a.name === 'contenteditable' || (urlAlani && v && !/^(https?:|mailto:|data:image\/(png|jpe?g|gif|webp);|#)/i.test(v))) x.removeAttribute(a.name); }));
    return d.body.firstChild.innerHTML;
  }

  /* ---------- sayfa ---------- */
  let D = { tur: 'bulmaca', tohum: 1, ipucu: 'ikisi', kip: 'yari', disleksi: false, punto: 0, html: null };
  const uret = (s, u) => { const un = O.unite(s, u), t = s * 1000 + u * 10 + D.tohum;
    return D.tur === 'bulmaca' ? bulmacaHTML(s, un, t, D.ipucu) : D.tur === 'hikaye' ? hikayeHTML(s, un, t, D.kip) : D.tur === 'grafik' ? grafikHTML(s, un, t) : bosHTML(s, un); };
  SAYFA.atolye = () => {
    const S = U.S(), h = O.haftalar(S)[U.HS()], u = D.u != null && D.s === S ? D.u : (h && h.u != null ? h.u : 0); D.s = S; D.u = u;
    if (!D.html) D.html = uret(S, u);
    return `<div class="sayfa-bas"><div><h1>🛠️ Materyal Atölyesi</h1><p class="soluk">Kâğıdı seçin, ayarlayın; sonra kâğıdın üstüne tıklayıp istediğiniz yeri değiştirin. Öğrenci sayfası ve cevaplı öğretmen sayfası birlikte basılır.</p></div></div>
      <div class="at-izgara"><div class="kart-kutu at-panel"><h2>1. Tür</h2><div class="at-turler">${Object.entries(TUR).map(([k, v]) => `<button class="yz-gorev ${k === D.tur ? 'secili' : ''}" data-tur="${k}"><span>${v.ikon}</span><b>${v.ad}</b><small>${v.acik}</small></button>`).join('')}</div>
        <h2>2. Ayarlar</h2><label>Ünite <select data-u>${O.sinif(S).uniteler.map((m, i) => `<option value="${i}" ${i === u ? 'selected' : ''}>${i + 1}. ${esc(m.ad)}</option>`).join('')}</select></label>
        ${D.tur === 'bulmaca' ? `<label>İpucu <select data-ipucu>${[['ikisi', 'Resim + Türkçe'], ['emo', 'Yalnız resim'], ['tr', 'Yalnız Türkçe']].map(([k, a]) => `<option value="${k}" ${k === D.ipucu ? 'selected' : ''}>${a}</option>`).join('')}</select></label>` : ''}
        ${D.tur === 'hikaye' ? `<label>Balonlar <select data-kip>${[['tam', 'Tam (oku ve canlandır)'], ['yari', 'Cevaplar boş (öğrenci yazar)'], ['bos', 'Hepsi boş (kendi diyaloğu)']].map(([k, a]) => `<option value="${k}" ${k === D.kip ? 'selected' : ''}>${a}</option>`).join('')}</select></label>` : ''}
        <label class="cip"><input type="checkbox" data-disleksi ${D.disleksi ? 'checked' : ''}> Disleksi dostu baskı</label>
        <div class="satir"><button class="btn" data-yeni>🔄 Yeni set</button><button class="btn" data-pt="-1">A−</button><button class="btn" data-pt="1">A+</button></div>
        <h2>3. Çıktı</h2><div class="satir"><button class="btn ana" data-bas="hepsi">🖨️ Öğrenci + cevaplı</button><button class="btn" data-bas="ogr">🖨️ Yalnız öğrenci</button><button class="btn" data-kaydet>💾 Arşive kaydet</button></div>
        <p class="soluk yz-kucuk">Yapay zekâ çıktısını düzenlemek için: Asistan → arşivde "🛠️ Atölyede aç". Disleksi dostu baskı İngiltere Disleksi Derneği'nin (BDA) önerilerine göre hazırlanır: tırnaksız yazı tipi, büyük punto, 1,5 satır aralığı, krem zemin.</p></div>
      <div class="at-onizleme"><div id="at-kagit" class="at-kagit ${D.disleksi ? 'disleksi' : ''}" style="--pt:${D.punto}" contenteditable="true" spellcheck="false">${D.html}</div></div></div>`;
  };
  const yenile = () => { D.html = null; U.ciz(); };
  EK.atolye = () => {
    const k = $('#at-kagit'); if (!k) return; k.oninput = () => { D.html = k.innerHTML; };
    document.querySelectorAll('[data-tur]').forEach(b => b.onclick = () => { D.tur = b.dataset.tur; yenile(); });
    $('[data-u]').onchange = e => { D.u = +e.target.value; yenile(); };
    const ip = $('[data-ipucu]'); if (ip) ip.onchange = e => { D.ipucu = e.target.value; yenile(); };
    const kp = $('[data-kip]'); if (kp) kp.onchange = e => { D.kip = e.target.value; yenile(); };
    $('[data-yeni]').onclick = () => { D.tohum++; yenile(); };
    $('[data-disleksi]').onchange = e => { D.disleksi = e.target.checked; k.classList.toggle('disleksi', D.disleksi); };
    document.querySelectorAll('[data-pt]').forEach(b => b.onclick = () => { D.punto = Math.max(-2, Math.min(6, D.punto + +b.dataset.pt)); k.style.setProperty('--pt', D.punto); });
    document.querySelectorAll('[data-bas]').forEach(b => b.onclick = () => { const d = document.createElement('div'); d.innerHTML = temizle(k.innerHTML);
      if (b.dataset.bas === 'ogr') d.querySelectorAll('.cevap').forEach(x => x.remove());
      $('#baski').innerHTML = `<div class="at-kagit ${D.disleksi ? 'disleksi' : ''}" style="--pt:${D.punto}">${d.innerHTML}</div>`; setTimeout(() => print(), 80); });
    $('[data-kaydet]').onclick = () => { const un = O.unite(D.s, D.u);
      YZ.arsivEkle({ id: 'm' + Date.now().toString(36), baslik: TUR[D.tur].ad + ' — ' + un.ad, ikon: TUR[D.tur].ikon, kisa: `${D.s}. sınıf · ${D.u + 1}. ${un.ad}`, html: temizle(k.innerHTML), kim: 'Atölye', tarih: Date.now() }); alert('Arşive kaydedildi (Asistan → Materyal arşivim).'); };
  };
  // arşivden ya da yapay zekâ çıktısından düzenlemeye aç
  function ac(x) { D.tur = 'bos'; D.html = x.html ? temizle(x.html) : YZ.baskiHTML(x.baslik || 'Materyal', x.metin || '', x.kim || 'YZ').replace(/class="a4 yz-a4/g, 'class="a4 tam yz-a4'); location.hash = 'atolye'; U.ciz(); }
  window.ATOLYE = { bulmacaKur, bulmacaHTML, hikayeHTML, grafikHTML, grafikVeri, grafikSorular, grafikSVG, temizle, ac };
})();
