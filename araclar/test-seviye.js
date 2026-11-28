// Seviye Testi (CEFR yerleştirme) testi: node araclar/test-seviye.js [çıktı klasörü]
const path = require('path'), fs = require('fs');
const { chromium } = require('C:/Users/Asus/animasyon-kutuphanesi/open-peeps/node_modules/playwright-core');
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const kok = 'file:///' + path.join(__dirname, '..').replace(/\\/g, '/');
const CIKTI = process.argv[2] || path.join(__dirname, '..', 'test-cikti'); fs.mkdirSync(CIKTI, { recursive: true });
let gecti = 0, kaldi = 0; const ok = (k, m) => { if (k) gecti++; else { kaldi++; console.log('✗ ' + m); } };
const bekle = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch({ executablePath: EDGE });
  const p = await (await b.newContext({ viewport: { width: 1366, height: 900 } })).newPage();
  const hatalar = []; p.on('pageerror', e => hatalar.push(e.message));
  await p.goto(kok + '/index.html'); await p.evaluate(() => { localStorage.clear(); speechSynthesis.speak = () => { }; });
  // 1) puanlama mantığı
  const r = await p.evaluate(() => { const { TEST, hesapla, SEV } = SEVIYE, out = {};
    for (const [k, T] of Object.entries(TEST)) {
      const hepsi = v => { const d = { cevap: {}, rub: {} }; T.bol.forEach((x, i) => { if (x.rub) d.rub[i] = x.rub.olcut.map(() => v ? 3 : 0); else d.cevap[i] = x.s.map(s => v ? s.s[0] : s.s[1]); }); return hesapla(T, d); };
      out[k] = { iyi: SEV[hepsi(true).genel], kotu: SEV[hepsi(false).genel], aralik: T.aralik.map(i => SEV[i]),
        sorular: T.bol.filter(x => x.s).reduce((a, x) => a + x.s.length, 0), tekrar: T.bol.filter(x => x.s).flatMap(x => x.s).every(s => new Set(s.s).size === s.s.length) };
    }
    // kısmi: 11-14 testinde yalnız A1 ve A2 soruları doğru → A2
    const T = TEST.o, d = { cevap: {}, rub: {} }; T.bol.forEach((x, i) => { if (x.rub) d.rub[i] = [2, 2, 1, 2]; else d.cevap[i] = x.s.map(s => ['A1', 'A2'].includes(s.lv) ? s.s[0] : s.s[1]); });
    out.kismi = hesapla(T, d); out.kismi.genelAd = SEV[out.kismi.genel]; return out; });
  ok(r.k.iyi === 'A2' && r.k.kotu === 'Pre-A1', '7-10 yaş uçlar: ' + r.k.iyi + '/' + r.k.kotu);
  ok(r.o.iyi === 'B1' && r.o.kotu === 'Pre-A1', '11-14 yaş uçlar: ' + r.o.iyi + '/' + r.o.kotu);
  ok(r.b.iyi === 'B2' && r.b.kotu === 'Pre-A1', '15+ uçlar: ' + r.b.iyi + '/' + r.b.kotu);
  ok(r.k.tekrar && r.o.tekrar && r.b.tekrar, 'bir soruda aynı seçenek iki kez var');
  ok(r.kismi.bec.G === 2 && r.kismi.bec.V === 2 && r.kismi.genelAd === 'A2', 'kısmi doğru → A2 bekleniyordu: ' + JSON.stringify(r.kismi));
  console.log('soru sayıları', r.k.sorular, r.o.sorular, r.b.sorular);
  // 2) uçtan uca: 11-14 yaş
  await p.goto(kok + '/index.html#seviye'); await bekle(300);
  ok(await p.evaluate(() => [...document.querySelectorAll('#menu a')].some(a => a.textContent === 'Seviye Testi')), 'menüde Seviye Testi yok');
  await p.fill('#sv-form [name=ad]', 'Deniz Kaya'); await p.fill('#sv-form [name=yas]', '12'); await p.dispatchEvent('#sv-form [name=yas]', 'input');
  ok(await p.evaluate(() => document.querySelector('#sv-form [name=bant]:checked').value === 'o'), 'yaş 12 → 11-14 testi seçilmedi');
  await p.screenshot({ path: path.join(CIKTI, 'seviye-baslangic.png') });
  await p.click('#sv-form .btn.ana'); await bekle(300);
  // doğru cevabı ver (A1-A2 doğru, B1 yanlış)
  for (let n = 0; n < 60; n++) {
    if (await p.$('.sv-rubrik')) {
      await p.screenshot({ path: path.join(CIKTI, 'seviye-rubrik.png') });
      for (let j = 0; j < 4; j++) await p.click(`.sv-puan[data-o="${j}"][data-p="2"]`);
      await p.click('[data-ileri]'); await bekle(150); if (!(await p.$('#sv-test'))) break; continue; }
    if (!(await p.$('.sv-soru'))) break;
    if (n === 1) await p.screenshot({ path: path.join(CIKTI, 'seviye-soru.png') });
    const cevap = await p.evaluate(() => { const T = SEVIYE.TEST.o, ad = document.querySelector('.sv-adimlar .aktif').textContent, b = T.bol.findIndex(x => ad.includes({ V: 'Kelime', G: 'Dil bilgisi', R: 'Okuma', L: 'Dinleme' }[x.b] || '§'));
      const i = +document.querySelector('.sv-yon small').textContent.split('/')[0] - 1, s = T.bol[b].s[i]; return ['A1', 'A2'].includes(s.lv) ? s.s[0] : s.s[1]; });
    await p.click(`.sv-secenek [data-c="${cevap.replace(/"/g, '\\"')}"]`); await bekle(60);
  }
  await bekle(300);
  ok(/seviye\/rapor\//.test(await p.evaluate(() => location.hash)), 'rapora geçmedi');
  const rap = await p.evaluate(() => document.querySelector('.sv-genel').innerText);
  ok(/A2/.test(rap), 'genel seviye A2 değil: ' + rap);
  ok(await p.evaluate(() => document.querySelectorAll('.sv-bar').length === 6), 'altı beceri çubuğu yok');
  ok(await p.evaluate(() => /Önerilen program/.test(document.body.innerText) && /12 haftalık/.test(document.body.innerText)), 'program önerisi yok');
  await p.screenshot({ path: path.join(CIKTI, 'seviye-rapor.png'), fullPage: true });
  // 3) yeniden test → gelişim
  await p.evaluate(() => { const l = JSON.parse(localStorage.getItem('ing.seviye')); const x = JSON.parse(JSON.stringify(l[0])); x.id = 'eski'; x.tarih -= 90 * 864e5; x.sonuc.genel = 1; x.sonuc.bec.S = 1; l.push(x); localStorage.setItem('ing.seviye', JSON.stringify(l)); });
  await p.goto(kok + '/index.html#seviye'); await bekle(300);
  ok(await p.evaluate(() => /A1 → A2/.test(document.querySelector('.sv-liste').innerText)), 'gelişim sütunu yok');
  await p.click('.sv-liste a'); await bekle(300);
  ok(await p.evaluate(() => /Önceki test: A1/.test(document.body.innerText) && !!document.querySelector('.sv-bar .artti')), 'raporda önceki test karşılaştırması yok');
  // 4) telefon genişliği taşma
  await p.setViewportSize({ width: 390, height: 844 }); await bekle(200);
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= 392), 'telefonda yatay taşma');
  await p.screenshot({ path: path.join(CIKTI, 'seviye-rapor-telefon.png'), fullPage: true });
  ok(!hatalar.length, 'sayfa hataları: ' + hatalar.join(' | '));
  await b.close(); console.log(`\n${gecti} geçti · ${kaldi} kaldı`); process.exit(kaldi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
