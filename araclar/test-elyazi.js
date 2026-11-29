// El yazısı okuma testi (yapay zekâ sahte yanıtla): node araclar/test-elyazi.js [çıktı klasörü]
const path = require('path'), fs = require('fs');
const { chromium } = require('C:/Users/Asus/animasyon-kutuphanesi/open-peeps/node_modules/playwright-core');
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const kok = 'file:///' + path.join(__dirname, '..').replace(/\\/g, '/');
const CIKTI = process.argv[2] || path.join(__dirname, '..', 'test-cikti'); fs.mkdirSync(CIKTI, { recursive: true });
let gecti = 0, kaldi = 0; const ok = (k, m) => { if (k) gecti++; else { kaldi++; console.log('✗ ' + m); } };
const bekle = ms => new Promise(r => setTimeout(r, ms));
// model piksel konumu veriyor (y=180 gibi): uygulama yüzdeye çevirmeli
const CEVAP = '[y=120] Last weekend I goed to my {{grandmother|grandmothers}}\n[y=180] [[?]] ~~eat~~ ate kebap and drinked ayran.\n[y=240] My cousin and me playd footbal in the {{garden}}.\n[y=300] It was very {{wonderfull|wonderful}} day!\n[y=360] On sunday I studyed english for the exam.\n%%NOTE: Okunaklı; iki kelime bulanık.';
const sse = t => ['message_start', 'content_block_start', ...t.match(/[\s\S]{1,25}/g), 'content_block_stop', 'message_delta', 'message_stop'].map(x => {
  const d = x === 'message_start' ? { type: x, message: { id: 'm', type: 'message', role: 'assistant', model: 'claude-opus-5-5', content: [], stop_reason: null, usage: { input_tokens: 1, output_tokens: 0 } } }
    : x === 'content_block_start' ? { type: x, index: 0, content_block: { type: 'text', text: '' } } : x === 'content_block_stop' ? { type: x, index: 0 }
    : x === 'message_delta' ? { type: x, delta: { stop_reason: 'end_turn' }, usage: { output_tokens: 9 } } : x === 'message_stop' ? { type: x } : { type: 'content_block_delta', index: 0, delta: { type: 'text_delta', text: x } };
  return `event: ${d.type}\ndata: ${JSON.stringify(d)}\n\n`; }).join('');
