/* BECERİ HARİTASI (rapor 2.7) + UZMAN ONAYI (rapor 8) + "YAPABİLİRİM" İFADELERİ.
   Beceri haritası: ders kitabının her dersindeki beceri etiketleri (L-S-R-W-V-G-Pr) ünite ünite sayılır; az işlenen beceri öne çıkar.
   Yapabilirim ifadeleri: CEFR 2020 ek cildindeki ölçeklerin (dinleme, okuma, sözlü üretim, sözlü etkileşim, yazma,
   ÇEVRİMİÇİ ETKİLEŞİM, ARACILIK, telaffuz) Türkçe sadeleştirmesidir (alıntı değildir; Avrupa Konseyi, 2020; Goodier & Szabo, 2018 genç öğrenen derlemeleri).
   Uzman onayı: alan uzmanı (Nejla Hoca) her ünitenin içeriğini ve seviye testlerini "onaylandı / düzeltme gerekli" diye işaretler;
   onaylar dosyaya aktarılır, js/onaylar.js'e konunca herkes için geçerli olur ve "deneme sürümü" etiketleri kalkar. */
(function () {
  const O = ORTAK, $ = O.$, esc = O.esc, U = window.UYGULAMA, SAYFA = U.SAYFA, EK = U.EK;
  const SEV = ['Pre-A1', 'A1', 'A2', 'B1', 'B2'];
  const OLC = { L: '🎧 Dinleme', R: '📖 Okuma', SP: '🗣️ Sözlü anlatım', SI: '💬 Sözlü etkileşim', W: '✍️ Yazma', ON: '🌐 Çevrimiçi etkileşim', M: '🤝 Aracılık (mediation)', Pr: '🔤 Telaffuz' };
  const CANDO = {
    'Pre-A1': { L: 'Yavaş ve açık söylenen tanıdık kelimeleri, sayıları, renkleri resim yardımıyla tanırım.', R: 'Resimli tanıdık kelimeleri ve isimleri tanırım.', SP: 'Kendimi tek kelimeler ve ezber kalıplarla tanıtırım.', SI: '"What\'s your name?", "How old are you?" gibi sorulara kısa cevap veririm.', W: 'Adımı, yaşımı ve öğrendiğim kelimeleri yazarım.', ON: 'Çok kısa, ezber bir selam mesajı yazar ya da resimle/emojiyle tepki veririm.', M: 'Bir arkadaşıma resim, jest ve tek kelimelerle basit bir bilgiyi aktarırım (gerekirse Türkçe).', Pr: 'Öğrendiğim kelime ve kalıpları öğretmenimi taklit ederek anlaşılır söylerim.' },
    'A1': { L: 'Yavaş ve açık konuşulduğunda kendimle, ailemle, okulla ilgili basit cümleleri anlarım.', R: 'Kısa, basit metinlerde (kart, ilan, mesaj) tanıdık bilgileri bulurum.', SP: 'Kendimi, ailemi, evimi basit cümlelerle anlatırım.', SI: 'Karşımdaki yavaş konuşur ve yardım ederse basit sorular sorar, cevaplarım.', W: 'Kısa, basit cümlelerle kendim hakkında yazarım; form doldururum.', ON: 'Kısa, basit bir mesajla selamlaşır, teşekkür eder, bilgi isterim.', M: 'Basit bir yönergeyi ya da tabeladaki bilgiyi arkadaşıma kısa cümlelerle aktarırım.', Pr: 'Öğrendiğim kelimeleri, biraz çabayla da olsa anlaşılır biçimde söylerim.' },
    'A2': { L: 'Günlük konulardaki kısa, açık konuşmaların ana fikrini anlarım.', R: 'Kısa, basit metinleri (e-posta, menü, tarife, kısa hikâye) anlarım.', SP: 'Günlük işlerimi, alışkanlıklarımı, geçmişte yaptıklarımı birkaç cümleyle anlatırım.', SI: 'Tanıdık konularda kısa sohbetlere katılır, öneride bulunur, plan yaparım.', W: 'Bağlaçlarla (and, but, because) kısa notlar, mesajlar ve paragraflar yazarım.', ON: 'Çevrimiçi kısa yazışmalarda soru sorar, cevap verir, plan yaparım.', M: 'Kısa bir metnin ya da konuşmanın ana noktasını arkadaşıma basitçe aktarırım; grup çalışmasında herkesin katılmasına yardım ederim.', Pr: 'Genel olarak anlaşılır konuşurum; vurgu ve tonlamada yabancı aksanım belli olsa da anlaşılırım.' },
    'B1': { L: 'Bildik konulardaki açık, standart konuşmaların ana fikrini ve ayrıntılarını anlarım.', R: 'Bildik konulardaki metinlerde ana fikri, ayrıntıyı ve yazarın görüşünü anlarım.', SP: 'Deneyimlerimi, hayallerimi anlatır, görüşümü kısaca gerekçelendiririm.', SI: 'Beklenmedik durumlarda da sohbete katılır, görüş bildirir, katılır ya da katılmam.', W: 'Bildik konularda bağlantılı, düzenli metinler yazarım.', ON: 'Çevrimiçi tartışmalara görüşümü gerekçeleriyle yazarak katılırım.', M: 'Bir metindeki önemli bilgileri başkası için özetler, kavramları açıklarım.', Pr: 'Anlaşılır ve genelde doğru telaffuzla konuşurum.' },
    'B2': { L: 'Soyut konulardaki uzun konuşmaları ve tartışmaları anlarım.', R: 'Karmaşık metinlerde tutum ve çıkarımları anlarım.', SP: 'Ayrıntılı, açık anlatımlar yapar, artı ve eksileri karşılaştırırım.', SI: 'Akıcı ve doğal biçimde tartışmalara katılırım.', W: 'Açık, ayrıntılı, iyi düzenlenmiş metinler yazarım.', ON: 'Çevrimiçi ortak işlerde görev dağıtır, tartışmayı yönetirim.', M: 'Farklı görüşleri karşılaştırarak aktarır, anlaşmazlıkta ortak noktayı bulmaya yardım ederim.', Pr: 'Doğal tonlama ve vurguyla, net konuşurum.' }
  };
  const SINIF_SEV = { 2: ['Pre-A1'], 3: ['Pre-A1'], 4: ['Pre-A1', 'A1'], 5: ['A1'], 6: ['A1'], 7: ['A1', 'A2'], 8: ['A2'] };

  /* ---------- beceri haritası ---------- */
  const SUT = ['L', 'S', 'R', 'W', 'V', 'G', 'Pr'], SUTAD = { L: '🎧 L', S: '🗣️ S', R: '📖 R', W: '✍️ W', V: '🔤 V', G: '🧩 G', Pr: '👄 Pr' };
  function harita(s) {
    const K = window.KITAP && KITAP[s]; if (!K) return null; const n = O.uniteSayisi(s), m = Array.from({ length: n }, () => Object.fromEntries(SUT.map(k => [k, 0])));
    Object.values(K.dersler).forEach(d => { const u = d.tema - 1; if (!m[u]) return; d.bec.forEach(b => { const k = b === 'ST' ? 'R' : b === 'SG' ? 'Pr' : b; if (m[u][k] != null) m[u][k]++; }); });
    const top = Object.fromEntries(SUT.map(k => [k, m.reduce((a, r) => a + r[k], 0)])); return { m, top };
  }
  SAYFA.beceri = () => {
    const S = U.S(), h = harita(S), sev = SINIF_SEV[S];
    if (!h) return '<div class="kart-kutu">Bu sınıfın kitap yapısı yok.</div>';
    const mx = Math.max(1, ...h.m.flatMap(r => SUT.map(k => r[k]))), az = SUT.filter(k => k !== 'Pr').sort((a, b) => h.top[a] - h.top[b])[0];
    return `<div class="sayfa-bas"><div><h1>🧭 Beceri Haritası · ${S}. sınıf</h1><p class="soluk">Ders kitabındaki her dersin beceri etiketleri ünite ünite. Koyu hücre = o becerinin daha çok işlendiği ünite. Altta bu sınıfın hedef seviyesi için "yapabilirim" ifadeleri.</p></div><div class="sag"><button class="btn" data-bbas>🖨️ Yazdır</button></div></div>
      <div class="kart-kutu"><table class="plan bh-tablo"><thead><tr><th>Ünite</th>${SUT.map(k => `<th title="${O.BEC[k]}">${SUTAD[k]}</th>`).join('')}</tr></thead><tbody>
        ${h.m.map((r, u) => `<tr><td><a href="#unite/${u}">${u + 1}. ${esc(O.sinif(S).uniteler[u].ad)}</a></td>${SUT.map(k => `<td class="sayi" style="--d:${r[k] / mx}">${r[k] || ''}</td>`).join('')}</tr>`).join('')}
        <tr class="bh-top"><td><b>Toplam ders</b></td>${SUT.map(k => `<td class="sayi"><b>${h.top[k]}</b></td>`).join('')}</tr></tbody></table>
        <p>📌 Bu kitapta en az işlenen beceri: <b>${O.BEC[az]}</b> (${h.top[az]} ders). Destek için: ${az === 'W' ? '<a href="#atolye">Atölye</a> (çizgi hikâye, boş balonlar), <a href="#cikti">Çıktılar</a> yazma bölümleri' : az === 'R' ? '<a href="#asistan">Asistan</a> → okuma metni, <a href="#atolye">grafik soruları</a>' : az === 'L' ? '<a href="#medya">Ses ve Video</a> (gerçek sesle dinleme)' : '<a href="#asistan">Asistan</a> → konuşma kartları, <a href="#tahta">tahta oyunları</a>'}.</p>
        <p class="soluk yz-kucuk">Uygulama her ünitede ayrıca kelime kartları (V), yabancı arkadaşla sohbet (S/L), kalıp çalışması (G) ve yazma (W) etkinlikleri sunar; tablo yalnız kitabın kendi etiketlerini sayar. Pr = telaffuz (şarkı/tekerleme dahil).</p></div>
      <div class="kart-kutu"><h2>🎯 ${sev.join(' → ')} · "yapabilirim" ifadeleri (CEFR 2020)</h2><p class="soluk yz-kucuk">Avrupa Konseyi'nin 2020 ek cildi, klasik dört becerinin yanına <b>çevrimiçi etkileşim</b> ve <b>aracılık</b> (bilgiyi başkasına aktarma, birlikte anlam kurma) ölçeklerini ekledi. Aşağıdaki ifadeler bu ölçeklerin çocuklara uygun Türkçe sadeleştirmesidir.</p>
        <div class="bh-cando">${sev.map(v => `<div><h3>${v}</h3><ul>${Object.entries(OLC).map(([k, a]) => `<li><b>${a}:</b> ${esc(CANDO[v][k])}</li>`).join('')}</ul></div>`).join('')}</div></div>
      <div class="kart-kutu"><h2>🧩 Bu sınıf için sınıf içi aracılık (mediation) görevleri</h2><ul>
        <li><b>Aktar:</b> öğrenci kitaptaki resmi/tabloyu görmeyen arkadaşına anlatır (bilgi boşluğu).</li>
        <li><b>Özetle:</b> dinleme ya da okumanın en önemli 2 bilgisini ${S <= 4 ? 'resim ve tek kelimeyle' : 'kısa cümlelerle'} arkadaşına söyler.</li>
        <li><b>Birlikte karar ver:</b> grupta her öğrenci bir öneri söyler, grup birini seçer (Let's… / I think…).</li>
        <li><b>Diller arası köprü:</b> İngilizce bir tabelanın/kısa notun ne dediğini Türkçe söyler ya da tersi (çok dillilik, CEFR 2020).</li></ul></div>`;
  };
  EK.beceri = () => { const b = $('[data-bbas]'); if (b) b.onclick = () => print(); };

  /* ---------- uzman onayı ---------- */
  const onaylar = () => Object.assign({}, window.ONAYLAR || {}, O.oku('onay', {}));
  const durum = k => onaylar()[k];
  const onayli = k => (durum(k) || {}).d === 'onay';
  SAYFA.onay = () => {
    const S = U.S(), n = O.uniteSayisi(S), on = onaylar(), say = Array.from({ length: n }, (_, u) => on[`unite.${S}.${u}`]).filter(x => x && x.d === 'onay').length;
    const sat = (k, ad, ic) => { const x = on[k] || {}; return `<details class="kart-kutu on-satir ${x.d || ''}"><summary><b>${ad}</b> <span class="on-durum">${x.d === 'onay' ? '✅ Onaylandı' : x.d === 'duzelt' ? '✏️ Düzeltme gerekli' : '⏳ Bekliyor'}</span>${x.not ? `<small> — ${esc(x.not)}</small>` : ''}</summary>
      <div class="on-ic">${ic}</div><div class="satir"><button class="btn ana" data-onay="${k}">✅ Onayla</button><button class="btn" data-duzelt="${k}">✏️ Düzeltme gerekli…</button>${x.d ? `<button class="btn" data-geri="${k}">↶ Geri al</button>` : ''}</div></details>`; };
    const unIc = u => { const un = O.unite(S, u); return `<p><b>Kelimeler:</b> ${un.kelimeler.map(k => `${k.e} ${esc(k.en)} <small class="soluk">(${esc(k.tr)})</small>`).join(' · ')}</p><p><b>Kalıp:</b> ${esc(un.cumle.k)}<br>${un.cumle.o.map(esc).join(' / ')}</p>
      <p><b>Sohbet (doğru cevap ilk):</b></p><ol>${un.sohbet.map(t => `<li>${esc(ARKADAS[S].ad)}: ${esc(t[0])}<br>✔ ${esc(t[1])} · ✘ ${esc(t[2])} · ✘ ${esc(t[3])}</li>`).join('')}</ol>`; };
    return `<div class="sayfa-bas"><div><h1>✅ Uzman Onayı · ${S}. sınıf</h1><p class="soluk">Alan uzmanı her ünitenin İngilizce içeriğini kontrol eder: doğal mı, seviyeye uygun mu, doğru cevap tek mi? Onaylanan içerikten "deneme sürümü" etiketi kalkar.</p></div>
      <div class="sag"><button class="btn" data-disa>⬇ Onayları dışa aktar</button><label class="btn">⬆ İçe aktar<input type="file" accept=".json" data-ice hidden></label></div></div>
      <div class="kart-kutu"><div class="on-ilerleme"><i style="width:${Math.round(say / n * 100)}%"></i></div><p>${S}. sınıf: <b>${say}/${n}</b> ünite onaylı. Onaylar bu cihazda tutulur; "Dışa aktar" ile dosyayı geliştiriciye gönderin, uygulamaya eklenince herkes için geçerli olur.</p></div>
      <h2 class="sm-grup">Üniteler</h2>${Array.from({ length: n }, (_, u) => sat(`unite.${S}.${u}`, `${u + 1}. ${esc(O.sinif(S).uniteler[u].ad)}`, unIc(u))).join('')}
      <h2 class="sm-grup">Seviye testleri ve sınav alıştırmaları</h2>
      ${[['seviye.k', 'Seviye testi · 7–10 yaş'], ['seviye.o', 'Seviye testi · 11–14 yaş'], ['seviye.b', 'Seviye testi · 15+ yaş'], ['sinav.alistirma', 'Sınav Merkezi özgün alıştırmaları'], ['lgs.deneme', 'LGS tarzı deneme üreticisi']].map(([k, a]) => sat(k, a, `<p><a href="${k.startsWith('seviye') ? '#seviye' : '#sinavmerkezi'}">Sayfayı aç ve dene →</a></p>`)).join('')}`;
  };
  EK.onay = () => {
    const yaz = (k, v) => { const l = O.oku('onay', {}); if (v) l[k] = v; else delete l[k]; O.yaz('onay', l); const y = scrollY; U.ciz(); scrollTo(0, y); };
    document.querySelectorAll('[data-onay]').forEach(b => b.onclick = () => yaz(b.dataset.onay, { d: 'onay', t: Date.now() }));
    document.querySelectorAll('[data-duzelt]').forEach(b => b.onclick = () => { const n = prompt('Ne düzeltilmeli? (cümle, kelime, doğru cevap…)'); if (n) yaz(b.dataset.duzelt, { d: 'duzelt', not: n, t: Date.now() }); });
    document.querySelectorAll('[data-geri]').forEach(b => b.onclick = () => yaz(b.dataset.geri, null));
    const d = $('[data-disa]'); if (d) d.onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(onaylar(), null, 1)], { type: 'application/json' })); a.download = 'onaylar.json'; a.click(); };
    const i = $('[data-ice]'); if (i) i.onchange = () => { const f = i.files[0]; if (!f) return; f.text().then(t => { try { const j = JSON.parse(t); O.yaz('onay', Object.assign(O.oku('onay', {}), j)); U.ciz(); } catch (e) { alert('Dosya okunamadı.'); } }); };
  };

  /* ---------- onay rozetleri: ünite sayfası ve seviye testi ---------- */
  const uniteEski = SAYFA.unite;
  if (uniteEski) SAYFA.unite = (...a) => { const h = uniteEski(...a), u = +a[0], S = U.S(), x = durum(`unite.${S}.${u}`);
    const r = x && x.d === 'onay' ? ' <span class="rozet onayli" title="Alan uzmanı kontrol etti">✓ Uzman onaylı</span>' : x && x.d === 'duzelt' ? ' <span class="rozet duzelt">✏️ düzeltme bekliyor</span>' : '';
    return r ? h.replace('</h1>', r + '</h1>') : h; };
  const seviyeEski = SAYFA.seviye;
  if (seviyeEski) SAYFA.seviye = (...a) => { const h = seviyeEski(...a); return ['seviye.k', 'seviye.o', 'seviye.b'].every(onayli) ? h.replace(/✦ Claude · deneme sürümü/g, '✓ Uzman onaylı') : h; };

  window.KALITE = { CANDO, OLC, SINIF_SEV, harita, onaylar, onayli };
})();
