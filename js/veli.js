/* GÜN SONU VELİ BİLGİLENDİRME (#veli)
   - Her akşam (varsayılan 20:00, hafta içi) öğretmene hatırlatma:
       1) Telefon takvimi (.ics): uygulama kapalıyken de çalışır, bağlantı bu sayfayı açar.
       2) Uygulama açıkken: tarayıcı bildirimi + sayfa altında şerit.
   - O günün dersleri kendiliğinden toplanır:
       · Sınıflar: Dersi Başlat'ta kaydedilen dersler (yoksa ders programına göre planlanan ders).
       · Özel ders: Öğrencilerim'de o gün kaydedilen dersler.
   - Her grup için mesaj kendiliğinden yazılır (konu, yeni kelimeler, kalıp, derste yapılanlar, ödev + telefonda açılan link, evde destek önerisi).
   - Öğretmen metni okur / dinler, düzeltir, "okudum, onaylıyorum" der; sonra WhatsApp'ta gruba ya da tek veliye gönderir.
     WhatsApp gruplara otomatik gönderime izin vermez: düğme WhatsApp'ı mesaj yazılmış olarak açar, öğretmen grubu seçip Gönder'e dokunur.
   - Grup mesajında öğrenci adı geçmez. Yapay zekâ ile düzenlemede adlar ve linkler gönderilmeden önce maskelenir. */
