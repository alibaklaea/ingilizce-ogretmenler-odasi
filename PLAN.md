# Öğretmenler Odası · English — Proje Planı

İngilizce öğretmenleri (2-8. sınıf) için plan + akıllı tahta + öğrenci uygulaması. Sürüm 0.1 — 20 Kasım 2026.
Açmak: `index.html` (öğretmen/tahta) ve `ogrenci.html` (öğrenci) — çift tık, internetsiz çalışır.

## 1. Araştırma bulguları (ayrıntı: uygulamada **Analiz** sekmesi)

| Sınıf | 2026-27 programı | Saat/hafta | Yapı |
|---|---|---|---|
| 2 | Maarif (TYMM) | 2 | 6 tema |
| 3 | Maarif (bu yıl başladı) | 2 | 6 tema |
| 4 | 2018 programı | 2 | 10 ünite |
| 5 | Maarif | 3 | 8 tema |
| 6 | Maarif | 3 | 8 tema |
| 7 | 2018 programı | 4 | 10 ünite |
| 8 | 2018 programı (LGS) | 4 | 10 ünite |

- Kaynak: MEB "İNGİLİZCE (2-8. SINIF) TASLAK YILLIK ÇERÇEVE PLAN" 2026-27 (tymm.meb.gov.tr, `kaynak/plan.xlsx`) + 50 tema sayfası (`kaynak/meb_tema/`).
- 4, 7, 8. sınıfın Maarif temaları yayımlandı, 2027-28'de gelecek → `gelecek_maarif` alanında saklı; gelince `uret_meb.py` içindeki `maarif` kümesine eklemek yeter.
- **Sınav:** OYSS İngilizce 5-6-7 (okul geneli, 5 senaryodan zümre seçer); yalnız R/V/G/W ölçülür. LGS değişmedi: 10 İngilizce sorusu.

## 2. Öğretmen programı — modüller

| Modül | Durum | Not |
|---|---|---|
| Haftalar ana sayfası (ay ay hafta kartları) + her sayfada hafta çubuğu | ✅ | seçilen hafta Bu Hafta, günlük plan, tahta, sınav sayfalarına geçer |
| Bu Hafta paneli | ✅ | tema, aşama, belirli günler, kelimeler, kalıp, sohbet, oyunlar |
| Yıllık plan (MEB, 37 hafta) | ✅ | yazdır + Word |
| Haftalık plan | ✅ | 5 etkinlik, çıktılar, performans görevi, farklılaştırma, dış kaynaklar |
| Günlük plan (ders saati kadar, 40 dk) | ✅ | MEB tablo biçimi, düzenlenebilir, Word |
| Ünite ayrıntısı (MEB resmî + Claude) | ✅ | |
| 116 ünite oyunu (her ünitede Yerleştir/Sırala + Bilmece; 2-3. sınıfta sesli dinle-dokun) | ✅ | kız/erkek karakter seçimi; js/unite-oyun-*.js |
| 12 tahta oyunu + düellolar | ✅ | kayıt Raporlar'a düşer |
| Konuşma sınavı provası (sesli soru, 30 sn, yazıya dökme, 4 ölçütlü puan) | ✅ | Chrome/Edge mikrofon; yoksa öğretmen puanı. Soru kartları + puanlama formu baskısı |
| A4 etkinlik kâğıdı (cevaplı) | ✅ | her ünite, her basışta farklı |
| Sınav hazırlık kâğıdı (V/R/G/W, LGS diyalog) | ✅ | OYSS dağılım tablosu |
| Sınıflarım (kod) + Raporlar + CSV | ✅ | rapor kodu içe aktarma |
| Dış kaynak bağlantıları + "kendi kaynağım" | ✅ | Eğitimhane, Wordwall, İngilizceciyiz, Liveworksheets… |
| Senkron sunucusu (Apps Script) | ✅ kod hazır | öğretmen kurulumu: `apps-script/KURULUM.md` |

**Kural:** Başka sitelerin dosyaları uygulamaya kopyalanmaz (içerik sahiplerine ait); bağlantı verilir. Kendi içeriğimiz `✦ Claude` rozetli.

