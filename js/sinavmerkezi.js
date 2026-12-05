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
      strateji: ['Boşluk doldurma (cloze) en çok soruyu alır: boşluğun öncesi ve sonrası birlikte okunur; bağlaçlar ve edatlar ayrı çalışılır.', 'Çeviride anlam bütünlüğü esastır: önce cümlenin özne-yüklemini bulun, sonra yan cümleleri yerleştirin.', 'Paragraf sorularında önce soruyu okuyun; "anlam bütünlüğünü bozan cümle" sorularında konudan sapan cümleyi arayın.', '110 dakika / 50 soru ≈ soru başına 2 dk; paragraflara zaman ayırmak için kelime-dil bilgisini hızlı geçin.'],
      bol: [B('V', '110 dk (tümü)', '—', 7, 'Kelime bilgisi'), B('G', '', '—', 7, 'Dil bilgisi'), B('RU', '', '—', 10, 'Boşluk doldurma (cloze)'), B('T', '', '—', 4, 'Çeviri: 2 İngilizce→Türkçe, 2 Türkçe→İngilizce'), B('R', '', '—', '6+', 'Paragraf ve diğer okuma başlıkları')],
      gorev: [] },
    { id: 'lgs', grup: 'MEB', ad: 'LGS İngilizce ve okul yazılıları', seviye: 'A1–A2', yas: '8. sınıf', tam: 1, link: '#sinav', kaynak: 'MEB. Okul yazılıları ve OYSS tabloları için "Okul sınavları" sayfası.',
      not: 'LGS sözel oturumunda 10 İngilizce sorusu: kısa diyalog, okuma, kelime-anlam. Uygulamadaki Sınav Hazırlık sayfasında üniteye göre hazırlık kâğıdı ve konuşma provası var.',
      bol: [B('R', 'sözel oturum içinde', '—', 10, 'Diyalog tamamlama · Okuma · Kelime-anlam · Görsel/tablo yorumu')], gorev: ['lgs'],
      strateji: ['Diyalog sorularında boşluktan SONRAKİ cümle cevabı belirler; önce onu okuyun.', 'Grafik/tablo sorularında seçenekleri tek tek grafikle karşılaştırın; "NOT" ve "TRUE" sözcüklerinin altını çizin.', 'Bilinmeyen kelimede bağlamdan tahmin: ünite konusu ve resim ipucu verir.'] },
    { id: 'yds', grup: 'Ulusal', ad: 'YDS / e-YDS / YÖKDİL', seviye: 'B2–C1', yas: 'Yetişkin', tam: 1, link: 'https://www.osym.gov.tr/', kaynak: 'ÖSYM kılavuzu.',
      bol: [B('RU', '180 dk', '—', 80, 'Kelime, dil bilgisi, cloze, cümle tamamlama, çeviri, paragraf, diyalog, anlamı bozan cümle')], gorev: [] },
    { id: 'ydt', grup: 'Ulusal', ad: 'YDT (YKS Yabancı Dil Testi)', seviye: 'B1–B2', yas: '12. sınıf', tam: 1, link: 'https://www.osym.gov.tr/', kaynak: 'ÖSYM kılavuzu.',
      bol: [B('RU', '180 dk', '—', 80, 'Kelime, dil bilgisi, cloze, cümle tamamlama, çeviri, paragraf, diyalog')], gorev: [] },
    { id: 'ielts', grup: 'Uluslararası', ad: 'IELTS Academic / General Training', seviye: 'B1–C2', yas: '16+', tam: 1, link: 'https://www.ielts.org/', kaynak: 'ielts.org. Güncelliğini resmî sayfadan kontrol edin.',
      bol: [B('L', '30 dk', 4, 40, 'Dört kayıt, çeşitli soru tipleri'), B('R', '60 dk', 3, 40, 'Academic: akademik metinler; GT: günlük/iş metinleri'), B('W', '60 dk', 2, 2, 'Görev 1 (grafik / mektup) + Görev 2 (deneme)'), B('S', '11–14 dk', 3, null, 'Kişisel sorular, 2 dk konuşma kartı, tartışma')], gorev: [] },
    { id: 'cae', grup: 'Cambridge', ad: 'Cambridge C1 Advanced', seviye: 'C1', yas: '16+', tam: 1, link: 'https://www.cambridgeenglish.org/exams-and-tests/advanced/', kaynak: CAM,
      bol: [B('RU', '1 sa 30 dk', 8, 56, 'Çoktan seçmeli boşluk · Açık boşluk · Kelime türetme · Anahtar kelimeyle dönüşüm (3–6 kelime) · Uzun metin, çoktan seçmeli · Metinler arası eşleştirme · Paragraf yerleştirme · Çoklu eşleştirme'),
        B('W', '1 sa 30 dk', 2, 2, 'Zorunlu deneme (220–260 kelime) · Seçmeli: mektup/e-posta, öneri, rapor ya da inceleme (220–260)'), B('L', '~40 dk', 4, 30, 'Üç kısa konuşma, çoktan seçmeli · Monologda cümle tamamlama · Uzun konuşma, çoktan seçmeli · Beş konuşmacı, iki görevli eşleştirme'),
        B('S', '15 dk (çift)', 4, null, 'Tanışma soruları · Uzun tur: üç resimden ikisi (1 dk) · Ortak görev ve karar · Tartışma')],
      strateji: ['Kelime türetmede önce boşluğun türünü (isim, sıfat, zarf, olumsuz önek) belirleyin; çoğul/olumsuz ihtimalini kontrol edin.', 'Anahtar kelimeyle dönüşümde anahtar kelime değiştirilmez; 3–6 kelime sınırı ve anlamın aynı kalması iki ayrı puan noktasıdır.', 'Paragraf yerleştirmede bağlayıcılara bakın: zamirler (this, they), zaman ifadeleri, karşıtlık (however).', 'Denemede iki noktayı karşılaştırıp hangisinin daha önemli olduğunu gerekçeyle söyleyin; giriş–2 gelişme–sonuç planı.', 'Konuşma 2. bölümde resimleri betimlemek yerine karşılaştırın ve soruya cevap verin (why/how).'], gorev: [] },
    { id: 'cpe', grup: 'Cambridge', ad: 'Cambridge C2 Proficiency', seviye: 'C2', yas: '17+', tam: 1, link: 'https://www.cambridgeenglish.org/exams-and-tests/proficiency/', kaynak: CAM,
      bol: [B('RU', '1 sa 30 dk', 7, 53, 'Çoktan seçmeli boşluk · Açık boşluk · Kelime türetme · Anahtar kelimeyle dönüşüm (3–8 kelime) · Uzun metin, çoktan seçmeli · Paragraf yerleştirme · Çoklu eşleştirme'),
        B('W', '1 sa 30 dk', 2, 2, 'İki kısa metnin özeti ve değerlendirmesi (240–280) · Seçmeli: makale, mektup, rapor ya da inceleme (280–320)'), B('L', '~40 dk', 4, 30, 'Üç kısa kayıt · Cümle tamamlama (1–3 kelime) · Uzun konuşma · Beş konuşmacı eşleştirme'),
        B('S', '16 dk (çift)', 3, null, 'Tanışma · Resimli ortak görev · Uzun tur (~2 dk) ve tartışma')],
      strateji: ['Özet-değerlendirme denemesinde iki metnin ana fikirlerini kendi cümlelerinizle aktarın (metinden kopyalamak puan kaybettirir), sonra kendi görüşünüzü ekleyin.', 'Deyim ve sabit ifadeler (phrasal verbs, collocations) her bölümde; tematik defter tutun.', 'Dinlemede konuşmacının tutumunu soran sorularda kelime eşleşmesine değil anlama odaklanın.'], gorev: [] },
    { id: 'toefl', grup: 'Uluslararası', ad: 'TOEFL iBT (Ocak 2026 biçimi)', seviye: 'B1–C2', yas: '16+', tam: 1, link: 'https://www.ets.org/toefl.html', kaynak: 'Kaynak: ETS duyuruları ve 2026 biçimi özetleri; süreler yaklaşık. Güncel biçimi ets.org\'dan kontrol edin.',
      not: '21 Ocak 2026\'dan itibaren okuma ve dinleme çok aşamalı uyarlanır (adaptive): ilk modüldeki başarıya göre ikinci modülün zorluğu değişir. Puan 1–6 bant (yarım puan aralıklı, CEFR ile uyumlu); geçiş döneminde 0–120 karşılığı da raporlanır. Toplam yaklaşık 1,5 saat.',
      bol: [B('R', '~30 dk', 2, null, 'Akademik ve günlük metinler · Uyarlanır iki modül'), B('L', '~29 dk', 2, null, 'Akademik ve günlük konuşmalar · Uyarlanır iki modül'), B('W', '~23 dk', '—', null, 'Kısa yazma görevleri · Akademik tartışmaya katkı'), B('S', '~8 dk', '—', null, 'Kısa sözlü görevler · Dinle ve tekrar et / görüş bildir')],
      strateji: ['Uyarlanır biçimde ilk modül belirleyicidir: ilk modülde acele etmeyin, doğruluğa odaklanın.', 'Konuşma ve yazmada şablon ezberi yerine soruya doğrudan cevap + gerekçe + örnek yapısını çalışın.', 'Akademik kelime: AWL (Akademik Kelime Listesi) ile haftada 20–30 kelime, eşdizimleriyle.'], gorev: ['awl'] },
    { id: 'toeic', grup: 'Uluslararası', ad: 'TOEIC Listening & Reading', seviye: 'A1–C1', yas: 'Yetişkin / iş', tam: 1, link: 'https://www.ets.org/toeic.html', kaynak: 'Kaynak: ETS. Puan 10–990.',
      bol: [B('L', '45 dk', 4, 100, 'Fotoğraf betimleme · Soru-cevap · Konuşmalar · Kısa konuşmalar (duyuru, mesaj)'), B('R', '75 dk', 3, 100, 'Cümle tamamlama · Metin tamamlama · Okuma: tek ve çoklu metin')],
      strateji: ['İş hayatı kelimesi (toplantı, sipariş, seyahat, insan kaynakları) temalarla çalışılır.', 'Okumada süre en büyük sorundur: soru başına ortalama 45 saniye; önce soruları okuyun.', 'Dinlemede seçenekleri kayıttan önce gözden geçirin; benzer sesli kelime tuzaklarına dikkat.'], gorev: [] },
    { id: 'pte', grup: 'Uluslararası', ad: 'PTE Academic', seviye: 'B1–C2', yas: '16+', tam: 1, link: 'https://www.pearsonpte.com/', kaynak: 'Kaynak: pearsonpte.com; süreler yaklaşık, güncel biçimi resmî siteden kontrol edin.',
      not: 'Bilgisayarda, yaklaşık 2 saat; beceriler bütünleşik ölçülür (bir görev birden çok beceriye puan verir), puanlama otomatiktir.',
      bol: [B('S', '76–84 dk (konuşma + yazma)', '—', null, 'Kişisel tanıtım · Sesli okuma · Cümle tekrarı · Resim betimleme · Dersi yeniden anlatma · Kısa soru · Yazılı özet · Deneme'),
        B('R', '22–30 dk', 5, null, 'Okuma-yazma boşluk doldurma · Çoktan seçmeli · Paragraf sıralama · Boşluk doldurma'), B('L', '~30–43 dk', '—', null, 'Sözlü metni özetleme · Çoktan seçmeli · Boşluk doldurma · Doğru özeti seçme · Yanlış kelimeyi bulma · Dikte')],
      strateji: ['Akıcılık ve telaffuz otomatik puanlanır: duraksamadan, doğal hızda konuşun; uzun sessizlik kaydı bitirebilir.', 'Dikte ve cümle tekrarı birçok beceriye puan verir; günlük kısa dikte çalışması verimlidir.'], gorev: [] },
    { id: 'sat', grup: 'Uluslararası', ad: 'SAT Reading and Writing', seviye: 'B2–C1', yas: '16+', tam: 1, link: 'https://satsuite.collegeboard.org/sat', kaynak: 'Kaynak: College Board (dijital SAT).',
      not: 'Dijital SAT\'ta okuma ve yazma tek bölümdür: iki modül, uyarlanır; her soru kısa bir metne bağlıdır.',
      bol: [B('RU', '64 dk (2 × 32)', 2, 54, 'Bilgi ve fikirler · Yapı ve anlatım (kelime bağlamda, metin yapısı) · Fikirlerin ifadesi (geçişler, sentez) · Standart İngilizce kuralları (noktalama, uyum)')],
      strateji: ['Her soru bağımsız kısa metindir: önce soruyu, sonra metni okuyun.', 'Noktalama kuralları (noktalı virgül, iki nokta, virgül ile bağlama) sınırlı ve öğrenilebilir; ayrı çalışın.', 'Geçiş (transition) sorularında iki cümle arasındaki ilişkiyi (zıtlık, sonuç, ekleme) önce kendi kelimenizle söyleyin.'], gorev: ['awl'] },
    { id: 'prof', grup: 'Ulusal', ad: 'Üniversite hazırlık atlama (Proficiency) / seviye belirleme', seviye: 'B1–B2', yas: 'Üniversite', tam: 1, link: '', kaynak: 'Biçim üniversiteye göre değişir; öğrencinin üniversitesinin yönergesini esas alın.',
      not: 'Çoğu üniversitede iki aşama: dil kullanımı + okuma + dinleme (not alma) çoktan seçmeli; geçenler yazma (deneme) ve bazen konuşma. Geçme puanı ve biçim kurumdan kuruma değişir.',
      bol: [B('RU', 'kuruma göre', '—', null, 'Dil bilgisi ve kelime · Cloze test'), B('R', '', '—', null, 'Akademik okuma: ana fikir, çıkarım, referans'), B('L', '', '—', null, 'Ders dinleyip not alma · Not ile soru cevaplama'), B('W', '', '—', null, 'Görüş ya da karşılaştırma denemesi (250–350 kelime)')],
      strateji: ['Not almada simge ve kısaltma sistemi kurun; dersin yapısını (giriş, örnek, sonuç) yakalayın.', 'Deneme: tez cümlesi, iki gelişme paragrafı, karşı görüş ve sonuç.'], gorev: ['awl'] },
    { id: 'ib', grup: 'MEB', ad: 'IB hazırlık: akademik İngilizce (UDSP sonrası)', seviye: 'B1–B2', yas: '14–16 yaş', tam: 1, link: 'https://www.ibo.org/programmes/diploma-programme/', kaynak: 'Uluslararası Bakalorya programına geçecek öğrenciler için akademik dil hazırlığı. UDSP sınavına hazırlıktan ayrı tutulur (Nejla Hoca raporu 4.3).',
      not: 'Günlük İngilizce bilmek, akademik İngilizce kullanmakla aynı değildir. Bu modül 8 haftalık bir akademik dil programıdır: akademik metni anlama, iddia ve kanıt, gerekçelendirme, çıkarım, akademik kelime (AWL), paragraf ve deneme yazımı, sunum ve tartışma (TOK tarzı bilgi soruları).',
      bol: [B('R', 'haftada 1 ders', '—', null, 'Akademik metinde iddia ve kanıt · Çıkarım ve yazarın tutumu · Grafik/tablo yorumlama'), B('W', 'haftada 1 ders', '—', null, 'Paragraf yapısı (konu cümlesi, kanıt, açıklama) · Görüşü gerekçelendirme · Kaynak gösterme ve intihalden kaçınma'),
        B('V', 'her ders 10 dk', '—', null, 'Akademik Kelime Listesi (AWL) alt liste 1 · Eşdizimler ve kelime aileleri'), B('S', 'haftada 1 ders', '—', null, 'Sunum (3–5 dk) · Bilgi sorusu tartışması · Katılma/katılmama ve soru sorma dili')],
      strateji: ['Her okumada "iddia – kanıt – açıklama" üçlüsünü işaretletin; yazmada aynı yapıyı kullandırın.', 'Görüş bildirmede hedge dili: may, might, it could be argued that, evidence suggests…', 'TOK tarzı sorular: "How do we know…?", "To what extent…?" — tek doğru cevabı olmayan tartışmalar.'], gorev: ['awl'] }
  ];
  const bul = id => LISTE.find(x => x.id === id);
  const BAD = { L: '🎧 Dinleme', RW: '📖✍️ Okuma ve yazma', S: '🗣️ Konuşma', R: '📖 Okuma', W: '✍️ Yazma', RU: '📖 Okuma + İngilizce kullanımı', V: '🔤 Kelime', G: '🧩 Dil bilgisi', T: '🔁 Çeviri' };

  /* ---------- özgün alıştırma üreticileri (ünite kelimeleri + emoji) ---------- */
  // YLE görevleri için somut, resmi çizilebilen adlar (sıfat, fiil, soyut kelime yok)
  const SOMUT = new Set('teacher friend classroom pencil book desk eyes hands shoes hat mother father sister brother baby house kitchen bathroom sofa dog cat water milk apple banana bread egg carrot tomato chicken cake balloon gift scissors jacket jeans boots farm cow horse sheep cheese soup juice sandwich flag doctor farmer pilot hospital umbrella coat gloves pizza paper cup glasses trainers picnic museum castle mosque forest jungle island desert ocean insect necklace wallet robot planet'.split(' '));
  function havuz() {
    const l = [], gor = new Set();
    [2, 3, 4, 5, 6].forEach(s => (ICERIK[s] || []).forEach((c, u) => c.k.forEach(str => { const k = O.kelime(str);
      if (k.e && SOMUT.has(k.en) && /^\p{Extended_Pictographic}/u.test(k.e) && !gor.has(k.en) && !gor.has(k.e)) { gor.add(k.en); gor.add(k.e); l.push({ ...k, s, u, tema: (MEB.sinif[s].uniteler[u] || {}).ad }); } })));
    return l;
  }
  const COGUL = new Set('eyes hands shoes jeans boots glasses trainers gloves scissors'.split(' ')), SAYILMAZ = new Set('water milk bread cheese soup juice glue lemonade paper'.split(' '));
  const bir = w => COGUL.has(w) ? 'some ' + w : SAYILMAZ.has(w) ? 'some ' + w : (/^(uni|use|usu|eu|one|once)/.test(w) ? 'a ' : /^([aeiou]|hour|honest)/.test(w) ? 'an ' : 'a ') + w;
  const var_ = w => (COGUL.has(w) ? 'there are ' : 'there is ') + bir(w);
  const buBir = w => COGUL.has(w) ? 'These are ' + w + '.' : SAYILMAZ.has(w) ? 'This is ' + w + '.' : 'This is ' + bir(w) + '.';
  const RENK = [['red', '#e11d48'], ['blue', '#2563eb'], ['green', '#16a34a'], ['yellow', '#eab308'], ['orange', '#f97316'], ['purple', '#9333ea'], ['pink', '#ec4899'], ['brown', '#92400e']];
  /* LGS tarzı 10 soruluk deneme (8. sınıf ünitelerinden; gerçek LGS sorusu değildir) */
  function lgsDeneme(t) {
    const S = 8, n = O.uniteSayisi(S), un = Array.from({ length: n }, (_, u) => O.unite(S, u)).filter(x => x.sohbet.length >= 2 && x.kelimeler.length >= 6), sor = [], har = 'ABCD';
    const sec = (dogru, digerleri, k) => { const l = O.karistir([dogru].concat(digerleri.slice(0, 3)), t + k); return { l, c: har[l.indexOf(dogru)] }; };
    const u4 = O.karistir(un, t).slice(0, 4), ark = ARKADAS[S].ad;
    // çeldiriciler: başka ünitelerin dil bilgisi doğru cevapları (gerçek LGS'deki gibi; saçma seçenek yok)
    const baskaCevap = (x, k) => O.karistir(un.filter(y => y !== x).flatMap(y => y.sohbet.map(z => z[1])).filter(c => c !== x.sohbet[0][1]), t + k).filter((c, i, l) => l.indexOf(c) === i).slice(0, 3);
    u4.forEach((x, i) => { const tr = x.sohbet[i % x.sohbet.length];
      sor.push({ k: 'Diyalog', s: `${esc(ark)}: ${esc(tr[0])}<br>Deniz: ________`, ust: 'Choose the best option to complete the dialogue.', ...sec(tr[1], baskaCevap(x, 10 + i), 10 + i) }); });
    O.karistir(un, t + 50).slice(0, 2).forEach((x, i) => { const tr = x.sohbet[(i + 1) % x.sohbet.length], diger = O.karistir(x.sohbet.filter(z => z !== tr).map(z => z[0]).concat(un.filter(y => y !== x).map(y => y.sohbet[0][0])).filter(q => /\?\s*$/.test(q) && q.split(' ').length >= 3)
        // tek doğru cevap: cevap evet/hayır türündeyse çeldiriciler "wh-" sorusu, değilse evet/hayır sorusu olur (ikisi de uyamaz)
        .filter(q => { const wh = /^(what|where|when|who|whose|which|why|how)\b/i.test(q), en = /^(yes|no|sure|of course|i'm sorry|sorry|ok|okay|great|i'd love|not really|never)\b/i.test(tr[1]); return en ? wh : !wh; }), t + 60 + i);
      sor.push({ k: 'Soru bulma', s: `________<br>— ${esc(tr[1])}`, ust: 'Which question is suitable for the answer?', ...sec(tr[0], diger, 20 + i) }); });
    // kelime-bağlam: yalnız içerik kelimeleri; seçenekler aynı türden (fiil ↔ fiil, diğer ↔ diğer)
    const ISLEV = new Set('will would can could must should have has had shall may might the and but'.split(' ')), fiil = k => /m[ae]k(\b|,|$|\s)/.test(k.tr);
    const tumKel = un.flatMap(y => y.kelimeler).filter(k => /^[a-z]+$/i.test(k.en) && k.en.length > 2 && !ISLEV.has(k.en.toLowerCase()));
    O.karistir(un, t + 70).slice(0, 2).forEach((x, i) => { const tum = x.kelimeler.filter(k => /^[a-z]+$/i.test(k.en) && k.en.length > 2 && !ISLEV.has(k.en.toLowerCase()));
      const c = x.cumle.o.find(o => tum.some(k => new RegExp('\\b' + k.en + '\\b', 'i').test(o))); if (!c) return; const k = tum.find(k => new RegExp('\\b' + k.en + '\\b', 'i').test(c));
      sor.push({ k: 'Kelime-bağlam', s: esc(c.replace(new RegExp('\\b' + k.en + '\\b', 'i'), '______')), ust: 'Which word best completes the sentence?', ...sec(k.en, O.karistir(tumKel.filter(z => z.en !== k.en && fiil(z) === fiil(k) && !new RegExp('\\b' + z.en + '\\b', 'i').test(c)).map(z => z.en).filter((w, j, l) => l.indexOf(w) === j), t + 80 + i), 30 + i) }); });
    const gu = O.karistir(un, t + 90)[0], v = window.ATOLYE ? ATOLYE.grafikVeri(gu, t) : [];
    if (v.length >= 4) { const g = ATOLYE.grafikSorular(v, t), svg = ATOLYE.grafikSVG(v);
      [g[0], g[3]].forEach((q, i) => sor.push({ k: 'Grafik', s: (i === 0 ? svg : '<i>(Use the chart above.)</i>') + '<br>' + esc(q.s), ust: 'Our class did a survey: “' + v.baslik + '” Look at the chart and answer.', l: q.l, c: q.c })); }
    // eksik kalırsa (ör. kalıp cümlesinde ünite kelimesi yoksa) kullanılmamış diyaloglarla 10'a tamamla
    const kul = new Set(sor.map(q => q.s)); let ek = 0;
    for (const x of O.karistir(un, t + 99)) for (const tr of x.sohbet) { if (sor.length >= 10) break; const s = `${esc(ark)}: ${esc(tr[0])}<br>Deniz: ________`; if (kul.has(s)) continue; kul.add(s);
      sor.push({ k: 'Diyalog', s, ust: 'Choose the best option to complete the dialogue.', ...sec(tr[1], baskaCevap(x, 40 + ek), 40 + ek++) }); }
    return sor.slice(0, 10);
  }
  const GOREV = {
    lgs: { ad: 'LGS tarzı 10 soruluk deneme', bec: 'Diyalog · soru bulma · kelime-bağlam · grafik', uret(t) { const s = lgsDeneme(t);
        return { ogr: `<p class="sm-yon">LGS İngilizce tarzı deneme · 10 soru · önerilen süre 15 dakika</p><ol class="sm-lgs">${s.map(q => `<li><p class="soluk">${esc(q.ust)}</p><p>${q.s}</p><div class="at-sec">${q.l.map((o, j) => `<span>${'ABCD'[j]}) ${esc(o)}</span>`).join('')}</div></li>`).join('')}</ol>
          <div class="sm-optik"><b>Cevap kâğıdı</b>${s.map((q, i) => `<span>${i + 1}. ${'ABCD'.split('').map(h => `<i>${h}</i>`).join('')}</span>`).join('')}</div>`,
          cev: `<ol>${s.map(q => `<li><b>${q.c}</b> <small>(${q.k})</small></li>`).join('')}</ol><p>Doğru sayısı × 10 = puan (100 üzerinden). Soru türlerine göre yanlışlar, hangi becerinin çalışılacağını gösterir.</p>` }; } },
    awl: { ad: 'Akademik Kelime Listesi (AWL) · alt liste 1', bec: 'Akademik kelime (Coxhead, 2000)', uret() { const l = 'analyse approach area assess assume authority available benefit concept consist constitute context contract create data define derive distribute economy environment establish estimate evident export factor finance formula function identify income indicate individual interpret involve issue labour legal legislate major method occur percent period policy principle proceed process require research respond role section sector significant similar source specific structure theory vary'.split(' ');
        return { ogr: `<p class="sm-yon">Academic Word List — Sublist 1 (60 words). Write a word family member and an example sentence for each word you learn.</p><table class="plan sm-awl"><thead><tr><th>Word</th><th>Word family</th><th>My example sentence</th></tr></thead><tbody>${l.map(w => `<tr><td><b>${w}</b></td><td></td><td></td></tr>`).join('')}</tbody></table>`,
          cev: `<p>Örnek kelime aileleri: analyse → analysis, analytical · assess → assessment · define → definition · significant → significance, significantly · interpret → interpretation · vary → variable, variation, various.</p><p>Haftada 10 kelime; her kelime için eşdizim (e.g. <i>conduct research, significant difference, establish a link</i>) ve bir akademik cümle.</p>` }; } },
    fark: { ad: 'İki resimde 4 fark', bec: 'Konuşma (Movers/Flyers 1. bölüm)', uret(t) { const h = O.karistir(havuz(), t), a = h.slice(0, 9), b = a.slice(), deg = O.karistir([0, 1, 2, 3, 4, 5, 6, 7, 8], t + 1).slice(0, 4).sort((x, y) => x - y);
        deg.forEach((i, j) => b[i] = h[9 + j]); const iz = (l, k) => `<div class="sm-izgara">${l.map(x => `<span>${x.e}</span>`).join('')}</div>`;
        return { ogr: `<p class="sm-yon">Look at the pictures. Find four differences. Tell your teacher.</p><div class="sm-iki"><div><b>A</b>${iz(a)}</div><div><b>B</b>${iz(b)}</div></div>
          <p class="sm-kalip">In picture A there is a/an … , but in picture B there is a/an … .</p>`, cev: `<ol>${deg.map(i => `<li>In picture A ${var_(a[i].en).replace(a[i].en, '<b>' + a[i].en + '</b>')}, but in picture B ${var_(b[i].en).replace(b[i].en, '<b>' + b[i].en + '</b>')}.</li>`).join('')}</ol>` }; } },
    farkli: { ad: 'Hangisi farklı? Neden?', bec: 'Konuşma (Movers 3. bölüm)', uret(t) { const h = havuz(), temalar = {}; h.forEach(k => (temalar[k.s + '-' + k.u] = temalar[k.s + '-' + k.u] || []).push(k));
        const ad = O.karistir(Object.keys(temalar).filter(k => temalar[k].length >= 3), t), set = [];
        for (let i = 0; i < 4 && i * 2 + 1 < ad.length; i++) { const uc = O.karistir(temalar[ad[i * 2]], t + i).slice(0, 3), tek = O.karistir(temalar[ad[i * 2 + 1]], t + 10 + i)[0], hepsi = O.karistir(uc.concat(tek), t + 20 + i); set.push({ hepsi, tek, tema: uc[0].tema }); }
        return { ogr: `<p class="sm-yon">Which one is different? Why?</p>${set.map((x, i) => `<div class="sm-set"><b>${i + 1}</b>${x.hepsi.map(k => `<span>${k.e}</span>`).join('')}</div>`).join('')}`,
          cev: `<ol>${set.map(x => `<li><b>${x.tek.e} ${x.tek.en}</b> — the others are about "${esc(x.tema)}".</li>`).join('')}</ol><p class="soluk">Öğrenci kendi mantıklı gerekçesini söylerse kabul edin.</p>` }; } },
    harf: { ad: 'Karışık harflerden kelime', bec: 'Okuma-yazma (Starters 3. bölüm)', uret(t) { const l = O.karistir(havuz().filter(k => k.en.length <= 7), t).slice(0, 8);
        return { ogr: `<p class="sm-yon">Look at the pictures and the letters. Write the words.</p><ol class="sm-harf">${l.map((k, i) => { let h = O.karistir(k.en.split(''), t + i); if (h.join('') === k.en) h = h.reverse(); return `<li><span class="sm-emo">${k.e}</span><b>${h.join(' ')}</b><span class="sm-tire">${k.en.split('').map(() => '_').join(' ')}</span></li>`; }).join('')}</ol>`,
          cev: `<ol>${l.map(k => `<li>${k.e} ${k.en}</li>`).join('')}</ol>` }; } },
    tik: { ad: 'Bak ve ✓ / ✗', bec: 'Okuma-yazma (Starters 1. bölüm)', uret(t) { const h = O.karistir(havuz(), t), l = h.slice(0, 8).map((k, i) => ({ k, dogru: (t + i) % 2 === 0, yazi: (t + i) % 2 === 0 ? k.en : h[8 + i].en }));
        return { ogr: `<p class="sm-yon">Look and read. Put a tick (✓) or a cross (✗).</p><ol class="sm-tik">${l.map(x => `<li><span class="sm-emo">${x.k.e}</span>${buBir(x.yazi)} <span class="sm-kutu">☐</span></li>`).join('')}</ol>`,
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
    const gruplar = {}; LISTE.filter(x => !x.gizli).forEach(x => (gruplar[x.grup] = gruplar[x.grup] || []).push(x));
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
        ${x.not ? `<p>${esc(x.not)}</p>` : ''}${x.strateji ? `<h3>💡 Strateji kartı (öğretmen için)</h3><ul class="sm-strateji">${x.strateji.map(s => `<li>${esc(s)}</li>`).join('')}</ul>` : ''}<p class="soluk">${esc(x.kaynak || '')}</p></div>` : `<div class="kart-kutu"><p>Bu sınavın ayrıntılı yapısı ve alıştırmaları sırada. Şimdilik sınav tarihine göre genel program ve yapay zekâyla deneme kullanılabilir.${x.link ? ` Resmî bilgi: <a href="${x.link}" target="_blank" rel="noopener">${x.link.replace('https://', '')}</a>` : ''}</p></div>`}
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
  window.SINAVM = { LISTE, bul, program, GOREV, havuz, SOMUT };
})();
