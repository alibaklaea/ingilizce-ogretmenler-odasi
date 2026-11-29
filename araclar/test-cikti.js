// Çıktılar sayfası + haftanın kitap şeridi testi: node araclar/test-cikti.js [çıktı klasörü]
const path = require('path'), fs = require('fs');
const { chromium } = require('C:/Users/Asus/animasyon-kutuphanesi/open-peeps/node_modules/playwright-core');
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const kok = 'file:///' + path.join(__dirname, '..').replace(/\\/g, '/');
const CIKTI = process.argv[2] || path.join(__dirname, '..', 'test-cikti'); fs.mkdirSync(CIKTI, { recursive: true });
let gecti = 0, kaldi = 0; const ok = (k, m) => { if (k) gecti++; else { kaldi++; console.log('✗ ' + m); } };
const bekle = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch({ executablePath: EDGE });
  const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  const hatalar = []; p.on('pageerror', e => hatalar.push(e.message));
  await p.goto(kok + '/index.html');
  // 1) yeni kâğıdın doğruluğu (58 ünite)
  const sorun = await p.evaluate(() => { const out = [];
    for (const s of ORTAK.SINIFLAR) for (let u = 0; u < ORTAK.uniteSayisi(s); u++) {
      const d = document.createElement('div'); d.innerHTML = CIKTI.kelimeCumleHTML(s, u, s * 100 + u); const un = ORTAK.unite(s, u), ad = s + '/' + u;
      const bos = [...d.querySelectorAll('.cik-bos li')].map(li => li.textContent.replace(/^\S+\s/, '')), cev = d.querySelector('.cevap').textContent;
      const ps = [...d.querySelectorAll('.cevap p')].map(x => x.textContent), kel = bos.length ? ps[0] : '';
      const anah = [...kel.matchAll(/\d\)\s*([^·]+)/g)].map(m => m[1].trim());
      bos.forEach((t, i) => { const tam = t.replace('________', anah[i] || '?'); if (!un.cumle.o.some(c => c.toLowerCase() === tam.toLowerCase())) out.push(ad + ' boşluk ' + i + ': ' + tam); });
      const banka = d.querySelector('.td-banka'); if (bos.length && anah.some(a => !banka.textContent.includes(a))) out.push(ad + ' cevap bankada yok');
      const sor = [...d.querySelectorAll('.cik-esle ol:first-child li')].map(x => x.textContent.split(': ').slice(1).join(': ')), cv = [...d.querySelectorAll('.cik-esle ol[type=a] li')].map(x => x.textContent);
      const es = ((bos.length ? ps[1] : ps[0]).match(/(\d-[abcd](, )?)+/) || [''])[0].split(', ');
      es.forEach(e => { const [i, h] = e.split('-'), q = sor[+i - 1], a = cv['abcd'.indexOf(h)], t = un.sohbet.find(x => x[0] === q); if (!t || t[1] !== a) out.push(ad + ' eşleştirme ' + e); });
      if (!d.querySelectorAll('.cik-kar li').length) out.push(ad + ' karışık kelime yok');
    } return out; });
  ok(!sorun.length, 'kelime-cümle kâğıdı sorunları (' + sorun.length + '): ' + sorun.slice(0, 6).join(' | '));
  // 2) Çıktılar sayfası
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem('ing.ayar', JSON.stringify({ sinif: 3, aktifSinif: '3A-1111' }));
    localStorage.setItem('ing.siniflar', JSON.stringify([{ kod: '3A-1111', ad: '3-A', sinif: 3, mevcut: 28, ogrenciler: ['Ece', 'Kaan'] }])); window.print = () => { window._b = (window._b || 0) + 1; }; });
  await p.goto(kok + '/index.html#cikti'); await p.reload(); await bekle(400);
  ok(await p.evaluate(() => [...document.querySelectorAll('#menu > a')].some(a => a.textContent === 'Çıktılar')), 'ana menüde Çıktılar yok');
  ok(await p.$$eval('.cik-k', l => l.length) === 5, 'beş kâğıt türü yok');
  ok(await p.evaluate(() => /28<\/b> öğrenci/.test(document.querySelector('.cik-kopya').innerHTML)), 'kopya sayısı (28) yok');
  for (const id of ['etkinlik', 'kelime', 'yazili', 'tema', 'konusma']) {
    await p.evaluate(x => location.hash = 'cikti/0/' + x, id); await bekle(250);
    ok(await p.evaluate(() => document.querySelectorAll('.cikti-onizle .a4').length >= 2 && !!document.querySelector('.cik-ayrac')), id + ': önizlemede kâğıt + öğretmen sayfası yok');
    if (id === 'kelime') await p.screenshot({ path: path.join(CIKTI, 'ciktilar.png') });
  }
  await p.evaluate(() => { window.print = () => { window._b = (window._b || 0) + 1; }; });
  await p.evaluate(() => location.hash = 'cikti/0/etkinlik'); await bekle(250);
  await p.click('[data-cbas="ogr"]'); await bekle(150);
  ok(await p.evaluate(() => window._b >= 1 && document.querySelectorAll('#baski .a4').length === 1 && !document.querySelector('#baski .cevap')), 'yalnız öğrenci kâğıdı basılmadı');
  await p.click('[data-cbas="cev"]'); await bekle(150);
  ok(await p.evaluate(() => [...document.querySelectorAll('#baski .a4')].every(x => x.classList.contains('cevap'))), 'yalnız cevap anahtarı basılmadı');
  await p.click('[data-hepsi]'); await bekle(150);
  ok(await p.evaluate(() => document.querySelectorAll('#baski .a4').length >= 5 && !document.querySelector('#baski .cevap')), 'tüm öğrenci kâğıtları basılmadı');
  await p.selectOption('[data-baski]', 'sb'); await bekle(100);
  ok(await p.evaluate(() => document.querySelector('.cikti-onizle').classList.contains('sb')), 'siyah-beyaz önizleme yok');
  const once = await p.evaluate(() => document.querySelector('.cikti-onizle').innerHTML);
  await p.click('[data-yenisurum]'); await bekle(300);
  ok(await p.evaluate(o => document.querySelector('.cikti-onizle').innerHTML !== o, once), 'yeni versiyon farklı kâğıt üretmedi');
  // 3) haftaya girince kitap
  await p.goto(kok + '/index.html#haftalar'); await bekle(300);
  await p.click('.hafta-kart[data-hsec="9"]'); await bekle(400);
  ok(await p.evaluate(() => location.hash === '#bugun' && !!document.querySelector('.kitap-serit [data-kitapac^="3|dk|"]')), 'Bu Hafta sayfasında kitap şeridi yok');
  await p.screenshot({ path: path.join(CIKTI, 'bu-hafta-kitap.png') });
  await p.click('.kitap-serit .kitap-dug'); await bekle(300);
  ok(!!(await p.$('#kg-perde')), 'şeritten kitap açılmadı'); await p.keyboard.press('Escape');
  await p.evaluate(() => location.hash = 'hafta/9'); await bekle(300);
  ok(await p.evaluate(() => { const s = document.querySelector('.kitap-serit'), g = document.querySelector('.gezgin'); return s && g && (g.compareDocumentPosition(s) & Node.DOCUMENT_POSITION_FOLLOWING); }), 'haftalık planda kitap şeridi üstte değil');
  ok(!hatalar.length, 'sayfa hataları: ' + hatalar.join(' | '));
  await b.close(); console.log(`\n${gecti} geçti · ${kaldi} kaldı`); process.exit(kaldi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
