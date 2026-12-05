// Veli bilgilendirme testi: node araclar/test-veli.js [çıktı klasörü]
const path = require('path'), fs = require('fs');
const { chromium } = require('C:/Users/Asus/animasyon-kutuphanesi/open-peeps/node_modules/playwright-core');
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const kok = 'file:///' + path.join(__dirname, '..').replace(/\\/g, '/');
const CIKTI = process.argv[2] || path.join(__dirname, '..', 'test-cikti'); fs.mkdirSync(CIKTI, { recursive: true });
let gecti = 0, kaldi = 0; const ok = (k, m) => { if (k) gecti++; else { kaldi++; console.log('✗ ' + m); } };
const bekle = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch({ executablePath: EDGE }), ctx = await b.newContext({ viewport: { width: 1300, height: 1000 } }), p = await ctx.newPage();
  const hatalar = []; p.on('pageerror', e => hatalar.push(e.message)); let dialogCevap = true; p.on('dialog', d => dialogCevap ? d.accept() : d.dismiss());
  await p.goto(kok + '/index.html');
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem('ing.ayar', JSON.stringify({ sinif: 6 }));
    const g = new Date().getDay() || 1;
    localStorage.setItem('ing.siniflar', JSON.stringify([{ kod: 'T6A', ad: '6-A', sinif: 6, ogrenciler: ['Elif Kaya', 'Can Demir'] }, { kod: 'T3B', ad: '3-B', sinif: 3, ogrenciler: ['Ada'] }]));
    localStorage.setItem('ing.dersProgrami', JSON.stringify({ [g + '-2']: 'T3B' }));
    localStorage.setItem('ing.portfoy', JSON.stringify([{ id: 'p1', ad: 'Deniz', yas: 12, sure: 60, kelimeler: 'travel, ticket, passport', sinav: 'pet', sinavTarih: new Date(Date.now() + 40 * 864e5).toISOString().slice(0, 10), bec: {},
      dersler: [{ id: 'd1', tarih: Date.now(), baslik: 'Travel (60 dk)', adim: [['Isınma', 10, ''], ['Rol oyunu', 20, ''], ['Okuma', 30, '']], etk: [], not: 'Konuşmada çok gelişti' }] }])); });
  await p.reload(); await bekle(400);
  // 6-A: bugün Dersi Başlat kaydı (öğrenci adlı not) + ödev
  await p.evaluate(() => { const cs = ORTAK.siniflar(), c = cs[0], q = DERS.ilerleme(c); c.gecmis = [{ z: Date.now(), hi: q.hi, d: q.d, durum: 'tamam', not: 'Elif Kaya kelimelerde zorlandı' }]; ORTAK.yaz('siniflar', cs);
    window._ac = []; window.open = (u) => { window._ac.push(u); return null; }; window.alert = () => {}; });
  await p.goto(kok + '/index.html#veli'); await bekle(500);
  await p.evaluate(() => { window.open = (u) => { (window._ac = window._ac || []).push(u); return null; }; });
  ok((await p.$$eval('#menu a', l => l.map(a => a.getAttribute('href')))).includes('#veli'), 'menüde Veli Notu yok');
  ok(await p.$$eval('.vl-kart', l => l.length) === 3, 'grup sayısı 3 değil: ' + await p.$$eval('.vl-kart h2', l => l.map(x => x.textContent).join('|')));
  const m6 = await p.$eval('[data-grup="c:T6A"] [data-metin]', x => x.value);
  ok(/6-A İngilizce dersi/.test(m6) && /Yeni kelimeler: .+\(.+\)/.test(m6) && /Örnek cümle: "/.test(m6) && !/Oyun:|Ünite oyunu|___/.test(m6) && /Derste:/.test(m6), 'sınıf mesajı eksik:\n' + m6);
  ok(!/Elif|Can Demir/.test(m6), 'grup mesajında öğrenci adı var');
  ok(/plana göre|planlanan/.test(await p.textContent('[data-grup="c:T3B"]')), '3-B planlanan ders uyarısı yok');
  // ödev ver → link mesaja girer
  await p.click('[data-grup="c:T6A"] [data-odevver]'); await bekle(500);
  const m6b = await p.$eval('[data-grup="c:T6A"] [data-metin]', x => x.value);
  ok(/Ödev: kelime kartları \(sesli\), 2 kelime oyunu/.test(m6b) && /👉 Ödevi telefonda açmak için:\n\S+ogrenci\.html\?k=T6A&o=\S+\n\nİngilizce öğretmeniniz$/.test(m6b), 'ödev/link mesajda yok:\n' + m6b);
  // düzeltme yapılmışken seçenek değişirse sorulur; vazgeçince düzeltme kalır
  await p.fill('[data-grup="c:T3B"] [data-metin]', 'ÖĞRETMEN DÜZELTMESİ'); await p.dispatchEvent('[data-grup="c:T3B"] [data-metin]', 'input');
  dialogCevap = false; await p.click('[data-grup="c:T3B"] [data-sec="ev"]'); await bekle(200); dialogCevap = true;
  ok(await p.$eval('[data-grup="c:T3B"] [data-metin]', x => x.value) === 'ÖĞRETMEN DÜZELTMESİ', 'düzeltme uyarısız silindi');
  // onaysız gönderilemez
  ok(await p.$eval('[data-grup="c:T6A"] [data-gonder="grup"]', x => x.disabled), 'onaysız gönder açık');
  await p.check('[data-grup="c:T6A"] [data-onay]');
  ok(!(await p.$eval('[data-grup="c:T6A"] [data-gonder="grup"]', x => x.disabled)), 'onay sonrası gönder kapalı');
  // metin değişince onay düşer
  await p.fill('[data-grup="c:T6A"] [data-metin]', m6b + '\nEk: Cuma veli toplantısı var.'); await p.dispatchEvent('[data-grup="c:T6A"] [data-metin]', 'input');
  ok(!(await p.isChecked('[data-grup="c:T6A"] [data-onay]')), 'düzeltmeden sonra onay düşmedi');
  await p.check('[data-grup="c:T6A"] [data-onay]');
  await p.screenshot({ path: path.join(CIKTI, 'veli.png'), fullPage: true });
  await p.click('[data-grup="c:T6A"] [data-gonder="grup"]'); await bekle(600);
  const ac = await p.evaluate(() => window._ac);
  ok(ac.length === 1 && ac[0].startsWith('https://wa.me/?text=') && decodeURIComponent(ac[0]).includes('Cuma veli toplantısı'), 'WhatsApp grup linki: ' + ac);
  ok(/Gönderildi/.test(await p.textContent('[data-grup="c:T6A"]')), 'gönderildi işareti yok');
  // özel ders: ad var, not var, sınav kalan gün; veli numarası
  const mp = await p.$eval('[data-grup="p:p1"] [data-metin]', x => x.value);
  ok(/Deniz/.test(mp) && /Konuşmada çok gelişti/.test(mp) && /gün kaldı/.test(mp) && /Isınma, Rol oyunu, Okuma/.test(mp), 'özel ders mesajı:\n' + mp);
  await p.evaluate(() => { document.querySelector('[data-grup="p:p1"] details.vl-rehber').open = true; });
  await p.fill('[data-grup="p:p1"] [data-rtel]', 'Deniz annesi: 0532 123 45 67\nBabası +90 (533) 765 43 21'); await p.dispatchEvent('[data-grup="p:p1"] [data-rtel]', 'change'); await bekle(500);
  await p.evaluate(() => { window.open = (u) => { (window._ac = window._ac || []).push(u); return null; }; window._ac = []; });
  await p.check('[data-grup="p:p1"] [data-onay]'); await p.selectOption('[data-grup="p:p1"] [data-kisi]', 'hepsi'); await p.click('[data-grup="p:p1"] [data-gonder="kisi"]'); await bekle(1800);
  const ac2 = await p.evaluate(() => window._ac);
  ok(ac2.length === 2 && ac2[0].startsWith('https://wa.me/905321234567?text=') && ac2[1].startsWith('https://wa.me/905337654321?text='), 'kişiye gönderim: ' + ac2.map(x => x.slice(0, 40)));
  // yardımcılar
  ok(await p.evaluate(() => VELI.telNo('0532 123 45 67') === '905321234567' && VELI.telNo('5321234567') === '905321234567' && VELI.telNo('+44 7700 900123') === '447700900123' && VELI.telNo('123') === ''), 'telNo');
  ok(await p.evaluate(() => { const g = VELI.gruplar(new Date()).find(x => x.k === 'p:p1'), r = VELI.maskele('Deniz bugün iyiydi https://x.y/a?o=1', g); return !/Deniz|https/.test(r.m) && r.geri(r.m) === 'Deniz bugün iyiydi https://x.y/a?o=1'; }), 'maskeleme');
  const ics = await p.evaluate(() => VELI.ics());
  ok(/RRULE:FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR/.test(ics) && /T200000/.test(ics) && /#veli/.test(ics) && /BEGIN:VALARM/.test(ics), 'ics:\n' + ics);
  // 20:00 bildirimi (sahte Notification): saat gelmeden yok, gelince bir kez
  const bil = await p.evaluate(() => { const l = []; window.Notification = function (t, o) { l.push(t + ' | ' + o.body); }; Notification.permission = 'granted'; localStorage.removeItem('ing.veliBildirim'); ORTAK.ayarYaz('veliGunler', [0, 1, 2, 3, 4, 5, 6]);
    const d = new Date();
    const once = new Date(d); once.setHours(19, 30); const sonra = new Date(d); sonra.setHours(20, 5);
    const a = VELI.kontrol(once).length, b2 = VELI.kontrol(sonra).length; VELI.kontrol(sonra); return { a, l, gun: d.getDay() }; });
  ok(bil.a === 0 && bil.l.length === 1 && /Veli bilgilendirme zamanı/.test(bil.l[0]), 'bildirim: ' + JSON.stringify(bil));
  await p.goto(kok + '/index.html#haftalar'); await bekle(300);
  await p.evaluate(() => { const s = new Date(); s.setHours(20, 5); VELI.kontrol(s); });
  ok(/Veli notu zamanı/.test(await p.evaluate(() => (document.getElementById('vl-serit') || {}).textContent || '')), 'şerit görünmedi');
  ok(hatalar.length === 0, 'sayfa hataları: ' + hatalar.join(' | '));
  console.log(`test-veli: ${gecti} geçti, ${kaldi} kaldı`); await b.close(); process.exit(kaldi ? 1 : 0);
})();
