/* EL YAZISI OKUMA — öğrencinin kâğıdının fotoğrafından yazdığı metni çıkarır.
   Öğretmenin bağladığı görsel destekli yapay zekâ (Claude, GPT, Gemini…) metni ÖĞRENCİNİN HATALARIYLA AYNEN yazar:
   emin olmadığı kelimeyi {{tahmin|ikinci tahmin}}, okuyamadığını [[?]] diye işaretler; uydurmaz.
   Ekranda: solda kâğıt (yakınlaştırma, kırmızı kalemle işaretleme), sağda metin — sarı = tahmin, kırmızı = "okuyamadım".
   Öğretmen kâğıda bakarak kelimeye tıklayıp düzeltir; satır numarasına tıklayınca fotoğraf o satıra gider.
   Kayıtlar (fotoğraf + işaretler + metin) yalnız bu cihazda (IndexedDB 'ing-elyazi'). */
(function () {
  const O = ORTAK, $ = O.$, esc = O.esc, U = window.UYGULAMA, SAYFA = U.SAYFA, EK = U.EK;
  const SISTEM = `You are an expert reader of handwriting by children and teenagers (ages 7-18) who are learning English as a foreign language in Türkiye.
Transcribe the HANDWRITTEN text in the image(s) EXACTLY as the student wrote it.
Rules:
- Do NOT correct spelling, grammar, capitalisation or punctuation. Copy the student's mistakes exactly (e.g. "I goed to scool").
- Copy every word LETTER BY LETTER. Even if a word looks like a known English word, write the letters the student actually wrote ("wonderfull" stays "wonderfull", "freind" stays "freind").
- Keep the student's line breaks. Begin EVERY line with [y=NN], NN = approximate vertical position of the top of that line as a percentage of the image height (0-100).
- If there are several images, begin each image with a line: ### PAGE n
- A word you can read but are not sure about (blurred, smudged, overwritten, ambiguous letters): {{best guess|second guess}}. When in doubt, ALWAYS mark it this way; the teacher will check.
- A word you cannot read at all: [[?]] (one [[?]] per unreadable word). NEVER invent or complete text.
- Crossed-out words: ~~word~~
- Transcribe only the student's handwriting; skip printed worksheet text unless told otherwise. Keep handwritten question/answer numbers such as "1)".
- Turkish words written by the student: copy them as they are.
- The task context (if given) may only help you choose between plausible readings; never use it to add words.
- Output ONLY the transcription. As the very last line write: %%NOTE: <one short sentence in Turkish about legibility>`;

  /* ---------- görüntü hazırlama ---------- */
  const resimYukle = dosya => new Promise((ok, hata) => { const r = new FileReader(); r.onload = () => { const i = new Image(); i.onload = () => ok(i); i.onerror = hata; i.src = r.result; }; r.onerror = hata; r.readAsDataURL(dosya); });
  function hazirla(img, { kontrast, adKapat }, enBuyuk = 2000) {
    const k = Math.min(1, enBuyuk / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas');
    c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k); const x = c.getContext('2d'); x.drawImage(img, 0, 0, c.width, c.height);
    if (kontrast) { const d = x.getImageData(0, 0, c.width, c.height), p = d.data; let mn = 255, mx = 0; const g = new Uint8ClampedArray(p.length / 4);
      for (let i = 0, j = 0; i < p.length; i += 4, j++) { g[j] = 0.299 * p[i] + 0.587 * p[i + 1] + 0.114 * p[i + 2]; } const s = Array.from(g).sort((a, b) => a - b); mn = s[Math.floor(s.length * 0.02)]; mx = s[Math.floor(s.length * 0.98)];
      for (let i = 0, j = 0; i < p.length; i += 4, j++) { const v = Math.max(0, Math.min(255, (g[j] - mn) * 255 / Math.max(1, mx - mn))); p[i] = p[i + 1] = p[i + 2] = v; } x.putImageData(d, 0, 0); }
    if (adKapat) { x.fillStyle = '#000'; x.fillRect(0, 0, c.width, Math.round(c.height * (D.adBant || 8) / 100)); }
    return c.toDataURL('image/jpeg', 0.85);
  }

  /* ---------- yanıtı çözümle ---------- */
  function cozumle(ham, yukseklik) { // yukseklik: gönderilen her sayfanın piksel yüksekliği (model yüzde yerine piksel verirse çevirmek için)
    const satirlar = [], notlar = []; let sayfa = 1;
    String(ham || '').split('\n').forEach(s => {
      if (/^\s*%%NOTE:/i.test(s)) { notlar.push(s.replace(/^\s*%%NOTE:\s*/i, '')); return; }
      const sm = s.match(/^\s*#{2,3}\s*PAGE\s*(\d+)/i); if (sm) { sayfa = +sm[1]; return; }
      if (!s.trim()) return;
      let y = null; s = s.replace(/^\s*\[y\s*=\s*(\d+(?:\.\d+)?)\s*%?\]\s*/i, (_, n) => { y = +n; return ''; });
      const parca = []; s.split(/(\{\{[^}]*\}\}|\[\[\?\]\]|~~[^~]*~~)/).forEach(t => {
        if (!t) return; let m;
        if ((m = t.match(/^\{\{([^}]*)\}\}$/))) { const [g, alt] = m[1].split('|'); parca.push({ t: 's', m: (g || '').trim(), alt: (alt || '').trim() }); }
        else if (t === '[[?]]') parca.push({ t: 'x', m: '' });
        else if ((m = t.match(/^~~([^~]*)~~$/))) parca.push({ t: 'c', m: m[1] });
        else t.split(/(\s+)/).forEach(w => { if (w) parca.push(/^\s+$/.test(w) ? { t: 'b', m: ' ' } : { t: 'k', m: w }); });
      });
      satirlar.push({ sayfa, y, parca });
    });
    // konumlar yüzde değil piksel geldiyse (biri 100'ü aşıyorsa) sayfa yüksekliğine böl
    const sayfalar = [...new Set(satirlar.map(l => l.sayfa))];
    sayfalar.forEach(sf => { const l = satirlar.filter(x => x.sayfa === sf && x.y != null), mx = Math.max(0, ...l.map(x => x.y)), H = (yukseklik || [])[sf - 1];
      if (mx > 100) l.forEach(x => x.y = Math.min(100, Math.round(x.y / (H || mx * 1.1) * 100))); });
    return { satirlar, not: notlar.join(' ') };
  }
  const sayac = st => { let k = 0, s = 0, x = 0, d = 0; st.forEach(l => l.parca.forEach(p => { if (p.t === 'b' || p.t === 'c') return; k++; if (p.duz) d++; else if (p.t === 's') s++; else if (p.t === 'x') x++; })); return { k, s, x, d }; };
  const sonMetin = st => { let sf = 0; return st.map(l => { const bas = l.sayfa !== sf && st.some(z => z.sayfa > 1) ? `— Sayfa ${(sf = l.sayfa)} —\n` : ''; return bas + l.parca.map(p => p.t === 'b' ? ' ' : p.t === 'c' ? '' : p.t === 'x' && !p.duz ? '[?]' : p.m).join('').replace(/\s{2,}/g, ' ').trim(); }).join('\n'); };

  /* ---------- kayıtlar (IndexedDB) ---------- */
  let db = null;
  const dbAc = () => db || (db = new Promise((ok, hata) => { const r = indexedDB.open('ing-elyazi', 1); r.onupgradeneeded = () => r.result.createObjectStore('okuma', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = () => hata(r.error); }));
  const islem = (kip, f) => dbAc().then(d => new Promise((ok, hata) => { const t = d.transaction('okuma', kip), r = f(t.objectStore('okuma')); t.oncomplete = () => ok(r && r.result); t.onerror = () => hata(t.error); }));
  const kayitlar = () => islem('readonly', s => s.getAll()).then(l => (l || []).sort((a, b) => b.tarih - a.tarih));

  /* ---------- sayfa ---------- */
  let D = { sayfalar: [], kontrast: false, adKapat: true, adBant: 8, gorev: '', ogr: '', okuma: null, cizim: [], kalem: false, zum: 1, aktifSayfa: 0, liste: [] };
  const adlar = () => { const l = new Set(); (window.PORTFOY ? PORTFOY.liste() : []).forEach(o => l.add(o.ad)); O.siniflar().forEach(c => (c.ogrenciler || []).forEach(a => l.add(a))); return [...l]; };
  SAYFA.elyazi = () => {
    const ok = D.okuma, sy = ok ? sayac(ok.satirlar) : null, bagli = window.YZ && YZ.hazir();
    return `<div class="sayfa-bas"><div><h1>✍️ El Yazısı Okuma</h1><p class="soluk">Öğrencinin kâğıdının fotoğrafını çekin; yapay zekâ yazdığını hatalarıyla birlikte aynen çıkarır. Emin olmadığını sarıyla işaretler, okuyamadığını "okuyamadım" diye belirtir. Siz kâğıda bakıp düzeltirsiniz.</p></div><div class="sag">${bagli ? '' : '<a class="btn ana" href="#asistan">⚙️ Önce yapay zekâyı bağlayın</a>'}</div></div>
      <div class="kart-kutu ey-ust"><label class="btn ana">📷 Fotoğraf çek / yükle<input type="file" accept="image/*" capture="environment" multiple data-dosya hidden></label>
        <span class="soluk">${D.sayfalar.length ? D.sayfalar.length + ' sayfa' : 'Birden çok sayfa seçebilirsiniz'}</span>
        <label class="cip"><input type="checkbox" data-ad ${D.adKapat ? 'checked' : ''}> Ad bölümünü kapat</label><label class="cip ey-bant" ${D.adKapat ? '' : 'hidden'}>şerit %<input type="range" min="3" max="30" value="${D.adBant}" data-bant><b>${D.adBant}</b></label>
        <label class="cip"><input type="checkbox" data-kon ${D.kontrast ? 'checked' : ''}> Kontrastı artır (soluk kalem)</label>
        <input data-gorev placeholder="Görev (isteğe bağlı): Write about your family" value="${esc(D.gorev)}">
        <input data-ogr list="ey-adlar" placeholder="Öğrenci" value="${esc(D.ogr)}"><datalist id="ey-adlar">${adlar().map(a => `<option value="${esc(a)}">`).join('')}</datalist>
        <button class="btn ana" data-oku ${D.sayfalar.length && bagli ? '' : 'disabled'}>🔍 Oku</button></div>
      ${D.sayfalar.length ? `<div class="ey-izgara"><div class="kart-kutu ey-kagit-kutu"><div class="ey-arac"><b>Kâğıt</b>${D.sayfalar.length > 1 ? D.sayfalar.map((_, i) => `<button class="mini-btn ${i === D.aktifSayfa ? 'secili' : ''}" data-sf="${i}">${i + 1}</button>`).join('') : ''}
          <button class="mini-btn" data-zum="-">−</button><button class="mini-btn" data-zum="+">+</button><button class="mini-btn ${D.kalem ? 'secili' : ''}" data-kalem>🖊️ Kırmızı kalem</button><button class="mini-btn" data-geri title="Son çizgiyi sil">↶</button></div>
        <div class="ey-kagit" id="ey-kagit"><div class="ey-sahne" style="width:${D.zum * 100}%"><img src="${D.sayfalar[D.aktifSayfa]}" alt="Öğrenci kâğıdı"><div class="ey-ortu" style="height:${D.adBant}%" ${D.adKapat ? '' : 'hidden'} title="Bu şerit yapay zekâya gönderilmez">ad bölümü gönderilmez</div><canvas id="ey-cizim"></canvas><i class="ey-cizgi" hidden></i></div></div></div>
      <div class="kart-kutu ey-metin-kutu"><div class="ey-arac"><b>Okunan metin</b>${sy ? `<span class="ey-say">${sy.k} kelime · <span class="s">${sy.s} tahmin</span> · <span class="x">${sy.x} okuyamadım</span> · <span class="d">${sy.d} düzeltildi</span></span>` : ''}</div>
        <div id="ey-metin" class="ey-metin">${ok ? metinHTML(ok.satirlar) : D.calisiyor ? '<p class="soluk">⏳ Okunuyor… (bir iki dakika sürebilir)</p>' : '<p class="soluk">"🔍 Oku"ya basın.</p>'}</div>
        ${ok && ok.not ? `<p class="soluk yz-kucuk">Yapay zekâ notu: ${esc(ok.not)}</p>` : ''}
        ${ok ? `<p class="ey-lejant"><span class="ey-s">sarı</span> tahmin (dokunup düzeltin) · <span class="ey-x">okuyamadım</span> kâğıda bakıp yazın · <span class="ey-d">yeşil</span> düzeltildi · satır numarası → fotoğrafta o satır</p>
        <div class="satir"><button class="btn ana" data-kaydet>💾 Kaydet</button><button class="btn" data-bas>🖨️ Yazdır</button><button class="btn" data-kopya>📋 Metni kopyala</button><button class="btn" data-geri-bildirim>📝 Dil geri bildirimi</button></div><div id="ey-gb" class="yz-cikti"></div>` : ''}
        <p class="soluk yz-kucuk">💡 El yazısında güçlü bir görsel model daha iyi okur (örn. Claude Opus/Sonnet, Gemini Flash; lite/mini modeller emin olmadığı kelimeyi işaretlemeyebilir). Fotoğrafı gün ışığında, kâğıda dik ve gölgesiz çekin.</p>
        <p class="soluk yz-kucuk">⚠️ Yapay zekâ el yazısını tahmin eder; son karar öğretmenindir. Fotoğraf, bağladığınız yapay zekâ servisine gönderilir; öğrencinin adını kapatmak için kutuyu işaretli bırakın.</p></div></div>` : ''}
      <div class="kart-kutu"><h2>📁 Okunan kâğıtlar</h2><div id="ey-liste">${D.liste.length ? `<table class="plan"><tbody>${D.liste.map(x => `<tr><td><b>${esc(x.ogr || 'Adsız')}</b> <small class="soluk">${new Date(x.tarih).toLocaleString('tr-TR', { dateStyle: 'short', timeStyle: 'short' })} · ${esc(x.gorev || '')}</small></td><td class="sag-hiza"><button class="mini-btn" data-ac="${x.id}">Aç</button> <button class="mini-btn" data-sil="${x.id}">🗑</button></td></tr>`).join('')}</tbody></table>` : '<p class="soluk">Henüz kayıt yok. Kayıtlar yalnız bu cihazda tutulur.</p>'}</div></div>`;
  };
  function metinHTML(st) {
    let sf = 0; const coklu = st.some(l => l.sayfa > 1);
    return st.map((l, i) => (coklu && l.sayfa !== sf ? `<div class="ey-sayfa">Sayfa ${(sf = l.sayfa)}</div>` : '') + `<div class="ey-satir"><button class="ey-no" data-satir="${i}" title="Fotoğrafta bu satıra git">${i + 1}</button><span>${l.parca.map((p, j) => {
      const id = `${i}.${j}`; if (p.t === 'b') return ' ';
      if (p.t === 'c') return `<s class="ey-c" title="Öğrenci üstünü çizmiş">${esc(p.m)}</s>`;
      if (p.duz) return `<span class="ey-d" data-p="${id}" title="Öğretmen düzeltti">${esc(p.m) || '∅'}</span>`;
      if (p.t === 's') return `<span class="ey-s" data-p="${id}" title="Tahmin${p.alt ? ' · diğer olasılık: ' + esc(p.alt) : ''}">${esc(p.m)}</span>`;
      if (p.t === 'x') return `<span class="ey-x" data-p="${id}" title="Okuyamadım — kâğıda bakıp yazın">okuyamadım</span>`;
      return `<span class="ey-k" data-p="${id}">${esc(p.m)}</span>`; }).join('')}</span></div>`).join('');
  }
  /* kırmızı kalem: çizgiler sayfa başına, görüntü koordinatında (0-1) saklanır */
  function cizimKur() {
    const c = $('#ey-cizim'), img = $('#ey-kagit img'); if (!c || !img) return;
    const boyut = () => { c.width = img.clientWidth; c.height = img.clientHeight; ciz(); };
    const ciz = () => { const x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height); x.strokeStyle = '#d40000'; x.lineWidth = Math.max(2, c.width / 300); x.lineCap = x.lineJoin = 'round';
      (D.cizim[D.aktifSayfa] || []).forEach(s => { x.beginPath(); s.forEach((p, i) => i ? x.lineTo(p[0] * c.width, p[1] * c.height) : x.moveTo(p[0] * c.width, p[1] * c.height)); x.stroke(); }); };
    if (img.complete) boyut(); else img.onload = boyut; c._ciz = ciz;
    let akt = null; const nk = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
    c.style.pointerEvents = D.kalem ? 'auto' : 'none'; c.style.cursor = D.kalem ? 'crosshair' : 'default';
    c.onpointerdown = e => { if (!D.kalem) return; c.setPointerCapture(e.pointerId); akt = [nk(e)]; (D.cizim[D.aktifSayfa] = D.cizim[D.aktifSayfa] || []).push(akt); };
    c.onpointermove = e => { if (!akt) return; akt.push(nk(e)); ciz(); };
    c.onpointerup = () => { akt = null; };
  }
  function satiraGit(i) {
    const l = D.okuma.satirlar[i], k = $('#ey-kagit'), img = $('#ey-kagit img'), cz = $('#ey-kagit .ey-cizgi'); if (!l || !k || !img) return;
    if (l.sayfa - 1 !== D.aktifSayfa && D.sayfalar[l.sayfa - 1]) { D.aktifSayfa = l.sayfa - 1; U.ciz(); return setTimeout(() => satiraGit(i), 60); }
    if (l.y == null) return; const y = img.clientHeight * l.y / 100; k.scrollTo({ top: Math.max(0, y - 40), behavior: 'smooth' }); cz.hidden = false; cz.style.top = y + 'px';
  }
  function duzenle(sp) {
    const [i, j] = sp.dataset.p.split('.').map(Number), p = D.okuma.satirlar[i].parca[j];
    const inp = document.createElement('input'); inp.className = 'ey-giris'; inp.value = p.t === 'x' && !p.duz ? '' : p.m; inp.placeholder = 'kâğıtta ne yazıyor?'; inp.size = Math.max(6, inp.value.length + 2);
    sp.replaceWith(inp); inp.focus(); inp.select(); satiraGit(i);
    // Enter = öğretmen onayladı (değişmese de); başka yere tıklamak = yalnız değiştiyse kaydet
    const bitir = (kaydet, onay) => { if (inp._bitti) return; inp._bitti = 1; if (kaydet) { const v = inp.value.trim(), eski = p.t === 'x' && !p.duz ? '' : p.m; if (v !== eski || (onay && p.t !== 'k')) { if (v || onay) { p.m = v; p.duz = true; } } } $('#ey-metin').innerHTML = metinHTML(D.okuma.satirlar); metinBagla(); sayGuncelle(); };
    inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); bitir(true, true); const sonraki = $('#ey-metin .ey-s, #ey-metin .ey-x'); if (sonraki) duzenle(sonraki); } if (e.key === 'Escape') bitir(false); };
    inp.onblur = () => bitir(true);
  }
  function sayGuncelle() { const s = sayac(D.okuma.satirlar), e = $('.ey-say'); if (e) e.innerHTML = `${s.k} kelime · <span class="s">${s.s} tahmin</span> · <span class="x">${s.x} okuyamadım</span> · <span class="d">${s.d} düzeltildi</span>`; }
  function metinBagla() {
    document.querySelectorAll('#ey-metin [data-p]').forEach(sp => sp.onclick = () => duzenle(sp));
    document.querySelectorAll('#ey-metin [data-satir]').forEach(b => b.onclick = () => satiraGit(+b.dataset.satir));
  }
  async function oku() {
    const resimler = [];
    const yuk = [];
    for (const src of D.ham) { const img = await new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.src = src; }); const h = hazirla(img, D); resimler.push({ mime: 'image/jpeg', b64: h.split(',')[1] });
      yuk.push(Math.round(img.naturalHeight * Math.min(1, 2000 / Math.max(img.naturalWidth, img.naturalHeight)))); }
    D.calisiyor = true; D.okuma = null; U.ciz();
    const metin = `Transcribe the student's handwriting.${D.gorev ? ' Task context: ' + D.gorev : ''}${resimler.length > 1 ? ` There are ${resimler.length} pages.` : ''}`;
    try { const ham = await YZ.cagir({ metin, resimler, sistem: SISTEM }, (d, tam) => { const m = $('#ey-metin'); if (m) m.innerHTML = '<pre class="ey-akis">' + esc(tam.slice(-1500)) + '</pre>'; });
      D.okuma = Object.assign(cozumle(ham, yuk), { ham }); if (!D.okuma.satirlar.length) throw new Error('Kâğıtta okunacak el yazısı bulunamadı.'); }
    catch (e) { D.okuma = null; D.hata = e.message; }
    D.calisiyor = false; U.ciz(); if (D.hata) { const m = $('#ey-metin'); if (m) m.innerHTML = `<p class="yz-hata">❌ ${esc(D.hata)}</p>`; D.hata = null; }
  }
  function cizimliResim(i) { return new Promise(ok => { const img = new Image(); img.onload = () => { const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight; const x = c.getContext('2d'); x.drawImage(img, 0, 0);
    x.strokeStyle = '#d40000'; x.lineWidth = Math.max(3, c.width / 250); x.lineCap = x.lineJoin = 'round'; (D.cizim[i] || []).forEach(s => { x.beginPath(); s.forEach((p, j) => j ? x.lineTo(p[0] * c.width, p[1] * c.height) : x.moveTo(p[0] * c.width, p[1] * c.height)); x.stroke(); });
    ok(c.toDataURL('image/jpeg', 0.85)); }; img.src = D.sayfalar[i]; }); }
  EK.elyazi = () => {
    kayitlar().then(l => { const n = JSON.stringify(l.map(x => x.id)); if (n !== JSON.stringify(D.liste.map(x => x.id))) { D.liste = l.map(x => ({ id: x.id, ogr: x.ogr, tarih: x.tarih, gorev: x.gorev })); const y = scrollY; U.ciz(); scrollTo(0, y); } }).catch(() => {});
    const f = $('[data-dosya]'); if (!f) return;
    f.onchange = async () => { const l = [...f.files]; if (!l.length) return; D.ham = []; D.sayfalar = []; D.cizim = []; D.okuma = null; D.aktifSayfa = 0; D.kayitId = null;
      for (const d of l.slice(0, 6)) { const img = await resimYukle(d); const src = hazirla(img, { kontrast: false, adKapat: false }, 2400); D.ham.push(src); D.sayfalar.push(src); } U.ciz(); };
    $('[data-ad]').onchange = e => { D.adKapat = e.target.checked; const o = $('.ey-ortu'); if (o) o.hidden = !D.adKapat; $('.ey-bant').hidden = !D.adKapat; };
    $('[data-bant]').oninput = e => { D.adBant = +e.target.value; e.target.nextElementSibling.textContent = D.adBant; const o = $('.ey-ortu'); if (o) o.style.height = D.adBant + '%'; }; $('[data-kon]').onchange = e => D.kontrast = e.target.checked;
    $('[data-gorev]').oninput = e => D.gorev = e.target.value; $('[data-ogr]').oninput = e => D.ogr = e.target.value;
    const ob = $('[data-oku]'); if (ob) ob.onclick = oku;
    cizimKur(); if (D.okuma) metinBagla();
    document.querySelectorAll('[data-sf]').forEach(b => b.onclick = () => { D.aktifSayfa = +b.dataset.sf; U.ciz(); });
    document.querySelectorAll('[data-zum]').forEach(b => b.onclick = () => { D.zum = Math.max(1, Math.min(4, D.zum + (b.dataset.zum === '+' ? 0.5 : -0.5))); const s = $('.ey-sahne'); s.style.width = D.zum * 100 + '%'; setTimeout(() => { const c = $('#ey-cizim'), img = $('#ey-kagit img'); c.width = img.clientWidth; c.height = img.clientHeight; c._ciz(); }, 30); });
    const k = $('[data-kalem]'); if (k) k.onclick = () => { D.kalem = !D.kalem; k.classList.toggle('secili', D.kalem); cizimKur(); };
    const g = $('[data-geri]'); if (g) g.onclick = () => { (D.cizim[D.aktifSayfa] || []).pop(); $('#ey-cizim')._ciz(); };
    const kd = $('[data-kaydet]'); if (kd) kd.onclick = async () => { const x = { id: D.kayitId || 'e' + Date.now().toString(36), ogr: D.ogr.trim(), gorev: D.gorev.trim(), tarih: Date.now(), sayfalar: D.sayfalar, cizim: D.cizim, okuma: D.okuma };
      await islem('readwrite', s => s.put(x)); D.kayitId = x.id; D.liste = []; U.ciz(); alert('Kaydedildi (bu cihazda).'); };
    const kp = $('[data-kopya]'); if (kp) kp.onclick = () => navigator.clipboard.writeText(sonMetin(D.okuma.satirlar)).then(() => alert('Metin kopyalandı.'));
    const bs = $('[data-bas]'); if (bs) bs.onclick = async () => { const res = []; for (let i = 0; i < D.sayfalar.length; i++) res.push(await cizimliResim(i)); const s = sayac(D.okuma.satirlar);
      $('#baski').innerHTML = `<section class="a4"><header class="a4-ust"><div><b>El yazısı okuma</b> · ${esc(D.ogr || '')}</div><div>${new Date().toLocaleDateString('tr-TR')}${D.gorev ? ' · ' + esc(D.gorev) : ''}</div></header>
        <div class="ey-bas-metin">${metinHTML(D.okuma.satirlar)}</div><p class="soluk">${s.k} kelime · ${s.s} tahmin · ${s.x} okunamadı · ${s.d} öğretmen düzeltti. Sarı: tahmin, kırmızı: okunamadı, yeşil: öğretmen düzeltti. Metin öğrencinin yazdığı gibidir (hatalar düzeltilmedi).</p></section>
        ${res.map((r, i) => `<section class="a4 ey-bas-resim"><header class="a4-ust"><div><b>Kâğıt ${i + 1}</b> · öğretmen işaretleriyle</div></header><img src="${r}" alt=""></section>`).join('')}`; setTimeout(() => print(), 120); };
    const gb = $('[data-geri-bildirim]'); if (gb) gb.onclick = async () => { const el = $('#ey-gb'); el.innerHTML = '<p class="soluk">⏳ Hazırlanıyor…</p>';
      const istem = `A learner of English wrote the text below (transcribed from handwriting; [?] = unreadable, ignore it). ${D.gorev ? 'Task: ' + D.gorev + '. ' : ''}
Write feedback for the TEACHER in Turkish: 1) a table of the student's errors (student's version | correct form | short rule), at most 12 rows, most important first; 2) two strengths; 3) one priority to work on; 4) a suggested 0-3 score for: task completion, organisation, vocabulary, accuracy. Do not rewrite the whole text.\n\n"""\n${sonMetin(D.okuma.satirlar)}\n"""`;
      try { const t = await YZ.cagir(istem, (d, tam) => { el.innerHTML = YZ.md(tam); }); el.innerHTML = YZ.md(t); } catch (e) { el.innerHTML = '<p class="yz-hata">❌ ' + esc(e.message) + '</p>'; } };
    document.querySelectorAll('[data-ac]').forEach(b => b.onclick = async () => { const x = await islem('readonly', s => s.get(b.dataset.ac)); if (!x) return;
      Object.assign(D, { kayitId: x.id, ogr: x.ogr || '', gorev: x.gorev || '', sayfalar: x.sayfalar, ham: x.sayfalar, cizim: x.cizim || [], okuma: x.okuma, aktifSayfa: 0 }); U.ciz(); scrollTo(0, 0); });
    document.querySelectorAll('[data-sil]').forEach(b => b.onclick = async () => { if (!confirm('Kayıt silinsin mi?')) return; await islem('readwrite', s => s.delete(b.dataset.sil)); D.liste = []; U.ciz(); });
  };
  window.ELYAZI = { cozumle, sayac, sonMetin, SISTEM, hazirla };
})();
