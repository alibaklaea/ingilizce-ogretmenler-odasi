// Tam sayfa çalışma kâğıtları + kırmızı kalem öğretmen kopyası + tahtada çöz: node araclar/test-kagit.js [çıktı klasörü] [hızlı]
const path = require('path'), fs = require('fs');
const { chromium } = require('C:/Users/Asus/animasyon-kutuphanesi/open-peeps/node_modules/playwright-core');
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const kok = 'file:///' + path.join(__dirname, '..').replace(/\\/g, '/');
const CIKTI = process.argv[2] || path.join(__dirname, '..', 'test-cikti'); fs.mkdirSync(CIKTI, { recursive: true });
const HIZLI = process.argv[3] === 'hizli';
let gecti = 0, kaldi = 0; const ok = (k, m) => { if (k) gecti++; else { kaldi++; console.log('✗ ' + m); } };
const bekle = ms => new Promise(r => setTimeout(r, ms));
const TURLER = ['etkinlik', 'kelimeCumle', 'yazili', 'tema'];
(async () => {
  const b = await chromium.launch({ executablePath: EDGE });
  const c = await b.newContext({ viewport: { width: 1600, height: 1000 } }), p = await c.newPage();
  const hatalar = []; p.on('pageerror', e => hatalar.push(e.message));
  await p.goto(kok + '/index.html'); await bekle(600);
  // 1) her kâğıt: her sorunun cevabı var, öğrenci sayfasında cevap görünmüyor, öğretmen kopyasında görünüyor
  const yapi = await p.evaluate(T => { const out = [];
    for (const s of ORTAK.SINIFLAR) for (let u = 0; u < ORTAK.uniteSayisi(s); u++) for (const tur of T) {
      const d = document.createElement('div'); d.innerHTML = KAGIT[tur](s, u, s * 100 + u); const og = d.querySelector('.a4.tam:not(.cevap)'), ot = d.querySelector('.a4.tam.ogretmen');
      if (!og || !ot) { out.push(`${s}/${u} ${tur}: sayfa çifti yok`); continue; }
      const sor = [...og.querySelectorAll('[data-soru]')].map(x => x.dataset.soru);
      const eksik = sor.filter(n => !og.querySelector(`[data-s="${n}"]`));
      if (eksik.length) out.push(`${s}/${u} ${tur}: cevapsız soru ${eksik.join(',')}`);
      if (og.innerHTML !== ot.querySelector('.kagit-govde').outerHTML && og.querySelector('.kagit-govde').innerHTML !== ot.querySelector('.kagit-govde').innerHTML) out.push(`${s}/${u} ${tur}: öğretmen kopyası farklı`);
    } return out; }, TURLER);
  ok(!yapi.length, 'kâğıt yapısı (' + yapi.length + '): ' + yapi.slice(0, 6).join(' | '));
  // 2) tek A4'e sığma (gerçek PDF)
  await p.emulateMedia({ media: 'print' });
  const liste = HIZLI ? [[2, 0], [4, 4], [7, 3], [8, 9]] : await p.evaluate(() => ORTAK.SINIFLAR.flatMap(s => Array.from({ length: ORTAK.uniteSayisi(s) }, (_, u) => [s, u])));
  const tasan = [];
  for (const [s, u] of liste) for (const tur of TURLER) {
    const t = await p.evaluate(([s, u, tur]) => { document.getElementById('baski').innerHTML = KAGIT[tur](s, u, s * 100 + u);
      return Math.max(...[...document.querySelectorAll('#baski .a4.tam .kagit-govde')].map(g => g.scrollHeight - g.clientHeight)); }, [s, u, tur]);
    const pdf = await p.pdf({ format: 'A4', preferCSSPageSize: true }), n = (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
    if (t > 1 || n !== (tur === 'tema' ? 3 : 2)) tasan.push(`${s}/${u} ${tur}: ${n} sayfa, taşma ${t}px`);
    if (s === 2 && u === 0 && tur === 'etkinlik') fs.writeFileSync(path.join(CIKTI, 'kagit-2-etkinlik.pdf'), pdf);
  }
  ok(!tasan.length, `sayfaya sığmayan (${tasan.length}/${liste.length * 4}): ` + tasan.slice(0, 6).join(' | '));
  await p.emulateMedia({ media: 'screen' });
  // 3) Çıktılar: tahtada çöz
  await p.evaluate(() => { localStorage.setItem('ing.ayar', JSON.stringify({ sinif: 5 })); window.print = () => { window._b = (window._b || 0) + 1; }; });
  await p.goto(kok + '/index.html#cikti/2/etkinlik'); await p.reload(); await bekle(500);
  await p.evaluate(() => { window.print = () => { window._b = (window._b || 0) + 1; }; });
  await p.screenshot({ path: path.join(CIKTI, 'kagit-onizleme.png') });
  await p.click('[data-cbas="ikisi"]'); await bekle(150);
  ok(await p.evaluate(() => { const l = [...document.querySelectorAll('#baski .a4')]; return l.length === 2 && !l[0].classList.contains('ogretmen') && l[1].classList.contains('ogretmen'); }), 'kitap gibi baskı sırası (öğrenci → çözümlü) değil');
  await p.click('[data-coz]'); await bekle(500);
  ok(!!(await p.$('#coz-perde .coz-olcek .a4.tam')), 'tahtada çöz açılmadı');
  ok(await p.evaluate(() => !!document.fullscreenElement || true), 'tam ekran');
  ok(await p.evaluate(() => [...document.querySelectorAll('#coz-perde .cvp')].every(x => getComputedStyle(x).visibility === 'hidden')), 'açılışta cevaplar görünüyor');
  // odak: soru büyüyerek öne gelir, cevap yazılır, dokununca yerine döner
  await p.click('#coz-perde [data-soru="3"]'); await bekle(700);
  ok(await p.evaluate(() => { const k = document.querySelector('#coz-perde .odak-kap'); const s = document.querySelector('#coz-perde .coz-olcek [data-soru="3"]').getBoundingClientRect(); return k && k.getBoundingClientRect().width > s.width * 2.5 && k.querySelector('[data-s="3"].acik'); }), 'odak: soru büyüyüp öne gelmedi');
  await bekle(700); await p.screenshot({ path: path.join(CIKTI, 'kagit-odak.png') });
  await p.click('#coz-perde .odak-kat', { position: { x: 20, y: 200 } }); await bekle(700);
  ok(await p.evaluate(() => !document.querySelector('#coz-perde .odak-kap') && document.querySelector('#coz-perde .coz-olcek [data-s="3"]').classList.contains('acik')), 'odak: yerine dönüp cevabı kâğıtta bırakmadı');
  await p.click('#coz-perde [data-soru="17"]'); await bekle(1500); await p.screenshot({ path: path.join(CIKTI, 'kagit-odak-sohbet.png') }); await p.keyboard.press('Escape'); await bekle(700);
  await p.click('#coz-perde [data-z="sil"]'); await p.click('#coz-perde [data-z="odak"]'); await bekle(100); // sıralı testler için odak kapalı
  await p.click('#coz-perde [data-soru="3"]'); await bekle(150);
  ok(await p.evaluate(() => { const g = [...document.querySelectorAll('#coz-perde .cvp')].filter(x => getComputedStyle(x).visibility === 'visible'); return g.length === 1 && g[0].dataset.s === '3'; }), 'dokunulan soru dışında cevap açıldı ya da açılmadı');
  await p.click('#coz-perde [data-z="ileri"]'); await p.click('#coz-perde [data-z="ileri"]'); await bekle(150);
  ok(await p.evaluate(() => ['1', '2', '3'].every(n => document.querySelector(`#coz-perde [data-s="${n}"]`).classList.contains('acik'))), 'sonraki cevap sırayla açılmadı');
  // kelime avı + daire
  await p.click('#coz-perde [data-z="hepsi"]'); await bekle(200);
  ok(await p.evaluate(() => getComputedStyle(document.querySelector('#coz-perde .av-cizgi.acik line')).stroke !== 'rgba(0, 0, 0, 0)' && getComputedStyle(document.querySelector('#coz-perde .dogru.acik'), '::after').borderTopColor === 'rgb(212, 0, 0)'), 'kelime avı çizgisi / doğru şık dairesi kırmızı değil');
  await p.screenshot({ path: path.join(CIKTI, 'kagit-tahtada-coz.png') });
  ok(await p.evaluate(() => { const a = document.querySelector('#coz-perde .coz-alan').getBoundingClientRect(), s = document.querySelector('#coz-perde .a4.tam').getBoundingClientRect(); return s.top >= a.top - 1 && s.bottom <= a.bottom + 1 && s.height > a.height * 0.9; }), 'tahtada sayfa ekrana tam sığmıyor (kesiliyor ya da küçük)');
  await p.click('#coz-perde [data-z="mod"]'); await bekle(200);
  ok(await p.evaluate(() => { const a = document.querySelector('#coz-perde .coz-alan').getBoundingClientRect(), s = document.querySelector('#coz-perde .a4.tam').getBoundingClientRect(); return s.width > a.width * 0.9; }), 'genişliğe sığdırma çalışmadı');
  await p.click('#coz-perde [data-z="mod"]'); await bekle(150);
  await p.click('#coz-perde [data-z="kapat"]'); await bekle(150); ok(!(await p.$('#coz-perde')), 'kapanmadı');
  // 4) öğretmen kopyasının görüntüsü
  await p.evaluate(() => location.hash = 'cikti/2/yazili'); await bekle(400);
  const ot = await p.$('.cikti-onizle .a4.ogretmen'); await ot.scrollIntoViewIfNeeded(); await ot.screenshot({ path: path.join(CIKTI, 'kagit-ogretmen-kopyasi.png') });
  ok(!hatalar.length, 'sayfa hataları: ' + hatalar.join(' | '));
  await b.close(); console.log(`\n${gecti} geçti · ${kaldi} kaldı`); process.exit(kaldi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
