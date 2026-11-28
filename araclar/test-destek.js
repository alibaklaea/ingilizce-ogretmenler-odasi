// Kitap eşlemesi (2-8. sınıf) + Kitaba destek testi: node araclar/test-destek.js [çıktı klasörü]
const path = require('path'), fs = require('fs');
const { chromium } = require('C:/Users/Asus/animasyon-kutuphanesi/open-peeps/node_modules/playwright-core');
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const kok = 'file:///' + path.join(__dirname, '..').replace(/\\/g, '/');
const CIKTI = process.argv[2] || path.join(__dirname, '..', 'test-cikti'); fs.mkdirSync(CIKTI, { recursive: true });
let gecti = 0, kaldi = 0; const ok = (k, m) => { if (k) gecti++; else { kaldi++; console.log('✗ ' + m); } };
const bekle = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch({ executablePath: EDGE });
  const c = await b.newContext({ viewport: { width: 1600, height: 900 } });
  const hatalar = []; c.on('page', pg => pg.on('pageerror', e => hatalar.push(e.message)));
  const p = await c.newPage(); p.on('pageerror', e => hatalar.push(e.message));
  await p.goto(kok + '/index.html');
  // veri bütünlüğü: her sınıfta 10/6/8 tema, her ünite haftasının her dersine sayfa
  const v2 = await p.evaluate(() => [2, 3, 4, 5, 6, 7, 8].map(s => { const K = KITAP[s], H = MEB.sinif[s]; let eksik = 0, top = 0;
    H.haftalar.forEach((h, hi) => { if (h.u == null || h.u >= K.temalar.length) return; for (let d = 0; d < (h.saat || H.saat); d++) { top++; if (!K.dersler[hi + '-' + d]) eksik++; } });
    return { s, tema: K.temalar.length, uni: H.uniteler.length, eksik, top, url: !!K.url }; }));
  for (const x of v2) {
    ok(x.tema === (x.s === 2 || x.s === 3 ? 6 : x.s === 5 || x.s === 6 ? 8 : 10), `${x.s}. sınıf tema sayısı ${x.tema}`);
    ok(x.eksik === 0, `${x.s}. sınıf ${x.eksik}/${x.top} ders kitapla eşlenmedi`);
    ok(x.url === ![4, 7, 8].includes(x.s), `${x.s}. sınıf bağlantı durumu`);
  }
  // sayfalar sıralı ve ünite içinde
  ok(await p.evaluate(() => [4, 7, 8].every(s => Object.values(KITAP[s].dersler).every(x => { const t = KITAP[s].temalar.find(y => y.no === x.tema); return t && t.bas <= x.bas && x.son <= t.son && x.bas <= x.son; }))), 'ders sayfaları ünite aralığının dışında');
  // destek önerisi her beceri için tanımlı
  ok(await p.evaluate(() => { const un = ORTAK.unite(7, 0); return ['UG', 'R', 'L', 'S', 'W', 'G', 'Pr', 'V', 'SG', 'O', 'P', 'PT', 'CY', 'DS', 'ST', 'C', 'RV'].every(e => DESTEK.oner(7, { bec: [e] }, un, 1).length === 1); }), 'bazı beceriler için destek yok');
  ok(await p.evaluate(() => { const un = ORTAK.unite(2, 0); const x = DESTEK.oner(2, { bec: ['S'] }, un, 1)[0]; return /koro/i.test(x.adim.join(' ')); }), 'küçük yaş konuşma desteği yaşa uygun değil');
  ok(await p.evaluate(() => { const un = ORTAK.unite(8, 0); const x = DESTEK.oner(8, { bec: ['S'] }, un, 1)[0]; return /pre-task/i.test(x.adim.join(' ')); }), '8. sınıf konuşma desteği görev döngüsü değil');
  // 7. sınıf haftalık plan
  const KOD = '7B-2222';
  await p.evaluate(K => { localStorage.clear(); localStorage.setItem('ing.ayar', JSON.stringify({ sinif: 7, aktifSinif: K }));
    localStorage.setItem('ing.siniflar', JSON.stringify([{ kod: K, ad: '7-B', sinif: 7, ogrenciler: ['Ada', 'Bora'] }])); }, KOD);
  await p.goto(kok + '/index.html#hafta/1'); await p.reload(); await bekle(400);
  ok(await p.evaluate(() => /s\. 13/.test(document.querySelector('.kitap-k').innerText)), '7. sınıf 2. hafta kitap sayfası (basılı s.13) yok');
  ok(await p.evaluate(() => !document.querySelector('.kitap-k a[href*="#page="]')), '7. sınıfta olmayan PDF bağlantısı gösteriliyor');
  ok(await p.$$eval('.kitap-k .destek-k', l => l.length) >= 2, 'haftalık planda destek kartı yok');
  const kk = await p.$('.kitap-k'); await kk.scrollIntoViewIfNeeded(); await kk.screenshot({ path: path.join(CIKTI, 'destek-haftalik-7.png') });
  await p.evaluate(() => location.hash = 'gunluk/1/1'); await bekle(300);
  ok(await p.evaluate(() => document.querySelector('#gunluk-govde').innerText.includes('Kitaba destek')), 'günlük planda destek satırı yok');
  // ders akışı: kitap aşaması → tahtada göster
  await p.goto(kok + '/index.html#ders/' + KOD); await bekle(400);
  const [pop] = await Promise.all([c.waitForEvent('page'), p.click('[data-ekran]')]); await pop.waitForLoadState(); await bekle(700);
  await p.click('[data-git="2"]'); await bekle(400);
  ok(await p.$('.ders-panel .destek-k'), 'ders panelinde destek kartı yok');
  await p.click('.ders-panel [data-destek="0"]'); await bekle(500);
  ok(await pop.evaluate(() => !!document.querySelector('.destek-tahta')), 'destek öğrenci ekranına gitmedi');
  await pop.screenshot({ path: path.join(CIKTI, 'destek-ogrenci-ekrani.png') });
  await p.screenshot({ path: path.join(CIKTI, 'destek-ders-paneli.png') });
  await p.click('.ders-panel [data-destek="-1"]'); await bekle(400);
  ok(await pop.evaluate(() => /Page \d+/.test(document.body.innerText)), 'kitap sayfasına dönülemedi');
  // şube "kitapta kaldığım sayfa" 4/7/8'de de çalışıyor
  ok(await p.evaluate(() => { const x = ORTAK.sayfadanDers(8, 40); const k = x && ORTAK.kitap(8, x.hi, x.d); return k && k.b <= 40 && 40 <= k.sn; }), '8. sınıf sayfadan derse geçiş');
  ok(!hatalar.length, 'sayfa hataları: ' + hatalar.join(' | '));
  await b.close(); console.log(`\n${gecti} geçti · ${kaldi} kaldı`); process.exit(kaldi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
