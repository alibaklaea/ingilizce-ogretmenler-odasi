/* SINAV MERKEZİ — ortak öğretmenin raporu bölüm 4.
   Sınav yapısı (resmî sayfalardan; kaynak ve kontrol tarihi her sınavda yazılı), sınav tarihine göre haftalık çalışma programı,
   sınav formatında ÖZGÜN alıştırmalar (ünite kelimelerinden; gerçek sınav sorusu yok) ve yapay zekâyla özgün deneme.
   Altyapı genişletilebilir: yeni sınav = LISTE'ye bir kayıt. */
(function () {
  const O = ORTAK, $ = O.$, esc = O.esc, U = window.UYGULAMA, SAYFA = U.SAYFA, EK = U.EK;
  const B = (bec, sure, bolum, soru, acik) => ({ bec, sure, bolum, soru, acik });
  const CAM = 'Kaynak: cambridgeenglish.org sınav biçimi sayfası (Kasım 2026\'da kontrol edildi).';
  const LISTE = [
    { id: 'starters', grup: 'Cambridge Young Learners', ad: 'Cambridge Pre A1 Starters', seviye: 'Pre-A1', yas: '6–8 yaş', tam: 1, link: 'https://www.cambridgeenglish.org/exams-and-tests/starters/', kaynak: CAM,
      not: 'Geçme-kalma yok; her bölüm 5 kalkan (shield) üzerinden. Dinlemede kayıtlar iki kez dinletilir. Konuşma tek öğrenci + bir sınav görevlisi.',
      bol: [B('L', '~20 dk', 4, 20, '1) İsimden kişiye çizgi · 2) İsim/sayı yazma · 3) Doğru resmi seç (A/B/C) · 4) Resmi söylenen renklerle boya'),
        B('RW', '20 dk', 5, 25, '1) Resim-cümle ✓/✗ · 2) Büyük resim hakkında yes/no · 3) Karışık harflerden kelime · 4) Kutudaki kelimelerle boşluk · 5) Üç resimli hikâyeye tek kelimelik cevap'),
        B('S', '3–5 dk', 4, null, '1) Yönergeyle nesne göster/kart yerleştir · 2) Büyük resim soruları, "Tell me about…" · 3) Küçük resim soruları · 4) Kendisi hakkında sorular')],
      gorev: ['harf', 'tik', 'boya', 'bilmece'] },
    { id: 'movers', grup: 'Cambridge Young Learners', ad: 'Cambridge A1 Movers', seviye: 'A1', yas: '8–11 yaş', tam: 1, link: 'https://www.cambridgeenglish.org/exams-and-tests/movers/', kaynak: CAM,
      not: 'Okuma-yazmada bütün cevaplar doğru yazılmalı (yazım puanlanır).',
      bol: [B('L', '~25 dk', 5, 25, '1) İsimden kişiye çizgi · 2) Form/defterde boşluğa kelime-sayı · 3) Harfli resimleri eşleştir · 4) Beş kısa konuşma, doğru resim · 5) Boya ve tek kelime yaz'),
        B('RW', '30 dk', 6, 35, '1) Tanım-resim, kelimeyi kopyala · 2) Kısa konuşmada doğru cevap (A/B/C) · 3) Metinde boşluk + en iyi başlık · 4) Bilgi metninde doğru kelime (3 seçenek) · 5) Üç bölümlü resimli hikâye, 1–3 kelime · 6) Resim hakkında cümle tamamla/yaz'),
        B('S', '5–7 dk', 4, null, '1) İki resim arasında 4 fark · 2) Resimli hikâyeyi sürdür · 3) Dörtlü setlerde farklı olanı bul ve nedenini söyle · 4) Okul, hafta sonu, hobiler hakkında sorular')],
      gorev: ['fark', 'farkli', 'boya', 'harf', 'bilmece'] },
    { id: 'flyers', grup: 'Cambridge Young Learners', ad: 'Cambridge A2 Flyers', seviye: 'A2', yas: '9–12 yaş', tam: 1, link: 'https://www.cambridgeenglish.org/exams-and-tests/flyers/', kaynak: CAM,
      not: 'Okuma-yazmanın son bölümü üç resimden hikâye yazmadır; yazma pratiği her hafta olmalı.',
      bol: [B('L', '~25 dk', 5, 25, '1) İsimden kişiye çizgi · 2) Form/defterde boşluk · 3) Resim eşleştirme · 4) Beş konuşma, doğru resmi işaretle · 5) Boya ve kelime yaz'),
        B('RW', '40 dk', 7, 44, '1) 10 tanımı 15 kelimeyle eşleştir · 2) Diyalogda doğru cevap (A–H) · 3) Metinde kutudan kelime + başlık · 4) Bilgi metninde 3 seçenekten kelime · 5) Hikâyede 1–4 kelimeyle cümle tamamla · 6) Mektup/günlükte kelime listesi olmadan boşluk · 7) Üç resimden hikâye yaz'),
        B('S', '7–9 dk', 4, null, '1) İki resimde 4 fark · 2) Bilgi boşluğu: soru sor-cevapla · 3) Dört resimli hikâyeyi sürdür · 4) Kişisel sorular')],
      gorev: ['fark', 'farkli', 'bilmece', 'harf'] },
    { id: 'key', grup: 'Cambridge', ad: 'Cambridge A2 Key (for Schools)', seviye: 'A2', yas: '11+', tam: 1, link: 'https://www.cambridgeenglish.org/exams-and-tests/key-for-schools/', kaynak: 'Kaynak: cambridgeenglish.org (2020 biçimi). Güncelliğini resmî sayfadan kontrol edin.',
      bol: [B('RW', '60 dk', 7, 32, 'Okuma 5 bölüm (kısa metinler, eşleştirme, uzun metin, boşluk doldurma) + yazma 2 bölüm (kısa mesaj, resimli hikâye)'), B('L', '~30 dk', 5, 25, 'Kısa konuşmalar, boşluk tamamlama, eşleştirme'), B('S', '8–10 dk', 2, null, 'Çift öğrenci: kişisel sorular, ardından görsel üzerinden karşılıklı konuşma')],
      gorev: ['bilmece', 'fark'] },
    { id: 'pet', grup: 'Cambridge', ad: 'Cambridge B1 Preliminary (for Schools)', seviye: 'B1', yas: '12+', tam: 1, link: 'https://www.cambridgeenglish.org/exams-and-tests/preliminary-for-schools/', kaynak: 'Kaynak: cambridgeenglish.org (2020 biçimi). Güncelliğini resmî sayfadan kontrol edin.',
      bol: [B('R', '45 dk', 6, 32, 'Kısa metinler, eşleştirme, uzun metin, boşluklu metin, kelime seçimi, açık boşluk'), B('W', '45 dk', 2, 2, 'E-posta (~100 kelime) + makale ya da hikâye (~100 kelime)'), B('L', '~30 dk', 4, 25, 'Kısa konuşmalar, boşluk tamamlama, uzun konuşma'), B('S', '12–14 dk', 4, null, 'Kişisel sorular, fotoğraf anlatma, ortak karar görevi, tartışma')],
      gorev: ['fark'] },
    { id: 'first', grup: 'Cambridge', ad: 'Cambridge B2 First (for Schools)', seviye: 'B2', yas: '14+', tam: 1, link: 'https://www.cambridgeenglish.org/exams-and-tests/first-for-schools/', kaynak: 'Kaynak: cambridgeenglish.org. Güncelliğini resmî sayfadan kontrol edin.',
      bol: [B('RU', '1 sa 15 dk', 7, 52, 'Okuma ve İngilizce kullanımı: çoktan seçmeli boşluk, açık boşluk, kelime türetme, anahtar kelimeyle dönüşüm, uzun metinler'), B('W', '1 sa 20 dk', 2, 2, 'Zorunlu deneme (essay) + seçmeli görev (makale, e-posta, inceleme…)'), B('L', '~40 dk', 4, 30, 'Kısa parçalar, cümle tamamlama, eşleştirme, uzun görüşme'), B('S', '14 dk', 4, null, 'Çift öğrenci: kişisel, fotoğraf karşılaştırma, ortak görev, tartışma')],
      gorev: ['fark'] },
    { id: 'hippo', grup: 'Yarışma', ad: 'Hippo English Contest (Hippo İngilizce Dil Yarışması)', seviye: 'Pre-A1 – B2', yas: 'İlkokul–lise', tam: 1, link: 'https://www.hippo-olympiad.org/',
      kaynak: 'Kategori adları ve sınıf eşleşmesi ülkeye ve yıla göre değişir; Türkiye düzenleyicisinin güncel yönetmeliğini esas alın.',
      not: 'Genel yapı: ön eleme (çevrim içi, çoktan seçmeli okuma + İngilizce kullanımı) → yarı final → final (genellikle yazılı test + serbest yazma). Kategoriler sınıfa göre (Little Hippo, Hippo 1, 2, 3, 4…). Final aşaması ön elemeden bir seviye zordur.',
      bol: [B('RU', 'kategoriye göre', '—', '~50', 'Ön eleme: okuma ve İngilizce kullanımı, çoktan seçmeli'), B('W', 'final', '—', null, 'Üst kategorilerde serbest yazma (100–200 kelime)')],
      gorev: ['bilmece', 'harf'] },
    { id: 'udsp', grup: 'MEB', ad: 'MEB UDSP Yabancı Dil Yeterlilik Sınavı', seviye: 'kılavuza göre', yas: 'Ortaokul → IB/UDSP lise', tam: 1, link: 'https://www.meb.gov.tr/',
      kaynak: '2026 uygulaması (27 Haziran 2026) haberlerine göre. Her yıl yayımlanan güncel MEB kılavuzunu esas alın.',
      not: 'İngilizce veya Almanca. 2026\'da 50 soru, 110 dakika; puan 2 yıl geçerli. Soru türleri: kelime, dil bilgisi, boşluk doldurma (en çok soru), çeviri (iki yönlü), paragraf ve diğer başlıklar. IB\'ye hazırlıkta akademik İngilizce (çıkarım, gerekçelendirme, akademik kelime, yazılı anlatım) ayrıca çalışılmalı.',
      bol: [B('V', '110 dk (tümü)', '—', 7, 'Kelime bilgisi'), B('G', '', '—', 7, 'Dil bilgisi'), B('RU', '', '—', 10, 'Boşluk doldurma (cloze)'), B('T', '', '—', 4, 'Çeviri: 2 İngilizce→Türkçe, 2 Türkçe→İngilizce'), B('R', '', '—', '6+', 'Paragraf ve diğer okuma başlıkları')],
      gorev: [] },
    { id: 'lgs', grup: 'MEB', ad: 'LGS İngilizce ve okul yazılıları', seviye: 'A1–A2', yas: '8. sınıf', tam: 1, link: '#sinav', kaynak: 'MEB. Okul yazılıları ve OYSS tabloları için "Okul sınavları" sayfası.',
      not: 'LGS sözel oturumunda 10 İngilizce sorusu: kısa diyalog, okuma, kelime-anlam. Uygulamadaki Sınav Hazırlık sayfasında üniteye göre hazırlık kâğıdı ve konuşma provası var.',
      bol: [B('R', 'sözel oturum içinde', '—', 10, 'Diyalog tamamlama, okuma, kelime-anlam, görsel/tablo yorumu')], gorev: [] },
    { id: 'yds', grup: 'Ulusal', ad: 'YDS / e-YDS / YÖKDİL', seviye: 'B2–C1', yas: 'Yetişkin', tam: 1, link: 'https://www.osym.gov.tr/', kaynak: 'ÖSYM kılavuzu.',
      bol: [B('RU', '180 dk', '—', 80, 'Kelime, dil bilgisi, cloze, cümle tamamlama, çeviri, paragraf, diyalog, anlamı bozan cümle')], gorev: [] },
    { id: 'ydt', grup: 'Ulusal', ad: 'YDT (YKS Yabancı Dil Testi)', seviye: 'B1–B2', yas: '12. sınıf', tam: 1, link: 'https://www.osym.gov.tr/', kaynak: 'ÖSYM kılavuzu.',
      bol: [B('RU', '180 dk', '—', 80, 'Kelime, dil bilgisi, cloze, cümle tamamlama, çeviri, paragraf, diyalog')], gorev: [] },
    { id: 'ielts', grup: 'Uluslararası', ad: 'IELTS Academic / General Training', seviye: 'B1–C2', yas: '16+', tam: 1, link: 'https://www.ielts.org/', kaynak: 'ielts.org. Güncelliğini resmî sayfadan kontrol edin.',
      bol: [B('L', '30 dk', 4, 40, 'Dört kayıt, çeşitli soru tipleri'), B('R', '60 dk', 3, 40, 'Academic: akademik metinler; GT: günlük/iş metinleri'), B('W', '60 dk', 2, 2, 'Görev 1 (grafik / mektup) + Görev 2 (deneme)'), B('S', '11–14 dk', 3, null, 'Kişisel sorular, 2 dk konuşma kartı, tartışma')], gorev: [] },
    ...[['cae', 'Cambridge C1 Advanced', 'C1', 'https://www.cambridgeenglish.org/exams-and-tests/advanced/'], ['cpe', 'Cambridge C2 Proficiency', 'C2', 'https://www.cambridgeenglish.org/exams-and-tests/proficiency/'],
      ['toefl', 'TOEFL iBT', 'B1–C2', 'https://www.ets.org/toefl.html'], ['toeic', 'TOEIC', 'A1–C1', 'https://www.ets.org/toeic.html'], ['pte', 'PTE Academic', 'B1–C2', 'https://www.pearsonpte.com/'],
      ['sat', 'SAT Reading and Writing', 'B2–C1', 'https://satsuite.collegeboard.org/sat'], ['prof', 'Üniversite hazırlık atlama (Proficiency) / seviye belirleme', 'B1–B2', '']].map(([id, ad, seviye, link]) => ({ id, grup: 'Sırada', ad, seviye, yas: '', tam: 0, link, bol: [], gorev: [] }))
  ];
  const bul = id => LISTE.find(x => x.id === id);
  const BAD = { L: '🎧 Dinleme', RW: '📖✍️ Okuma ve yazma', S: '🗣️ Konuşma', R: '📖 Okuma', W: '✍️ Yazma', RU: '📖 Okuma + İngilizce kullanımı', V: '🔤 Kelime', G: '🧩 Dil bilgisi', T: '🔁 Çeviri' };

  /* ---------- özgün alıştırma üreticileri (ünite kelimeleri + emoji) ---------- */
  // YLE görevleri için somut, resmi çizilebilen adlar (sıfat, fiil, soyut kelime yok)
  const SOMUT = new Set('teacher friend classroom library garden pencil book desk rubber head eyes hands shoes hat mother father sister brother baby house bedroom kitchen bathroom sofa dog cat water milk apple banana bread egg carrot tomato chicken gym birthday cake balloon gift scissors glue jacket jeans boots cousin aunt uncle farm village cow horse sheep cheese soup juice sandwich waiter flag hero doctor farmer pilot vet hospital umbrella coat gloves pizza lemonade paper cup uniform coach glasses trainers picnic museum castle mosque forest jungle island desert ocean insect necklace wallet engineer dentist apartment cooker curtain robot planet'.split(' '));
  function havuz() {
    const l = [], gor = new Set();
    [2, 3, 4, 5, 6].forEach(s => (ICERIK[s] || []).forEach((c, u) => c.k.forEach(str => { const k = O.kelime(str);
      if (k.e && SOMUT.has(k.en) && /^\p{Extended_Pictographic}/u.test(k.e) && !gor.has(k.en) && !gor.has(k.e)) { gor.add(k.en); gor.add(k.e); l.push({ ...k, s, u, tema: (MEB.sinif[s].uniteler[u] || {}).ad }); } })));
    return l;
  }
  const RENK = [['red', '#e11d48'], ['blue', '#2563eb'], ['green', '#16a34a'], ['yellow', '#eab308'], ['orange', '#f97316'], ['purple', '#9333ea'], ['pink', '#ec4899'], ['brown', '#92400e']];
  const GOREV = {
    fark: { ad: 'İki resimde 4 fark', bec: 'Konuşma (Movers/Flyers 1. bölüm)', uret(t) { const h = O.karistir(havuz(), t), a = h.slice(0, 9), b = a.slice(), deg = O.karistir([0, 1, 2, 3, 4, 5, 6, 7, 8], t + 1).slice(0, 4).sort((x, y) => x - y);
        deg.forEach((i, j) => b[i] = h[9 + j]); const iz = (l, k) => `<div class="sm-izgara">${l.map(x => `<span>${x.e}</span>`).join('')}</div>`;
        return { ogr: `<p class="sm-yon">Look at the pictures. Find four differences. Tell your teacher.</p><div class="sm-iki"><div><b>A</b>${iz(a)}</div><div><b>B</b>${iz(b)}</div></div>
          <p class="sm-kalip">In picture A there is a … , but in picture B there is a … .</p>`, cev: `<ol>${deg.map(i => `<li>In picture A there is a <b>${a[i].en}</b>, but in picture B there is a <b>${b[i].en}</b>.</li>`).join('')}</ol>` }; } },
    farkli: { ad: 'Hangisi farklı? Neden?', bec: 'Konuşma (Movers 3. bölüm)', uret(t) { const h = havuz(), temalar = {}; h.forEach(k => (temalar[k.s + '-' + k.u] = temalar[k.s + '-' + k.u] || []).push(k));
        const ad = O.karistir(Object.keys(temalar).filter(k => temalar[k].length >= 3), t), set = [];
        for (let i = 0; i < 4 && i * 2 + 1 < ad.length; i++) { const uc = O.karistir(temalar[ad[i * 2]], t + i).slice(0, 3), tek = O.karistir(temalar[ad[i * 2 + 1]], t + 10 + i)[0], hepsi = O.karistir(uc.concat(tek), t + 20 + i); set.push({ hepsi, tek, tema: uc[0].tema }); }
        return { ogr: `<p class="sm-yon">Which one is different? Why?</p>${set.map((x, i) => `<div class="sm-set"><b>${i + 1}</b>${x.hepsi.map(k => `<span>${k.e}</span>`).join('')}</div>`).join('')}`,
          cev: `<ol>${set.map(x => `<li><b>${x.tek.e} ${x.tek.en}</b> — the others are about "${esc(x.tema)}".</li>`).join('')}</ol><p class="soluk">Öğrenci kendi mantıklı gerekçesini söylerse kabul edin.</p>` }; } },
    harf: { ad: 'Karışık harflerden kelime', bec: 'Okuma-yazma (Starters 3. bölüm)', uret(t) { const l = O.karistir(havuz().filter(k => k.en.length <= 7), t).slice(0, 8);
        return { ogr: `<p class="sm-yon">Look at the pictures and the letters. Write the words.</p><ol class="sm-harf">${l.map((k, i) => { let h = O.karistir(k.en.split(''), t + i); if (h.join('') === k.en) h = h.reverse(); return `<li><span class="sm-emo">${k.e}</span><b>${h.join(' ')}</b><span class="sm-tire">${k.en.split('').map(() => '_').join(' ')}</span></li>`; }).join('')}</ol>`,
          cev: `<ol>${l.map(k => `<li>${k.e} ${k.en}</li>`).join('')}</ol>` }; } },
    tik: { ad: 'Bak ve ✓ / ✗', bec: 'Okuma-yazma (Starters 1. bölüm)', uret(t) { const h = O.karistir(havuz(), t), l = h.slice(0, 8).map((k, i) => ({ k, dogru: (t + i) % 2 === 0, yazi: (t + i) % 2 === 0 ? k.en : h[8 + i].en }));
        return { ogr: `<p class="sm-yon">Look and read. Put a tick (✓) or a cross (✗).</p><ol class="sm-tik">${l.map(x => `<li><span class="sm-emo">${x.k.e}</span>This is a ${x.yazi}. <span class="sm-kutu">☐</span></li>`).join('')}</ol>`,
          cev: `<ol>${l.map(x => `<li>${x.dogru ? '✓' : '✗ (' + x.k.en + ')'}</li>`).join('')}</ol>` }; } },
    boya: { ad: 'Dinle ve boya', bec: 'Dinleme (Starters 4 / Movers 5. bölüm)', ses: 1, uret(t) { const l = O.karistir(havuz(), t).slice(0, 8), r = O.karistir(RENK, t + 3), k = l.slice(0, 5).map((x, i) => ({ x, r: r[i] }));
        return { ogr: `<p class="sm-yon">Listen and colour. (Öğretmen ▶ ile cümleleri okutur.)</p><div class="sm-izgara buyuk">${l.map(x => `<span>${x.e}<small>${x.en}</small></span>`).join('')}</div>`,
          cev: `<ol>${k.map(y => `<li><span style="color:${y.r[1]}">●</span> Colour the ${y.x.en} ${y.r[0]}.</li>`).join('')}</ol>`, cumleler: k.map(y => `Can you see the ${y.x.en}? Colour the ${y.x.en} ${y.r[0]}.`) }; } },
    bilmece: { ad: 'Kim / ne bu? (tanım)', bec: 'Okuma (Flyers 1. bölüm tarzı)', uret(t) { const l = O.karistir(havuz(), t).slice(0, 6), sec = O.karistir(l.concat(O.karistir(havuz(), t + 5).filter(k => !l.includes(k)).slice(0, 3)), t + 2);
        return { ogr: `<p class="sm-yon">Read and write the word. The words are in the box.</p><p class="td-banka">${sec.map(k => k.en).join(' · ')}</p><ol>${l.map(k => `<li>${k.e} → It is in the unit "${esc(k.tema)}". It begins with "${k.en[0]}" and has ${k.en.length} letters. ____________</li>`).join('')}</ol>`,
          cev: `<ol>${l.map(k => `<li>${k.en}</li>`).join('')}</ol>` }; } }
  };

  /* ---------- sınava göre program ---------- */
  function program(sv, tarih, dersSayi) {
    const gun = Math.ceil((new Date(tarih) - Date.now()) / 864e5), n = Math.max(1, Math.floor(gun / 7));
    const bol = sv.bol.length ? sv.bol : [B('RU', '', '', '', 'Genel')], h = [];
    const ad = b => BAD[b.bec] || b.bec, parca = []; let sayac = 0;
    // her bölümün kısımları ikişer ikişer haftalara dağılır (bütün bölüm aynı haftaya yığılmaz)
    bol.forEach(b => { const k = b.acik.split(' · '); for (let j = 0; j < k.length; j += 2) parca.push({ b, p: k.slice(j, j + 2) }); });
    for (let i = 1; i <= n; i++) {
      let odak, is;
      if (i === 1) { odak = 'Başlangıç değerlendirmesi'; is = 'Seviye testi + her bölümden kısa deneme; eksikleri not edin. Sınav biçimini öğrenciyle birlikte inceleyin.'; }
      else if (i === n) { odak = 'Son hafta'; is = 'Hafif tekrar, sınav günü planı (saat, kimlik, kalem), kısa güven verici alıştırmalar; yeni konu yok.'; }
      else if (i === n - 1 && n >= 4) { odak = 'Tam deneme'; is = 'Süreli, tam deneme sınavı; sonra hataların analizi ve zaman yönetimi stratejisi.'; }
      else if (i % 4 === 0) { odak = 'Mini deneme'; is = 'Bir bölümün süreli denemesi + kelime tekrarı; ilerlemeyi başlangıçla karşılaştırın.'; }
      else { const pr = parca[(sayac++) % parca.length]; odak = ad(pr.b); is = `${pr.p.join('; ')}. Her derste 10 dk kelime (aralıklı tekrar), soru tipinin stratejisi, 2-3 örnek görev.`; }
      h.push({ i, odak, is });
    }
    return { gun, n, h, toplam: n * (dersSayi || 1) };
  }

  /* ---------- sayfalar ---------- */
  SAYFA.sinavmerkezi = (id, ogr) => {
    if (id) return detayHTML(bul(id), ogr);
    const gruplar = {}; LISTE.forEach(x => (gruplar[x.grup] = gruplar[x.grup] || []).push(x));
    return `<div class="sayfa-bas"><div><h1>🎓 Sınav Merkezi</h1><p class="soluk">Sınavın yapısı, sınav tarihine göre çalışma programı, sınav formatında özgün alıştırmalar ve yapay zekâyla deneme. Okul yazılıları ve OYSS için <a href="#sinav">Okul sınavları</a>.</p></div></div>
      ${Object.entries(gruplar).map(([g, l]) => `<h2 class="sm-grup">${esc(g)}</h2><div class="sm-kartlar">${l.map(x => `<a class="kart-kutu sm-kart ${x.tam ? '' : 'pasif'}" href="${x.id === 'lgs' ? '#sinavmerkezi/lgs' : '#sinavmerkezi/' + x.id}"><b>${esc(x.ad)}</b><small>${esc(x.seviye)}${x.yas ? ' · ' + esc(x.yas) : ''}</small>${x.tam ? `<small>${x.bol.length ? x.bol.length + ' bölüm' : ''}${x.gorev.length ? ' · ' + x.gorev.length + ' alıştırma türü' : ''}</small>` : '<small class="soluk">sırada: yapı bilgisi + program</small>'}</a>`).join('')}</div>`).join('')}`;
  };
  let T = { tohum: 1 };
  function detayHTML(x, ogrId) {
    if (!x) return '<div class="kart-kutu">Sınav bulunamadı. <a href="#sinavmerkezi">Sınav Merkezi</a></div>';
    if (T.key !== x.id + '/' + (ogrId || '')) T = { tohum: T.tohum, key: x.id + '/' + (ogrId || '') };
    const ogr = ogrId && window.PORTFOY ? PORTFOY.bul(ogrId) : null, ogrl = window.PORTFOY ? PORTFOY.liste() : [];
    const tarih = T.tarih || (ogr && ogr.sinavTarih) || '', ds = T.dersSayi || (ogr && ogr.dersSayi) || 2, p = tarih ? program(x, tarih, ds) : null;
    return `<div class="sayfa-bas"><div><h1>${esc(x.ad)}</h1><p class="soluk">${esc(x.seviye)}${x.yas ? ' · ' + esc(x.yas) : ''}${x.link ? ` · <a href="${x.link}" ${x.link[0] === '#' ? '' : 'target="_blank" rel="noopener"'}>resmî sayfa ↗</a>` : ''}</p></div><div class="sag"><a class="btn" href="#sinavmerkezi">← Tüm sınavlar</a></div></div>
      ${x.tam ? `<div class="kart-kutu"><h2>Sınavın yapısı</h2>${x.bol.length ? `<table class="plan"><thead><tr><th>Bölüm</th><th>Süre</th><th>Kısım</th><th>Soru</th><th>Görevler</th></tr></thead><tbody>${x.bol.map(b => `<tr><td><b>${BAD[b.bec] || b.bec}</b></td><td>${esc(b.sure)}</td><td class="sayi">${b.bolum}</td><td class="sayi">${b.soru ?? '—'}</td><td>${esc(b.acik)}</td></tr>`).join('')}</tbody></table>` : ''}
        ${x.not ? `<p>${esc(x.not)}</p>` : ''}<p class="soluk">${esc(x.kaynak || '')}</p></div>` : `<div class="kart-kutu"><p>Bu sınavın ayrıntılı yapısı ve alıştırmaları sırada. Şimdilik sınav tarihine göre genel program ve yapay zekâyla deneme kullanılabilir.${x.link ? ` Resmî bilgi: <a href="${x.link}" target="_blank" rel="noopener">${x.link.replace('https://', '')}</a>` : ''}</p></div>`}
      <div class="iki-kolon"><form class="kart-kutu" id="sm-prog"><h2>📅 Sınav tarihine göre program</h2>
        <label>Öğrenci <select name="ogr"><option value="">— genel —</option>${ogrl.map(o => `<option value="${o.id}" ${o.id === ogrId ? 'selected' : ''}>${esc(o.ad)}</option>`).join('')}</select></label>
        <label>Sınav tarihi <input type="date" name="tarih" value="${tarih}" required></label><label>Haftada ders <input type="number" name="ds" min="1" max="7" value="${ds}"></label>
        ${p ? `<p><b>${p.gun} gün · ${p.n} hafta · yaklaşık ${p.toplam} ders</b></p><table class="plan"><thead><tr><th>Hafta</th><th>Odak</th><th>Ne yapılır</th></tr></thead><tbody>${p.h.map(w => `<tr><td class="sayi">${w.i}</td><td><b>${esc(w.odak)}</b></td><td>${esc(w.is)}</td></tr>`).join('')}</tbody></table>
          <div class="satir"><button class="btn" type="button" data-progbas>🖨️ Programı yazdır</button>${ogr ? '' : ''}<a class="btn" href="#seviye">🎯 Başlangıç seviye testi</a></div>` : '<p class="soluk">Tarihi seçin; hafta hafta program çıkar. Öğrenci seçilirse portföydeki sınav tarihi kullanılır.</p>'}</form>
      <div class="kart-kutu"><h2>🧩 Sınav formatında alıştırma <span class="rozet claude">✦ özgün</span></h2>${x.gorev.length ? `<p class="soluk">Ünite kelimelerinden üretilir; gerçek sınav sorusu değildir. "Yenile" farklı bir set getirir.</p>
        <div class="sm-gorevler">${x.gorev.map(g => `<div class="sm-gorev"><b>${GOREV[g].ad}</b><small>${GOREV[g].bec}</small><span><button class="mini-btn" data-gt="${g}">⛶ Tahtada</button> <button class="mini-btn" data-gb="${g}">🖨️ Cevaplı kâğıt</button></span></div>`).join('')}</div>
        <p><button class="btn" data-yenile>🔄 Yenile (set ${T.tohum})</button></p>` : '<p class="soluk">Bu sınav için hazır alıştırma türü henüz yok; yapay zekâ ile özgün deneme hazırlayın.</p>'}
        <h3>🤖 Yapay zekâ ile özgün deneme</h3><label>Bölüm <select id="sm-bol">${(x.bol.length ? x.bol : [{ bec: 'genel', acik: 'genel' }]).map((b, i) => `<option value="${i}">${BAD[b.bec] || b.bec}</option>`).join('')}</select></label>
        <div class="satir"><button class="btn ana" data-smyz ${window.YZ && YZ.hazir() ? '' : 'disabled title="Asistan sayfasından bağlantı kurun"'}>✨ Deneme hazırla</button><button class="btn" data-smistem>📋 İstemi kopyala</button></div><div id="sm-yz" class="yz-cikti"></div></div></div>`;
  }
  const smIstem = (x, i, ogrId) => { const b = x.bol[i]; const a = O.oku('yz', {});
    return `${ogrId && window.PORTFOY ? PORTFOY.ozet(ogrId, a.adGizle !== false) + '\n' : ''}Exam: ${x.ad} (level ${x.seviye}).${b ? ` Section: ${BAD[b.bec] || b.bec}, ${b.sure}, ${b.bolum} parts, ${b.soru || ''} questions. Task types: ${b.acik}.` : ''}
Write an ORIGINAL practice test for this section that imitates the official task types and difficulty, but do not reproduce any real exam material. Describe any pictures in brackets [picture: …] so the teacher can draw or find them. Include timing advice for the teacher (in Turkish) and finish with "## Answer Key".`; };
  function gorevSayfa(g, t, tam) {
    const r = GOREV[g].uret(t);
    if (tam === 'tahta') { const d = document.createElement('div'); d.className = 'yz-tahta';
      d.innerHTML = `<div class="yz-tahta-bar"><b>${GOREV[g].ad}</b><span>${r.cumleler ? '<button class="btn" data-k="s">▶ Cümleleri oku</button>' : ''}<button class="btn" data-k="c">👁 Cevaplar</button><button class="btn" data-k="x">✕</button></span></div><div class="yz-tahta-govde sm-tahta">${r.ogr}<div class="sm-cevap" hidden>${r.cev}</div></div>`;
      d.querySelector('[data-k="x"]').onclick = () => { d.remove(); speechSynthesis && speechSynthesis.cancel(); if (document.fullscreenElement) document.exitFullscreen(); };
      d.querySelector('[data-k="c"]').onclick = () => { const c = d.querySelector('.sm-cevap'); c.hidden = !c.hidden; };
      const s = d.querySelector('[data-k="s"]'); if (s) s.onclick = () => { let i = 0; const sira = () => { if (i < r.cumleler.length) { O.soyle(r.cumleler[i++], 'en-GB', 0.85); setTimeout(sira, 5200); } }; sira(); };
      document.body.appendChild(d); if (d.requestFullscreen) d.requestFullscreen().catch(() => {}); return; }
    $('#baski').innerHTML = `<section class="a4"><header class="a4-ust"><div><b>${esc(GOREV[g].ad)}</b> · ${esc(GOREV[g].bec)}</div><div>Name: ____________ Date: ______</div></header><div class="sm-kagit">${r.ogr}</div><footer class="a4-alt">✦ Özgün alıştırma (sınav biçimine benzer; gerçek sınav sorusu değildir) · Öğretmenler Odası · English</footer></section>
      <section class="a4 cevap"><header class="a4-ust"><div><b>${esc(GOREV[g].ad)}</b> — cevap anahtarı</div></header><div class="sm-kagit sm-anahtar">${r.cev}${r.cumleler ? '<h3>Dinleme metni</h3><ol>' + r.cumleler.map(c => `<li>${esc(c)}</li>`).join('') + '</ol>' : ''}</div></section>`;
    setTimeout(() => print(), 80);
  }
  EK.sinavmerkezi = (id, ogrId) => {
    const x = bul(id); if (!x) return; const f = $('#sm-prog');
    f.onchange = () => { T.tarih = f.tarih.value; T.dersSayi = +f.ds.value; const o = f.ogr.value;
      if (o && o !== ogrId) { const p = PORTFOY.bul(o); T.tarih = p.sinavTarih || T.tarih; T.dersSayi = p.dersSayi || T.dersSayi; location.hash = `sinavmerkezi/${id}/${o}`; return; }
      if (!o && ogrId) { location.hash = 'sinavmerkezi/' + id; return; } U.ciz(); };
    const pb = $('[data-progbas]'); if (pb) pb.onclick = () => { const p = program(x, T.tarih || f.tarih.value, T.dersSayi || +f.ds.value), o = ogrId && PORTFOY.bul(ogrId);
      $('#baski').innerHTML = `<section class="a4"><header class="a4-ust"><div><b>${esc(x.ad)}</b> çalışma programı${o ? ' · ' + esc(o.ad) : ''}</div><div>Sınav: ${new Date(f.tarih.value).toLocaleDateString('tr-TR')}</div></header>
        <p>${p.gun} gün · ${p.n} hafta · yaklaşık ${p.toplam} ders</p><table class="plan"><thead><tr><th>Hafta</th><th>Odak</th><th>Ne yapılır</th><th>✓</th></tr></thead><tbody>${p.h.map(w => `<tr><td>${w.i}</td><td><b>${esc(w.odak)}</b></td><td>${esc(w.is)}</td><td style="width:10mm"></td></tr>`).join('')}</tbody></table><footer class="a4-alt">Öğretmenler Odası · English · Sınav Merkezi</footer></section>`; setTimeout(() => print(), 80); };
    document.querySelectorAll('[data-gt]').forEach(b => b.onclick = () => gorevSayfa(b.dataset.gt, T.tohum * 97, 'tahta'));
    document.querySelectorAll('[data-gb]').forEach(b => b.onclick = () => gorevSayfa(b.dataset.gb, T.tohum * 97));
    const y = $('[data-yenile]'); if (y) y.onclick = () => { T.tohum++; U.ciz(); };
    $('[data-smistem]').onclick = () => YZ.istemKopyala(smIstem(x, +$('#sm-bol').value, ogrId));
    $('[data-smyz]').onclick = async () => { const el = $('#sm-yz'); el.innerHTML = '<p class="soluk">⏳ Hazırlanıyor…</p>';
      try { const t = await YZ.cagir(smIstem(x, +$('#sm-bol').value, ogrId), (d, tam) => { el.innerHTML = YZ.md(tam); }), bas = x.ad + ' · özgün deneme';
        el.innerHTML = YZ.md(t) + '<div class="satir"><button class="btn" data-b>🖨️ Yazdır</button><button class="btn" data-a>💾 Arşive kaydet</button></div>';
        el.querySelector('[data-b]').onclick = () => YZ.bas(YZ.baskiHTML(bas, t, 'YZ'));
        el.querySelector('[data-a]').onclick = () => { YZ.arsivEkle({ id: 'm' + Date.now().toString(36), baslik: bas, ikon: '🎓', kisa: x.ad, metin: t, tarih: Date.now() }); alert('Arşive kaydedildi.'); };
      } catch (e) { el.innerHTML = '<p class="yz-hata">❌ ' + esc(e.message) + '</p>'; } };
  };
  window.SINAVM = { LISTE, bul, program, GOREV, havuz };
})();
