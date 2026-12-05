/* DERS ÖNCESİ HAZIRLIK + BİLDİRİM
   - Her ders için hazırlık listesi: konu, kitap sayfaları, yazdırılacaklar (kopya sayısıyla), kitaba destek, araçlar, online bağlantı, ödev kontrolü.
   - Bildirim: dersten N saat önce (varsayılan 8).
       1) Takvim (.ics): ders programı telefon/bilgisayar takvimine eklenir, hatırlatmayı takvim yapar (uygulama kapalıyken de çalışır).
       2) Uygulama açıkken / ana ekrandayken: tarayıcı bildirimi + sayfa üstünde uyarı (5 dakikada bir kontrol).
   Ders saatleri: Ayarlar'daki zil saatleri (varsayılan 08:30, 40 dk ders + 10 dk teneffüs, 5. dersten sonra 40 dk öğle arası). */
(function () {
  const O = ORTAK, $ = O.$, $$ = O.$$, esc = O.esc, U = window.UYGULAMA, SAYFA = U.SAYFA, EK = U.EK;
  const GUN = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
  const SITE = 'https://alibaklaea.github.io/ingilizce-ogretmenler-odasi/';
  const YIL_SONU = '20270618T235959Z';

  /* ---------- zil saatleri ---------- */
  const varsayilanZil = () => { const l = []; let m = 8 * 60 + 30; for (let i = 0; i < 8; i++) { l.push(`${String(m / 60 | 0).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`); m += 40 + (i === 4 ? 40 : 10); } return l; };
  const zil = () => { const z = O.ayar('zil'); return Array.isArray(z) && z.length === 8 ? z : varsayilanZil(); };
  const kacSaat = () => +O.ayar('hazirlikSaat', 8) || 8;
  const program = () => O.oku('dersProgrami', {});
  const sinifBul = kod => O.siniflar().find(c => c.kod === kod);

  /* önümüzdeki dersler: [{t: Date, g, no, c, p (ilerleme)}] — aynı şube aynı gün iki derse girerse ikincisi sonraki ders olur */
  function yaklasan(gun, simdi) {
    simdi = simdi || new Date(); const pr = program(), z = zil(), out = [], sayac = {};
    for (let i = 0; i < (gun || 7); i++) {
      const d = new Date(simdi); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + i); const g = d.getDay(); if (g < 1 || g > 5) continue;
      Object.keys(pr).filter(k => +k.split('-')[0] === g).sort((a, b) => +a.split('-')[1] - +b.split('-')[1]).forEach(k => {
        const c = sinifBul(pr[k]), no = +k.split('-')[1]; if (!c) return;
        const [hh, mm] = z[no - 1].split(':').map(Number), t = new Date(d); t.setHours(hh, mm, 0, 0); if (t <= simdi) return;
        let p = DERS.ilerleme(c); for (let j = 0; j < (sayac[c.kod] || 0); j++) p = DERS.sonraki(c, p); sayac[c.kod] = (sayac[c.kod] || 0) + 1;
        const hw = O.haftalar(c.sinif)[p.hi]; if (!hw || hw.u == null) return; // yıl sonu: işlenecek ders kalmadı
        out.push({ t, g, no, c, p });
      });
    }
    return out.sort((a, b) => a.t - b.t);
  }
  const anahtar = x => `${x.c.kod}-${x.t.toISOString().slice(0, 10)}-${x.no}`;
  const zaman = (x, simdi) => { const fark = (x.t - (simdi || new Date())) / 36e5, gun = x.t.toDateString() === new Date().toDateString() ? 'Bugün' : (() => { const y = new Date(); y.setDate(y.getDate() + 1); return x.t.toDateString() === y.toDateString() ? 'Yarın' : GUN[x.g]; })();
    return `${gun} ${x.t.toTimeString().slice(0, 5)} · ${x.no}. ders${fark < 24 ? ` (${fark < 1 ? Math.round(fark * 60) + ' dk' : Math.round(fark) + ' saat'} sonra)` : ''}`; };

  /* ---------- hazırlık listesi ---------- */
  function maddeler(x) {
    const c = x.c, ctx = DERS.dersKur(c, x.p), s = c.sinif, un = ctx.un, kt = O.kitap(s, x.p.hi, x.p.d), n = c.mevcut || c.ogrenciler.length || 0;
    const a = ctx.a, H = O.sinif(s).saat, temaSonu = a && a.sira === a.toplam && x.p.d === H - 1, l = [];
    l.push({ id: 'konu', ikon: '📚', ne: `Konu: <b>${esc(un.ad)}</b> · ${ctx.h.no}. hafta, ${x.p.d + 1}. ders · ${a ? a.ikon + ' ' + a.ad : ''}`, alt: `Yeni kelimeler: ${un.kelimeler.slice(...(a ? a.kelime : [0, 10])).map(k => k.e + ' ' + esc(k.en)).join(', ')} · Kalıp: <i>${esc(un.cumle.k)}</i>` });
    if (kt) l.push({ id: 'kitap', ikon: '📖', ne: `Kitap <b>${O.kitapMetin(kt)}</b> · ${esc(O.kitapBec(kt))}${kt.etk.length ? ' · etkinlik ' + kt.etk.join(', ') : ''}`, alt: kt.ok ? 'Kılavuzda bu sayfaların öğretmen notlarını okuyun.' : 'Basılı kitap; sayfaları önceden gözden geçirin.',
      dug: `<button class="mini-btn" data-kitapac="${s}|dk|${kt.bas}|${kt.son}">📖 Aç</button>${kt.ok ? `<button class="mini-btn" data-kitapac="${s}|ok|${kt.bas}|${kt.son}">👩‍🏫 Kılavuz</button>` : ''}`, kitapYok: !kt.dk ? s : 0 });
    l.push({ id: 'yazdir', ikon: '🖨️', ne: `Yazdır: Etkinlik kâğıdı <b>${n || '?'}</b> kopya + cevap anahtarı 1 kopya${temaSonu ? ` · <b>Tema sonu değerlendirme ${n || '?'} kopya</b> (bu, ünitenin son dersi)` : ''}`,
      alt: O.ayar('baski') === 'sb' ? 'Siyah-beyaz baskı seçili.' : 'Renkli baskı seçili (Çıktılar\'dan değiştirilebilir).', dug: `<a class="mini-btn" href="#cikti/${ctx.u}/${temaSonu ? 'tema' : 'etkinlik'}">🖨️ Çıktılar</a>` });
    const ds = window.DESTEK && kt ? DESTEK.oner(s, kt, un, 1)[0] : null;
    if (ds) l.push({ id: 'destek', ikon: '🧩', ne: `Kitaba destek: <b>${esc(ds.ad)}</b>`, alt: esc(ds.adim[0]) });
    const dinleme = ctx.asamalar.some(y => y.tip === 'dinleme') || (kt && kt.bec.some(b => ['L', 'DS', 'SG'].includes(b)));
    l.push({ id: 'arac', ikon: '🔌', ne: `Araçlar: akıllı tahta${dinleme ? ', <b>hoparlör</b> (dinleme var)' : ''}${kt && kt.dk ? ', internet (MEB kitabı)' : ''}`, alt: 'Dersi Başlat → "Öğrenci ekranı"nı tahtaya alın; telefonunuzdan yönetebilirsiniz.' });
    if (c.zoom || c.teams) l.push({ id: 'online', ikon: '🎥', ne: 'Online ders bağlantısı', dug: `${c.zoom ? `<a class="mini-btn" target="_blank" rel="noopener" href="${O.url(c.zoom)}">Zoom</a>` : ''}${c.teams ? `<a class="mini-btn" target="_blank" rel="noopener" href="${O.url(c.teams)}">Teams</a>` : ''}` });
    const od = O.oku('odevler', []).filter(o => o.k === c.kod).sort((p, q) => q.z - p.z)[0];
    if (od) l.push({ id: 'odev', ikon: '📌', ne: `Ödev kontrolü: ${new Date(od.z).toLocaleDateString('tr-TR')} tarihli ödev`, dug: `<a class="mini-btn" href="#odevler">Takip</a>` });
    l.push({ id: 'basla', ikon: '▶', ne: 'Ders akışını gözden geçirin', alt: ctx.asamalar.map(y => `${y.ikon} ${esc(y.ad)} (${y.dk} dk)`).join(' → '), dug: `<a class="mini-btn" href="#ders/${c.kod}">▶ Dersi Başlat</a>` });
    return l;
  }
  const isaretler = () => O.oku('hazirlik', {});
  function kartHTML(x, acik) {
    const l = maddeler(x), k = anahtar(x), isr = isaretler()[k] || [], tamam = l.filter(m => isr.includes(m.id)).length;
    return `<details class="hz-kart" ${acik ? 'open' : ''} data-hz="${k}"><summary><span class="hz-zaman">${zaman(x)}</span><b>${esc(x.c.ad)}</b> · ${esc(DERS.dersKur(x.c, x.p).un.ad)}<span class="hz-ilerleme ${tamam === l.length ? 'bitti' : ''}">${tamam}/${l.length} hazır</span></summary>
      <ul class="hz-liste">${l.map(m => `<li class="${isr.includes(m.id) ? 'tamam' : ''}"><label><input type="checkbox" data-hzm="${k}|${m.id}" ${isr.includes(m.id) ? 'checked' : ''}><span>${m.ikon}</span><div>${m.ne}${m.alt ? `<small>${m.alt}</small>` : ''}${m.kitapYok ? `<small class="hz-uyari" data-pdfkontrol="${m.kitapYok}"></small>` : ''}</div></label>${m.dug ? `<div class="hz-dug">${m.dug}</div>` : ''}</li>`).join('')}</ul></details>`;
  }

  /* ---------- takvim (.ics) ---------- */
  const icsTarih = d => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const icsMetin = s => String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
  function ics() {
    const pr = program(), z = zil(), saat = kacSaat(), taban = /^https?:/.test(location.href) ? location.href.split('#')[0] : SITE, satir = [];
    satir.push('BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Ogretmenler Odasi English//TR', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:İngilizce dersleri');
    Object.keys(pr).forEach(k => { const [g, no] = k.split('-').map(Number), c = sinifBul(pr[k]); if (!c) return;
      const d = new Date(); d.setHours(0, 0, 0, 0); while (d.getDay() !== g) d.setDate(d.getDate() + 1);
      const [hh, mm] = z[no - 1].split(':').map(Number); d.setHours(hh, mm); const son = new Date(d.getTime() + 40 * 6e4), url = taban + '#hazirlik/' + c.kod;
      satir.push('BEGIN:VEVENT', `UID:${c.kod}-${k}@ogretmenler-odasi-english`, `DTSTAMP:${icsTarih(new Date())}`, `DTSTART:${icsTarih(d)}`, `DTEND:${icsTarih(son)}`,
        `RRULE:FREQ=WEEKLY;UNTIL=${YIL_SONU}`, `SUMMARY:${icsMetin('İngilizce · ' + c.ad + ' (' + no + '. ders)')}`, `URL:${url}`,
        `DESCRIPTION:${icsMetin('Ders öncesi hazırlık listesi: ' + url)}`,
        'BEGIN:VALARM', 'ACTION:DISPLAY', `TRIGGER:-PT${saat}H`, `DESCRIPTION:${icsMetin(`${c.ad} İngilizce dersine ${saat} saat var. Hazırlık: ${url}`)}`, 'END:VALARM', 'END:VEVENT'); });
    satir.push('END:VCALENDAR');
    return satir.join('\r\n') + '\r\n';
  }
  function icsIndir() { const b = new Blob([ics()], { type: 'text/calendar;charset=utf-8' }), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'ingilizce-dersleri.ics'; a.click(); }

  /* ---------- bildirim ---------- */
  function kontrol(simdi) {
    simdi = simdi || new Date(); const pencere = kacSaat() * 36e5, bild = O.oku('bildirilen', {}), yeni = [];
    yaklasan(3, simdi).filter(x => x.t - simdi <= pencere).forEach(x => { const k = anahtar(x); if (bild[k]) return; bild[k] = Date.now(); yeni.push(x); });
    if (yeni.length) { O.yaz('bildirilen', Object.fromEntries(Object.entries(bild).filter(([, v]) => Date.now() - v < 14 * 864e5)));
      yeni.forEach(x => { const ad = DERS.dersKur(x.c, x.p).un.ad, govde = `${zaman(x, simdi)} · ${ad}. Hazırlık listesine dokunun.`;
        try { if ('Notification' in window && Notification.permission === 'granted') { const n = new Notification(`📋 ${x.c.ad} İngilizce dersi yaklaşıyor`, { body: govde, tag: anahtar(x) }); n.onclick = () => { window.focus(); location.hash = 'hazirlik/' + x.c.kod; }; } } catch (e) { } }); }
    seritCiz(simdi); return yeni;
  }
  function seritCiz(simdi) {
    let el = document.getElementById('hz-serit'); const yakin = yaklasan(2, simdi).filter(x => x.t - (simdi || new Date()) <= kacSaat() * 36e5), isr = isaretler();
    const eksik = yakin.filter(x => { const l = maddeler(x).map(m => m.id), i = isr[anahtar(x)] || []; return l.some(m => !i.includes(m)); });
    if (!eksik.length || /^#(ders|sahne|oyna)/.test(location.hash)) { if (el) el.remove(); return; }
    if (!el) { el = document.createElement('a'); el.id = 'hz-serit'; el.className = 'hz-serit'; document.body.appendChild(el); }
    el.href = '#hazirlik'; el.innerHTML = `⏰ <b>${eksik.length} ders</b> yaklaşıyor: ${eksik.map(x => esc(x.c.ad) + ' (' + x.t.toTimeString().slice(0, 5) + ')').join(', ')} — hazırlık listesi ›`;
  }

  /* ---------- sayfa ---------- */
  SAYFA.hazirlik = (kod) => {
    const l = yaklasan(7), z = zil(), izin = 'Notification' in window ? Notification.permission : 'yok';
    const secili = kod ? l.filter(x => x.c.kod === kod) : l, ilk = secili.slice(0, kod ? 2 : 6);
    return `<div class="sayfa-bas"><div><h1>📋 Ders öncesi hazırlık</h1><p class="soluk">Her dersten ${kacSaat()} saat önce hatırlatma; listeyi işaretleyerek hazırlanın.</p></div>
      <div class="sag"><a class="btn" href="#derslerim">Derslerim</a></div></div>
      <div class="kart-kutu hz-ayar"><h2>🔔 Hatırlatma</h2>
        <div class="hz-yol"><div><b>1. Telefon takvimi (önerilen)</b><p class="soluk">Ders programınız takvime eklenir; her dersten <b>${kacSaat()} saat önce</b> telefon kendisi hatırlatır, uygulama kapalıyken bile. Hatırlatmadaki bağlantı bu sayfayı açar.</p>
          <button class="btn ana" data-ics ${Object.keys(program()).length ? '' : 'disabled'}>📅 Takvime ekle (.ics)</button>${Object.keys(program()).length ? '' : '<small class="soluk">Önce Derslerim\'de ders programını girin.</small>'}</div>
        <div><b>2. Uygulama bildirimi</b><p class="soluk">Uygulama açıkken ya da ana ekrana eklenmişken bildirim gelir ve sayfanın üstünde uyarı görünür.</p>
          ${izin === 'granted' ? '<span class="hz-tamam">✅ Bildirimler açık</span>' : izin === 'denied' ? '<span class="soluk">Tarayıcı ayarlarından bu siteye bildirim izni verin.</span>' : izin === 'yok' ? '<span class="soluk">Bu tarayıcı bildirim desteklemiyor.</span>' : '<button class="btn" data-izin>🔔 Bildirimleri aç</button>'}</div></div>
        <details class="hz-zil"><summary>Ayarlar: kaç saat önce, ders saatleri</summary>
          <label>Kaç saat önce hatırlatsın <select data-hzsaat>${[1, 2, 3, 6, 8, 12, 24].map(h => `<option value="${h}" ${h === kacSaat() ? 'selected' : ''}>${h} saat</option>`).join('')}</select></label>
          <div class="hz-zil-izgara">${z.map((t, i) => `<label>${i + 1}. ders <input type="time" data-zil="${i}" value="${t}"></label>`).join('')}</div>
          <p class="soluk">Saatleri değiştirdikten sonra takvim dosyasını yeniden indirin.</p></details></div>
      ${ilk.length ? ilk.map((x, i) => kartHTML(x, i === 0)).join('') : `<div class="kart-kutu"><p>Önümüzdeki günlerde programda ders yok. <a href="#derslerim">Derslerim</a>'den ders programınızı girin.</p></div>`}`;
  };
  EK.hazirlik = () => {
    $$('[data-hzm]').forEach(ch => ch.onchange = () => { const [k, id] = ch.dataset.hzm.split('|'), h = isaretler(), l = h[k] || []; h[k] = ch.checked ? [...new Set([...l, id])] : l.filter(x => x !== id);
      O.yaz('hazirlik', h); ch.closest('li').classList.toggle('tamam', ch.checked); const d = ch.closest('details'), t = d.querySelectorAll('[data-hzm]').length, n = d.querySelectorAll('[data-hzm]:checked').length;
      const sp = d.querySelector('.hz-ilerleme'); sp.textContent = `${n}/${t} hazır`; sp.classList.toggle('bitti', n === t); seritCiz(); });
    const ic = $('[data-ics]'); if (ic) ic.onclick = icsIndir;
    const iz = $('[data-izin]'); if (iz) iz.onclick = () => Notification.requestPermission().then(() => U.ciz());
    const hs = $('[data-hzsaat]'); if (hs) hs.onchange = () => { O.ayarYaz('hazirlikSaat', +hs.value); U.ciz(); };
    $$('[data-zil]').forEach(t => t.onchange = () => { const z = zil().slice(); z[+t.dataset.zil] = t.value; O.ayarYaz('zil', z); });
    $$('[data-pdfkontrol]').forEach(el => window.KG && KG.varMi(+el.dataset.pdfkontrol, 'dk').then(v => { el.textContent = v ? '' : '⚠ Bu sınıfın kitap PDF\'i bu cihazda seçili değil: "📖 Aç"a dokunup bir kez seçin.'; }));
  };

  // açılışta ve 5 dakikada bir kontrol; sayfa değişince şeridi yenile
  window.addEventListener('hashchange', () => setTimeout(() => seritCiz(), 50));
  setTimeout(() => { try { kontrol(); } catch (e) { } }, 1500); setInterval(() => { try { kontrol(); } catch (e) { } }, 5 * 6e4);
  window.HAZIRLIK = { yaklasan, maddeler, kontrol, ics, zil, varsayilanZil, anahtar };
})();