(async () => {
  const b = await chromium.launch({ executablePath: EDGE }), ctx = await b.newContext({ viewport: { width: 1400, height: 1000 } }), p = await ctx.newPage();
  const hatalar = []; p.on('pageerror', e => hatalar.push(e.message)); let istek = null;
  await ctx.route('https://api.anthropic.com/**', async r => { istek = JSON.parse(r.request().postData()); await r.fulfill({ status: 200, headers: { 'content-type': 'text/event-stream', 'access-control-allow-origin': '*' }, body: sse(CEVAP) }); });
  await p.goto(kok + '/index.html');
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem('ing.ayar', JSON.stringify({ sinif: 6 })); localStorage.setItem('ing.yz', JSON.stringify({ sag: 'claude', anahtar: 'sk-ant-test' })); indexedDB.deleteDatabase('ing-elyazi'); });
  await p.reload(); await bekle(300); await p.evaluate(() => { window.print = () => { window._bas = document.getElementById('baski').innerHTML; }; window.alert = () => {}; });
  await p.goto(kok + '/index.html#elyazi'); await bekle(300);
  ok((await p.$$eval('#menu a', l => l.map(a => a.getAttribute('href')))).includes('#elyazi'), 'menüde El Yazısı yok');
  ok(await p.$eval('[data-oku]', x => x.disabled), 'fotoğrafsız Oku açık');
  await p.setInputFiles('[data-dosya]', path.join(__dirname, 'ornek', 'ogrenci-kagidi.png')); await bekle(800);
  ok(!!(await p.$('#ey-kagit img')) && await p.$eval('.ey-ortu', x => !x.hidden), 'fotoğraf / ad şeridi görünmüyor');
  await p.fill('[data-ogr]', 'Elif'); await p.dispatchEvent('[data-ogr]', 'input'); await p.fill('[data-gorev]', 'Write about your last weekend.'); await p.dispatchEvent('[data-gorev]', 'input');
  await p.click('[data-oku]'); await p.waitForSelector('.ey-say', { timeout: 30000 }).catch(() => {});
  const blok = istek && istek.messages[0].content;
  ok(Array.isArray(blok) && blok[0].type === 'image' && blok[0].source.media_type === 'image/jpeg' && blok[0].source.data.length > 1000 && /last weekend/i.test(blok[1].text), 'istekte resim/görev yok');
  ok(istek && /EXACTLY as the student wrote/.test(istek.system) && /\[\[\?\]\]/.test(istek.system), 'el yazısı sistem istemi gönderilmedi');
  ok(await p.evaluate(b64 => new Promise(r => { const i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d'); x.drawImage(i, 0, 0); const d = x.getImageData(i.width / 2, 5, 1, 1).data; r(d[0] < 30 && d[1] < 30 && d[2] < 30); }; i.src = 'data:image/jpeg;base64,' + b64; }), blok[0].source.data), 'ad şeridi karartılmadı');
  const say = await p.$eval('.ey-say', x => x.textContent);
  ok(/3 tahmin/.test(say) && /1 okuyamadım/.test(say), 'sayaç: ' + say);
  ok(await p.$$eval('.ey-satir', l => l.length) === 5 && await p.$$eval('.ey-c', l => l.length) === 1, 'satır / üstü çizili sayısı');
  ok(await p.evaluate(() => ELYAZI.cozumle('[y=150] a\n[y=600] b', [1000]).satirlar.map(l => l.y).join(',') === '15,60' && ELYAZI.cozumle('[y=20] a\n[y=40%] b').satirlar.map(l => l.y).join(',') === '20,40'), 'konum çevirme');
  await p.screenshot({ path: path.join(CIKTI, 'ey-okuma.png') });
  // okuyamadım → öğretmen yazar → Enter → sıradaki işaretli kelimeye geçer
  await p.click('.ey-x'); await bekle(150); await p.keyboard.type('We'); await p.keyboard.press('Enter'); await bekle(200);
  const s2 = await p.$eval('.ey-say', x => x.textContent);
  ok(/1 düzeltildi/.test(s2) && /0 okuyamadım/.test(s2), 'düzeltme sayılmadı: ' + s2);
  ok(!!(await p.$('.ey-giris')), 'Enter sonrası sıradaki işaretli kelimeye geçmedi');
  await p.keyboard.press('Enter'); await bekle(200); // tahmini olduğu gibi onayla
  ok(/2 düzeltildi/.test(await p.$eval('.ey-say', x => x.textContent)), 'tahmin onaylanmadı');
  ok(await p.evaluate(() => [...document.querySelectorAll('.ey-satir')][1].innerText.includes('We')), 'düzeltilen kelime satırda yok');
  await p.click('[data-satir="3"]'); await bekle(600);
  ok(await p.evaluate(() => { const c = document.querySelector('.ey-cizgi'); return !c.hidden && parseFloat(c.style.top) > 0; }), 'satır çizgisi gösterilmedi');
  await p.click('[data-kalem]'); await bekle(100); const kb = await p.$eval('#ey-cizim', c => { const r = c.getBoundingClientRect(); return [r.left, r.top]; });
  await p.mouse.move(kb[0] + 60, kb[1] + 200); await p.mouse.down(); await p.mouse.move(kb[0] + 160, kb[1] + 210, { steps: 6 }); await p.mouse.up();
  ok(await p.evaluate(() => { const c = document.getElementById('ey-cizim'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let i = 0; i < d.length; i += 4) if (d[i] > 180 && d[i + 1] < 40 && d[i + 3] > 0) return true; return false; }), 'kırmızı kalem çizmedi');
  await p.screenshot({ path: path.join(CIKTI, 'ey-duzeltme.png') });
  await p.click('[data-bas]'); await bekle(800);
  ok(await p.evaluate(() => /ey-bas-resim/.test(window._bas) && /data:image\/jpeg/.test(window._bas) && /öğretmen düzeltti/.test(window._bas)), 'baskı');
  await p.click('[data-kaydet]'); await bekle(800);
  ok(/Elif/.test(await p.textContent('#ey-liste')), 'kayıt listede yok');
  await p.reload(); await bekle(400); await p.evaluate(() => { window.alert = () => {}; });
  await p.goto(kok + '/index.html#elyazi'); await bekle(800); await p.click('[data-ac]'); await bekle(500);
  ok(/2 düzeltildi/.test(await p.$eval('.ey-say', x => x.textContent).catch(() => '')) && !!(await p.$('#ey-kagit img')), 'kayıt geri açılmadı: ' + (await p.evaluate(() => document.querySelector('.sayfa').innerText.slice(0, 600))));
  ok(hatalar.length === 0, 'sayfa hataları: ' + hatalar.join(' | '));
  console.log(`test-elyazi: ${gecti} geçti, ${kaldi} kaldı`); await b.close(); process.exit(kaldi ? 1 : 0);
})();
