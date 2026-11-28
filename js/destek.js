/* KİTABA DESTEK — ders kitabının o derste işlediği beceriye göre araştırmaya dayalı destek etkinliği.
   Kitap metni kullanılmaz: etkinlik ünitenin kendi kelimeleri, kalıbı ve sohbetiyle doldurulur (Claude içeriği).
   Yaş bantları: k = 2-4. sınıf (küçük), o = 5-6, b = 7-8.
   Yöntem kaynakları YONTEMLER.md'de. */
(function () {
  const yas = s => s <= 4 ? 'k' : s <= 6 ? 'o' : 'b';
  const sec = (a, n) => a.slice(0, n);

  // Her beceri: ad, yöntem, kaynak, öğretmen adımları (yaşa göre), tahta (öğrenci ekranı) içeriği
  const Y = {
    UG: {
      ad: 'Üniteye giriş: ön bilgiyi harekete geçir', yontem: 'Şema etkinleştirme · KWL', kaynak: 'Ogle (1986) KWL; Anderson & Pearson (1984) şema kuramı',
      adim: (un, s) => yas(s) === 'k'
        ? [`Kapak resmini gösterin: "What can you see?" Çocuklar Türkçe de söyleyebilir; siz İngilizcesini tekrarlayın.`, `Üç kelimeyi hareketle öğretin (TPR): ${sec(un.kelimeler, 3).map(k => k.en).join(', ')}. Siz söyleyin, sınıf hareketi yapsın.`, `"Show me ___!" oyunu: kelimeyi söyleyin, çocuklar hareketi gösterir.`]
        : [`Tahtaya üç sütun: Know / Want to know / Learned. Ünite adı: "${un.ad}".`, `2 dk ikili konuşma: "What do you know about ${un.ad.toLowerCase()}?" Bildikleri kelimeleri K sütununa yazın.`, `Merak ettiklerini W sütununa yazdırın; ünite sonunda L sütununu birlikte doldurun.`],
      tahta: (un, s) => yas(s) === 'k'
        ? { baslik: `🌟 ${un.ad}`, soru: 'What can you see?', kelimeler: sec(un.kelimeler, 3) }
        : { baslik: `🌟 ${un.ad}`, soru: `What do you know about ${un.ad.toLowerCase()}?`, kwl: true }
    },
    R: {
      ad: 'Okuma öncesi hazırlık', yontem: 'Okuma öncesi–sırası–sonrası çerçevesi', kaynak: 'Grabe & Stoller (2011) Teaching and Researching Reading; şema kuramı',
      adim: (un, s) => [
        `Tahmin: Kitaptaki başlığa ve resimlere 1 dk baktırın: "What is the text about? Guess!" Tahminleri tahtaya yazın.`,
        `Anahtar kelimeler: metinden önce en fazla 4 kelime öğretin: ${sec(un.kelimeler, 4).map(k => k.en).join(', ')}.`,
        `Ana fikir sorusu: okumadan önce tek bir soru verin, ilk okuma yalnız bunun için: "${un.sohbet[0] ? un.sohbet[0][0] : 'What is the main idea?'}"`,
        `Kitabın etkinliğini yapın (ayrıntı için ikinci okuma). Sonra tahminleri kontrol edin: "Were you right?"`,
        yas(s) === 'b' ? `Okuma sonrası: metinle ilgili kendi cümlesini kalıpla yazdırın: "${un.cumle.k}".` : `Okuma sonrası: metindeki bir kelimeyi bulup göstersinler ("Find and point!").`],
      tahta: un => ({ baslik: '📖 Before reading', soru: 'What is the text about? Guess!', kelimeler: sec(un.kelimeler, 4) })
    },
    L: {
      ad: 'Dinleme öncesi hazırlık', yontem: 'Önce ana fikir, sonra ayrıntı; tahmin', kaynak: 'Field (2008) Listening in the Language Classroom; Vandergrift & Goh (2012)',
      adim: (un, s) => [
        `Tahmin: "Who is talking? Where are they?" Resimlerden tahmin ettirin.`,
        `Anahtar kelimeleri sesli tekrar ettirin: ${sec(un.kelimeler, 4).map(k => k.en).join(', ')}.`,
        `1. dinleme: yalnız ana fikir sorusu ("What is it about?").`,
        `2. dinleme: kitabın etkinliği (ayrıntı). Gerekirse 3. dinlemede durdurarak.`,
        yas(s) === 'k' ? `Dinleme sonrası: duyduğu kelimede ayağa kalksın (Stand up when you hear …).` : `Dinleme sonrası: gölge tekrar (shadowing): bir cümleyi konuşmacıyla birlikte söylesinler.`],
      tahta: un => ({ baslik: '🎧 Before listening', soru: 'Who is talking? Where are they?', kelimeler: sec(un.kelimeler, 4) })
    },
    S: {
      ad: 'Konuşma desteği: kalıp ve örnek', yontem: 'Cümle çerçevesi + görev döngüsü', kaynak: 'Willis (1996) A Framework for Task-Based Learning; Swain (1985) çıktı hipotezi; CEFR Companion Volume (2020)',
      adim: (un, s) => yas(s) === 'k'
        ? [`Kalıbı koro hâlinde söyletin (önce siz, sonra sınıf, sonra sıralar): "${un.cumle.k}".`, `Kukla/maske diyaloğu: siz soru sorun, gönüllü cevap versin.`, `İkili: tahtadaki örneklerden biriyle soru-cevap. Rol değişimi.`]
        : [`Görev öncesi (pre-task): Kalıbı ve 3 örneği tahtada gösterin; sesli okuyun.`, `Görev (task): İkililer kitabın konuşma etkinliğini kalıpla yapar. Siz dolaşıp yalnız dinleyin, düzeltmeyin.`, `Hazırlık (planning): 1 dk: "Prepare to tell the class."`, `Rapor (report): 2-3 ikili sınıfa anlatır. En sık 2 hatayı sonra birlikte düzeltin (dil odağı).`],
      tahta: un => ({ baslik: "🗣️ Let's talk!", kalip: un.cumle.k, ornekler: sec(un.cumle.o, 3) })
    },
    W: {
      ad: 'Yazma iskelesi', yontem: 'Model metin + yazma çerçevesi + kontrol listesi', kaynak: 'Hyland (2003) genre-based writing; süreç yazma (plan–taslak–kontrol)',
      adim: (un, s) => [
        `Model: Kalıpla 3 cümlelik örnek bir paragrafı tahtada birlikte yazın.`,
        `Çerçeve: boşluklu cümle başlangıçları verin (tahtada).`,
        `Yazma: kitabın yazma etkinliği; önce plan (3 kelime not), sonra taslak.`,
        `Kontrol listesi: ✔ büyük harf ✔ nokta ✔ ünite kelimesi kullandım ✔ kalıbı kullandım. Sıra arkadaşı kontrol etsin.`],
      tahta: un => ({ baslik: '✍️ Writing frame', kalip: un.cumle.k, ornekler: sec(un.cumle.o, 2), liste: ['Capital letter', 'Full stop .', 'Use new words', 'Use the pattern'] })
    },
    G: {
      ad: 'Dil bilgisini keşfettirme', yontem: 'Fark ettirme (noticing) + kontrollü → serbest alıştırma', kaynak: 'Schmidt (1990) noticing; Harmer (2015) ESA; Ellis (2006) form odaklı öğretim',
      adim: (un, s) => yas(s) === 'k'
        ? [`Kuralı anlatmayın; örnekleri koro hâlinde söyletin.`, `Resim/nesne göstererek kalıpla soru sorun; çocuklar cevaplasın.`]
        : [`Tahtadaki 3 örneği okuyun. "What is the same? What is different?" Kuralı öğrenciler bulsun.`, `Bulunan kuralı renkli tebeşirle işaretleyin (öğrencinin cümlesiyle).`, `Kontrollü alıştırma: kitabın etkinliği.`, `Serbest kullanım: kendi hakkında 1 cümle: "${un.cumle.k}".`],
      tahta: un => ({ baslik: '🔍 Find the rule!', ornekler: sec(un.cumle.o, 3), soru: 'What is the same? What is different?' })
    },
    Pr: {
      ad: 'Telaffuz', yontem: 'Dinle–tekrar et, sondan başa zincirleme (back-chaining)', kaynak: 'Celce-Murcia vd. (2010) Teaching Pronunciation',
      adim: (un, s) => [`Kelimeleri 🔊 düğmesiyle dinletin, koro hâlinde tekrar ettirin.`, `Uzun cümleyi sondan başa kurun: "…today." → "…it today." → tüm cümle.`, `Hızlı–yavaş–fısıltı–yüksek sesle söyletin (oyunlaştırma).`],
      tahta: un => ({ baslik: '👄 Say it!', kelimeler: sec(un.kelimeler, 5), kalip: un.cumle.o[0] })
    },
    V: {
      ad: 'Kelime: hatırlayarak tekrar', yontem: 'Aralıklı geri çağırma (spaced retrieval)', kaynak: 'Nakata (2015); Kim & Webb (2022) meta-analiz; Leitner kutuları',
      adim: (un, s) => [`Kelimeleri göstermeden sorun: resmi gösterin, sınıf hatırlasın (tekrar okumaktan daha etkili).`, `Bir dakika düellosu ya da kelime kartı oyunu (Tahta Oyunları).`, `Ödeve "Kelime kartı" görevini ekleyin; uygulama aralıklı tekrarı kendisi yapar.`],
      tahta: un => ({ baslik: '🧠 Remember!', kelimeler: sec(un.kelimeler, 6), gizli: true })
    },
    SG: {
      ad: 'Şarkı ve tekerleme', yontem: 'Tüm bedenle tepki (TPR) + ritim', kaynak: 'Asher (1969) TPR; Cameron (2001) Teaching Languages to Young Learners',
      adim: () => [`Şarkıyı bir kez dinletin; ikinci seferde her kelimeye hareket ekleyin.`, `Bir kelimeyi değiştirip yeniden söyleyin (ünite kelimeleriyle).`, `Sessiz şarkı: yalnız hareket; kim doğru yapıyor?`],
      tahta: un => ({ baslik: '🎵 Sing and move!', kelimeler: sec(un.kelimeler, 4) })
    },
    O: { ad: 'Oyun', yontem: 'Oyunla anlamlı tekrar', kaynak: 'Cameron (2001); Wright vd. (2006) Games for Language Learning',
      adim: () => [`Kitabın oyununu oynayın ya da Tahta Oyunları'ndan bu ünitenin oyununu açın.`, `Kazanan takım kalıpla bir cümle söyleyerek puanı alır.`], tahta: null },
    P: {
      ad: 'Proje: puanlama anahtarı', yontem: 'Eylem odaklı yaklaşım + rubrik', kaynak: 'CEFR Companion Volume (2020) action-oriented approach; Brookhart (2013) rubrikler',
      adim: (un, s) => [`Projeyi baştan puanlama anahtarıyla verin (tahtadaki 4 ölçüt, her biri 1-3 puan).`, `Örnek bir ürün gösterin.`, `Sunumda sınıf "two stars and a wish" ile geri bildirim versin.`],
      tahta: () => ({ baslik: '🏆 Project checklist', liste: ['I used new words', 'I used the pattern', 'It is clear and neat', 'I can present it'] })
    },
    PT: { ad: 'Alıştırma / test', yontem: 'Akran kontrolü + çıkış kartı', kaynak: 'Black & Wiliam (1998) biçimlendirici değerlendirme',
      adim: () => [`Testi bireysel yaptırın; cevapları sıra arkadaşı kontrol etsin.`, `En çok yanlış yapılan soruyu birlikte çözün.`, `Çıkış kartı: her öğrenci bir kelime ve bir cümle yazıp çıkarken verir.`],
      tahta: () => ({ baslik: '🎫 Exit ticket', liste: ['One new word', 'One sentence', 'One question'] }) },
    CY: { ad: 'Öz değerlendirme', yontem: 'Yapabilirim ifadeleri (can-do) + trafik ışığı', kaynak: 'CEFR / Avrupa Dil Portfolyosu; Black & Wiliam (1998)',
      adim: () => [`Kitabın "Check yourself" maddelerini okuyun; öğrenciler 🟢🟡🔴 ile işaretlesin.`, `🔴 diyenler için bir sonraki derste 5 dk tekrar planlayın (Derslerim → "tekrar gerekli").`],
      tahta: () => ({ baslik: '🚦 Can you do it?', liste: ['🟢 Yes, I can!', '🟡 A little', '🔴 Not yet'] }) },
    DS: null, ST: null, C: null, RV: null
  };
  Y.DS = Object.assign({}, Y.L, { ad: 'Dijital hikâye öncesi hazırlık' });
  Y.ST = Object.assign({}, Y.R, { ad: 'Resimli hikâye öncesi hazırlık' });
  Y.C = Object.assign({}, Y.UG, { ad: 'Kültür / CLIL: ön bilgi' });
  Y.RV = Y.V;

  const ONCELIK = ['UG', 'R', 'ST', 'L', 'DS', 'S', 'W', 'G', 'Pr', 'P', 'SG', 'V', 'RV', 'PT', 'CY', 'O', 'C'];

  /* kt: O.kitap(...) sonucu; un: O.unite(...). En fazla n destek önerisi. */
  function oner(s, kt, un, n) {
    if (!kt || !un) return [];
    const b = ONCELIK.filter(e => kt.bec.includes(e) && Y[e]).slice(0, n || 2);
    return b.map(e => ({ bec: e, ad: Y[e].ad, yontem: Y[e].yontem, kaynak: Y[e].kaynak, adim: Y[e].adim(un, s), tahta: Y[e].tahta ? Y[e].tahta(un, s) : null }));
  }

  const esc = x => String(x == null ? '' : x).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  /* öğrenci ekranı (akıllı tahta) */
  function tahtaHTML(t) {
    if (!t) return '';
    return `<div class="destek-tahta"><h2>${esc(t.baslik)}</h2>${t.soru ? `<p class="dt-soru">${esc(t.soru)}</p>` : ''}
      ${t.kelimeler ? `<div class="dt-kel">${t.kelimeler.map(k => `<span><i>${k.e}</i>${t.gizli ? '<b>?</b>' : `<b>${esc(k.en)}</b>`}</span>`).join('')}</div>` : ''}
      ${t.kalip ? `<p class="dt-kalip">${esc(t.kalip)}</p>` : ''}${t.ornekler ? `<ul class="dt-ornek">${t.ornekler.map(o => `<li>${esc(o)}</li>`).join('')}</ul>` : ''}
      ${t.kwl ? `<div class="dt-kwl"><div><b>K</b>I know</div><div><b>W</b>I want to know</div><div><b>L</b>I learned</div></div>` : ''}
      ${t.liste ? `<ul class="dt-liste">${t.liste.map(o => `<li>${esc(o)}</li>`).join('')}</ul>` : ''}</div>`;
  }
  /* öğretmen kartı */
  function kartHTML(x, i, dugme) {
    return `<details class="destek-k" ${i === 0 ? 'open' : ''}><summary><b>🧩 ${esc(x.ad)}</b> <small>${esc(x.yontem)}</small></summary>
      <ol>${x.adim.map(a => `<li>${esc(a)}</li>`).join('')}</ol><p class="soluk">Dayanak: ${esc(x.kaynak)}</p>
      ${dugme && x.tahta ? `<button class="btn" data-destek="${i}">🖥️ Tahtada göster</button>` : ''}</details>`;
  }
  window.DESTEK = { oner, tahtaHTML, kartHTML, Y };
})();
