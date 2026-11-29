/* ÇIKTILAR — ortak öğretmenin raporu 2.4: yazdırılacak her şey tek yerde, önizlemeli, cevap anahtarlı.
   Renkli / siyah-beyaz, şube mevcuduna göre kopya sayısı. Tüm kâğıtlar ünitenin elle hazırlanmış içeriğinden üretilir;
   tohum (s*100+u+sürüm) sabit olduğu için önizleme ile basılan kâğıt aynıdır. */
(function () {
  const O = ORTAK, $ = O.$, $$ = O.$$, esc = O.esc, U = window.UYGULAMA, SAYFA = U.SAYFA, EK = U.EK;

  /* ---------- yeni kâğıt: kelime ve cümle çalışması ---------- */
  function kelimeCumleHTML(s, u, tohum) {
    const un = O.unite(s, u), ks = un.kelimeler, ark = ARKADAS[s];
    // A) boşluk doldurma: örnek cümlede geçen ünite kelimesi boşluk olur (en uzun eşleşme)
    const bos = [];
    un.cumle.o.forEach(c => { const k = ks.filter(x => new RegExp('\\b' + x.en.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i').test(c)).sort((a, b) => b.en.length - a.en.length)[0];
      if (k && !bos.some(b => b.k === k)) bos.push({ c, k, metin: c.replace(new RegExp('\\b' + k.en.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i'), '________') }); });
    const banka = O.karistir(bos.map(b => b.k.en).concat(O.sec(ks.filter(k => !bos.some(b => b.k === k)).map(k => k.en), 1)), tohum + 1);
    // B) soru-cevap eşleştirme (sohbetin doğru cevapları)
    const sor = un.sohbet.map(t => ({ q: t[0], a: t[1] })), cev = O.karistir(sor, tohum + 2);
    // C) harfleri karışık kelimeler (tek kelimelik, 3-10 harf)
    const kar = O.karistir(ks.filter(k => /^[a-z]{3,10}$/i.test(k.en)), tohum + 3).slice(0, 4).map((k, i) => {
      let h = O.karistir(k.en.toLowerCase().split(''), tohum + 9 + i); if (h.join('') === k.en.toLowerCase()) h = h.reverse(); return { k, h }; });
    return `<section class="a4"><header class="a4-ust"><div><b>English · ${s}. Sınıf</b> — ${u + 1}. ${esc(un.ad)} · Words & sentences</div><div>Name: ____________ Class: ____ Date: ______</div></header>
      ${bos.length ? `<h3>1. Fill in the blanks. Use the words in the box.</h3><p class="td-banka">${banka.map(esc).join(' · ')}</p><ol class="cik-bos">${bos.map(b => `<li>${b.k.e} ${esc(b.metin)}</li>`).join('')}</ol>` : ''}
      <h3>${bos.length ? 2 : 1}. Match the questions and the answers.</h3>
      <div class="cik-esle"><ol>${sor.map(x => `<li>${esc(ark.ad)}: ${esc(x.q)}</li>`).join('')}</ol><ol type="a">${cev.map(x => `<li>${esc(x.a)}</li>`).join('')}</ol></div>
      ${kar.length ? `<h3>${bos.length ? 3 : 2}. Unscramble the words.</h3><ol class="cik-kar">${kar.map(x => `<li><span>${x.k.e}</span> <b>${x.h.join(' ')}</b><span class="cizgi-alan"></span></li>`).join('')}</ol>` : ''}
      <footer class="a4-alt">✦ Claude · ünitenin kendi içeriğinden hazırlanmış özgün çalışma kâğıdı · Öğretmenler Odası · English</footer></section>
      <section class="a4 cevap"><header class="a4-ust"><b>Cevap anahtarı</b> — ${s}. Sınıf · ${esc(un.ad)} · Words & sentences</header>
      ${bos.length ? `<p><b>1.</b> ${bos.map((b, i) => `${i + 1}) ${esc(b.k.en)}`).join(' · ')}</p>` : ''}
      <p><b>${bos.length ? 2 : 1}.</b> ${sor.map((x, i) => `${i + 1}-${'abcd'[cev.indexOf(x)]}`).join(', ')}</p>
      ${kar.length ? `<p><b>${bos.length ? 3 : 2}.</b> ${kar.map((x, i) => `${i + 1}) ${esc(x.k.en)}`).join(' · ')}</p>` : ''}</section>`;
  }

  /* ---------- katalog ---------- */
  const KAT = [
    { id: 'etkinlik', ad: 'Etkinlik kâğıdı', ikon: '📄', bec: 'Kelime · okuma · dil bilgisi · yazma', ne: 'Resim-kelime eşleştirme, kelime avı, cümle sıralama, sohbet tamamlama, kalıpla yazma.', uret: (s, u, t) => KAGIT.etkinlik(s, u, t), coz: 1 },
    { id: 'kelime', ad: 'Kelime ve cümle çalışması', ikon: '🔤', bec: 'Kelime · okuma · dil bilgisi', ne: 'Kelime bankalı boşluk doldurma, soru-cevap eşleştirme, harfleri karışık kelimeler.', uret: (s, u, t) => KAGIT.kelimeCumle(s, u, t), coz: 1 },
    { id: 'yazili', ad: 'Yazılıya hazırlık', ikon: '📝', bec: 'Kelime · okuma · dil bilgisi · yazma', ne: 'Çoktan seçmeli kelime ve diyalog, cümle sıralama, yazma görevi; dereceli puanlama.', uret: (s, u, t) => KAGIT.yazili(s, u, t), coz: 1 },
    { id: 'tema', ad: 'Tema sonu değerlendirme', ikon: '📊', bec: 'Dinleme · okuma · yazma · konuşma', ne: 'Dört beceri; dinleme metni, rubrikler ve 100 puanlık anahtar. Puanlar Tema Değerlendirme sayfasında girilir.', uret: (s, u) => KAGIT.tema(s, u), coz: 1 },
    { id: 'konusma', ad: 'Konuşma kartları + puanlama formu', ikon: '🗣️', bec: 'Konuşma', ne: 'Kesilip kutudan çekilen soru kartları (örnek cevaplı), 4 ölçütlü puanlama ve şube formu.', uret: (s, u) => U.konusmaHTML(s, [u]).replace('<section class="a4"><header class="a4-ust"><b>Konuşma sınavı değerlendirme', '<section class="a4 cevap"><header class="a4-ust"><b>Konuşma sınavı değerlendirme') }
  ];
  const surum = () => O.ayar('ciktiSurum', 0);
  const tohum = (s, u) => s * 100 + u + surum() * 1000;
  const parcala = html => { const d = document.createElement('div'); d.innerHTML = html; const og = [...d.children].filter(x => !x.classList.contains('cevap')), an = [...d.children].filter(x => x.classList.contains('cevap'));
    return { ogr: og.map(x => x.outerHTML).join(''), cev: an.map(x => x.outerHTML).join(''), tum: html, sayfa: og.length, csayfa: an.length }; };
  function bas(html) { const sb = O.ayar('baski') === 'sb'; $('#baski').innerHTML = html; document.body.classList.toggle('baski-sb', sb); setTimeout(() => window.print(), 80); }

  SAYFA.cikti = (uArg, sec) => {
    const S = U.S(), u = Math.min(uArg != null && uArg !== '' ? +uArg : (O.haftalar(S)[U.HS()].u ?? 0), O.uniteSayisi(S) - 1);
    const c = O.siniflar().find(x => x.kod === O.ayar('aktifSinif') && x.sinif === S) || O.siniflar().find(x => x.sinif === S), n = c ? (c.mevcut || c.ogrenciler.length || 0) : 0;
    const secili = KAT.find(k => k.id === sec) || KAT[0], p = parcala(secili.uret(S, u, tohum(S, u)));
    return `<div class="sayfa-bas"><div><h1>🖨️ Çıktılar</h1><p class="soluk">${S}. sınıf · yazdırılacak her şey burada, cevap anahtarlarıyla. Önce önizleyin, sonra yazdırın ya da PDF olarak kaydedin.</p></div>
      <div class="sag"><select data-cunite>${Array.from({ length: O.uniteSayisi(S) }, (_, i) => `<option value="${i}" ${i === u ? 'selected' : ''}>${i + 1}. ${esc(O.unite(S, i).ad)}</option>`).join('')}</select>
      <select data-baski><option value="renkli">Renkli baskı</option><option value="sb" ${O.ayar('baski') === 'sb' ? 'selected' : ''}>Siyah-beyaz baskı</option></select></div></div>
      <div class="cik-izgara"><div class="cik-liste">${KAT.map(k => { const q = parcala(k.uret(S, u, tohum(S, u)));
        return `<a class="cik-k ${k === secili ? 'secili' : ''}" href="#cikti/${u}/${k.id}"><span class="cik-ikon">${k.ikon}</span><div><b>${k.ad}${k.yeni ? ' <span class="rozet claude">yeni</span>' : ''}</b><small>${k.bec}</small><small class="soluk">${q.sayfa} sayfa öğrenci · ${q.csayfa ? q.csayfa + ' sayfa cevap anahtarı' : 'cevap anahtarı yok'}</small></div></a>`; }).join('')}
        <div class="kart-kutu cik-kopya"><b>Kaç kopya?</b><p>${c ? `${esc(c.ad)}: <b>${n}</b> öğrenci → öğrenci kâğıdından <b>${n}</b>, cevap anahtarından <b>1</b> kopya.` : 'Şube eklerseniz (Sınıflarım) kopya sayısı burada hesaplanır.'}</p>
        <button class="btn" data-hepsi>🖨️ Bu ünitenin tüm öğrenci kâğıtları</button><button class="btn" data-hepsicev>🔑 Tüm cevap anahtarları</button>
        <button class="btn" data-yenisurum title="Karışık sıraları değiştirir (iki şube için farklı kâğıt)">🔀 Yeni versiyon (şu an ${String.fromCharCode(65 + surum() % 26)})</button></div></div>
      <div class="cik-on"><div class="cik-on-bas"><div><b>${secili.ikon} ${secili.ad}</b><p class="soluk">${secili.ne}</p></div>
        <div class="satir">${secili.coz ? '<button class="btn ana" data-coz>🖍️ Tahtada çöz</button>' : ''}<button class="btn ${secili.coz ? '' : 'ana'}" data-cbas="ogr">🖨️ Öğrenci kâğıdı</button>${p.cev ? '<button class="btn" data-cbas="cev">🔴 Çözümlü öğretmen sayfası</button><button class="btn" data-cbas="ikisi">Kitap gibi: sayfa + çözümü</button>' : ''}</div></div>
        <div class="cikti-onizle ${O.ayar('baski') === 'sb' ? 'sb' : ''}">${p.ogr}${p.cev ? `<div class="cik-ayrac">🔴 Öğretmen sayfaları: aynı sayfa, cevaplar kırmızı kalemle</div>${p.cev}` : ''}</div></div></div>`;
  };
  EK.cikti = (uArg, sec) => {
    const S = U.S(), us = $('[data-cunite]'), u = +us.value, id = sec || KAT[0].id, k = KAT.find(x => x.id === id) || KAT[0];
    us.onchange = () => location.hash = 'cikti/' + us.value + '/' + id;
    const bs = $('[data-baski]'); bs.onchange = () => { O.ayarYaz('baski', bs.value); $('.cikti-onizle').classList.toggle('sb', bs.value === 'sb'); };
    $$('[data-cbas]').forEach(b => b.onclick = () => { const p = parcala(k.uret(S, u, tohum(S, u))); bas(b.dataset.cbas === 'ogr' ? p.ogr : b.dataset.cbas === 'cev' ? p.cev : p.tum); });
    const cz = $('[data-coz]'); if (cz) cz.onclick = () => KAGIT.coz(k.uret(S, u, tohum(S, u)), `${k.ad} · ${u + 1}. ünite`);
    $('[data-hepsi]').onclick = () => bas(KAT.map(x => parcala(x.uret(S, u, tohum(S, u))).ogr).join(''));
    $('[data-hepsicev]').onclick = () => bas(KAT.map(x => parcala(x.uret(S, u, tohum(S, u))).cev).join(''));
    $('[data-yenisurum]').onclick = () => { O.ayarYaz('ciktiSurum', surum() + 1); U.ciz(); };
  };
  window.CIKTI = { KAT, kelimeCumleHTML, parcala };
})();
