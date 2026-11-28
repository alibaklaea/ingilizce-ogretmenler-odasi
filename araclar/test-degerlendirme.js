// Tema sonu değerlendirme testi: node araclar/test-degerlendirme.js [çıktı klasörü]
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
  await p.goto(kok + '/index.html'); await p.evaluate(() => { window.print = () => { window._basildi = (window._basildi || 0) + 1; }; });
  // 1) tüm üniteler: soru bütünlüğü
  const sorun = await p.evaluate(() => { const out = [], temel = e => [...e].filter(c => !/[\u{1F3FB}-\u{1F3FF}\uFE0F]/u.test(c)).join('');
    for (const s of ORTAK.SINIFLAR) for (let u = 0; u < ORTAK.uniteSayisi(s); u++) { const T = DEGERLENDIRME.kur(s, u), ad = s + '/' + u;
      if (T.dinleme.length !== 5) out.push(ad + ' dinleme ' + T.dinleme.length);
      T.dinleme.forEach((x, i) => { if (x.sec.length !== 4 || x.d < 0) out.push(ad + ' d' + i + ' seçenek');
        if (new Set(x.sec.map(k => temel(k.e))).size !== 4) out.push(ad + ' d' + i + ' aynı resim');
        x.sec.forEach((k, j) => { if (j !== x.d && x.ses.toLowerCase().includes(k.en.toLowerCase())) out.push(ad + ' d' + i + ' çeldirici sesde geçiyor: ' + k.en); });
        if (!x.ses.toLowerCase().includes(x.sec[x.d].en.toLowerCase())) out.push(ad + ' d' + i + ' hedef seste yok'); });
      if (new Set(T.dinleme.map(x => x.ses)).size !== 5) out.push(ad + ' aynı dinleme sesi iki kez');
      if (T.okuma.length !== 4 || T.okuma.some(x => x.d < 0 || x.sec.length !== 3)) out.push(ad + ' okuma');
      if (s <= 4 && T.yazmaK.length !== 4) out.push(ad + ' yazma kelime ' + T.yazmaK.length);
      if (DEGERLENDIRME.kagit(s, u) !== DEGERLENDIRME.kagit(s, u)) out.push(ad + ' kâğıt tohumsuz'); }
    return out; });
  ok(!sorun.length, 'soru sorunları (' + sorun.length + '): ' + sorun.slice(0, 8).join(' | '));
  // 2) sayfa + puan girişi (5. sınıf)
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem('ing.ayar', JSON.stringify({ sinif: 5, aktifSinif: '5A-1234' }));
    localStorage.setItem('ing.siniflar', JSON.stringify([{ kod: '5A-1234', ad: '5-A', sinif: 5, ogrenciler: ['Ada', 'Can', 'Ece'] }])); });
  await p.goto(kok + '/index.html#degerlendirme/2'); await p.reload(); await bekle(400);
  ok(await p.$$eval('.td-tablo tbody tr', l => l.length) === 3, 'puan tablosunda 3 öğrenci yok');
  ok(await p.evaluate(() => [...document.querySelectorAll('.menu-diger a')].some(a => a.textContent === 'Tema Değerlendirme')), 'menüde yok');
  const gir = async (ad, L, R, W, S) => { const tr = `tr[data-ogr="${ad}"]`;
    await p.fill(`${tr} [data-p="${ad}|L"]`, String(L)); await p.press(`${tr} [data-p="${ad}|L"]`, 'Tab');
    await p.fill(`${tr} [data-p="${ad}|R"]`, String(R)); await p.press(`${tr} [data-p="${ad}|R"]`, 'Tab');
    for (let j = 0; j < 3; j++) await p.selectOption(`${tr} [data-p="${ad}|W|${j}"]`, String(W[j]));
    for (let j = 0; j < 4; j++) await p.selectOption(`${tr} [data-p="${ad}|S|${j}"]`, String(S[j])); };
  await gir('Ada', 5, 4, [3, 3, 3], [3, 3, 3, 3]);
  ok(await p.evaluate(() => /100\s*Çok iyi/.test(document.querySelector('tr[data-ogr="Ada"] .td-top').innerText)), 'tam puan 100 / Çok iyi değil');
  await gir('Can', 3, 2, [2, 1, 1], [1, 1, 0, 1]);
  const can = await p.evaluate(() => document.querySelector('tr[data-ogr="Can"] .td-top').innerText);
  ok(/^45\s*Gelişiyor/.test(can), 'Can beklenen 45 Gelişiyor: ' + can); // 15 + 12.5 + 11.11 + 6.25 = 44.9 → 45
  ok(await p.evaluate(() => /Konuşma/.test(document.querySelector('#td-ozet').innerText)), 'sınıf özeti en zayıf beceriyi (konuşma) göstermiyor');
  ok(await p.evaluate(() => /Henüz değil|eksik/.test(document.querySelector('tr[data-ogr="Ece"] .td-top').innerText)), 'puanı girilmeyen öğrenci "eksik" görünmüyor');
  // değer sınırı
  await p.fill('tr[data-ogr="Ece"] [data-p="Ece|L"]', '9'); await p.press('tr[data-ogr="Ece"] [data-p="Ece|L"]', 'Tab');
  ok(await p.inputValue('tr[data-ogr="Ece"] [data-p="Ece|L"]') === '5', 'dinleme 5\'ten büyük kabul edildi');
  await p.screenshot({ path: path.join(CIKTI, 'tema-degerlendirme.png'), fullPage: true });
  await p.reload(); await bekle(400);
  ok(await p.evaluate(() => /100/.test(document.querySelector('tr[data-ogr="Ada"] .td-top').innerText)), 'puanlar kaydedilmedi');
  // 3) yazdırma
  await p.evaluate(() => { window.print = () => { window._basildi = (window._basildi || 0) + 1; }; });
  await p.click('[data-tdkagit]'); await bekle(200);
  ok(await p.evaluate(() => window._basildi >= 1 && document.querySelectorAll('#baski .td-dinle li').length === 5), 'öğrenci kâğıdı basılmadı');
  await p.click('[data-tdanahtar]'); await bekle(200);
  ok(await p.evaluate(() => /cevap anahtarı/i.test(document.querySelector('#baski').innerText) && document.querySelectorAll('#baski .td-rub').length === 2), 'cevap anahtarı/rubrik yok');
  // 2. sınıf: yazma kelime biçimi
  await p.evaluate(() => localStorage.setItem('ing.ayar', JSON.stringify({ sinif: 2 }))); await p.goto(kok + '/index.html#degerlendirme/0'); await p.reload(); await bekle(300);
  await p.evaluate(() => { window.print = () => { }; });
  await p.click('[data-tdkagit]'); await bekle(200);
  ok(await p.evaluate(() => document.querySelectorAll('#baski .td-yaz li').length === 4), '2. sınıf yazma (resme bak, yaz) yok');
  await p.emulateMedia({ media: 'print' });
  await p.screenshot({ path: path.join(CIKTI, 'tema-degerlendirme-kagit-2.png'), fullPage: true }); await p.emulateMedia({ media: 'screen' });
  ok(!hatalar.length, 'sayfa hataları: ' + hatalar.join(' | '));
  await b.close(); console.log(`\n${gecti} geçti · ${kaldi} kaldı`); process.exit(kaldi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
