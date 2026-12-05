// Denetim düzeltmelerinin testi (güvenlik, bozuk veri, telefon düzeni, içerik): node araclar/test-denetim.js [çıktı klasörü]
const path = require('path'), fs = require('fs');
const { chromium } = require('C:/Users/Asus/animasyon-kutuphanesi/open-peeps/node_modules/playwright-core');
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const kok = 'file:///' + path.join(__dirname, '..').replace(/\\/g, '/');
const CIKTI = process.argv[2] || path.join(__dirname, '..', 'test-cikti'); fs.mkdirSync(CIKTI, { recursive: true });
let gecti = 0, kaldi = 0; const ok = (k, m) => { if (k) gecti++; else { kaldi++; console.log('✗ ' + m); } };
const bekle = ms => new Promise(r => setTimeout(r, ms));
const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
(async () => {
  const b = await chromium.launch({ executablePath: EDGE });
  // 1) öğrenci uygulaması: kötü niyetli ve bozuk ödev linki
  { const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }), p = await ctx.newPage(), hata = []; p.on('pageerror', e => hata.push(e.message));
    await p.goto(kok + '/ogrenci.html'); await p.evaluate(() => { localStorage.clear(); window._xss = 0; });
    const kotu = { i: 'O1"><img src=x onerror="window._xss=1">', k: 'T6A', s: 6, u: 0, g: ['kart'], son: '2026-12-20', z: 1 }, bozuk = { i: 'OABCDE', k: 'T6A', s: 6, u: 99, g: ['kart'], son: '2026-12-20', z: 1 };
    const iyi = { i: 'OGOOD1', k: 'XYZ', s: 6, u: 1, g: ['kart', 'u0'], son: '2026-12-20', z: 1 };
    for (const o of [kotu, bozuk]) { await p.goto(kok + '/ogrenci.html?k=T6A&o=' + b64(o)); await bekle(300); }
    await p.evaluate(() => localStorage.setItem('ing.profil', JSON.stringify({ kod: 'T6A', ad: 'Test', s: 6 }))); await p.goto(kok + '/ogrenci.html'); await bekle(600);
    ok(await p.evaluate(() => !window._xss && !document.querySelector('img[src="x"]') && (JSON.parse(localStorage.getItem('ing.odevler') || '[]')).length === 0), 'kötü/bozuk ödev kaydedildi ya da kod çalıştı');
    ok((await p.textContent('#ogr-sayfa')).length > 20 && !hata.length, 'öğrenci ana sayfası açılmadı: ' + hata.join('|'));
    await p.evaluate(() => { localStorage.removeItem('ing.profil'); }); await p.goto(kok + '/ogrenci.html?k=XYZ&o=' + b64(iyi)); await bekle(500);
    ok(await p.$eval('select[name=s]', s => s.value) === '6', 'sınıf ödev linkinden seçilmedi');
    await ctx.close(); }
  const ctx = await b.newContext({ viewport: { width: 1366, height: 768 } }), p = await ctx.newPage(), hata = []; p.on('pageerror', e => hata.push(e.message)); p.on('dialog', d => d.accept());
  await p.goto(kok + '/index.html');
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem('ing.ayar', JSON.stringify({ sinif: 6 }));
    localStorage.setItem('ing.siniflar', JSON.stringify([{ kod: 'T6A', ad: '6-A', sinif: 6, ogrenciler: ['Elif Kaya', 'Can Demir'], ilerleme: { hi: 12, d: 1, asama: 3, durum: 'yarim' } }]));
    localStorage.setItem('ing.sonuclar', JSON.stringify([{ z: Date.now(), k: 'T6A', o: 'x', s: null, u: 0, t: '<img src=y onerror="window._x2=1">', p: '<b>9</b>', tahta: 1 }])); });
  await p.reload(); await bekle(300);
  // 2) raporlar XSS + CSV bozuk kayıt
  await p.goto(kok + '/index.html#raporlar'); await bekle(400);
  ok(await p.evaluate(() => !window._x2 && !document.querySelector('img[src="y"]')), 'raporlarda XSS');
  const [indir] = await Promise.all([p.waitForEvent('download', { timeout: 3000 }).catch(() => null), p.click('[data-csv]').catch(() => {})]);
  ok(!!indir, 'CSV bozuk kayıtta inmedi');
  // 3) şube ayarı kaydı yarım durumunu korur
  await p.goto(kok + '/index.html#derslerim'); await bekle(400);
  await p.evaluate(() => { const f = document.querySelector('[data-sube]'); f.querySelector('[name=zoom]').value = 'https://zoom.us/j/1'; f.requestSubmit(); }); await bekle(300);
  ok(await p.evaluate(() => { const c = ORTAK.siniflar()[0]; return c.ilerleme.durum === 'yarim' && c.ilerleme.asama === 3; }), 'şube kaydı yarım durumunu sildi');
  // 4) yıl sonu: Dersi Başlat çökmez
  await p.evaluate(() => { const cs = ORTAK.siniflar(); cs[0].ilerleme = { hi: ORTAK.haftalar(6).length - 1, d: 0, asama: 0 }; ORTAK.yaz('siniflar', cs); });
  await p.goto(kok + '/index.html#ders/T6A'); await bekle(400);
  ok(/tamamlandı/.test(await p.textContent('.sayfa')), 'yıl sonu ekranı yok');
  ok(await p.evaluate(() => { try { HAZIRLIK.yaklasan(7); return true; } catch (e) { return false; } }), 'hazırlık yıl sonunda çöktü');
  // 5) kırık adres
  for (const h of ['#unite/99', '#hafta/99', '#gunluk/99/0', '#oyna/yok/0', '#online/99']) { await p.goto(kok + '/index.html' + h); await bekle(250); }
  ok(!hata.length, 'sayfa hataları: ' + hata.join(' | '));
  // 6) güvenli bağlantı + atölye temizliği
  ok(await p.evaluate(() => ORTAK.url('javascript:alert(1)') === '#' && ORTAK.url(' java\tscript:x') === '#' && ORTAK.url('https://a.b/?x="y"') === 'https://a.b/?x=&quot;y&quot;'), 'O.url');
  ok(await p.evaluate(() => { const t = ATOLYE.temizle('<a href="java&#9;script:alert(1)">a</a><a href="https://ok.tr">b</a><img src="data:image/png;base64,AA"><svg><a xlink:href="javascript:x">c</a></svg>'); return !/script:/i.test(t) && /https:\/\/ok\.tr/.test(t) && /data:image\/png/.test(t); }), 'temizle');
  // 7) veli: taslak gün gün, ad maskesi, numara, takvim
  ok(await p.evaluate(() => { const g = { tur: 'sinif', c: { ogrenciler: ['Elif Kaya', 'Deniz Yıldız'] } }, r = VELI.maskele('Elif ve DENİZ, kaya gibi. I can swim. Kaya geldi.', g);
    return !/Elif|DENİZ|Kaya/.test(r.m) && /kaya gibi/.test(r.m) && r.geri(r.m) === 'Elif ve DENİZ, kaya gibi. I can swim. Kaya geldi.'; }), 'maskele');
  ok(await p.evaluate(() => { const k = VELI.kisiler('0533 111 22 33 Babası\nDede 0532.123.45.67\nAnne 0532 000 00 01, Baba 0533 000 00 02\n05321234567+\n(312) 123 45 67 Okul'); return k.length === 6 && k.every(x => /^90\d{10}$/.test(x.tel)) && k[0].ad === 'Babası'; }), 'numara ayrıştırma: ' + JSON.stringify(await p.evaluate(() => VELI.kisiler('0533 111 22 33 Babası\nDede 0532.123.45.67\nAnne 0532 000 00 01, Baba 0533 000 00 02\n05321234567+\n(312) 123 45 67 Okul'))));
  ok(await p.evaluate(() => { ORTAK.ayarYaz('veliGunler', []); const bos = VELI.ics(); ORTAK.ayarYaz('veliGunler', [1]); ORTAK.ayarYaz('veliSaat', '23:55'); const t = VELI.ics(); ORTAK.ayarYaz('veliSaat', '20:00');
    const bas = t.match(/DTSTART:(\d{4})(\d\d)(\d\d)T(\d{4})/), son = t.match(/DTEND:\d{8}T(\d{4})/); return bos === '' && new Date(+bas[1], +bas[2] - 1, +bas[3]).getDay() === 1 && bas[4] === '2355' && son[1] === '0005'; }), 'ics');
  // 8) sınav merkezi: a/an, LGS 10 soru, 4 farklı seçenek
  ok(await p.evaluate(() => { for (let t = 0; t < 200; t++) for (const g of ['tik', 'fark', 'boya']) { const h = SINAVM.GOREV[g].uret(t); if (/\ban (uniform|university|useful|european)/i.test(h.ogr + h.cev)) return false; } return true; }), 'an uniform');
  ok(await p.evaluate(() => { for (let t = 0; t < 40; t++) { const d = document.createElement('div'); d.innerHTML = SINAVM.GOREV.lgs.uret(t).ogr; const sor = [...d.querySelectorAll('.sm-lgs > li')];
    if (sor.length !== 10) return false; for (const s of sor) { const l = [...s.querySelectorAll('.at-sec span')].map(x => x.textContent.slice(3)); if (l.length !== 4 || new Set(l).size !== 4) return false; } } return true; }), 'LGS 10 soru / 4 farklı seçenek');
  // 9) telefon düzeni: başlık kısa, yatay taşma yok
  await p.setViewportSize({ width: 390, height: 844 });
  for (const h of ['#bugun', '#raporlar', '#yillik', '#veli', '#cikti']) { await p.goto(kok + '/index.html' + h); await bekle(350);
    const o = await p.evaluate(() => ({ ust: document.querySelector('.ust').offsetHeight, gen: document.documentElement.scrollWidth }));
    ok(o.ust <= 120 && o.gen <= 392, `${h} telefonda başlık ${o.ust}px, genişlik ${o.gen}px`);
    ok(!/Bu sayfa açılamadı/.test(await p.textContent('.sayfa')), `${h} açılamadı (kırık adresten sonra)`); }
  await p.click('#menu-ac'); await bekle(150); ok(await p.isVisible('#menu a[href="#veli"]'), 'telefonda ☰ menü açılmadı');
  await p.screenshot({ path: path.join(CIKTI, 'telefon-menu.png') });
  ok(!hata.length, 'sayfa hataları (son): ' + hata.join(' | '));
  console.log(`test-denetim: ${gecti} geçti, ${kaldi} kaldı`); await b.close(); process.exit(kaldi ? 1 : 0);
})();
