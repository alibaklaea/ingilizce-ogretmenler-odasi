// Derslerim · Dersi Başlat · öğrenci ekranı · ödev · online testi: node araclar/test-ders.js [çıktı klasörü]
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
  const hatalar = []; c.on('page', pg => { pg.on('pageerror', e => hatalar.push(e.message)); });
  const p = await c.newPage(); p.on('pageerror', e => hatalar.push(e.message));
  await p.goto(kok + '/index.html');
  const KOD = '3A-1111';
  await p.evaluate(K => { localStorage.clear(); localStorage.setItem('ing.siniflar', JSON.stringify([{ kod: K, ad: '3-A', sinif: 3, ogrenciler: ['Ece', 'Kaan', 'Lina', 'Mert'] }]));
    const pr = {}; for (let g = 1; g <= 5; g++) pr[g + '-2'] = K; localStorage.setItem('ing.dersProgrami', JSON.stringify(pr)); localStorage.setItem('ing.ayar', JSON.stringify({ sinif: 3, aktifSinif: K })); }, KOD);
  await p.goto(kok + '/index.html#derslerim'); await p.reload(); await bekle(300);
  ok(await p.$$eval('.ders-kart', l => l.length) >= 1, 'derslerim: ders kartı yok');
  // şube ayarı: zoom/teams/sayfa
  await p.fill('[data-sube] [name=zoom]', 'https://zoom.us/j/123456789'); await p.fill('[data-sube] [name=teams]', 'https://teams.microsoft.com/l/meetup-join/abc'); await p.fill('[data-sube] [name=sayfa]', '34');
  await p.click('[data-sube] .ana'); await bekle(900);
  ok(await p.$('.ders-kart .btn.zoom') && await p.$('.ders-kart .btn.teams'), 'zoom/teams düğmesi yok');
  // kitap: "34. sayfada kaldım" → o sayfanın dersine geçti mi?
  const il34 = await p.evaluate(K => { const c = JSON.parse(localStorage.getItem('ing.siniflar')).find(x => x.kod === K), k = ORTAK.kitap(3, c.ilerleme.hi, c.ilerleme.d); return k && k.b <= 34 && 34 <= k.sn; }, KOD);
  ok(il34, 'sayfa 34 → ders eşlemesi yanlış');
  ok(await p.evaluate(() => /📖 Kitap s\. \d+/.test(document.querySelector('.ders-kart').innerText)), 'derslerim kartında kitap sayfası yok');
  await p.evaluate(() => location.hash = 'hafta/9'); await bekle(300);
  ok(await p.evaluate(() => { const a = document.querySelector('.kitap-k a[href*="ingilizce3dk.pdf#page="]'), b = document.querySelector('.kitap-k a[href*="ingilizce3ok.pdf#page="]'); return !!(a && b); }), 'haftalık planda kitap/kılavuz bağlantısı yok');
  await p.evaluate(() => location.hash = 'gunluk/9/0'); await bekle(300);
  ok(await p.evaluate(() => document.querySelector('#gunluk-govde').innerText.includes('Ders kitabı')), 'günlük planda ders kitabı satırı yok');
  await p.evaluate(() => location.hash = 'yillik'); await bekle(300);
  ok(await p.evaluate(() => [...document.querySelectorAll('.plan thead th')].some(t => t.textContent === 'Ders kitabı')), 'yıllık tabloda kitap sütunu yok');
  await p.evaluate(() => location.hash = 'derslerim'); await bekle(300);
  await p.screenshot({ path: path.join(CIKTI, 'derslerim.png') });
  // ders akışı
  await p.click('.ders-kart a[href^="#ders/"]'); await bekle(400);
  const n = await p.$$eval('.ders-adimlar li', l => l.length); ok(n === 7, 'aşama sayısı ' + n);
  ok(await p.evaluate(() => document.querySelector('.ders-sahne').innerText.length > 3), 'sahne boş');
  // öğrenci ekranı ikinci pencere
  const [pop] = await Promise.all([c.waitForEvent('page'), p.click('[data-ekran]')]); await pop.waitForLoadState(); await bekle(700);
  ok(await pop.evaluate(() => !!document.querySelector('#sahne-kok .ders-sahne')), 'öğrenci ekranı eşlenmedi');
  ok(await pop.evaluate(() => !document.querySelector('.ders-panel') && !document.querySelector('.ust') || getComputedStyle(document.querySelector('.ust')).display === 'none'), 'öğrenci ekranında öğretmen öğeleri görünüyor');
  await p.click('[data-git="2"]'); await bekle(400);
  ok(await p.evaluate(() => !!document.querySelector('.ders-panel a[href*="ingilizce3ok.pdf#page="]')), 'kitap aşamasında kılavuz bağlantısı yok');
  ok(await pop.evaluate(() => /Page \d+/.test(document.body.innerText)), 'öğrenci ekranında kitap sayfası yok');
  await p.click('[data-git="0"]'); await bekle(300);
  for (let i = 1; i < n; i++) {
    await p.click('[data-sonraki]'); await bekle(350);
    const tip = await p.evaluate(() => document.querySelector('.ders-adimlar li.aktif b').textContent);
    if (/Dinleme|Konuşma/.test(tip)) { await p.click('[data-alt]'); await bekle(300);
      if (await p.$('[data-k="secim"]')) { await p.click('[data-k="secim"]'); await p.click('[data-k="goster"]'); await bekle(500);
        ok(await pop.evaluate(() => !!document.querySelector('.og-sorular .dogru')), 'dinleme cevapları öğrenci ekranına gitmedi');
        ok(await pop.evaluate(() => !document.body.innerText.includes('What does') || !document.querySelector('.dp-metin')), 'dinleme metni öğrenciye sızdı'); } }
    if (/oyun/i.test(tip)) { await bekle(400); ok(await pop.evaluate(() => document.querySelector('#og-oyun') && document.querySelector('#og-oyun').innerText.length > 2), 'oyun öğrenci ekranında açılmadı'); await pop.screenshot({ path: path.join(CIKTI, 'ogrenci-ekrani-oyun.png') }); }
  }
  await p.screenshot({ path: path.join(CIKTI, 'ders-akisi.png') });
  await p.click('[data-bitir]'); await bekle(200); await p.click('[data-durum="tamam"]'); await bekle(500);
  const il = await p.evaluate(K => JSON.parse(localStorage.getItem('ing.siniflar')).find(x => x.kod === K), KOD);
  ok(il.ilerleme && (il.ilerleme.d === 1 || il.ilerleme.hi > 0) && il.gecmis && il.gecmis[0].sureler.length === 7, 'ilerleme/gerçek süre kaydı yok');
  await pop.close();
  // ödev
  await p.goto(kok + '/index.html#odevler/yeni/' + KOD); await bekle(400);
  await p.evaluate(() => { const ck = document.querySelector('.odev-form input[value="ck"]'); if (ck) ck.checked = true; });
  await p.click('[data-odevyap]'); await bekle(300);
  const link = await p.$eval('.odev-link textarea', t => t.value); ok(/ogrenci\.html\?k=3A-1111&o=/.test(link), 'ödev linki yok: ' + link);
  ok(await p.$('a[href^="https://wa.me/"]'), 'WhatsApp düğmesi yok');
  const t = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage(); t.on('pageerror', e => hatalar.push('ögr: ' + e.message));
  const q = link.split('ogrenci.html')[1];
  await t.goto(kok + '/ogrenci.html' + q); await t.evaluate(K => localStorage.setItem('ing.profil', JSON.stringify({ kod: K, ad: 'Ece', s: 3 })), KOD); await t.goto(kok + '/ogrenci.html' + q); await bekle(400);
  ok(await t.$$eval('.odev-kutu .gorev', l => l.length) === 3, 'öğrencide ödev görevleri yok');
  ok(await t.evaluate(() => /Çalışma kitabı\s*s\. \d+–\d+/.test(document.querySelector('.odev-kutu [data-g="ck"]').innerText)), 'çalışma kitabı sayfası öğrenciye gitmedi');
  await t.click('.odev-kutu [data-g="ck"]'); await bekle(250); ok(await t.$('.odev-kutu [data-g="ck"].tamam'), 'çalışma kitabı "yaptım" işlenmedi');
  await t.screenshot({ path: path.join(CIKTI, 'ogrenci-odev.png') });
  await t.click('.odev-kutu [data-g="kart"]'); await bekle(300);
  for (let i = 0; i < 12 && !(await t.$('.oyun-son')); i++) { await t.click('[data-b="1"]'); await bekle(80); }
  await t.click('#geri'); await bekle(300);
  ok(await t.$('.odev-kutu [data-g="kart"].tamam'), 'ödev görevi tamam görünmüyor');
  const rk = await t.evaluate(() => ORTAK.raporKodu(ORTAK.sonuclar()));
  await p.goto(kok + '/index.html#raporlar'); await bekle(300); await p.fill('#kodlar', rk); await p.click('[data-iceal]'); await bekle(1200);
  await p.goto(kok + '/index.html#odevler'); await bekle(400); await p.click('.odev-k summary'); await bekle(200);
  ok(await p.evaluate(() => [...document.querySelectorAll('.odev-k tbody tr')].some(tr => tr.innerText.includes('Ece') && tr.innerText.includes('✅'))), 'öğretmen ödev takibinde Ece görünmüyor');
  await p.screenshot({ path: path.join(CIKTI, 'odev-takip.png') });
  // online
  await p.goto(kok + '/index.html#online'); await bekle(400);
  ok(await p.$$eval('.online-k', l => l.length) === 8, 'online etkinlik sayısı');
  for (const e of ['gizem', 'yaris', 'goster', 'oyla', 'isaretle', 'farkli', 'oda']) {
    await p.evaluate(x => location.hash = 'online/1/' + x, e); await bekle(300);
    ok(await p.evaluate(() => document.querySelector('.on-sahne') && document.querySelector('.on-sahne').innerText.length >= 0 && document.querySelector('.on-sahne').children.length > 0), 'online ' + e + ' boş');
    await p.click('[data-goster]'); await p.click('[data-o="1"]'); await bekle(150);
  }
  await p.evaluate(() => location.hash = 'online/1/gizem'); await bekle(300); await p.click('[data-gk="4"]'); await p.screenshot({ path: path.join(CIKTI, 'online-gizem.png') });
  ok(!hatalar.length, 'sayfa hataları: ' + hatalar.join(' | '));
  await b.close(); console.log(`\n${gecti} geçti · ${kaldi} kaldı`); process.exit(kaldi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
