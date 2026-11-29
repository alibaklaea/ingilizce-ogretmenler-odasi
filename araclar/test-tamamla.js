// "Kısmen" maddelerini tamamlayan modüllerin testi: node araclar/test-tamamla.js [çıktı klasörü]
// Atölye, Ses ve Video (sahte mikrofonla kayıt), Kaynak Kütüphanesi, Beceri Haritası, Uzman Onayı, yeni sınavlar, LGS denemesi, ELP öz değerlendirme.
const path = require('path'), fs = require('fs');
const { chromium } = require('C:/Users/Asus/animasyon-kutuphanesi/open-peeps/node_modules/playwright-core');
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const kok = 'file:///' + path.join(__dirname, '..').replace(/\\/g, '/');
const CIKTI = process.argv[2] || path.join(__dirname, '..', 'test-cikti'); fs.mkdirSync(CIKTI, { recursive: true });
let gecti = 0, kaldi = 0; const ok = (k, m) => { if (k) gecti++; else { kaldi++; console.log('✗ ' + m); } };
const bekle = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch({ executablePath: EDGE, args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--autoplay-policy=no-user-gesture-required'] });
  const ctx = await b.newContext({ viewport: { width: 1400, height: 900 }, permissions: ['microphone'] }), p = await ctx.newPage();
  const hatalar = []; p.on('pageerror', e => hatalar.push(e.message));
  await p.goto(kok + '/index.html');
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem('ing.ayar', JSON.stringify({ sinif: 3 })); indexedDB.deleteDatabase('ing-ses'); indexedDB.deleteDatabase('ing-dosya'); });
  await p.reload(); await bekle(400);
  await p.addInitScript(() => { window.print = () => { window._bas = document.getElementById('baski').innerHTML; }; window.alert = () => {}; });
  await p.evaluate(() => { window.print = () => { window._bas = document.getElementById('baski').innerHTML; }; window.alert = () => {}; });

  // 1) menü
  const menu = await p.$$eval('#menu a', l => l.map(a => a.getAttribute('href')));
  ok(['#atolye', '#kutuphane', '#medya', '#beceri', '#onay', '#kaynaklar'].every(h => menu.includes(h)), 'menüde yeni sayfalar yok');

  // 2) atölye: bulmaca
  await p.goto(kok + '/index.html#atolye'); await bekle(400);
  const bul = await p.evaluate(() => { let enAz = 99, hataVar = false; for (let s = 2; s <= 8; s++) for (let u = 0; u < O_say(s); u++) { const r = ATOLYE.bulmacaKur(ORTAK.unite(s, u).kelimeler, s * 100 + u); if (!r) continue; enAz = Math.min(enAz, r.yer.length);
      r.yer.forEach(pp => { for (let i = 0; i < pp.w.length; i++) if (r.izgara[pp.y + (pp.d ? i : 0)][pp.x + (pp.d ? 0 : i)] !== pp.w[i]) hataVar = true; }); } return { enAz, hataVar };
    function O_say(s) { return ORTAK.uniteSayisi(s); } });
  ok(!bul.hataVar, 'bulmaca ızgarası kelimelerle uyuşmuyor'); ok(bul.enAz >= 5, 'bir ünitede bulmacaya 4\'ten az kelime yerleşti: ' + bul.enAz);
  ok(await p.$$eval('#at-kagit .a4', l => l.length) === 2 && !!(await p.$('#at-kagit .at-bulmaca sup')), 'bulmaca öğrenci + cevap sayfası');
  await p.screenshot({ path: path.join(CIKTI, 'at-bulmaca.png') });
  // düzenleme + yazdırma (cevap sayfası dahil / hariç)
  await p.evaluate(() => { const h = document.querySelector('#at-kagit h3'); h.textContent = 'Solve the puzzle with your partner.'; h.closest('#at-kagit').dispatchEvent(new Event('input')); });
  await p.click('[data-bas="hepsi"]'); await bekle(200);
  ok(await p.evaluate(() => /Solve the puzzle with your partner/.test(window._bas) && /cevap/.test(window._bas)), 'düzenleme baskıya geçmedi');
  await p.click('[data-bas="ogr"]'); await bekle(200);
  ok(await p.evaluate(() => !/class="a4 tam cevap/.test(window._bas)), 'yalnız öğrenci baskısında cevap sayfası var');
  // XSS temizliği
  ok(await p.evaluate(() => { const t = ATOLYE.temizle('<p onclick="x()">a</p><script>alert(1)</script><a href="javascript:alert(1)">b</a>'); return !/onclick|script|javascript/.test(t) && /<p>a<\/p>/.test(t); }), 'temizle() güvensiz');
  // çizgi hikâye
  await p.click('[data-tur="hikaye"]'); await bekle(300);
  ok(await p.$$eval('#at-kagit .a4:first-child .at-kare', l => l.length) >= 2 && await p.$$eval('#at-kagit .a4:first-child .at-balon.yaz', l => l.length) >= 2, 'çizgi hikâye: boş cevap balonları');
  await p.screenshot({ path: path.join(CIKTI, 'at-hikaye.png') });
  // grafik
  await p.click('[data-tur="grafik"]'); await bekle(300);
  const gr = await p.evaluate(() => { const v = ATOLYE.grafikVeri(ORTAK.unite(3, 0), 7), s = ATOLYE.grafikSorular(v, 7); const sir = v.slice().sort((a, b) => b.n - a.n), top = v.reduce((a, d) => a + d.n, 0);
    return { tek: new Set(v.map(d => d.n)).size === v.length, s1: s[0].l['ABCD'.indexOf(s[0].c)] === sir[0].k.en, s3: s[2].l['ABCD'.indexOf(s[2].c)] === String(top), dort: s.every(q => q.l.length === 4 && new Set(q.l).size === 4) }; });
  ok(gr.tek && gr.s1 && gr.s3 && gr.dort, 'grafik soruları yanlış: ' + JSON.stringify(gr));
  ok(!!(await p.$('#at-kagit svg.at-grafik')), 'grafik çizilmedi');
  await p.check('[data-disleksi]'); await bekle(100);
  ok(await p.$eval('#at-kagit', x => x.classList.contains('disleksi')), 'disleksi dostu sınıfı');
  await p.screenshot({ path: path.join(CIKTI, 'at-grafik.png') });
  await p.click('[data-kaydet]'); await bekle(200);
  ok(await p.evaluate(() => JSON.parse(localStorage.getItem('ing.arsiv') || '[]').some(x => x.html && /at-grafik/.test(x.html))), 'atölye arşive kaydedilmedi');

  // 3) ses ve video: sahte mikrofonla kayıt → O.soyle kaydı çalar
  await p.goto(kok + '/index.html#medya'); await bekle(500);
  const ilkMetin = await p.$eval('.md-tablo tr td', x => x.textContent.split('\n').pop().trim());
  await p.click('[data-kayit="0"]'); await bekle(1500); await p.click('[data-kayit="0"]'); await bekle(800);
  ok(await p.evaluate(() => /1\/\d+ kayıtlı/.test(document.querySelector('.kart-kutu h2 small').textContent)), 'kayıt sayılmadı');
  const caldi = await p.evaluate(m => new Promise(r => { const pl = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { r(true); return pl.call(this); };
    speechSynthesis.cancel(); const sat = document.querySelector('.md-tablo tr td').innerText.split('\n').pop().trim(); ORTAK.soyle(sat); setTimeout(() => r(false), 2500); }), ilkMetin);
  ok(caldi, 'kayıt varken O.soyle kaydı çalmadı');
  ok(await p.evaluate(() => MEDYA.ytKimlik('https://www.youtube.com/watch?v=dQw4w9WgXcQ') === 'dQw4w9WgXcQ' && MEDYA.ytKimlik('https://youtu.be/dQw4w9WgXcQ?t=3') === 'dQw4w9WgXcQ' && !MEDYA.ytKimlik('https://example.com')), 'YouTube kimliği');
  await p.fill('[data-vekle] [name=ad]', 'Greetings song'); await p.fill('[data-vekle] [name=url]', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ'); await p.click('[data-vekle] button'); await bekle(300);
  await p.click('[data-oynat="0"]'); await bekle(300);
  ok(await p.$eval('.md-video iframe', x => x.src.startsWith('https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ')), 'video gizlilik modunda gömülmedi');
  await p.click('.md-video [data-k=x]');
  await p.screenshot({ path: path.join(CIKTI, 'md-ses.png') });

  // 4) kütüphane
  await p.goto(kok + '/index.html#kutuphane'); await bekle(300);
  ok(await p.$$eval('.kt-kart', l => l.length) >= 20, 'seçilmiş kaynaklar');
  await p.fill('[data-ara]', 'disleksi'); await bekle(600);
  ok(await p.$$eval('.kt-kart', l => l.length) === 1, 'arama süzmüyor');
  await p.fill('[data-ara]', ''); await bekle(600);
  await p.fill('[data-kekle2] [name=ad]', 'Movers kartlarım'); await p.setInputFiles('[data-kekle2] [name=dosya]', { name: 'kart.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4 test') });
  await p.fill('[data-kekle2] [name=etiket]', 'Movers, konuşma'); await p.click('[data-kekle2] button.ana'); await bekle(500);
  ok(/Movers kartlarım/.test(await p.textContent('.sayfa')), 'kendi dosyası eklenmedi');
  await p.screenshot({ path: path.join(CIKTI, 'kt-kutuphane.png') });

  // 5) beceri haritası
  await p.goto(kok + '/index.html#beceri'); await bekle(300);
  const bh = await p.evaluate(() => { const h = KALITE.harita(3), K = KITAP[3]; let say = 0; Object.values(K.dersler).forEach(d => d.bec.forEach(b => { if (['L', 'S', 'R', 'W', 'V', 'G', 'Pr', 'ST', 'SG'].includes(b)) say++; }));
    return { top: Object.values(h.top).reduce((a, n) => a + n, 0), say, satir: document.querySelectorAll('.bh-tablo tbody tr').length }; });
  ok(bh.top === bh.say && bh.satir >= 5, 'beceri haritası sayımı: ' + JSON.stringify(bh));
  ok(/Aracılık/.test(await p.textContent('.bh-cando')) && /Çevrimiçi/.test(await p.textContent('.bh-cando')), 'CEFR 2020 ölçekleri yok');
  await p.screenshot({ path: path.join(CIKTI, 'bh-harita.png') });

  // 6) uzman onayı → ünite rozeti, seviye etiketi
  await p.goto(kok + '/index.html#onay'); await bekle(300);
  await p.evaluate(() => { document.querySelector('[data-onay="unite.3.0"]').closest('details').open = true; document.querySelector('[data-onay="unite.3.0"]').click(); }); await bekle(300);
  ok(/1\/\d+/.test(await p.textContent('.on-ilerleme + p')), 'onay ilerlemesi');
  await p.screenshot({ path: path.join(CIKTI, 'on-onay.png') });
  await p.goto(kok + '/index.html#unite/0'); await bekle(300);
  ok(/Uzman onaylı/.test(await p.textContent('h1')), 'ünite sayfasında onay rozeti yok');
  await p.evaluate(() => { const o = JSON.parse(localStorage.getItem('ing.onay')); ['seviye.k', 'seviye.o', 'seviye.b'].forEach(k => o[k] = { d: 'onay' }); localStorage.setItem('ing.onay', JSON.stringify(o)); });
  await p.goto(kok + '/index.html#seviye'); await bekle(300);
  ok(!/deneme sürümü/.test(await p.textContent('.sayfa-bas')) && /Uzman onaylı/.test(await p.textContent('.sayfa-bas')), 'seviye testi etiketi değişmedi');

  // 7) sınav merkezi: yeni sınavlar + LGS + artikel
  await p.goto(kok + '/index.html#sinavmerkezi'); await bekle(300);
  ok(!/sırada: yapı bilgisi/.test(await p.textContent('.sayfa')), 'hâlâ yapısız sınav var');
  await p.goto(kok + '/index.html#sinavmerkezi/cae'); await bekle(300);
  ok(/56/.test(await p.textContent('.kart-kutu table')) && !!(await p.$('.sm-strateji')), 'C1 yapı/strateji');
  const lgs = await p.evaluate(() => { const r = SINAVM.GOREV.lgs.uret(97); const d = document.createElement('div'); d.innerHTML = r.ogr; return { n: d.querySelectorAll('.sm-lgs > li').length, cev: (r.cev.match(/<b>[ABCD]<\/b>/g) || []).length, grafik: !!d.querySelector('svg') }; });
  ok(lgs.n === 10 && lgs.cev === 10 && lgs.grafik, 'LGS denemesi: ' + JSON.stringify(lgs));
  ok(await p.evaluate(() => { for (let t = 1; t < 30; t++) { const s = SINAVM.GOREV.lgs.uret(t); const d = document.createElement('div'); d.innerHTML = s.ogr; if (d.querySelectorAll('.sm-lgs > li').length !== 10) return false; } return true; }), 'LGS bazı tohumlarda 10 soru değil');
  ok(await p.evaluate(() => { const all = Array.from({ length: 40 }, (_, t) => SINAVM.GOREV.tik.uret(t).ogr + SINAVM.GOREV.fark.uret(t).cev).join(' '); return !/\ba (apple|egg|umbrella|insect|island|ocean|engineer|uncle|aunt)\b/.test(all) && !/This is a (jeans|eyes|glasses|shoes)/.test(all); }), 'artikel / çoğul hatası');
  await p.goto(kok + '/index.html#sinavmerkezi/lgs'); await bekle(300);
  await p.click('[data-gb="lgs"]'); await bekle(300);
  ok(await p.evaluate(() => /sm-optik/.test(window._bas) && /cevap anahtarı/.test(window._bas)), 'LGS kâğıdı / optik / anahtar');
  await p.goto(kok + '/index.html#sinavmerkezi/ib'); await bekle(300);
  await p.click('[data-gb="awl"]'); await bekle(300);
  ok(await p.evaluate(() => (window._bas.match(/<tr><td><b>/g) || []).length === 60), 'AWL 60 kelime değil');

  // 8) portföy: ELP öz değerlendirme
  await p.evaluate(() => localStorage.setItem('ing.portfoy', JSON.stringify([{ id: 'p1', ad: 'Ada', yas: 9, bec: { S: 0, L: 1, R: 1 }, dersler: [] }])));
  await p.goto(kok + '/index.html#portfoy/ogr/p1'); await bekle(300); await p.click('[data-elp]'); await bekle(300);
  ok(await p.evaluate(() => /😀 Yapabilirim/.test(window._bas) && /Aracılık/.test(window._bas) && (window._bas.match(/<h3>/g) || []).length === 2), 'ELP öz değerlendirme');

  ok(hatalar.length === 0, 'sayfa hataları: ' + hatalar.join(' | '));
  console.log(`test-tamamla: ${gecti} geçti, ${kaldi} kaldı`); await b.close(); process.exit(kaldi ? 1 : 0);
})();