## 3. Öğrenci uygulaması

- Giriş: sınıf kodu (`5A-4821`) + ad (sunucu varsa listeden).
- Haftanın 7 görevi (kart, cümle, sohbet, 1 dakika, harf avı, kelime avı, konuşma sınavı provası), ilerleme çubuğu.
- Aralıklı tekrar (Leitner 5 kutu: 1-2-4-8-16 gün).
- Düellolar: 1 Dakika (yıl boyu kelimeler), Harf Avı, **Yüz yüze** (tek telefonda iki kişi, üst yarı ters).
- Rapor: sunucu varsa otomatik; yoksa `ING1:` kodu → öğretmen yapıştırır.

## 4. Yol haritası

**0.2 (Aralık):** GitHub Pages yayını + PWA (sw.js) · telefon APK (mevcut TWA hattı) · tahta paketi (Pardus/Android, Akıl Oyunları Tahtası yöntemi) · QR kodlu sınıf daveti.
**0.3:** Ünite başına okuma metni + dinleme (TTS) etkinliği · resimli kelime görselleri (emoji yerine özgün çizim) · phonics oyunu (temanın hedef sesleri) · 1 dakikada **harf ızgarasından kelime bulma** (Boggle türü).
**0.4:** Çevrimiçi canlı düello (iki telefon; Apps Script/Firebase) · haftalık sınıf ligi · öğretmenin ödev ataması (sunucudan hafta/ünite seçimi).
**0.5:** 2027-28 geçişi: 4, 7, 8. sınıf Maarif içerikleri · OYSS 2. dönem tabloları · LGS deneme modu (10 soru, süre).

## 5. Geliştirici notları

- Resmî veri: `python araclar/uret_meb.py` → `js/veri-meb.js` (elle düzenleme yok).
- İçerik: `js/icerik-ilkokul.js`, `js/icerik-56.js`, `js/icerik-78.js` (her ünite: k ≤10 kelime `en|tr|simge`, c kalıp + 5 örnek, s 4 sohbet adımı `[arkadaş, doğru, yanlış, yanlış]`).
- Her değişiklikten sonra: `node araclar/denetle.js` (içerik) ve `node araclar/test.js` (149 tarayıcı kontrolü).
- Oyun eklemek: `js/oyunlar.js` → `G.yeni = (kok, ctx) => …` + `G.LISTE`'ye satır.

## Yayın ve tanıtım
- Site: https://alibaklaea.github.io/ingilizce-ogretmenler-odasi/ (repo alibaklaea/ingilizce-ogretmenler-odasi; güncelleme = commit + push).
- Tanıtım videosu: 04_Videolar/kure-ajan-animasyon → `node out/ingilizce-kayit.js` (gerçek kullanım kaydı) + `python out/ingilizce-ses.py` + Remotion `IngilizceTanitim`.

