/* ÖĞRENCİLERİM (özel ders portföyü) + ÖĞRENCİYE ÖZEL DERS — ortak öğretmenin raporu 3.1, 3.3, 3.4, 3.5.
   Öğrenci bir kez eklenir; seviye beceri beceri tutulur (okuma B1, konuşma A2 olabilir). "Yeni ders" beceri ağırlıklarına göre
   dakika dakika ders akışı kurar; son 3 derste kullanılan etkinlikleri tekrar etmez; online için tam ekran ders ekranı,
   yüz yüze için yazdırılabilir ders kâğıdı. Yapay zekâ bağlıysa bütün materyali (sorular, örnek cevaplar, metin, ödev) yazdırır.
   Kayıtlar yalnız bu cihazda (ing.portfoy); GitHub'a gitmez. */
(function () {
  const O = ORTAK, $ = O.$, esc = O.esc, U = window.UYGULAMA, SAYFA = U.SAYFA, EK = U.EK;
  const SEV = ['Pre-A1', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
  const BEC = { S: ['🗣️', 'Konuşma', 'speaking'], L: ['🎧', 'Dinleme', 'listening'], R: ['📖', 'Okuma', 'reading'], W: ['✍️', 'Yazma', 'writing'], V: ['🔤', 'Kelime', 'vocabulary'], G: ['🧩', 'Dil bilgisi', 'grammar'] };
  const liste = () => O.oku('portfoy', []);
  const bul = id => liste().find(x => x.id === id);
  const kaydet = x => { const l = liste(), i = l.findIndex(y => y.id === x.id); if (i >= 0) l[i] = x; else l.unshift(x); O.yaz('portfoy', l); };
  const bant = y => y <= 10 ? 'k' : y <= 15 ? 'o' : 'b';
  const genel = x => { const v = Object.values(x.bec || {}).filter(n => n != null); return v.length ? Math.floor(v.reduce((a, b) => a + b, 0) / v.length) : null; };
  const sinavAd = id => (window.SINAVM && SINAVM.bul(id)) ? SINAVM.bul(id).ad : '';

  /* yapay zekâ ve istem için kısa profil (ad istenirse gizlenir) */
  function ozet(id, gizle) {
    const x = bul(id); if (!x) return '';
    const g = genel(x), zayif = Object.entries(x.bec || {}).sort((a, b) => a[1] - b[1])[0];
    return `Learner profile: ${gizle ? 'the student' : x.ad}, age ${x.yas}${x.sinif ? ', ' + x.sinif : ''}. Overall level ${g != null ? SEV[g] : 'unknown'}; target ${x.hedef || 'next level'}.
Skills: ${Object.entries(x.bec || {}).map(([k, v]) => BEC[k][2] + ' ' + SEV[v]).join(', ') || 'not assessed'}${zayif ? '; weakest: ' + BEC[zayif[0]][2] : ''}.
Lessons: ${x.dersSayi || 1}×/week, ${x.sure || 60} min, ${x.bicim === 'online' ? 'online (screen sharing)' : 'face to face'}. Course book: ${x.kitap || '—'}. Goal: ${x.amac || '—'}${x.sinav ? '; preparing for ' + sinavAd(x.sinav) + (x.sinavTarih ? ' on ' + x.sinavTarih : '') : ''}.
Interests: ${x.ilgi || '—'}. Strengths: ${x.guclu || '—'}. Needs: ${x.zayif || '—'}.${x.kelimeler ? '\nCurrent word list: ' + x.kelimeler : ''}${(x.dersler || []).length ? '\nRecent lessons: ' + x.dersler.slice(0, 3).map(d => d.baslik).join('; ') + ' (avoid repeating the same activities).' : ''}`;
  }

  /* ---------- etkinlik bankası (beceri × yaş bandı) ---------- */
  const E = (id, ad, acik, bicim) => ({ id, ad, acik, bicim: bicim || 'iki' });
  const BANKA = {
    S: { k: [E('s-k1', 'Resim anlat', 'Bir resmi göster: "What can you see? What colour is…?" — öğrenci 5 şey söyler.'), E('s-k2', 'Kukla ile soru-cevap', 'Kukla/oyuncak soruyor, öğrenci cevaplıyor; sonra roller değişir.', 'yuz'), E('s-k3', 'Farkları bul', 'İki benzer resimde 4 farkı İngilizce söyler ("In picture A the cat is…").'), E('s-k4', 'Bilmece kartı', 'Öğretmen 3 ipucu verir (It is big. It is grey…), öğrenci bulur; sonra öğrenci sorar.')],
      o: [E('s-o1', 'Bilgi boşluğu (A/B kartları)', 'Her birinde eksik bilgi olan iki kart; sorarak tamamlarlar.'), E('s-o2', 'Rol oyunu', 'Gerçek hayat durumu (restoran, yol tarifi, mağaza); önce model, sonra serbest.'), E('s-o3', '1 dakika konuş', 'Konu kartı + 30 sn hazırlık + 1 dk konuşma; öğretmen 2 kelime not alır.'), E('s-o4', 'Anket', 'Öğrenci 5 soruluk anket hazırlar, öğretmene sorar, sonucu anlatır.')],
      b: [E('s-b1', 'Tartışma: katılıyorum / katılmıyorum', 'İddia cümlesi + gerekçelendirme kalıpları (In my view…, On the other hand…).'), E('s-b2', 'Fotoğraf karşılaştırma', 'İki fotoğrafı karşılaştırır, tercihini gerekçelendirir (sınav formatı).'), E('s-b3', 'Uzun tur + soru', '2 dk sunum, ardından öğretmenin 3 takip sorusu.'), E('s-b4', 'Problem çözme', 'Durum kartı: birlikte karar verin, seçenekleri tartışın.')] },
    L: { k: [E('l-k1', 'Dinle ve dokun/göster', 'Öğretmen söyler, öğrenci resimde gösterir (TPR).'), E('l-k2', 'Dinle ve boya', 'Komutlarla resmi boyar ("Colour the big ball red").', 'yuz'), E('l-k3', 'Şarkı/tekerleme', 'Kısa şarkı; ikinci dinlemede hareketlerle eşlik.')],
      o: [E('l-o1', 'Önce tahmin, sonra dinle', 'Başlıktan tahmin; 1. dinleme ana fikir, 2. dinleme ayrıntı.'), E('l-o2', 'Boşluklu metin', 'Dinlerken 6 boşluğu doldurur.'), E('l-o3', 'Doğru / yanlış', 'Dinleme sonrası 5 cümle doğru mu yanlış mı.')],
      b: [E('l-b1', 'Not alma', 'Kısa konuşma; anahtar fikirleri not alır, sonra özetler.'), E('l-b2', 'Gölge tekrar (shadowing)', 'Cümle cümle dinler ve aynı tonlamayla tekrarlar.'), E('l-b3', 'Tutum ve çıkarım', 'Konuşmacının ne düşündüğünü çıkarır; gerekçe gösterir.')] },
    V: { k: [E('v-k1', 'Kelime kartları + hafıza oyunu', 'Resim-kelime eşleştirme, kartları kapatıp hatırlama.'), E('v-k2', 'Ne eksik?', 'Kartlar dizilir, biri gizlenir; "What\'s missing?"'), E('v-k3', 'Kelime avı', 'Odadaki/ekrandaki nesneleri bulup söyler.')],
      o: [E('v-o1', 'Kelime haritası', 'Konu kelimesinin etrafına ilişkili kelimeler, örnek cümle.'), E('v-o2', 'Tanım tahmini', 'Öğretmen tanımlar, öğrenci kelimeyi bulur; sonra tersine.'), E('v-o3', 'Aralıklı tekrar', 'Geçen haftanın kelimeleri hızlı tur + yeni kelimeler.')],
      b: [E('v-b1', 'Eşdizimler (collocations)', 'make/do, take/have… eşdizim tablosu ve cümle yazma.'), E('v-b2', 'Kelime aileleri', 'decide-decision-decisive; bağlamda doğru biçim.'), E('v-b3', 'Akademik kelime', 'Metinden 6 akademik kelime, anlam tahmini, yeniden kullanım.')] },
    R: { k: [E('r-k1', 'Resimli kısa hikâye', 'Birlikte okuma, resimden tahmin, 3 soru.'), E('r-k2', 'Cümle-resim eşleştirme', 'Kısa cümleleri resimlerle eşleştirir.')],
      o: [E('r-o1', 'Okuma öncesi tahmin + tarama', 'Başlık/resimden tahmin, belirli bilgiyi hızla bulma.'), E('r-o2', 'Paragraf sıralama', 'Karışık paragrafları sıraya koyar.')],
      b: [E('r-b1', 'Ana fikir ve ayrıntı', 'Paragraf başlıkları eşleştirme, ayrıntı soruları.'), E('r-b2', 'Çıkarım soruları', 'Metinde açıkça yazmayanı gerekçesiyle bulma.')] },
    W: { k: [E('w-k1', 'Resme cümle yaz', '3 resim, her birine 1 cümle (model cümleyle).'), E('w-k2', 'Kartpostal', 'Çerçeveli kartpostal: Hello…, I am…, I like…')],
      o: [E('w-o1', 'Model metinden yazma', 'Model paragrafı inceler, kendi paragrafını yazar.'), E('w-o2', 'E-posta cevabı', 'Gelen kısa e-postaya 3 soruyu cevaplayarak yazar.')],
      b: [E('w-b1', 'Fikir yazısı (opinion)', 'Plan → paragraf → geri bildirimle yeniden yazma.'), E('w-b2', 'Hata avı', 'Kendi metnindeki hataları kodlarla bulur ve düzeltir.')] },
    G: { k: [E('g-k1', 'Kalıp oyunu', 'Tek kalıp (I can… / Can you…?) ile zar ya da kart oyunu.')],
      o: [E('g-o1', 'Örnekten kural bul', '6 örnek cümle → kuralı öğrenci söyler → kontrollü alıştırma.'), E('g-o2', 'Cümle ustası', 'Karışık kelimelerden cümle kurma yarışı.')],
      b: [E('g-b1', 'Bağlamda dil bilgisi', 'Metinde yapıyı bul, anlamını tartış, kendi cümleni kur.'), E('g-b2', 'Dönüşüm cümleleri', 'Aynı anlamı farklı yapıyla yazma (sınav formatı).')] }
  };
  const ISINMA = { k: 'Merhaba şarkısı + "How are you today?" duygu kartları', o: '3 günlük soru: What did you do yesterday? / What\'s new? / Plans for the weekend?', b: 'Gündem sorusu: bu hafta okuduğun/izlediğin bir şey hakkında 2 dakika' };

  function dersKur(x, ayr) {
    const b = bant(+x.yas || 12), sure = +ayr.sure || +x.sure || 60, w = ayr.agirlik, son = new Set((x.dersler || []).slice(0, 3).flatMap(d => d.etk || []));
    const sabit = [['Isınma', 5, ISINMA[b], 'S'], ['Özet ve ödev', 5, 'Bugün öğrendiğimiz 3 şey; ödev açıklaması', null]];
    if (sure >= 45) sabit.splice(1, 0, ['Hata düzeltme ve geri bildirim', 5, 'Ders boyunca not alınan 3-5 hata birlikte düzeltilir', null]);
    let kalan = sure - sabit.reduce((a, s) => a + s[1], 0);
    const top = Object.values(w).reduce((a, n) => a + n, 0) || 1, bec = Object.entries(w).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]);
    let dk = bec.map(([k, n]) => [k, Math.max(5, Math.round(kalan * n / top / 5) * 5)]), fark = kalan - dk.reduce((a, d) => a + d[1], 0);
    while (fark !== 0 && dk.length) { const i = fark > 0 ? 0 : dk.findIndex(d => d[1] > 5); if (i < 0) break; dk[i][1] += fark > 0 ? 5 : -5; fark += fark > 0 ? -5 : 5; if (Math.abs(fark) < 5) { dk[0][1] += fark; fark = 0; } }
    const kul = [], adim = [[...sabit[0]]];
    dk.forEach(([k, d]) => { const say = d >= 20 ? 2 : 1, h = BANKA[k][b].filter(e => !son.has(e.id) && !kul.includes(e.id) && (ayr.bicim !== 'online' || e.bicim !== 'yuz'));
      const sec = (h.length ? h : BANKA[k][b]).slice(0, say);
      sec.forEach((e, i) => { kul.push(e.id); adim.push([BEC[k][1] + ': ' + e.ad, i === sec.length - 1 ? d - Math.floor(d / say) * (say - 1) : Math.floor(d / say), e.acik, k, e.id]); }); });
    sabit.slice(1).forEach(s => adim.push([...s]));
    return { sure, adim, etk: kul, b };
  }

  /* ---------- sayfalar ---------- */
  const satir = (k, v) => v ? `<tr><th>${k}</th><td>${esc(v)}</td></tr>` : '';
  SAYFA.portfoy = (alt, id) => {
    if (alt === 'yeni' || alt === 'duzenle') return formHTML(alt === 'duzenle' ? bul(id) : null);
    if (alt === 'ogr') return profilHTML(bul(id));
    if (alt === 'ders') return dersHTML(bul(id));
    const l = liste();
    return `<div class="sayfa-bas"><div><h1>👤 Öğrencilerim <small class="soluk">özel ders portföyü</small></h1><p class="soluk">Öğrenciyi bir kez ekleyin; seviye, hedef, kitap, ilgi alanları ve ders geçmişi her derste kullanılır. Kayıtlar yalnız bu cihazda.</p></div>
      <div class="sag"><a class="btn ana" href="#portfoy/yeni">＋ Öğrenci ekle</a></div></div>
      ${l.length ? `<div class="pf-izgara">${l.map(x => { const g = genel(x); return `<a class="kart-kutu pf-kart" href="#portfoy/ogr/${x.id}"><b>${esc(x.ad)}</b><small>${x.yas} yaş${x.sinif ? ' · ' + esc(x.sinif) : ''} · ${x.bicim === 'online' ? '💻 online' : '🏠 yüz yüze'}</small>
        <span class="sv-rozet s${Math.min(4, g ?? 0)}">${g != null ? SEV[g] : '—'}</span>${x.hedef ? ` → ${esc(x.hedef)}` : ''}<small>${x.sinav ? '🎯 ' + esc(sinavAd(x.sinav)) + (x.sinavTarih ? ' · ' + new Date(x.sinavTarih).toLocaleDateString('tr-TR') : '') : esc(x.amac || '')}</small><small class="soluk">${(x.dersler || []).length} ders</small></a>`; }).join('')}</div>`
      : '<div class="kart-kutu"><p>Henüz öğrenci yok. <a href="#portfoy/yeni">İlk öğrencinizi ekleyin</a>; seviyesini bilmiyorsanız <a href="#seviye">Seviye Testi</a> yapın, sonuç profile aktarılır.</p></div>'}`;
  };
  function formHTML(x) {
    x = x || { bec: {}, sure: 60, dersSayi: 1, bicim: 'yuz' }; const sinavlar = window.SINAVM ? SINAVM.LISTE : [];
    const sev = (n, v, bos) => `<select name="${n}">${bos ? '<option value="">—</option>' : ''}${SEV.map((s, i) => `<option value="${i}" ${v === i ? 'selected' : ''}>${s}</option>`).join('')}</select>`;
    return `<div class="sayfa-bas"><div><h1>${x.id ? 'Öğrenciyi düzenle' : 'Yeni öğrenci'}</h1><p class="soluk">Takma ad da yazabilirsiniz. Bilgiler bu cihazda kalır.</p></div></div>
      <form class="kart-kutu pf-form" id="pf-form"><div class="pf-alanlar">
        <label>Ad / takma ad <input name="ad" required maxlength="40" value="${esc(x.ad || '')}"></label>
        <label>Yaş <input name="yas" type="number" min="4" max="90" required value="${x.yas || ''}"></label>
        <label>Sınıf / okul <input name="sinif" value="${esc(x.sinif || '')}" placeholder="örn. 9. sınıf, üniversite hazırlık"></label>
        <label>Hedef seviye <select name="hedef"><option value="">—</option>${SEV.map(s => `<option ${x.hedef === s ? 'selected' : ''}>${s}</option>`).join('')}</select></label>
        <label>Haftalık ders <input name="dersSayi" type="number" min="1" max="7" value="${x.dersSayi || 1}"></label>
        <label>Ders süresi (dk) <input name="sure" type="number" min="20" max="180" value="${x.sure || 60}"></label>
        <label>Biçim <select name="bicim"><option value="yuz" ${x.bicim !== 'online' ? 'selected' : ''}>Yüz yüze</option><option value="online" ${x.bicim === 'online' ? 'selected' : ''}>Online</option></select></label>
        <label>Kaynak kitap <input name="kitap" value="${esc(x.kitap || '')}" placeholder="kullandığınız kitap"></label>
        <label>Ders alma amacı <input name="amac" value="${esc(x.amac || '')}" placeholder="okul desteği, konuşma, sınav…"></label>
        <label>Hazırlandığı sınav <select name="sinav"><option value="">—</option>${sinavlar.map(s => `<option value="${s.id}" ${x.sinav === s.id ? 'selected' : ''}>${esc(s.ad)}</option>`).join('')}</select></label>
        <label>Sınav tarihi <input name="sinavTarih" type="date" value="${x.sinavTarih || ''}"></label></div>
        <h3>Beceri beceri seviye <small class="soluk">bilmiyorsanız boş bırakın ya da seviye testinden alın</small></h3>
        <div class="pf-bec">${Object.entries(BEC).map(([k, v]) => `<label>${v[0]} ${v[1]} ${sev('b' + k, x.bec[k], 1)}</label>`).join('')}</div>
        <button class="btn" type="button" data-svdan>🎯 Seviye testi sonucunu aktar</button> <span class="soluk" id="pf-svnot"></span>
        <div class="pf-alanlar"><label>Güçlü yanları <input name="guclu" value="${esc(x.guclu || '')}"></label><label>Geliştirmesi gerekenler <input name="zayif" value="${esc(x.zayif || '')}"></label>
        <label>İlgi alanları <input name="ilgi" value="${esc(x.ilgi || '')}" placeholder="futbol, Minecraft, müzik…"></label></div>
        <label>Kitaptaki güncel ünitenin kelimeleri <textarea name="kelimeler" rows="2" placeholder="call, message, reply, online…">${esc(x.kelimeler || '')}</textarea></label>
        <label>Notlarım <textarea name="notlar" rows="3">${esc(x.notlar || '')}</textarea></label>
        <div class="satir"><button class="btn ana" type="submit">Kaydet</button><a class="btn" href="#portfoy${x.id ? '/ogr/' + x.id : ''}">Vazgeç</a>${x.id ? `<button class="btn" type="button" data-pfsil="${x.id}">🗑 Sil</button>` : ''}</div></form>`;
  }
  function profilHTML(x) {
    if (!x) return '<div class="kart-kutu">Öğrenci bulunamadı. <a href="#portfoy">Öğrencilerim</a></div>';
    const g = genel(x), ds = x.dersler || [], kalan = x.sinavTarih ? Math.ceil((new Date(x.sinavTarih) - Date.now()) / 864e5) : null;
    return `<div class="sayfa-bas"><div><h1>${esc(x.ad)}</h1><p class="soluk">${x.yas} yaş${x.sinif ? ' · ' + esc(x.sinif) : ''} · ${x.dersSayi || 1}×${x.sure || 60} dk/hafta · ${x.bicim === 'online' ? '💻 online' : '🏠 yüz yüze'}</p></div>
      <div class="sag"><a class="btn ana" href="#portfoy/ders/${x.id}">✨ Yeni ders oluştur</a><a class="btn" href="#portfoy/duzenle/${x.id}">✏️ Düzenle</a><button class="btn" data-veli>🖨️ Veli raporu</button><button class="btn" data-elp>🖨️ Öz değerlendirme</button></div></div>
      <div class="pf-profil"><div class="kart-kutu"><h2>Seviye</h2><p>Genel: <span class="sv-rozet s${Math.min(4, g ?? 0)}">${g != null ? SEV[g] : '—'}</span> ${x.hedef ? ' → hedef <b>' + esc(x.hedef) + '</b>' : ''}</p>
        ${Object.entries(BEC).map(([k, v]) => `<div class="sv-bar"><span>${v[0]} ${v[1]}</span><div class="sv-cubuk">${SEV.map((s, i) => `<i class="${x.bec[k] != null && i <= x.bec[k] ? 'dolu' : ''}">${s}</i>`).join('')}</div><b>${x.bec[k] != null ? SEV[x.bec[k]] : '—'}</b></div>`).join('')}
        <p><a href="#seviye">🎯 Seviye testi yap</a> (aynı adla yapılırsa "Düzenle → aktar" ile buraya gelir)</p></div>
      <div class="kart-kutu"><h2>Bilgiler</h2><table class="plan pf-bilgi"><tbody>${satir('Amaç', x.amac)}${satir('Sınav', x.sinav ? sinavAd(x.sinav) + (x.sinavTarih ? ' · ' + new Date(x.sinavTarih).toLocaleDateString('tr-TR') + (kalan > 0 ? ` (${kalan} gün kaldı)` : '') : '') : '')}${satir('Kitap', x.kitap)}${satir('Güçlü', x.guclu)}${satir('Geliştirilecek', x.zayif)}${satir('İlgi alanları', x.ilgi)}${satir('Kelime listesi', x.kelimeler)}${satir('Notlar', x.notlar)}</tbody></table>
        ${x.sinav ? `<p><a class="btn" href="#sinavmerkezi/${x.sinav}/${x.id}">📅 Sınava göre çalışma programı</a></p>` : ''}</div></div>
      <div class="kart-kutu"><h2>Ders geçmişi</h2>${ds.length ? `<table class="plan"><thead><tr><th>Tarih</th><th>Ders</th><th>Not / ödev</th><th></th></tr></thead><tbody>${ds.map(d => `<tr><td>${new Date(d.tarih).toLocaleDateString('tr-TR')}</td><td><b>${esc(d.baslik)}</b><br><small class="soluk">${(d.adim || []).map(a => esc(a[0])).join(' · ')}</small></td>
        <td><textarea data-dnot="${d.id}" rows="2" placeholder="Ders sonu notu, ödev…">${esc(d.not || '')}</textarea></td><td><button class="mini-btn" data-dsil="${d.id}">🗑</button></td></tr>`).join('')}</tbody></table>` : '<p class="soluk">Henüz ders yok. "Yeni ders oluştur" ile başlayın.</p>'}</div>`;
  }
  function dersHTML(x) {
    if (!x) return '<div class="kart-kutu">Öğrenci bulunamadı.</div>';
    const zayif = Object.entries(x.bec || {}).sort((a, b) => a[1] - b[1])[0], w = D.w && D.id === x.id ? D.w : { S: 40, L: 20, V: 15, R: 15, W: 5, G: 5 };
    if (!(D.w && D.id === x.id) && zayif) { // en zayıf beceri %50, kalan %50 diğerlerine oranla
      const z = zayif[0], dig = Object.keys(w).filter(k => k !== z), top0 = dig.reduce((a, k) => a + w[k], 0); w[z] = 50;
      dig.forEach(k => w[k] = Math.round(w[k] * 50 / top0 / 5) * 5); const f = 100 - Object.values(w).reduce((a, n) => a + n, 0); w[dig[0]] += f; }
    D.id = x.id; D.w = w; const ayr = { sure: D.sure || x.sure || 60, bicim: D.bicim || x.bicim, agirlik: w }, p = dersKur(x, ayr); D.p = p; D.ayr = ayr;
    const top = Object.values(w).reduce((a, n) => a + n, 0);
    return `<div class="sayfa-bas"><div><h1>✨ Yeni ders · ${esc(x.ad)}</h1><p class="soluk">Beceri ağırlıklarını ayarlayın; akış anında değişir. Son 3 derste yapılan etkinlikler tekrar edilmez.</p></div><div class="sag"><a class="btn" href="#portfoy/ogr/${x.id}">← Profil</a></div></div>
      <div class="pf-ders"><form class="kart-kutu" id="pf-ders"><h2>Ayarlar</h2>
        <label>Konu / ünite <input name="konu" value="${esc(D.konu || '')}" placeholder="örn. Communication, Travel…"></label>
        <label>Süre (dk) <input name="sure" type="number" min="20" max="180" step="5" value="${ayr.sure}"></label>
        <label>Biçim <select name="bicim"><option value="yuz" ${ayr.bicim !== 'online' ? 'selected' : ''}>Yüz yüze (yazdırılabilir)</option><option value="online" ${ayr.bicim === 'online' ? 'selected' : ''}>Online (ekran paylaşımı)</option></select></label>
        <h3>Beceri ağırlığı <small class="${top === 100 ? 'soluk' : 'yz-hata'}">toplam %${top}</small></h3>
        ${Object.entries(BEC).map(([k, v]) => `<label class="pf-kaydir">${v[0]} ${v[1]} <input type="range" name="w${k}" min="0" max="100" step="5" value="${w[k] || 0}"><b>%${w[k] || 0}</b></label>`).join('')}
        <label>Kelimeler <textarea name="kelimeler" rows="2" placeholder="kitaptaki ünitenin kelimeleri">${esc(D.kelimeler ?? x.kelimeler ?? '')}</textarea></label></form>
      <div class="kart-kutu"><h2>${p.sure} dakikalık ders akışı</h2><table class="plan"><thead><tr><th>Süre</th><th>Etkinlik</th><th>Nasıl</th></tr></thead><tbody>${p.adim.map(a => `<tr><td class="sayi">${a[1]} dk</td><td><b>${esc(a[0])}</b></td><td>${esc(a[2])}</td></tr>`).join('')}</tbody></table>
        <div class="satir"><button class="btn ana" data-dkaydet>💾 Dersi kaydet</button><button class="btn" data-dekran>⛶ Ders ekranı (${ayr.bicim === 'online' ? 'paylaşım' : 'tahta'})</button><button class="btn" data-dbas>🖨️ Ders kâğıdı</button></div>
        <h3>🤖 Bütün materyali hazırlat</h3><p class="soluk">Konuşma soruları, örnek cevaplar, metin/dinleme, rol kartları ve ödev — yukarıdaki akışa göre.</p>
        <div class="satir"><button class="btn ana" data-dyz ${window.YZ && YZ.hazir() ? '' : 'disabled title="Asistan sayfasından bağlantı kurun"'}>✨ Yapay zekâ ile hazırla</button><button class="btn" data-distem>📋 İstemi kopyala</button><a class="btn" href="#asistan">⚙️ Asistan</a></div>
        <div id="pf-yz" class="yz-cikti"></div></div></div>`;
  }
  let D = {};
  const istem = x => {
    const a = O.oku('yz', {}), ky = (D.kelimeler ?? x.kelimeler ?? '').trim();
    return `${ozet(x.id, a.adGizle !== false)}\n${D.konu ? 'Topic / unit: ' + D.konu + '\n' : ''}${ky ? 'Use these words: ' + ky + '\n' : ''}Prepare ALL materials for this ${D.p.sure}-minute ${D.ayr.bicim === 'online' ? 'online (screen-shared, clickable)' : 'face-to-face'} lesson, following this plan exactly:\n${D.p.adim.map(a => `- ${a[1]} min — ${a[0]}: ${a[2]}`).join('\n')}\nFor every stage give the ready-to-use content (questions, sample answers, the text or listening script, role cards, word list with examples), then homework. Finish with "## Answer Key".`;
  };
  function dersEkrani(x) {
    const p = D.p, ky = (D.kelimeler ?? x.kelimeler ?? '').split(/[,\n;]+/).map(s => s.trim()).filter(Boolean); let i = 0, t0 = Date.now(), zam = null;
    const d = document.createElement('div'); d.className = 'yz-tahta pf-ekran';
    const ciz = () => { const a = p.adim[i]; t0 = Date.now();
      d.innerHTML = `<div class="yz-tahta-bar"><b>${esc(D.konu || x.ad)} · ${i + 1}/${p.adim.length}</b><span><span class="pf-sayac" id="pf-sayac"></span><button class="btn" data-k="g">◀</button><button class="btn" data-k="i">▶</button><button class="btn" data-k="x">✕</button></span></div>
        <div class="yz-tahta-govde pf-adim"><small>${a[1]} dakika</small><h1>${esc(a[0])}</h1><p>${esc(a[2])}</p>
        ${a[3] === 'V' && ky.length ? `<div class="pf-kartlar">${ky.map(k => { const [en, tr] = k.split(/\s*[-=:]\s*/); return `<button class="pf-kk" data-en="${esc(en)}" data-tr="${esc(tr || '')}">${esc(en)}</button>`; }).join('')}</div>` : ''}
        ${a[3] === 'S' && ky.length ? `<p class="pf-kelime">Use: ${ky.map(k => `<b>${esc(k.split(/\s*[-=:]\s*/)[0])}</b>`).join(' · ')}</p>` : ''}</div>`;
      d.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const k = b.dataset.k; if (k === 'x') { clearInterval(zam); d.remove(); if (document.fullscreenElement) document.exitFullscreen(); return; } i = Math.max(0, Math.min(p.adim.length - 1, i + (k === 'i' ? 1 : -1))); ciz(); });
      d.querySelectorAll('.pf-kk').forEach(b => b.onclick = () => { const c = !!b.dataset.tr && b.classList.toggle('cevir'); b.textContent = c ? b.dataset.tr : b.dataset.en; if (!c) O.soyle(b.dataset.en); }); };
    ciz(); zam = setInterval(() => { const s = $('#pf-sayac'), a = p.adim[i]; if (!s) return; const k = a[1] * 60 - Math.floor((Date.now() - t0) / 1000); s.textContent = (k < 0 ? '+' : '') + Math.floor(Math.abs(k) / 60) + ':' + String(Math.abs(k) % 60).padStart(2, '0'); s.classList.toggle('gec', k < 0); }, 500);
    document.body.appendChild(d); if (d.requestFullscreen) d.requestFullscreen().catch(() => {});
  }
  EK.portfoy = (alt, id) => {
    const f = $('#pf-form');
    if (f) {
      f.querySelector('[data-svdan]').onclick = () => { const s = O.oku('seviye', []).find(y => y.ad.trim().toLowerCase() === f.ad.value.trim().toLowerCase()), n = $('#pf-svnot');
        if (!s) { n.textContent = 'Bu adla seviye testi bulunamadı.'; return; } Object.entries(s.sonuc.bec).forEach(([k, v]) => { if (f['b' + k]) f['b' + k].value = v; }); if (!f.yas.value) f.yas.value = s.yas;
        n.textContent = '✅ ' + new Date(s.tarih).toLocaleDateString('tr-TR') + ' tarihli test aktarıldı.'; };
      f.onsubmit = e => { e.preventDefault(); const x = (id && bul(id)) || { id: 'p' + Date.now().toString(36), dersler: [], eklendi: Date.now() };
        ['ad', 'sinif', 'hedef', 'bicim', 'kitap', 'amac', 'sinav', 'sinavTarih', 'guclu', 'zayif', 'ilgi', 'kelimeler', 'notlar'].forEach(k => x[k] = f[k].value.trim());
        ['yas', 'dersSayi', 'sure'].forEach(k => x[k] = +f[k].value); x.bec = {}; Object.keys(BEC).forEach(k => { if (f['b' + k].value !== '') x.bec[k] = +f['b' + k].value; });
        kaydet(x); location.hash = 'portfoy/ogr/' + x.id; };
      const s = f.querySelector('[data-pfsil]'); if (s) s.onclick = () => { if (confirm('Öğrenci ve ders geçmişi silinsin mi?')) { O.yaz('portfoy', liste().filter(y => y.id !== id)); location.hash = 'portfoy'; } };
    }
    if (alt === 'ogr') { const x = bul(id); if (!x) return;
      document.querySelectorAll('[data-dnot]').forEach(t => t.onchange = () => { const y = bul(id), d = y.dersler.find(z => z.id === t.dataset.dnot); d.not = t.value; kaydet(y); });
      document.querySelectorAll('[data-dsil]').forEach(b => b.onclick = () => { if (!confirm('Ders silinsin mi?')) return; const y = bul(id); y.dersler = y.dersler.filter(z => z.id !== b.dataset.dsil); kaydet(y); U.ciz(); });
      $('[data-veli]').onclick = () => veliRaporu(x); $('[data-elp]').onclick = () => ozDegerlendirme(x); }
    if (alt === 'ders') { const x = bul(id); if (!x) return; const fd = $('#pf-ders');
      fd.oninput = e => { const n = e.target.name; if (/^w[A-Z]$/.test(n)) D.w[n[1]] = +e.target.value; if (n === 'sure') D.sure = +e.target.value; if (n === 'bicim') D.bicim = e.target.value; if (n === 'konu') D.konu = e.target.value; if (n === 'kelimeler') D.kelimeler = e.target.value;
        if (n === 'konu' || n === 'kelimeler') return; const y = scrollY; U.ciz(); scrollTo(0, y); const el = $(`#pf-ders [name="${n}"]`); if (el && n !== 'bicim') el.focus(); };
      $('[data-dkaydet]').onclick = () => { const y = bul(id); y.dersler = y.dersler || []; y.dersler.unshift({ id: 'd' + Date.now().toString(36), tarih: Date.now(), baslik: (D.konu || 'Ders') + ` (${D.p.sure} dk)`, adim: D.p.adim, etk: D.p.etk, not: '' }); kaydet(y); location.hash = 'portfoy/ogr/' + id; };
      $('[data-dekran]').onclick = () => dersEkrani(x);
      $('[data-dbas]').onclick = () => { $('#baski').innerHTML = `<section class="a4"><header class="a4-ust"><div><b>${esc(D.konu || 'English lesson')}</b> · ${D.p.sure} min</div><div>${new Date().toLocaleDateString('tr-TR')}</div></header>
        <table class="plan"><thead><tr><th>Süre</th><th>Etkinlik</th><th>Nasıl</th><th>Not</th></tr></thead><tbody>${D.p.adim.map(a => `<tr><td>${a[1]} dk</td><td><b>${esc(a[0])}</b></td><td>${esc(a[2])}</td><td style="width:30%"></td></tr>`).join('')}</tbody></table>
        ${(D.kelimeler ?? x.kelimeler) ? `<h3>Words</h3><p>${esc(D.kelimeler ?? x.kelimeler)}</p>` : ''}<footer class="a4-alt">Öğretmenler Odası · English · özel ders akışı</footer></section>`; setTimeout(() => print(), 80); };
      $('[data-distem]').onclick = () => YZ.istemKopyala(istem(x));
      $('[data-dyz]').onclick = async () => { const el = $('#pf-yz'); el.innerHTML = '<p class="soluk">⏳ Hazırlanıyor…</p>';
        try { const t = await YZ.cagir(istem(x), (d, tam) => { el.innerHTML = YZ.md(tam); });
          el.innerHTML = YZ.md(t) + '<div class="satir"><button class="btn" data-yzb>🖨️ Yazdır</button><button class="btn" data-yza>💾 Arşive kaydet</button></div>';
          const bas = 'Özel ders · ' + (D.konu || x.ad); el.querySelector('[data-yzb]').onclick = () => YZ.bas(YZ.baskiHTML(bas, t, 'YZ'));
          el.querySelector('[data-yza]').onclick = () => { YZ.arsivEkle({ id: 'm' + Date.now().toString(36), baslik: bas, ikon: '👤', kisa: 'özel ders', metin: t, tarih: Date.now() }); alert('Arşive kaydedildi (Asistan sayfası).'); };
        } catch (e) { el.innerHTML = '<p class="yz-hata">❌ ' + esc(e.message) + '</p>'; } };
    }
  };
  /* Avrupa Dil Portfolyosu (ELP) tarzı öz değerlendirme: mevcut ve hedef seviyenin "yapabilirim" ifadeleri */
  function ozDegerlendirme(x) {
    const g = genel(x), C = window.KALITE && KALITE.CANDO; if (!C) return;
    const SV = ['Pre-A1', 'A1', 'A2', 'B1', 'B2'], a = SV[Math.min(4, g ?? 0)], b = SV[Math.min(4, (g ?? 0) + 1)], kucuk = +x.yas <= 10;
    const sut = kucuk ? ['😀 Yapabilirim', '🙂 Biraz', '😐 Henüz değil'] : ['Yapabilirim', 'Biraz', 'Henüz değil'];
    const tablo = v => `<h3>${v}</h3><table class="plan elp"><thead><tr><th>Ben…</th>${sut.map(s => `<th>${s}</th>`).join('')}</tr></thead><tbody>${Object.entries(KALITE.OLC).map(([k, ad]) => `<tr><td><small>${ad}</small><br>${esc(C[v][k])}</td>${sut.map(() => '<td class="elp-kutu">☐</td>').join('')}</tr>`).join('')}</tbody></table>`;
    $('#baski').innerHTML = `<section class="a4"><header class="a4-ust"><div><b>My English — öz değerlendirme</b> · ${esc(x.ad)}</div><div>${new Date().toLocaleDateString('tr-TR')}</div></header>
      <p>Her cümleyi oku, sana uyan kutuyu işaretle. ${kucuk ? 'Öğretmenin ya da ailen sana okuyabilir.' : 'Dürüst ol: bu bir sınav değil, öğrenme planın için.'}</p>${tablo(a)}${a !== b ? tablo(b) : ''}
      <p><b>Bir sonraki hedefim:</b> ________________________________________________</p><footer class="a4-alt">Avrupa Dil Portfolyosu (Avrupa Konseyi) modelinde; ifadeler CEFR 2020 ölçeklerinin sadeleştirmesidir · Öğretmenler Odası · English</footer></section>`;
    setTimeout(() => print(), 80);
  }
  function veliRaporu(x) {
    const g = genel(x), ds = (x.dersler || []).slice(0, 8);
    $('#baski').innerHTML = `<section class="a4"><header class="a4-ust"><div><b>İngilizce gelişim raporu</b> · ${esc(x.ad)}</div><div>${new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })}</div></header>
      <h2>Genel seviye: ${g != null ? SEV[g] : '—'}${x.hedef ? ' → hedef ' + esc(x.hedef) : ''}</h2>
      <table class="plan"><tbody>${Object.entries(BEC).map(([k, v]) => `<tr><th>${v[1]}</th><td>${x.bec[k] != null ? SEV[x.bec[k]] : '—'}</td></tr>`).join('')}</tbody></table>
      ${x.guclu ? `<p><b>Güçlü yanları:</b> ${esc(x.guclu)}</p>` : ''}${x.zayif ? `<p><b>Üzerinde çalıştıklarımız:</b> ${esc(x.zayif)}</p>` : ''}
      <h3>Son dersler</h3>${ds.length ? `<ul>${ds.map(d => `<li>${new Date(d.tarih).toLocaleDateString('tr-TR')} — ${esc(d.baslik)}${d.not ? ': ' + esc(d.not) : ''}</li>`).join('')}</ul>` : '<p>—</p>'}
      <p class="soluk">Seviyeler CEFR ölçeğine göre öğretmen değerlendirmesi ve uygulama içi seviye testine dayanır; resmî belge değildir.</p>
      <p style="margin-top:20mm">Öğretmen: ____________________</p><footer class="a4-alt">Öğretmenler Odası · English</footer></section>`;
    setTimeout(() => print(), 80);
  }
  window.PORTFOY = { liste: () => liste().map(x => ({ id: x.id, ad: x.ad, seviye: genel(x) != null ? SEV[genel(x)] : '' })), bul, ozet, dersKur, SEV, BEC, kaydet };
})();
