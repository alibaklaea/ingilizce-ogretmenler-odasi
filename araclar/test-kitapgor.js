// Kitap görüntüleyici testi (internet gerekir; 7. sınıf için kaynak/kitaplar/7-ders.pdf): node araclar/test-kitapgor.js [çıktı klasörü]
const path = require('path'), fs = require('fs');
const { chromium } = require('C:/Users/Asus/animasyon-kutuphanesi/open-peeps/node_modules/playwright-core');
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const kok = 'file:///' + path.join(__dirname, '..').replace(/\\/g, '/');
const CIKTI = process.argv[2] || path.join(__dirname, '..', 'test-cikti'); fs.mkdirSync(CIKTI, { recursive: true });
const PDF7 = path.join(__dirname, '..', 'kaynak', 'kitaplar', '7-ders.pdf');
let gecti = 0, kaldi = 0; const ok = (k, m) => { if (k) gecti++; else { kaldi++; console.log('✗ ' + m); } };
const etiket = (pg, re) => pg.waitForFunction(r => new RegExp(r).test((document.querySelector('.kg-no') || {}).textContent || ''), re, { timeout: 30000 }).then(() => true).catch(() => false);
const bekle = ms => new Promise(r => setTimeout(r, ms));
const cizildi = (pg, sec) => pg.waitForFunction(s => { const c = document.querySelector(s); if (!c || c.width < 200) return false;
  const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4 * 97) if (d[i] < 200) n++; return n > 50; }, sec, { timeout: 60000 }).then(() => true).catch(() => false);
(async () => {
  const b = await chromium.launch({ executablePath: EDGE });
  const c = await b.newContext({ viewport: { width: 1500, height: 900 } });
  const hatalar = []; c.on('page', pg => pg.on('pageerror', e => hatalar.push(e.message)));
  const p = await c.newPage(); p.on('pageerror', e => hatalar.push(e.message));
  await p.goto(kok + '/index.html');
  const KOD = '3A-1111';
  await p.evaluate(K => { localStorage.clear(); localStorage.setItem('ing.ayar', JSON.stringify({ sinif: 3, aktifSinif: K })); localStorage.setItem('ing.siniflar', JSON.stringify([{ kod: K, ad: '3-A', sinif: 3, ogrenciler: ['Ece'] }])); }, KOD);
  // 1) 3. sınıf: resmî PDF uygulama içinde
  await p.goto(kok + '/index.html#hafta/9'); await p.reload(); await bekle(400);
  await p.click('.kitap-k [data-kitapac^="3|dk|"]');
  ok(await cizildi(p, '#kg-perde canvas'), '3. sınıf resmî PDF sayfası çizilmedi');
  ok(await etiket(p, 's\. 41'), 'açılan sayfa 41 değil: ' + await p.textContent('.kg-no'));
  await p.screenshot({ path: path.join(CIKTI, 'kitap-goruntuleyici-3.png') });
  await p.click('[data-kg="sonra"]'); await bekle(300); await cizildi(p, '#kg-perde canvas');
  ok(await etiket(p, 's\. 42'), 'sonraki sayfa çalışmadı');
  await p.keyboard.press('Escape'); ok(!(await p.$('#kg-perde')), 'Esc ile kapanmadı');
  // kılavuz
  await p.click('.kitap-k [data-kitapac^="3|ok|"]'); ok(await cizildi(p, '#kg-perde canvas'), 'kılavuz açılmadı'); await p.keyboard.press('Escape');
  // 2) 7. sınıf: PDF yok → seç → açılır
  await p.evaluate(() => { localStorage.setItem('ing.ayar', JSON.stringify({ sinif: 7 })); }); await p.goto(kok + '/index.html#hafta/1'); await p.reload(); await bekle(400);
  await p.click('.kitap-k [data-kitapac^="7|dk|"]'); await bekle(300);
  ok(await p.$('.kg-bos [data-kgsec]'), '7. sınıfta PDF seçme ekranı çıkmadı');
  if (fs.existsSync(PDF7)) {
    const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('[data-kgsec]')]); await fc.setFiles(PDF7);
    ok(await cizildi(p, '#kg-perde canvas'), '7. sınıf seçilen PDF çizilmedi');
    ok(await etiket(p, 's\. 13'), '7. sınıf 2. hafta 1. ders s.13 açılmadı: ' + await p.textContent('.kg-no'));
    await p.screenshot({ path: path.join(CIKTI, 'kitap-goruntuleyici-7.png') }); await p.keyboard.press('Escape');
    await p.reload(); await bekle(400); await p.click('.kitap-k [data-kitapac^="7|dk|"]');
    ok(await cizildi(p, '#kg-perde canvas'), 'yeniden açışta saklanan PDF kullanılmadı'); await p.keyboard.press('Escape');
  } else console.log('(7-ders.pdf yok, yerel seçim adımı atlandı)');
  // 3) Dersi Başlat: sayfa öğrenci ekranında
  await p.evaluate(() => localStorage.setItem('ing.ayar', JSON.stringify({ sinif: 3, aktifSinif: '3A-1111' })));
  await p.goto(kok + '/index.html#ders/' + KOD); await p.reload(); await bekle(500);
  const [pop] = await Promise.all([c.waitForEvent('page'), p.click('[data-ekran]')]); await pop.waitForLoadState(); await bekle(800);
  await p.click('[data-git="2"]'); await bekle(300);
  await p.click('[data-k="kitaptahta"]');
  ok(await cizildi(pop, '.og-pdf canvas') && await pop.waitForFunction(() => !document.querySelector('.og-pdf .kg-durum'), null, { timeout: 60000 }).then(() => true).catch(() => false), 'öğrenci ekranında kitap sayfası çizilmedi');
  ok(await pop.evaluate(() => document.querySelector('.og-pdf canvas').clientHeight > innerHeight * 0.85 && document.querySelector('.og-pdf canvas').getBoundingClientRect().bottom <= innerHeight), 'tahtada sayfa küçük kalıyor ya da taşıyor');
  await pop.screenshot({ path: path.join(CIKTI, 'kitap-ogrenci-ekrani.png') });
  const s1 = await p.textContent('.ders-panel .satir b'); await p.click('[data-k="kp+"]'); await bekle(400);
  ok(await p.textContent('.ders-panel .satir b') !== s1 && await cizildi(pop, '.og-pdf canvas'), 'tahtada sayfa ilerlemedi');
  // görüntüleyiciden tahtaya gönder
  await p.click('.ders-panel [data-kitapac^="3|dk|"]'); await cizildi(p, '#kg-perde canvas'); await p.click('[data-kg="sonra"]'); await bekle(300);
  ok(await p.$('[data-kg="tahta"]'), 'derste görüntüleyicide "Tahtada göster" yok'); await p.click('[data-kg="tahta"]'); await bekle(400);
  ok(!(await p.$('#kg-perde')) && await cizildi(pop, '.og-pdf canvas'), 'görüntüleyiciden tahtaya gönderilmedi');
  await p.screenshot({ path: path.join(CIKTI, 'kitap-ders-paneli.png') });
  ok(!hatalar.length, 'sayfa hataları: ' + hatalar.join(' | '));
  await b.close(); console.log(`\n${gecti} geçti · ${kaldi} kaldı`); process.exit(kaldi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