(function () {
  const O = ORTAK, $ = O.$, $$ = O.$$, esc = O.esc, U = window.UYGULAMA, SAYFA = U.SAYFA, EK = U.EK;
  const SITE = 'https://alibaklaea.github.io/ingilizce-ogretmenler-odasi/';
  const GUN_KISA = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'], ICS_GUN = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
  const GOREV = { ck: 'Çalışma kitabı', kart: 'Kelime kartları', u0: 'Ünite oyunu 1', u1: 'Ünite oyunu 2', cumle: 'Cümle kur', sohbet: 'Yabancı arkadaşla sohbet', konusma: 'Konuşma provası', dakika: '1 Dakika Kelime', av: 'Kelime avı' };
  const EV = [
    'Çocuğunuzdan bugünkü kelimeleri size öğretmesini isteyin; bu akşam öğrenci siz olun 🙂',
    'Bugünkü kalıbı akşam birlikte söyleyin: «{k}»',
    'Evde bu kelimelerle ilgili gördüğünüz eşyaları İngilizce sorun: "What\'s this?"',
    'Ödevdeki kelime kartlarını 5 dakika birlikte dinleyip tekrar edin.',
    'Kelimeleri küçük kâğıtlara yazıp evde ilgili eşyaların üstüne yapıştırabilirsiniz.',
    'Yarın sabah kahvaltıda bir kelimeyi sorun; hatırlarsa küçük bir tebrik yeter 👏'];

  const VELI_ASAMA = { tekrar: 'kelime tekrarı', yeni: 'yeni kelimeler', dinleme: 'dinleme etkinliği', konusma: 'konuşma çalışması', oyun: 'kelime oyunu' };
  function odevAdlari(o) { const oyun = o.g.filter(x => /^u\d$/.test(x) || ['dakika', 'av', 'cumle'].includes(x)).length, l = [];
    o.g.forEach(x => { if (x === 'ck') l.push(`çalışma kitabı${o.ck ? ' (' + o.ck + ')' : ''}`); else if (x === 'kart') l.push('kelime kartları (sesli)'); else if (x === 'sohbet') l.push('İngilizce sohbet alıştırması'); else if (x === 'konusma') l.push('konuşma provası'); });
    if (oyun) l.push(oyun === 1 ? '1 kelime oyunu' : oyun + ' kelime oyunu'); return l.join(', '); }
  const pad = n => String(n).padStart(2, '0');
  const gunK = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const ayniGun = (z, d) => gunK(new Date(z)) === gunK(d);
  const saat = () => { const s = O.ayar('veliSaat', '20:00'); return /^\d\d:\d\d$/.test(s) ? s : '20:00'; };
  const gunler = () => { const g = O.ayar('veliGunler'); return Array.isArray(g) ? g : [1, 2, 3, 4, 5]; };
  const imza = () => O.ayar('veliImza', '') || 'İngilizce öğretmeniniz';
  const rehber = () => O.oku('veliRehber', {});
  const gonderilen = () => O.oku('veliGonderilen', {});
  const taslak = () => O.oku('veliTaslak', {});
  const sinifBul = kod => O.siniflar().find(c => c.kod === kod);
  const pfListe = () => O.oku('portfoy', []);
  const ogrUrl = () => (location.protocol.startsWith('http') ? location.href.split('#')[0].split('?')[0].replace(/[^/]*$/, '') : SITE) + 'ogrenci.html';
  const trTarih = d => d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' });

  /* telefon: 0532 123 45 67 → 905321234567 */
  function telNo(t) { const h = String(t || '').trim(), arti = h.startsWith('+'); let d = h.replace(/\D/g, ''); if (!d) return '';
    if (!arti) { if (d.startsWith('00')) d = d.slice(2); else if (d.startsWith('0')) d = '90' + d.slice(1); else if (d.length === 10) d = '90' + d; }
    return d.length >= 11 && d.length <= 15 ? d : ''; }
  /* "Ayşe annesi: 0532 123 45 67" satırları → [{ad, tel}] */
  /* satır başında ya da sonunda numara; "Anne 0532…, Baba 0533…" gibi virgüllü satırlar ayrı kişi olur */
  function kisiCoz(metin) { const iyi = [], kotu = [];
    String(metin || '').split('\n').map(x => x.trim()).filter(Boolean).forEach(satir => satir.split(/[,;]/).map(x => x.trim()).filter(Boolean).forEach(p => {
      const m = p.match(/\+?\d[\d\s().-]{8,}\d/), tel = m ? telNo(m[0]) : '';
      if (!tel) { kotu.push(p); return; } const ad = p.replace(m[0], ' ').replace(/[:–\-()]+/g, ' ').replace(/\s+/g, ' ').trim(); iyi.push({ ad: ad || m[0].trim(), tel }); }));
    return { iyi, kotu }; }
  const kisiler = metin => kisiCoz(metin).iyi;

  /* ---------- günün grupları ---------- */
  function gruplar(d) {
    const out = [], pr = O.oku('dersProgrami', {}), gg = d.getDay();
    O.siniflar().forEach(c => {
      let dersler = (c.gecmis || []).filter(g => ayniGun(g.z, d)).map(g => ({ p: { hi: g.hi, d: g.d }, durum: g.durum, not: g.not }));
      let plan = false;
      if (!dersler.length) { const n = Object.keys(pr).filter(k => +k.split('-')[0] === gg && pr[k] === c.kod).length;
        if (n && window.DERS) { plan = true; let p = DERS.ilerleme(c); for (let i = 0; i < n; i++) { const hw = O.haftalar(c.sinif)[p.hi]; if (hw && hw.u != null) dersler.push({ p: { hi: p.hi, d: p.d }, durum: 'plan' }); p = DERS.sonraki(c, p); } } }
      if (dersler.length) out.push({ k: 'c:' + c.kod, tur: 'sinif', ad: c.ad, c, dersler, plan });
    });
    pfListe().forEach(x => { const ds = (x.dersler || []).filter(y => ayniGun(y.tarih, d)); if (ds.length) out.push({ k: 'p:' + x.id, tur: 'ozel', ad: x.ad, x, dersler: ds }); });
    return out;
  }
  function sinifOdevi(c, d) { return O.oku('odevler', []).filter(o => o.k === c.kod && ayniGun(o.z, d)).sort((a, b) => b.z - a.z)[0] || null; }
  const odevLink = o => window.DERS ? DERS.odevLink(o) : ogrUrl() + '?k=' + encodeURIComponent(o.k);

  /* ---------- mesaj ---------- */
  const tasK = (gun, gk) => gun + '|' + gk;
  function secenek(g, gun) { const k = (O.oku('veliSecenek', {})[g.k]) || {}, t = taslak()[tasK(gun, g.k)] || {};
    return Object.assign({ kelime: true, odev: true, ev: true, not: g.tur === 'ozel' }, k, { odevMetin: t.odevMetin || '' }); }
  function mesaj(g, d, sec) {
    sec = sec || secenek(g, gunK(d)); const tarih = trTarih(d), sat = [];
    if (g.tur === 'sinif') {
      const c = g.c, ctxs = g.dersler.map(x => { try { return Object.assign(DERS.dersKur(c, x.p), { durum: x.durum, not: x.not }); } catch (e) { return null; } }).filter(Boolean);
      if (!ctxs.length) return '';
      const unAd = [...new Set(ctxs.map(x => x.un.ad))], kel = [], gor = new Set(), yap = [];
      ctxs.forEach(x => { (x.a ? x.un.kelimeler.slice(...x.a.kelime) : x.un.kelimeler.slice(0, 6)).forEach(k => { if (!gor.has(k.en)) { gor.add(k.en); kel.push(k); } });
        x.asamalar.forEach(a => { const ad = a.tip === 'kitap' ? `ders kitabı${a.sayfa ? ' (s. ' + a.sayfa + ')' : ''}` : VELI_ASAMA[a.tip] || ''; if (ad && !yap.some(y => y.split(' (')[0] === ad.split(' (')[0])) yap.push(ad); }); });
      const un = ctxs[ctxs.length - 1].un, h = ctxs[0].h;
      sat.push('Sayın Veliler, iyi akşamlar 🌙', '', `📅 ${tarih} · ${c.ad} İngilizce dersi`, `📚 Konu: ${unAd.join(' + ')}${h && h.no ? ` (${h.no}. hafta)` : ''}`);
      if (sec.kelime && kel.length) sat.push(`🔤 Yeni kelimeler: ${kel.slice(0, 6).map(k => `${k.en} (${String(k.tr).replace(/\s*\([^)]*\)/g, '')})`).join(', ')}${kel.length > 6 ? ' …' : ''}`);
      if (un.cumle && un.cumle.o && un.cumle.o[0]) sat.push(`🗣️ Örnek cümle: "${un.cumle.o[0]}"`);
      if (yap.length) sat.push(`✅ Derste: ${yap.join(', ')}`);
      if (ctxs.some(x => x.durum === 'yarim' || x.durum === 'tekrar')) sat.push('🔁 Konuyu bir sonraki derste pekiştirmeye devam edeceğiz.');
      if (sec.not) { const n = ctxs.map(x => x.not).filter(Boolean); if (n.length) sat.push(`💬 Not: ${n.join(' · ')}`); }
      const o = sinifOdevi(c, d);
      let link = '';
      if (sec.odev && o) { sat.push('', `📌 Ödev: ${odevAdlari(o)}`, `⏰ Son gün: ${new Date(o.son).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' })}`);
        if (o.n) sat.push(`📝 ${o.n}`); link = odevLink(o); }
      else if (sec.odev && sec.odevMetin) sat.push('', `📌 Ödev: ${sec.odevMetin}`);
      if (sec.ev) sat.push('', `🏠 Evde: ${EV[(d.getDate() + c.sinif) % EV.length].replace('{k}', un.cumle && un.cumle.o && un.cumle.o[0] ? un.cumle.o[0] : '')}`);
      if (link) sat.push('', '👉 Ödevi telefonda açmak için:', link);
    } else {
      const x = g.x, ds = g.dersler, sure = ds.reduce((a, y) => a + ((y.adim || []).reduce((b, s) => b + (+s[1] || 0), 0) || +x.sure || 0), 0);
      const yap = [...new Set(ds.flatMap(y => (y.adim || []).map(s => s[0])))];
      sat.push('Merhaba, iyi akşamlar 🌙', '', `Bugün ${x.ad} ile ${sure ? sure + ' dakikalık ' : ''}İngilizce dersimizi yaptık.`);
      ds.forEach(y => sat.push(`📚 Konu: ${String(y.baslik || 'Ders').replace(/\s*\(\d+ dk\)$/, '')}`));
      if (yap.length) sat.push(`✅ Yaptıklarımız: ${yap.join(', ')}`);
      if (sec.kelime && x.kelimeler) sat.push(`🔤 Çalıştığımız kelimeler: ${x.kelimeler}`);
      if (sec.not) { const n = ds.map(y => y.not).filter(Boolean); if (n.length) sat.push(`💬 Öğretmen notu: ${n.join(' · ')}`); }
      if (sec.odev && sec.odevMetin) sat.push('', `📌 Ödev: ${sec.odevMetin}`);
      if (x.sinav && x.sinavTarih) { const kalan = Math.ceil((new Date(x.sinavTarih) - d) / 864e5), s = window.SINAVM && SINAVM.bul(x.sinav); if (kalan > 0) sat.push(`🎯 ${s ? s.ad : 'Sınav'}: ${kalan} gün kaldı.`); }
      if (sec.ev) sat.push('', `🏠 Evde: ${EV[(d.getDate() + 1) % EV.length].replace('{k}', x.kelimeler ? x.kelimeler.split(',')[0].trim() : 'bugünkü kelimeler')}`);
      sat.push('', 'Bir sonraki derste görüşmek üzere.');
    }
    sat.push('', imza());
    return sat.join('\n');
  }

  /* ---------- hatırlatma: takvim + bildirim ---------- */
  function ics() {
    if (!gunler().length) return '';
    const [hh, mm] = saat().split(':').map(Number), url = (/^https?:/.test(location.href) ? location.href.split('#')[0] : SITE) + '#veli';
    // ilk etkinlik: seçili günlerden bugün ya da sonraki ilk gün (seçilmemiş bir güne fazladan hatırlatma düşmesin)
    const d = new Date(); d.setHours(hh, mm, 0, 0); while (!gunler().includes(d.getDay())) d.setDate(d.getDate() + 1);
    const yerel = x => `${x.getFullYear()}${pad(x.getMonth() + 1)}${pad(x.getDate())}T${pad(x.getHours())}${pad(x.getMinutes())}00`, dt = yerel(d), son = yerel(new Date(d.getTime() + 10 * 6e4));
    const st = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Ogretmenler Odasi English//TR', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT', 'UID:veli-notu@ogretmenler-odasi-english', `DTSTAMP:${st}`,
      `DTSTART:${dt}`, `DTEND:${son}`, `RRULE:FREQ=WEEKLY;BYDAY=${gunler().map(g => ICS_GUN[g]).join(',')};UNTIL=20270618T235959`, 'SUMMARY:📨 Veli bilgilendirme notu', `URL:${url}`,
      `DESCRIPTION:Bugünün veli mesajları hazır. Okuyup onaylayın: ${url}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', 'TRIGGER:PT0M', 'DESCRIPTION:Veli bilgilendirme zamanı', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n') + '\r\n';
  }
  function bekleyen(d) { const gs = gonderilen(), k = gunK(d); return gruplar(d).filter(g => !gs[k + '|' + g.k]); }
  function zamanGeldi(simdi) { const [hh, mm] = saat().split(':').map(Number); return gunler().includes(simdi.getDay()) && simdi.getHours() * 60 + simdi.getMinutes() >= hh * 60 + mm; }
  function kontrol(simdi) {
    simdi = simdi || new Date(); const b = zamanGeldi(simdi) ? bekleyen(simdi) : [];
    if (b.length) { const bl = O.oku('veliBildirim', {}), k = gunK(simdi);
      if (!bl[k]) { bl[k] = Date.now(); O.yaz('veliBildirim', Object.fromEntries(Object.entries(bl).slice(-30)));
        try { if ('Notification' in window && Notification.permission === 'granted') { const n = new Notification('📨 Veli bilgilendirme zamanı', { body: `${b.length} grup için mesaj hazır: ${b.map(g => g.ad).join(', ')}. Okuyup onaylayın.`, tag: 'veli-' + k }); n.onclick = () => { window.focus(); location.hash = 'veli'; }; } } catch (e) { } } }
    serit(b); return b;
  }
  function serit(b) {
    let el = document.getElementById('vl-serit');
    if (!b || !b.length || /^#(ders|sahne|oyna|veli)/.test(location.hash)) { if (el) el.remove(); return; }
    if (!el) { el = document.createElement('a'); el.id = 'vl-serit'; el.className = 'hz-serit vl-serit'; document.body.appendChild(el); }
    el.href = '#veli'; el.innerHTML = `📨 <b>Veli notu zamanı:</b> ${b.length} grup hazır (${b.map(g => esc(g.ad)).join(', ')}) — okuyup gönderin ›`;
  }

  /* ---------- sayfa ---------- */
  const T = { metin: {} };
  function kartHTML(g, d) {
    const k = gunK(d) + '|' + g.k, gid = esc(g.k), sec = secenek(g, gunK(d)), tas = taslak()[tasK(gunK(d), g.k)], gon = gonderilen()[k];
    const metin = (tas && tas.metin) || mesaj(g, d, sec); T.metin[g.k] = metin;
    const r = rehber()[g.k] || {}, kl = kisiler(r.tel), o = g.tur === 'sinif' ? sinifOdevi(g.c, d) : null;
    const alt = g.tur === 'sinif' ? (g.plan ? '⚠ Ders kaydedilmedi; ders programına göre planlanan ders yazıldı. Farklı işlendiyse metni düzeltin.' : `${g.dersler.length} ders kaydı`) : `Özel ders · ${g.dersler.length} ders`;
    return `<div class="kart-kutu vl-kart ${gon ? 'gitti' : ''}" data-grup="${gid}">
      <div class="vl-bas"><div><h2>${g.tur === 'sinif' ? '🏫' : '👤'} ${esc(g.ad)}</h2><small class="soluk">${alt}</small></div>${gon ? `<span class="vl-gitti">✅ Gönderildi ${new Date(gon.z).toTimeString().slice(0, 5)} (${gon.kanal === 'grup' ? 'grup' : esc(gon.kime || 'kişi')})</span>` : '<span class="vl-bekle">Onay bekliyor</span>'}</div>
      <div class="vl-sec">${[['kelime', 'Kelimeler'], ['odev', 'Ödev'], ['ev', 'Evde öneri'], ['not', 'Ders notum']].map(([s, ad]) => `<label class="cip"><input type="checkbox" data-sec="${s}" ${sec[s] ? 'checked' : ''}> ${ad}</label>`).join('')}
        ${g.tur === 'sinif' && !o ? `<button class="mini-btn" data-odevver>📌 Bugünün ödevini ver</button>` : ''}
        ${g.tur === 'ozel' || (g.tur === 'sinif' && !o) ? `<input class="vl-odev" data-odevmetin placeholder="Ödev (isteğe bağlı): ör. Workbook s. 12" value="${esc(sec.odevMetin || '')}">` : ''}</div>
      <textarea class="vl-metin" data-metin rows="12">${esc(metin)}</textarea>
      <div class="vl-arac"><button class="mini-btn" data-dinle>🔊 Sesli dinle</button><button class="mini-btn" data-yeni>↻ Yeniden yaz</button>${window.YZ && YZ.hazir() ? '<button class="mini-btn" data-yz>✨ Yapay zekâ ile düzelt</button>' : ''}<button class="mini-btn" data-kopya>📋 Kopyala</button><span class="soluk vl-say">${metin.length} karakter</span></div>
      <label class="vl-onay"><input type="checkbox" data-onay> <b>Metni okudum, onaylıyorum.</b></label>
      <div class="vl-gonder"><button class="btn yesil" data-gonder="grup" disabled>👥 WhatsApp grubuna gönder${r.grup ? ` <small>(${esc(r.grup)})</small>` : ''}</button>
        ${kl.length ? `<select data-kisi>${kl.map((x, i) => `<option value="${i}">${esc(x.ad)}</option>`).join('')}${kl.length > 1 ? '<option value="hepsi">— hepsine sırayla —</option>' : ''}</select><button class="btn yesil" data-gonder="kisi" disabled>👤 Kişiye gönder</button>` : ''}</div>
      <details class="vl-rehber"><summary>📇 Alıcılar: WhatsApp grubu adı ve veli numaraları</summary>
        <label>Grup adı (hatırlatma için) <input data-rgrup value="${esc(r.grup || '')}" placeholder="ör. ${esc(g.ad)} Veli Grubu"></label>
        <label>Veli numaraları (her satıra bir kişi) <textarea data-rtel rows="3" placeholder="Ayşe'nin annesi: 0532 123 45 67">${esc(r.tel || '')}</textarea></label>${kisiCoz(r.tel).kotu.length ? `<small class="yz-hata">⚠ Okunamayan numara: ${kisiCoz(r.tel).kotu.map(esc).join(' · ')} (ör. "Anne: 0532 123 45 67" biçiminde yazın)</small>` : ''}
        <small class="soluk">Numaralar yalnız bu cihazda kalır.</small></details></div>`;
  }
  SAYFA.veli = (tarih) => {
    const d = tarih && /^\d{4}-\d\d-\d\d$/.test(tarih) ? O.tarih(tarih) : new Date(); d.setHours(12, 0, 0, 0);
    const gs = gruplar(d), gon = gonderilen(), bugun = gunK(d) === gunK(new Date()), izin = 'Notification' in window ? Notification.permission : 'yok';
    const once = new Date(d), sonra = new Date(d); once.setDate(d.getDate() - 1); sonra.setDate(d.getDate() + 1);
    const gecmis = Object.entries(gon).sort((a, b) => b[1].z - a[1].z).slice(0, 15);
    return `<div class="sayfa-bas"><div><h1>📨 Veli bilgilendirme</h1><p class="soluk">Her akşam ${saat()}'de hatırlatma gelir. Günün dersleri sınıf sınıf, özel ders öğrenci öğrenci toplanır; mesaj kendiliğinden yazılır. Siz okuyup onaylayınca WhatsApp'tan gönderilir.</p></div>
      <div class="sag"><a class="btn" href="#veli/${gunK(once)}">◀</a><input type="date" data-vtarih value="${gunK(d)}"><a class="btn" href="#veli/${gunK(sonra)}">▶</a>${bugun ? '' : '<a class="btn" href="#veli">Bugün</a>'}</div></div>
      <div class="kart-kutu hz-ayar"><h2>🔔 Akşam hatırlatması</h2>
        <div class="hz-yol"><div><b>1. Telefon takvimi (önerilen)</b><p class="soluk">Seçili günlerde saat <b>${saat()}</b>'de telefon kendisi hatırlatır, uygulama kapalıyken bile. Hatırlatmaya dokununca bu sayfa açılır.</p><button class="btn ana" data-vics>📅 Takvime ekle (.ics)</button></div>
          <div><b>2. Uygulama bildirimi</b><p class="soluk">Uygulama açıkken saat gelince bildirim çıkar, sayfanın altında şerit görünür.</p>
            ${izin === 'granted' ? '<span class="hz-tamam">✅ Bildirimler açık</span>' : izin === 'denied' ? '<span class="soluk">Tarayıcı ayarlarından bu siteye bildirim izni verin.</span>' : izin === 'yok' ? '<span class="soluk">Bu tarayıcı bildirim desteklemiyor.</span>' : '<button class="btn" data-vizin>🔔 Bildirimleri aç</button>'}</div></div>
        <details class="hz-zil"><summary>Ayarlar: saat, günler, imza</summary>
          <label>Saat <input type="time" data-vsaat value="${saat()}"></label>
          <div class="satir">${[1, 2, 3, 4, 5, 6, 0].map(g => `<label class="cip"><input type="checkbox" data-vgun="${g}" ${gunler().includes(g) ? 'checked' : ''}> ${GUN_KISA[g]}</label>`).join('')}</div>
          <label>Mesaj imzası <input data-vimza value="${esc(O.ayar('veliImza', ''))}" placeholder="ör. İngilizce Öğretmeni Nejla Hoca"></label>
          <p class="soluk">Saat ya da günleri değiştirince takvim dosyasını yeniden ekleyin.</p></details></div>
      <div class="kart-kutu ince">ℹ️ WhatsApp, güvenlik nedeniyle gruplara otomatik mesaj gönderilmesine izin vermez. <b>Gruba gönder</b>'e basınca WhatsApp mesaj yazılmış olarak açılır; grubu seçip <b>Gönder</b>'e dokunursunuz. Grup mesajında öğrenci adı yer almaz.</div>
      <h2 class="vl-gun">${trTarih(d)} · ${gs.length} grup${gs.length ? ` · ${gs.filter(g => gon[gunK(d) + '|' + g.k]).length} gönderildi` : ''}</h2>
      ${gs.length ? gs.map(g => kartHTML(g, d)).join('') : `<div class="kart-kutu"><p>Bu gün için ders bulunamadı.</p><p class="soluk">Sınıf dersleri <a href="#derslerim">Derslerim</a>'deki ders programından ya da Dersi Başlat kaydından gelir; özel dersler <a href="#portfoy">Öğrencilerim</a>'de kaydedilen derslerden.</p></div>`}
      ${gecmis.length ? `<details class="kart-kutu"><summary><b>📜 Gönderilenler</b> (son ${gecmis.length})</summary><ul class="vl-gecmis">${gecmis.map(([k, v]) => `<li><b>${esc(k.split('|')[0])}</b> · ${esc(v.ad || k.split('|')[1])} · ${v.kanal === 'grup' ? 'grup' : esc(v.kime || 'kişi')} · ${new Date(v.z).toTimeString().slice(0, 5)}<details><summary>metin</summary><pre>${esc(v.metin || '')}</pre></details></li>`).join('')}</ul></details>` : ''}`;
  };

  function tasYaz(gk, gun, f) { const t = taslak(), k = tasK(gun, gk), x = t[k] || {}; f(x); t[k] = x; O.yaz('veliTaslak', Object.fromEntries(Object.entries(t).filter(([a]) => a.includes('|')).slice(-300))); }
  function maskele(metin, g) {
    const harita = []; let m = metin.replace(/https?:\/\/\S+/g, u => { harita.push(u); return `[LINK${harita.length}]`; });
    // ad ve soyad ayrı ayrı, büyük-küçük harf fark etmeden (Türkçe İ/ı dahil); yalnız büyük harfle başlayan kelimeler maskelenir (İngilizce "can" gibi sözcükler bozulmasın)
    const kucuk = x => x.toLocaleLowerCase('tr'), parca = new Set((g.tur === 'ozel' ? [g.x.ad] : (g.c.ogrenciler || [])).flatMap(a => String(a || '').split(/\s+/)).filter(a => a.length > 1).map(kucuk));
    m = m.replace(/\p{L}+/gu, w => { if (!/^\p{Lu}/u.test(w) || !parca.has(kucuk(w))) return w; harita.push(w); return `[AD${harita.length}]`; });
    return { m, geri: t => t.replace(/\[(?:LINK|AD)(\d+)\]/g, (s, i) => harita[+i - 1] ?? s) };
  }
  EK.veli = (tarih) => {
    const d = tarih && /^\d{4}-\d\d-\d\d$/.test(tarih) ? O.tarih(tarih) : new Date(); d.setHours(12, 0, 0, 0); const gun = gunK(d), gs = gruplar(d);
    const vt = $('[data-vtarih]'); if (vt) vt.onchange = () => { location.hash = 'veli/' + vt.value; };
    const vi = $('[data-vics]'); if (vi) vi.onclick = () => { if (!gunler().length) { alert('Ayarlardan en az bir gün seçin.'); return; } const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics()], { type: 'text/calendar;charset=utf-8' })); a.download = 'veli-bilgilendirme.ics'; a.click(); };
    const iz = $('[data-vizin]'); if (iz) iz.onclick = () => Notification.requestPermission().then(() => U.ciz());
    const vs = $('[data-vsaat]'); if (vs) vs.onchange = () => { O.ayarYaz('veliSaat', vs.value); U.ciz(); };
    $$('[data-vgun]').forEach(c => c.onchange = () => { O.ayarYaz('veliGunler', $$('[data-vgun]:checked').map(x => +x.dataset.vgun)); });
    const im = $('[data-vimza]'); if (im) im.onchange = () => { O.ayarYaz('veliImza', im.value.trim()); };
    $$('[data-grup]').forEach(kart => {
      const g = gs.find(x => x.k === kart.dataset.grup); if (!g) return;
      const ta = kart.querySelector('[data-metin]'), onay = kart.querySelector('[data-onay]'), say = kart.querySelector('.vl-say');
      const dugmeler = () => kart.querySelectorAll('[data-gonder]').forEach(b => b.disabled = !onay.checked || !ta.value.trim());
      const duzeltildi = () => { const t = taslak()[tasK(gun, g.k)]; return !!(t && t.metin); };
      const yenile = (sor) => { if (sor && duzeltildi() && !confirm('Metinde yaptığınız düzeltmeler silinecek ve mesaj yeniden yazılacak. Devam edilsin mi?')) return; const sec = secenek(g, gun); ta.value = mesaj(g, d, sec); tasYaz(g.k, gun, x => { x.metin = ''; }); onay.checked = false; say.textContent = ta.value.length + ' karakter'; dugmeler(); };
      ta.oninput = () => { tasYaz(g.k, gun, x => { x.metin = ta.value; }); onay.checked = false; say.textContent = ta.value.length + ' karakter'; dugmeler(); };
      onay.onchange = dugmeler;
      kart.querySelectorAll('[data-sec]').forEach(c => c.onchange = () => { if (duzeltildi() && !confirm('Metinde yaptığınız düzeltmeler silinecek ve mesaj yeniden yazılacak. Devam edilsin mi?')) { c.checked = !c.checked; return; } const ks = O.oku('veliSecenek', {}); ks[g.k] = Object.assign(ks[g.k] || {}, { [c.dataset.sec]: c.checked }); O.yaz('veliSecenek', ks); yenile(false); });
      const om = kart.querySelector('[data-odevmetin]'); if (om) om.onchange = () => { if (duzeltildi() && !confirm('Metinde yaptığınız düzeltmeler silinecek ve mesaj yeniden yazılacak. Devam edilsin mi?')) { om.value = secenek(g, gun).odevMetin; return; } tasYaz(g.k, gun, x => { x.odevMetin = om.value.trim(); }); yenile(false); };
      const ov = kart.querySelector('[data-odevver]'); if (ov) ov.onclick = () => { const c = g.c, x = g.dersler[g.dersler.length - 1], u = O.haftalar(c.sinif)[x.p.hi].u ?? 0, son = new Date(Math.max(d.getTime(), Date.now())); son.setDate(son.getDate() + 7);
        if (!confirm(`${c.ad} için ödev oluşturulsun mu?

Kelime kartları + 2 kelime oyunu
Son gün: ${son.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' })}

Farklı bir ödev için Ödevler sayfasını kullanın.`)) return;
        const o = DERS.odevOlustur(c.kod, u, ['kart', 'u0', 'u1'], gunK(son), ''); if (!ayniGun(o.z, d)) { const l = O.oku('odevler', []), i = l.findIndex(y => y.i === o.i); l[i].z = d.getTime(); O.yaz('odevler', l); }
        tasYaz(g.k, gun, y => { y.metin = ''; }); U.ciz(); };
      kart.querySelector('[data-yeni]').onclick = () => yenile(true);
      kart.querySelector('[data-kopya]').onclick = e => { (navigator.clipboard ? navigator.clipboard.writeText(ta.value) : Promise.reject()).catch(() => { }); e.target.textContent = '✅ Kopyalandı'; setTimeout(() => { e.target.textContent = '📋 Kopyala'; }, 2000); };
      kart.querySelector('[data-dinle]').onclick = e => { if (!('speechSynthesis' in window)) return; if (speechSynthesis.speaking) { speechSynthesis.cancel(); e.target.textContent = '🔊 Sesli dinle'; return; }
        const u = new SpeechSynthesisUtterance(ta.value.replace(/https?:\/\/\S+/g, 'ödev bağlantısı').replace(/\p{Extended_Pictographic}/gu, '')), v = speechSynthesis.getVoices().filter(x => /^tr/i.test(x.lang)).sort((a, b) => (/natural|online/i.test(b.name) ? 1 : 0) - (/natural|online/i.test(a.name) ? 1 : 0))[0];
        u.lang = 'tr-TR'; if (v) u.voice = v; u.rate = 1; u.onend = () => { e.target.textContent = '🔊 Sesli dinle'; }; speechSynthesis.speak(u); e.target.textContent = '⏹ Durdur'; };
      const yz = kart.querySelector('[data-yz]'); if (yz) yz.onclick = async () => { const { m, geri } = maskele(ta.value, g); yz.disabled = true; yz.textContent = '✨ Düzeltiliyor…';
        try { const t = await YZ.cagir({ metin: m, sistem: 'Sen bir İngilizce öğretmeninin veli iletişim asistanısın. Verilen WhatsApp veli mesajını Türkçe dil bilgisi ve üslup açısından düzelt: sıcak, saygılı, kısa (en fazla 1000 karakter). Bilgileri değiştirme, yeni bilgi ekleme, İngilizce kelimeleri ve [LINK1], [AD1] gibi yer tutucuları aynen koru. Emoji ölçülü kalsın. Yalnız mesaj metnini yaz.' });
          ta.value = geri(String(t).trim()); ta.oninput(); } catch (e) { alert('Yapay zekâ: ' + e.message); } yz.disabled = false; yz.textContent = '✨ Yapay zekâ ile düzelt'; };
      kart.querySelectorAll('[data-gonder]').forEach(b => b.onclick = () => { if (!onay.checked) return; const metin = ta.value.trim(), kanal = b.dataset.gonder; let kime = '';
        if (kanal === 'grup') window.open('https://wa.me/?text=' + encodeURIComponent(metin), '_blank', 'noopener');
        else { const kl = kisiler((rehber()[g.k] || {}).tel), s = kart.querySelector('[data-kisi]').value, hedef = s === 'hepsi' ? kl : [kl[+s]];
          hedef.forEach((x, i) => setTimeout(() => window.open(`https://wa.me/${x.tel}?text=${encodeURIComponent(metin)}`, '_blank', 'noopener'), i * 1200)); kime = hedef.map(x => x.ad).join(', '); }
        const gs2 = gonderilen(); gs2[gun + '|' + g.k] = { z: Date.now(), kanal, kime, ad: g.ad, metin }; O.yaz('veliGonderilen', Object.fromEntries(Object.entries(gs2).sort((a, b) => b[1].z - a[1].z).slice(0, 300)));
        setTimeout(() => U.ciz(), 300); });
      const rg = kart.querySelector('[data-rgrup]'), rt = kart.querySelector('[data-rtel]');
      const rKaydet = () => { const r = rehber(); r[g.k] = { grup: rg.value.trim(), tel: rt.value.trim() }; O.yaz('veliRehber', r); U.ciz(); };
      rg.onchange = rKaydet; rt.onchange = rKaydet;
      dugmeler();
    });
    serit([]);
  };

  window.addEventListener('hashchange', () => setTimeout(() => { try { kontrol(); } catch (e) { } }, 60));
  setTimeout(() => { try { kontrol(); } catch (e) { } }, 2000); setInterval(() => { try { kontrol(); } catch (e) { } }, 60e3);
  window.VELI = { gruplar, mesaj, ics, kontrol, telNo, kisiler, maskele, gunK };
})();
