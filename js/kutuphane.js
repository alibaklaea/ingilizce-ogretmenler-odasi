/* KAYNAK KÜTÜPHANESİ — ortak öğretmenin raporu 1 (Kaynak Kütüphanesi).
   Seçilmiş kaynaklar (Avrupa çerçeveleri, öğretmen gelişimi, öğrenci siteleri, sınavlar, erişilebilirlik, MEB) +
   öğretmenin kendi kütüphanesi: bağlantı ya da dosya (PDF, ses, resim, Word… → bu cihazda IndexedDB), etiket, sınıf, beceri, arama.
   Dış içerik uygulamaya kopyalanmaz; yalnız bağlantı verilir. */
(function () {
  const O = ORTAK, $ = O.$, esc = O.esc, U = window.UYGULAMA, SAYFA = U.SAYFA, EK = U.EK;
  const K = (ad, url, tur, acik, yas) => ({ ad, url, tur, acik, yas: yas || 'hepsi' });
  const TURLER = { avrupa: '🇪🇺 Avrupa çerçeveleri', gelisim: '🎓 Öğretmen gelişimi', ogrenci: '🧒 Öğrenci siteleri', sinav: '🎯 Sınavlar', erisim: '♿ Erişilebilirlik', meb: '🇹🇷 MEB', kendi: '⭐ Kendi kaynaklarım' };
  const SECILMIS = [
    K('CEFR — Avrupa Ortak Dil Çerçevesi', 'https://www.coe.int/en/web/common-european-framework-reference-languages', 'avrupa', 'Avrupa Konseyi. Seviyeler ve "yapabilirim" ifadeleri; 2020 ek cilt aracılık (mediation), çok dillilik ve çevrimiçi etkileşim ölçeklerini ekledi. Uygulamadaki seviye testi ve Beceri Haritası buna dayanır.'),
    K('CEFR ek tanımlayıcılar: 7–10 ve 11–15 yaş', 'https://www.coe.int/en/web/common-european-framework-reference-languages/bank-of-supplementary-descriptors', 'avrupa', 'Çocuklar ve gençler için sadeleştirilmiş tanımlayıcı derlemeleri (Goodier & Szabo, 2018).', 'cocuk'),
    K('Avrupa Dil Portfolyosu (ELP)', 'https://www.coe.int/en/web/portfolio', 'avrupa', 'Öğrencinin öz değerlendirmesi, dil biyografisi ve dosyası. Uygulamada Öğrencilerim → "Öz değerlendirme" bu modele göre hazırlanır.'),
    K('ECML — Avrupa Modern Diller Merkezi', 'https://www.ecml.at/', 'avrupa', 'Avrupa Konseyi merkezi (Graz). Öğretmenler için herkese açık proje çıktıları; 2024–2027 programında yapay zekâ ve dil eğitimi, dijital vatandaşlık.'),
    K('EPOSTL — dil öğretmeni öz değerlendirme portfolyosu', 'https://epostl2.ecml.at/', 'avrupa', 'Öğretmenin kendi öğretim becerilerini (planlama, ders yürütme, değerlendirme) değerlendirdiği Avrupa aracı.'),
    K('Eurydice — Avrupa eğitim sistemleri', 'https://eurydice.eacea.ec.europa.eu/', 'avrupa', 'AB ülkelerinde yabancı dil öğretimi: başlama yaşı, ders saatleri, programlar (karşılaştırmalı raporlar).'),
    K('eTwinning', 'https://school-education.ec.europa.eu/en/etwinning', 'avrupa', 'Avrupa okullarıyla ortak proje; öğrenciler gerçek iletişimde İngilizce kullanır. Türkiye katılımcı ülkedir.'),
    K('British Council TeachingEnglish', 'https://www.teachingenglish.org.uk/', 'gelisim', 'Ders planları, öğretmen gelişimi kursları, sınıf yönetimi ve yöntem yazıları.'),
    K('Cambridge English — öğretmen kaynakları', 'https://www.cambridgeenglish.org/teaching-english/resources-for-teachers/', 'gelisim', 'Sınav hazırlık etkinlikleri, ders planları, webinarlar.'),
    K('H5P — etkileşimli içerik', 'https://h5p.org/', 'gelisim', 'Açık kaynaklı etkileşimli etkinlik araçları (Avrupa\'da Moodle ile yaygın).'),
    K('LearnEnglish Kids (British Council)', 'https://learnenglishkids.britishcouncil.org/', 'ogrenci', 'Şarkı, hikâye, oyun; 5–12 yaş.', 'cocuk'),
    K('LearnEnglish Teens (British Council)', 'https://learnenglishteens.britishcouncil.org/', 'ogrenci', 'Okuma, dinleme, dil bilgisi, sınav becerileri; 13–17 yaş.', 'genc'),
    K('Cambridge Young Learners (Starters, Movers, Flyers)', 'https://www.cambridgeenglish.org/exams-and-tests/starters/', 'sinav', 'Resmî sınav sayfası ve örnek sınavlar.', 'cocuk'),
    K('IELTS', 'https://www.ielts.org/', 'sinav', 'Resmî bilgi ve örnek sorular.', 'genc'),
    K('TOEFL (ETS)', 'https://www.ets.org/toefl.html', 'sinav', 'Ocak 2026 yeni biçimi, 1–6 puan bandı.', 'genc'),
    K('Hippo English Contest', 'https://www.hippo-olympiad.org/', 'sinav', 'Yarışmanın resmî sitesi, kategoriler ve örnek sorular.'),
    K('BDA — disleksi dostu stil rehberi', 'https://www.bdadyslexia.org.uk/', 'erisim', 'İngiltere Disleksi Derneği: tırnaksız yazı tipi, 12–14 punto, 1,5 satır aralığı, krem zemin. Atölyedeki "disleksi dostu baskı" buna göre.'),
    K('UDL — Öğrenme için Evrensel Tasarım', 'https://udlguidelines.cast.org/', 'erisim', 'Çoklu temsil, çoklu ifade, çoklu katılım ilkeleri; farklılaştırmanın çerçevesi.'),
    K('WCAG — web erişilebilirlik standardı', 'https://www.w3.org/WAI/standards-guidelines/wcag/', 'erisim', 'Dijital içerikte kontrast, klavye erişimi, alternatif metin ölçütleri.'),
    K('EBA', 'https://www.eba.gov.tr/', 'meb', 'Ders kitapları ve dijital içerikler.'),
    K('Türkiye Yüzyılı Maarif Modeli', 'https://tymm.meb.gov.tr/', 'meb', 'Öğretim programları ve etkileşimli kitaplar.'),
    K('MEBİ', 'https://mebi.eba.gov.tr/', 'meb', 'Yazılı ve LGS hazırlık platformu.', 'genc')
  ];

  /* ---------- kendi dosyalarım: IndexedDB ---------- */
  let db = null;
  const dbAc = () => db || (db = new Promise((ok, hata) => { const r = indexedDB.open('ing-dosya', 1); r.onupgradeneeded = () => r.result.createObjectStore('dosya'); r.onsuccess = () => ok(r.result); r.onerror = () => hata(r.error); }));
  const islem = (kip, f) => dbAc().then(d => new Promise((ok, hata) => { const t = d.transaction('dosya', kip), r = f(t.objectStore('dosya')); t.oncomplete = () => ok(r && r.result); t.onerror = () => hata(t.error); }));
  const kendi = () => O.oku('kutuphane', []);
  const uniteKaynaklari = () => { const l = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i), m = k.match(/^ing\.kaynak\.(\d)\.(\d+)$/); if (m) (O.oku(k.slice(4), []) || []).forEach(x => l.push({ ...x, tur: 'kendi', sinif: m[1], acik: `${m[1]}. sınıf · ${+m[2] + 1}. ünite kaynağı`, unite: 1 })); } return l; };

  let F = { ara: '', tur: '', yas: '' };
  SAYFA.kutuphane = () => {
    const ara = F.ara.toLowerCase(), uy = x => (!F.tur || x.tur === F.tur) && (!F.yas || x.yas === 'hepsi' || x.yas === F.yas) && (!ara || (x.ad + ' ' + (x.acik || '') + ' ' + (x.etiket || '')).toLowerCase().includes(ara));
    const l = SECILMIS.concat(kendi().map(x => ({ ...x, tur: 'kendi', yas: x.yas || 'hepsi' })), uniteKaynaklari()).filter(uy), gr = {}; l.forEach(x => (gr[x.tur] = gr[x.tur] || []).push(x));
    return `<div class="sayfa-bas"><div><h1>📚 Kaynak Kütüphanesi</h1><p class="soluk">Seçilmiş Avrupa ve uluslararası kaynaklar + kendi kaynaklarınız (bağlantı ya da dosya). Ünitenin hazır platform bağlantıları için <a href="#kaynaklar">ünite kaynakları</a>.</p></div></div>
      <div class="kart-kutu kt-filtre"><input type="search" data-ara placeholder="Ara: CEFR, disleksi, Movers, kendi etiketiniz…" value="${esc(F.ara)}">
        <select data-tur><option value="">Tüm türler</option>${Object.entries(TURLER).map(([k, a]) => `<option value="${k}" ${F.tur === k ? 'selected' : ''}>${a}</option>`).join('')}</select>
        <select data-yas><option value="">Tüm yaşlar</option><option value="cocuk" ${F.yas === 'cocuk' ? 'selected' : ''}>Çocuk (2–6. sınıf)</option><option value="genc" ${F.yas === 'genc' ? 'selected' : ''}>Genç / yetişkin</option></select></div>
      ${Object.keys(TURLER).filter(t => gr[t]).map(t => `<h2 class="sm-grup">${TURLER[t]} <small class="soluk">(${gr[t].length})</small></h2><div class="kt-liste">${gr[t].map(x => `<div class="kart-kutu kt-kart">
        <a ${x.dosya ? `href="#" data-dac="${x.id}"` : `href="${O.url(x.url)}" target="_blank" rel="noopener"`}><b>${x.dosya ? '📎' : '🔗'} ${esc(x.ad)}</b></a><small>${esc(x.acik || '')}</small>
        ${x.etiket || x.sinif || x.beceri ? `<span class="kt-etiket">${[x.sinif ? x.sinif + '. sınıf' : '', x.beceri, x.etiket].filter(Boolean).map(esc).join(' · ')}</span>` : ''}
        ${x.tur === 'kendi' && x.id ? `<button class="link" data-ksil2="${x.id}">sil</button>` : ''}</div>`).join('')}</div>`).join('') || '<p class="soluk">Sonuç yok.</p>'}
      <form class="kart-kutu kt-form" data-kekle2><h2>⭐ Kütüphaneme ekle</h2><div class="pf-alanlar">
        <label>Ad <input name="ad" required placeholder="örn. Movers konuşma kartlarım"></label><label>Bağlantı (ya da dosya seçin) <input name="url" type="url" placeholder="https://…"></label>
        <label>Dosya (PDF, ses, resim, Word; en çok 25 MB) <input name="dosya" type="file"></label><label>Sınıf <select name="sinif"><option value="">—</option>${[2, 3, 4, 5, 6, 7, 8].map(s => `<option>${s}</option>`).join('')}<option value="özel">özel ders</option></select></label>
        <label>Beceri <select name="beceri"><option value="">—</option>${['Dinleme', 'Konuşma', 'Okuma', 'Yazma', 'Kelime', 'Dil bilgisi', 'Telaffuz', 'Sınav'].map(b => `<option>${b}</option>`).join('')}</select></label>
        <label>Etiketler <input name="etiket" placeholder="oyun, Movers, tahta…"></label></div><label>Not <input name="acik" placeholder="Nasıl kullandım, hangi derste…"></label><button class="btn ana">+ Ekle</button>
        <p class="soluk yz-kucuk">Dosyalar yalnız bu cihazda saklanır (yedekte yer almaz). Başkasına ait içeriği yalnız izin verilen ölçüde kullanın.</p></form>`;
  };
  EK.kutuphane = () => {
    const a = $('[data-ara]'); if (!a) return;
    a.oninput = () => { F.ara = a.value; clearTimeout(a._z); a._z = setTimeout(() => { U.ciz(); const b = $('[data-ara]'); b.focus(); b.setSelectionRange(b.value.length, b.value.length); }, 300); };
    $('[data-tur]').onchange = e => { F.tur = e.target.value; U.ciz(); }; $('[data-yas]').onchange = e => { F.yas = e.target.value; U.ciz(); };
    document.querySelectorAll('[data-dac]').forEach(x => x.onclick = e => { e.preventDefault(); islem('readonly', s => s.get(x.dataset.dac)).then(b => { if (!b) return alert('Dosya bu cihazda bulunamadı.'); window.open(URL.createObjectURL(b), '_blank'); }); });
    document.querySelectorAll('[data-ksil2]').forEach(x => x.onclick = () => { if (!confirm('Kütüphaneden silinsin mi?')) return; const id = x.dataset.ksil2, k = kendi().find(y => y.id === id);
      O.yaz('kutuphane', kendi().filter(y => y.id !== id)); (k && k.dosya ? islem('readwrite', s => s.delete(id)) : Promise.resolve()).then(() => U.ciz()); });
    const f = $('[data-kekle2]'); f.onsubmit = async e => { e.preventDefault(); const d = f.dosya.files[0];
      if (!d && !f.url.value) return alert('Bir bağlantı yazın ya da dosya seçin.'); if (d && d.size > 25 * 1024 * 1024) return alert('Dosya 25 MB\'tan büyük.');
      const x = { id: 'k' + Date.now().toString(36), ad: f.ad.value.trim(), url: f.url.value.trim(), sinif: f.sinif.value, beceri: f.beceri.value, etiket: f.etiket.value.trim(), acik: f.acik.value.trim() || (d ? d.name : ''), tarih: Date.now() };
      if (d) { x.dosya = d.name; await islem('readwrite', s => s.put(d, x.id)); }
      O.yaz('kutuphane', [x].concat(kendi())); U.ciz(); };
  };
  window.KUTUPHANE = { SECILMIS, TURLER };
})();
