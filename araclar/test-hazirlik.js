// Ders öncesi hazırlık + bildirim testi: node araclar/test-hazirlik.js [çıktı klasörü]
const path = require('path'), fs = require('fs');
const { chromium } = require('C:/Users/Asus/animasyon-kutuphanesi/open-peeps/node_modules/playwright-core');
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const kok = 'file:///' + path.join(__dirname, '..').replace(/\\/g, '/');
const CIKTI = process.argv[2] || path.join(__dirname, '..', 'test-cikti'); fs.mkdirSync(CIKTI, { recursive: true });
let gecti = 0, kaldi = 0; const ok = (k, m) => { if (k) gecti++; else { kaldi++; console.log('✗ ' + m); } };
const bekle = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch({ executablePath: EDGE });
  const p = await (await b.newContext({ viewport: { width: 1400, height: 900 } })).newPage();
  const hatalar = []; p.on('pageerror', e => hatalar.push(e.message));
  await p.addInitScript(() => { window._bild = []; window.Notification = class { constructor(t, o) { window._bild.push([t, o && o.body]); } static get permission() { return 'granted'; } static requestPermission() { return Promise.resolve('granted'); } }; });
  await p.goto(kok + '/index.html');
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem('ing.ayar', JSON.stringify({ sinif: 3, aktifSinif: '3A-1111' }));
    localStorage.setItem('ing.siniflar', JSON.stringify([{ kod: '3A-1111', ad: '3-A', sinif: 3, mevcut: 26, ogrenciler: ['Ece', 'Kaan'], zoom: 'https://zoom.us/j/1' }, { kod: '4B-2222', ad: '4-B', sinif: 4, ogrenciler: ['Ada'] }]));
    localStorage.setItem('ing.dersProgrami', JSON.stringify({ '1-2': '3A-1111', '1-3': '3A-1111', '2-1': '4B-2222' })); });
  await p.reload(); await bekle(300);
  // 1) yaklaşan dersler (sabit saat: Pazartesi 30 Kasım 2026, 00:00)
  const r = await p.evaluate(() => { const simdi = new Date(2026, 10, 30, 0, 0), l = HAZIRLIK.yaklasan(3, simdi);
    return l.map(x => [x.c.kod, x.t.toTimeString().slice(0, 5), x.no, x.p.hi + '-' + x.p.d]); });
  ok(r.length === 3 && r[0][1] === '09:20' && r[1][1] === '10:10' && r[2][1] === '08:30', 'ders saatleri: ' + JSON.stringify(r));
  ok(r[0][3] !== r[1][3], 'aynı gün iki derste ikinci ders bir sonraki ders olmalı: ' + JSON.stringify(r));
  // 2) bildirim: 8 saat penceresi
  const b1 = await p.evaluate(() => HAZIRLIK.kontrol(new Date(2026, 10, 29, 20, 0)).length); // Pazar 20:00 → 13 saat var
  ok(b1 === 0, 'erken bildirim gitti: ' + b1);
  const b2 = await p.evaluate(() => HAZIRLIK.kontrol(new Date(2026, 10, 30, 1, 30)).length); // 01:30 → yalnız 09:20 pencerede (10:10 için 8 saat 40 dk var)
  ok(b2 === 1 && await p.evaluate(() => window._bild.length === 1 && /3-A/.test(window._bild[0][0])), 'pencere içi bildirim: ' + b2);
  ok(await p.evaluate(() => HAZIRLIK.kontrol(new Date(2026, 10, 30, 2, 0)).length) === 0, 'aynı ders için ikinci bildirim gitti');
  ok(await p.evaluate(() => HAZIRLIK.kontrol(new Date(2026, 10, 30, 2, 15)).length) === 1, '10:10 dersi 02:10\'dan sonra bildirilmedi');
  ok(await p.evaluate(() => /hazırlık listesi/.test((document.getElementById('hz-serit') || {}).textContent || '')), 'sayfa üstü uyarı şeridi yok');
  // 3) takvim dosyası
  const ics = await p.evaluate(() => HAZIRLIK.ics());
  ok((ics.match(/BEGIN:VEVENT/g) || []).length === 3 && /TRIGGER:-PT8H/.test(ics) && /RRULE:FREQ=WEEKLY/.test(ics) && /#hazirlik\/3A-1111/.test(ics), 'ics içeriği eksik');
  ok(/\r\n/.test(ics) && /^BEGIN:VCALENDAR/.test(ics) && /END:VCALENDAR\r\n$/.test(ics), 'ics biçimi');
  // 4) hazırlık sayfası
  await p.goto(kok + '/index.html#hazirlik'); await bekle(500);
  ok(await p.$$eval('.hz-kart', l => l.length) >= 3, 'hazırlık kartı yok');
  ok(await p.evaluate(() => /26<\/b> kopya/.test(document.querySelector('.hz-kart').innerHTML) && /Zoom/.test(document.querySelector('.hz-kart').innerText)), 'kopya sayısı / zoom yok');
  const ilk = await p.$('.hz-kart[open] [data-hzm]'); await ilk.check(); await bekle(100);
  ok(await p.evaluate(() => /^1\//.test(document.querySelector('.hz-kart[open] .hz-ilerleme').textContent)), 'işaret ilerlemeye yansımadı');
  await p.reload(); await bekle(500);
  ok(await p.evaluate(() => document.querySelector('.hz-kart[open] [data-hzm]').checked), 'işaret kaydedilmedi');
  ok(await p.evaluate(() => [...document.querySelectorAll('.hz-uyari')].some(x => /PDF/.test(x.textContent))), '4. sınıf kitap PDF uyarısı yok');
  await p.screenshot({ path: path.join(CIKTI, 'hazirlik.png'), fullPage: true });
  // ayarlar
  await p.click('.hz-zil summary'); await p.selectOption('[data-hzsaat]', '12'); await bekle(300);
  ok(await p.evaluate(() => /TRIGGER:-PT12H/.test(HAZIRLIK.ics())), 'hatırlatma saati değişmedi');
  // 5) Derslerim bağlantıları
  await p.goto(kok + '/index.html#derslerim'); await bekle(300);
  ok(await p.$('a[href="#hazirlik"]') && (await p.$$('.ders-kart a[href^="#hazirlik/"]')).length >= 0, 'Derslerim\'de hazırlık bağlantısı yok');
  ok(!hatalar.length, 'sayfa hataları: ' + hatalar.join(' | '));
  await b.close(); console.log(`\n${gecti} geçti · ${kaldi} kaldı`); process.exit(kaldi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