## Ortaklık geliştirmesi · 1. adım (28 Kasım 2026)
Kaynak: ortak öğretmenin raporu (Downloads/Ingilizce_Ogretmenleri_Odasi_Gelistirme_Raporu.docx). Yeni dosyalar: js/ders.js, css/ders.css, araclar/test-ders.js (24 kontrol).
- **Derslerim** (#derslerim): haftalık ders programı (gün × ders × şube), Bugün / Yarın kartları, şube ayarı (kitap, sayfa, mevcut, Zoom, Teams, sıradaki ders), yazdırma paketi (kopya sayısı, renkli/SB).
- **Dersi Başlat** (#ders/KOD): 7 aşama (tekrar, yeni kelimeler, kitap sayfası, konuşma|dinleme, oyun, değerlendirme, ödev); süre/atla/alternatif; öğretmen paneli (sınıf dili, beklenen cevaplar, cevap anahtarı, dinleme metni); **öğrenci ekranı** (#sahne) ikinci pencere, BroadcastChannel ile eşlenir (reveal.js speaker view düzeni). Ders sonu: tamamlandı/yarım/tekrar → şube ilerlemesi; her aşamanın gerçek süresi kaydedilir.
- **Dinleme**: iki sesli TTS diyalog, hız 0.7/0.85/1, satır satır tekrar, dinleme öncesi soruları, cevap anahtarı (metin yalnız öğretmende).
- **Online Ders** (#online): Zoom/Teams linkleri + 8 ekran paylaşımı etkinliği (Gizemli Resim, Sohbet Yarışı, Show Me, Tepkiyle Oyla, Dinle-İşaretle, Farklı Olanı Bul, Grup Odası kartları, oyun linki).
- **Ödevler** (#odevler): ödev oluştur → ogrenci.html?k=KOD&o=… linki (WhatsApp), öğrenci uygulamasında Ödevlerim, sonuç ödeve bağlanır (r.odev), öğretmen takibi; Apps Script odev-kaydet/odevler.
Sıradaki (rapor 10. bölüm): 3. sınıf pilot tema için ders kitabı sayfa eşlemesi (ortak öğretmenden), gerçek video seçimi, özel ders modülü, sınav merkezi.

## MEB ders kitapları entegrasyonu (28 Kasım 2026)
- Kaynak: TYMM ders kitapları listesi (tymm.meb.gov.tr/Kitap/GetDersKitaplariList) → 2026-27 resmî PDF'ler cdn.eba.gov.tr/temel-egitim/yayin/2026-2027/ktp/ingilizce{2,3,5,6}{dk,ck,ok}.pdf (6. sınıf dk/ck tymm assets). İndirilenler: kaynak/kitaplar/ (yaklaşık 1,3 GB, git dışı).
- python araclar/kitap_uret.py → js/kitap.js: tema sayfa aralıkları, tekrar bölümleri, çalışma kitabı aralıkları, basılı sayfa kayması (5. sınıf 1), her dersin (hafta-ders) sayfa aralığı + beceri etiketleri + etkinlik numaraları. KİTAP METNİ KOPYALANMAZ (kitaptaki telif notu); bağlantılar resmî PDF'i #page=N ile açar; kılavuz = öğretmen notlu aynı sayfa.
- Elle sabitlenen: 2. sınıf Tema 2 başlangıcı s.27 (metinde yok); 5. sınıf tekrar 16-27, 6. sınıf tekrar 12-26 (5. sınıf tekrarı); 6. sınıf tema açılışı = Get Ready sayfası - 1.
- Uygulamada: haftalık plan kitap kartı, günlük plan satırı, yıllık tablo sütunu, Bu Hafta, Derslerim, Dersi Başlat kitap aşaması (dinleme/konuşma seçimi kitabın becerisine göre), şube "kitapta kaldığım sayfa" → o derse geçiş, ödevde Çalışma kitabı görevi.
- 4, 7, 8. sınıf (2018 programı) kitapları okula göre yayınevi değişiyor (MEB, Bilim ve Kültür, Tutku…); resmî PDF adresi bulunamadı → sayfa elle girilir. Ortak öğretmenden yayınevi bilgisi istenecek.

## 4, 7, 8. sınıf kitapları + Kitaba destek (28 Kasım 2026, akşam)
- Kullanıcı İndirilenler'e MEB Yayınları 2025-2026 English 4, 7, 8 (2018 programı) PDF'lerini koydu → kaynak/kitaplar/{4,7,8}-ders.pdf (git dışı). Resmî çevrimiçi adres yok (cdn.eba 404) → uygulamada bağlantı yok, basılı sayfa no.
- kitap_uret.py: ESKI=(4,7,8), ünite kapağı 'Go to the unit' (4,7) / elle 8: {1:10,…,10:152}; SONSAYFA {4:129,7:140,8:163}; başlık+fiil becerileri (UG ünite girişi, SG şarkı, O oyun, PT alıştırma). Kayma 4:1, 7:2, 8:1. Artık 2-8 tüm sınıflar eşleşik.
- js/destek.js: Kitaba destek (beceri → araştırmaya dayalı etkinlik, yaş bandı k/o/b). Haftalık plan kartı, günlük plan satırı, Dersi Başlat kitap aşaması ("Tahtada göster" → öğrenci ekranı). Yöntemler ve kaynaklar: YONTEMLER.md.
- Test: araclar/test-destek.js (34), test-ders 33, test 157, denetle 58 ünite.
- Bekleyen: "Indivech … Z kitapları" — kullanıcıdan doğru ad/site istenecek (aramada bulunamadı).

## Seviye Testi — CEFR yerleştirme (29 Kasım 2026)
- Ortağın raporu 3.2. Menü "Seviye Testi" (#seviye). js/seviye.js: 3 test (7-10 yaş Pre-A1–A2, 27 soru + konuşma; 11-14 A1–B1, 29 soru + konuşma + yazma; 15+ A1–B2, 32 soru + konuşma + yazma).
- Otomatik: kelime, dil bilgisi, okuma, dinleme (cihaz sesi). Seviye = alt seviyelerin hepsinde ≥%60 olan en yüksek. Konuşma/yazma 4 ölçüt × 0-3 rubrik (0 = aralığın bir altı, 3 = üst sınır). Genel = ortalama (aşağı), öncelik = en düşük beceri (eşitlikte konuşma önce).
- Rapor: genel + beceri çubukları, önceki testle karşılaştırma, 12 haftalık program önerisi, can-do (CEFR'den sadeleştirilmiş), yazdır/PDF. Kayıt: localStorage ing.seviye (öğrenci adıyla gruplanır).
- Sorular özgün (Claude) → "deneme sürümü" etiketi; Nejla Hoca kontrol edecek (soruların doğallığı, seviye etiketleri, rubrik tanımları).
- Test: araclar/test-seviye.js (15).

## Kitap uygulama içinde (29 Kasım 2026)
- Kullanıcı: "ders kitabını uygulamadan açık kullanabilelim". PDF'ler GitHub'a KONMADI (100 MB sınırı: 4. sınıf 122 MB, 7. sınıf 104 MB; hak MEB'de, uygulama ücretli).
- js/kitapgor.js + js/vendor/pdf.js 3.11.174 (Apache 2.0, tembel yüklenir). 2,3,5,6: resmî cdn.eba PDF (CORS *, aralıklı indirme → yalnız o sayfa). 4,7,8 ya da başka yayınevi: öğretmen PDF'i bir kez seçer → IndexedDB 'ing-kitap' (yalnız o cihaz).
- [data-kitapac="s|dk|bas|son"] her yerde görüntüleyiciyi açar (haftalık plan, günlük plan, Dersi Başlat). Ders kitabı aşamasında "Sayfayı tahtada göster" + ◀▶ → öğrenci ekranında tam yükseklik sayfa (durum.kitap); görüntüleyiciden "Tahtada göster".
- Not: öğrenci ekranı ayrı pencere ama aynı cihaz → aynı IndexedDB; başka cihazda açılırsa orada da PDF seçilmeli.
- Test: araclar/test-kitapgor.js (15, internet + kaynak/kitaplar/7-ders.pdf gerekir).

## Tema sonu değerlendirme (29 Kasım 2026)
- Ortağın raporu 2.6. Daha fazla → "Tema Değerlendirme" (#degerlendirme/u/kod) + ünite sayfasında düğme. js/degerlendirme.js.
- Sorular ünitenin elle hazırlanmış içeriğinden (yeni İngilizce üretilmez): Dinleme 5 (kelime ya da örnek cümle → 4 resim; resmi karışan kelimeler dışarıda, her ses tek soruda, çeldirici seste geçmez), Okuma 4 (sohbetin doğru/yanlış cevapları), Yazma (2-4: resme bak yaz, 4 kelime; 5-8: kalıpla 3-5 cümle + 3 ölçütlü rubrik), Konuşma (4 sohbet sorusu + 4 ölçütlü rubrik). Tohum s*100+u → kâğıt ve anahtar hep eşleşir.
- Puan: her beceri 25, toplam 100; düzey <40 Henüz değil, <60 Gelişiyor, <80 Yeterli, ≥80 Çok iyi. Şube puan tablosu localStorage ing.degerlendirme; sınıf özeti en zayıf beceriyi ve Kitaba destek önerisini gösterir.
- Test: araclar/test-degerlendirme.js (13; 58 ünitenin hepsinde soru bütünlüğü).

## Çıktılar + kitap şeridi + ders öncesi hazırlık (29 Kasım 2026)
- Kullanıcı: "etkinlikler çıktılar görünmüyor; Nejla cevap anahtarlı etkinlik istemiş" → menüde "Çıktılar" (#cikti/u/tür, js/cikti.js): 5 kâğıt türü (etkinlik, YENİ kelime-cümle çalışması, yazılı hazırlık, tema değerlendirme, konuşma kartları), önizleme + öğrenci/anahtar/ikisi baskı, renkli/SB, kopya sayısı, "yeni versiyon" (ayar ciktiSurum).
- "haftaya girince kitabı bulamadım" → kitapSerit(hi): Bu Hafta ve Haftalık Plan'ın en üstünde her dersin kitap düğmesi + kılavuz + çalışma kitabı + Çıktılar.
- "ders öncesi hazırlık, 8 saat önce bildirim" → js/hazirlik.js (#hazirlik/KOD): her ders için işaretlenebilir liste (konu, kitap, yazdır+kopya, kitaba destek, araçlar, online, ödev, akış). Bildirim: (1) .ics takvim, VALARM -PT8H (ayar hazirlikSaat), haftalık tekrar, yıl sonuna kadar; (2) uygulama açıkken Notification + alt şerit, 5 dk'da bir. Zil saatleri ayarı (varsayılan 08:30, 40+10, 5. dersten sonra 40 dk öğle). Web uygulaması kapalıyken kendi bildirim gönderemez → APK çıkınca yerel alarm (Ders Defteri'ndeki Alarm.java gibi).
- Test: test-cikti.js (18), test-hazirlik.js (17).

## Tam sayfa kâğıt + kırmızı kalem öğretmen kopyası + tahtada çöz (29 Kasım 2026)
- Kullanıcı: "etkinlik kâğıdı tam sayfa; cevap anahtarı arkasından kitap gibi, kırmızı kalemle; dokundukça soru soru; tam ekran".
- js/kagit.js (KAGIT): etkinlik (6 bölüm: eşleştir, kelime avı, look&write, sırala, sohbet, yaz), kelimeCumle, yazili, tema. Her biri: öğrenci sayfası (.a4.tam) + aynı sayfanın öğretmen kopyası (.a4.tam.cevap.ogretmen). Cevaplar yerinde: .cvp (Caveat el yazısı, #d40000), .dogru (elle çizilmiş daire), kelime avı SVG çizgisi; data-soru / data-s.
- Çıktılar: "🖍️ Tahtada çöz" (KAGIT.coz): tarayıcı tam ekranı, soruya dokun → cevabı belirir, Sonraki cevap / geri / tümü / temizle, ↕↔ sayfa-genişlik, klavye (Boşluk, oklar, F). "Kitap gibi" baskı = öğrenci sayfası → çözümlü sayfa.
- Sığma: 58 ünite × 4 tür = 232 kâğıt gerçek PDF ile tek A4 (test-kagit.js; hızlı mod: node araclar/test-kagit.js test-cikti hizli). Not: stil.css'te oyun için .cizgi var → kâğıtta .ycz kullan.
- app.js kagitHTML artık KAGIT.etkinlik'e yönlenir (Derslerim yazdırma paketi de).

## Yapay zekâ asistanı, öğrenci portföyü, özel ders, sınav merkezi (29 Kasım 2026)
- **js/yz.js** (`#asistan`): öğretmen KENDİ yapay zekâsını bağlar: Claude (resmî SDK `@anthropic-ai/sdk@1.7.0`, jsdelivr ESM, tembel yükleme; `claude-opus-5-5`, effort medium, server-side fallback), OpenAI, Gemini (anahtar `x-goog-api-key` başlığında), OpenAI uyumlu (OpenRouter, Groq, Ollama `http://localhost:11434/v1`). Anahtar yalnız `ing.yz` (cihaz). 11 hazır görev; bağlam = seçili haftanın ünitesi, kelimeleri ve kalıbı. Anahtarsız: "İstemi kopyala". Çıktı: güvenli md → HTML, yazdır (Answer Key ayrı kırmızı sayfa), tahtada, arşiv (`ing.arsiv`). Öğrenci adı varsayılan gönderilmez.
- **js/portfoy.js** (`#portfoy`, `#portfoy/ogr/ID`, `#portfoy/ders/ID`): rapor 3.1-3.5. Beceri beceri CEFR (Pre-A1…C2), seviye testinden aktarma, yeni ders = beceri ağırlıkları → dakika dakika akış (`PORTFOY.dersKur`), etkinlik bankası beceri × yaş bandı, son 3 dersteki etkinlik tekrar edilmez; online ders ekranı (süre sayacı, dönen kelime kartları), ders kâğıdı, YZ ile tüm materyal, veli raporu. Kayıt `ing.portfoy` (GitHub'a gitmez).
- **js/sinavmerkezi.js** (`#sinavmerkezi/ID[/öğrenci]`): 19 sınav kaydı (12'si yapı tablolu). YLE biçimi cambridgeenglish.org'dan (Kasım 2026); UDSP 2026 haberlerinden (50 soru/110 dk) — her yıl kılavuzu kontrol et. Sınav tarihine göre program (`SINAVM.program`), özgün alıştırma üreticileri (`SINAVM.GOREV`: fark, farkli, harf, tik, boya, bilmece) yalnız `SOMUT` ad listesindeki emojili kelimelerden.
- Menü: Sınav Merkezi, Öğrencilerim, 🤖 Asistan; eski Sınav Hazırlık → Daha fazla → "Okul Sınavları".
- Test: `node araclar/test-yz.js` (43; YZ servisleri sahte yanıtla, internet gerekir — SDK jsdelivr'den).

## "Kısmen" maddelerinin tamamlanması + El yazısı okuma (29 Kasım 2026)
- **js/atolye.js** `#atolye`: çengel bulmaca (çok denemeli yerleştirme, iki kelimelik ifadeler "(4, 2)"), çizgi hikâye (tam / cevaplar boş / hepsi boş), grafik soruları (yalnız AD kelimelerden anket; yoksa yemek/hayvan/spor/ders anketi), boş kâğıt; kâğıt contenteditable, `ATOLYE.temizle` ile güvenli kayıt; disleksi dostu baskı (BDA). Asistan arşivinden "🛠️ Atölyede aç".
- **js/medya.js** `#medya`: ses stüdyosu (MediaRecorder → IndexedDB `ing-ses`, anahtar = cümlenin küçük harfli hâli); kayıt varsa `O.soyle` ve Dersi Başlat dinleme oynatıcısı kaydı çalar; ses seçimi (`sesAdi`, `sesArk`, `sesOgr`); ünite videoları (`ing.video.S.U`, youtube-nocookie).
- **js/kutuphane.js** `#kutuphane`: seçilmiş kaynaklar (Avrupa çerçeveleri, gelişim, öğrenci, sınav, erişilebilirlik, MEB) + kendi kütüphanem (bağlantı ya da dosya → IndexedDB `ing-dosya`), arama/süzgeç.
- **js/kalite.js** `#beceri` (kitap beceri etiketleri ünite × beceri, CEFR 2020 8 ölçek "yapabilirim", aracılık görevleri) ve `#onay` (uzman onayı; `ing.onay` + **js/onaylar.js** `window.ONAYLAR`; ünite sayfasında "✓ Uzman onaylı", üç seviye testi onaylanınca "deneme sürümü" kalkar). `KALITE.CANDO` portföydeki ELP öz değerlendirmede kullanılır.
- **Sınav Merkezi**: C1, C2, TOEFL (2026), TOEIC, PTE, SAT, hazırlık atlama, IB akademik İngilizce modülü; strateji kartları; LGS tarzı 10 soruluk deneme (`lgs`, optik + anahtar); AWL alt liste 1 (`awl`); a/an ve çoğul düzeltmesi.
- **js/elyazi.js** `#elyazi`: öğrenci kâğıdı fotoğrafı → görsel yapay zekâ (YZ.cagir artık `{metin, resimler, sistem}` alır; Claude/OpenAI/Gemini) → hatalarıyla aynen metin; `{{tahmin|alt}}`, `[[?]]` okunamadı, `~~çizili~~`, `[y=NN]` satır konumu (piksel gelirse yüzdeye çevrilir). Öğretmen kelimeye dokunup düzeltir (Enter = onay), satır no → fotoğrafta satır, kırmızı kalem, ad şeridi karartma (%), kontrast, yazdır, kaydet (IndexedDB `ing-elyazi`), dil geri bildirimi. Gerçek Gemini ile örnek kâğıtta denendi (araclar/ornek/ogrenci-kagidi.png): lite model belirsizliği işaretlemiyor, gemini-3.5-flash işaretliyor.
- Testler: `test-tamamla.js` (33), `test-elyazi.js` (19).

## Veli bilgilendirme (#veli, js/veli.js) — 5 Ara 2026
- Her akşam (varsayılan 20:00, Pzt-Cum; ayarlanabilir) hatırlatma: .ics takvim (uygulama kapalıyken de) + uygulama açıkken Notification ve alt şerit.
- Günün grupları: sınıflar (Dersi Başlat kaydı `c.gecmis`, yoksa ders programına göre planlanan ders) + özel ders (portfoy `dersler` o gün).
- Mesaj kendiliğinden: konu, yeni kelimeler (en + tr), kalıp, derste yapılanlar, ödev + telefonda açılan link, evde öneri, imza. Seçenekler: kelime/ödev/öneri/ders notu (sınıfta not kapalı: ad içerebilir).
- "Metni okudum, onaylıyorum" olmadan gönderilmez; metin değişince onay düşer. Sesli dinle (tr-TR), yapay zekâ ile düzelt (ad + link maskeli).
- WhatsApp: gruba wa.me/?text= (grup seçilir; WhatsApp otomatik grup gönderimine izin vermez), kişiye wa.me/90…; numaralar ing.veliRehber (cihazda).
- Kayıt: ing.veliGonderilen, ing.veliTaslak, ing.veliBildirim. Test: araclar/test-veli.js (19).

## İki ajanlı denetim (5 Ara 2026) — düzeltilenler
- Güvenlik: öğrenci ödev linki doğrulanır (gecerliOdev), raporlar ve kullanıcı bağlantıları kaçışlı (O.url yalnız http/https), Atölye temizle() URL alanları.
- Sağlamlık: bozuk ödev linki, CSV'de bozuk kayıt, yıl sonu (Dersi Başlat / Hazırlık), kırık adres (ciz try/catch, HS sınırı), yedek yükleme onayı.
- Veri: şube kaydı yarım/tekrar durumunu korur; veli taslağı gün|grup anahtarlı; seçenek değişince düzeltme için onay.
- Telefon: ☰ menü, başlık yapışkan değil, tablolar yatay kayar, çıktı önizlemesi sığar; masaüstünde --ust-h.
- İçerik: an/a istisnaları, SOMUT'tan çok anlamlı emojiler çıkarıldı, LGS çeldiricileri dil bilgisi doğru + tek doğru cevap, çeviri düzeltmeleri, "ücretsiz" kaldırıldı, belirli gün metinleri.
- Veli mesajı: veli dostu terimler, örnek cümle, 6 kelime, ödev linki en sonda, ad/soyad ayrı maskelenir, numara ayrıştırma, takvim ilk günü.
- Test: araclar/test-denetim.js (28). Kalan (sıradaki): soyut kelimelerde resimli etkinlikler, Starters/Movers kelime süzgeci, "hangisi farklı" gerekçesi, kısa ödev linki (sunucu gerekir).
