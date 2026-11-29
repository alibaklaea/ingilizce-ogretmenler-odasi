// YZ asistanı + portföy + özel ders + sınav merkezi testi: node araclar/test-yz.js [çıktı klasörü]
// Yapay zekâ servisleri sahte yanıtla (page.route) denenir; gerçek anahtar harcanmaz. Claude SDK'sı jsdelivr'den yüklendiği için internet gerekir.
const path = require('path'), fs = require('fs');
const { chromium } = require('C:/Users/Asus/animasyon-kutuphanesi/open-peeps/node_modules/playwright-core');
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const kok = 'file:///' + path.join(__dirname, '..').replace(/\\/g, '/');
const CIKTI = process.argv[2] || path.join(__dirname, '..', 'test-cikti'); fs.mkdirSync(CIKTI, { recursive: true });
let gecti = 0, kaldi = 0; const ok = (k, m) => { if (k) gecti++; else { kaldi++; console.log('✗ ' + m); } };
const bekle = ms => new Promise(r => setTimeout(r, ms));
const CEVAP = '## Warm-up\n- Ask: **How are you?**\n\n| Time | Stage |\n|---|---|\n| 5 | Warm-up |\n\n1. Question one\n2. Question two\n\n## Answer Key\n1. yes\n2. no';
const sseClaude = t => [
  ['message_start', { type: 'message_start', message: { id: 'msg_1', type: 'message', role: 'assistant', model: 'claude-opus-5-5', content: [], stop_reason: null, stop_sequence: null, usage: { input_tokens: 10, output_tokens: 0 } } }],
  ['content_block_start', { type: 'content_block_start', index: 0, content_block: { type: 'text', text: '' } }],
  ...t.match(/[\s\S]{1,20}/g).map(p => ['content_block_delta', { type: 'content_block_delta', index: 0, delta: { type: 'text_delta', text: p } }]),
  ['content_block_stop', { type: 'content_block_stop', index: 0 }],
  ['message_delta', { type: 'message_delta', delta: { stop_reason: 'end_turn', stop_sequence: null }, usage: { output_tokens: 50 } }],
  ['message_stop', { type: 'message_stop' }]].map(([e, d]) => `event: ${e}\ndata: ${JSON.stringify(d)}\n\n`).join('');
(async () => {
  const b = await chromium.launch({ executablePath: EDGE });
  const ctx = await b.newContext({ viewport: { width: 1400, height: 900 } }), p = await ctx.newPage();
  const hatalar = []; p.on('pageerror', e => hatalar.push(e.message));
  const istekler = [];
  await ctx.route('https://api.anthropic.com/**', async r => { const q = r.request(); istekler.push({ url: q.url(), h: q.headers(), body: JSON.parse(q.postData() || '{}') });
    const bd = JSON.parse(q.postData() || '{}'), metin = /Merhaba öğretmenim/.test(JSON.stringify(bd.messages)) ? 'Merhaba öğretmenim! 👋' : CEVAP;
    await r.fulfill({ status: 200, headers: { 'content-type': 'text/event-stream', 'access-control-allow-origin': '*' }, body: sseClaude(metin) }); });
  await ctx.route('http://localhost:11434/**', async r => { const q = r.request(); istekler.push({ url: q.url(), h: q.headers(), body: JSON.parse(q.postData() || '{}') });
    await r.fulfill({ status: 200, headers: { 'content-type': 'text/event-stream', 'access-control-allow-origin': '*' }, body: ['Hello', ' teacher', '!'].map(x => 'data: ' + JSON.stringify({ choices: [{ delta: { content: x } }] }) + '\n\n').join('') + 'data: [DONE]\n\n' }); });
  await ctx.route('https://generativelanguage.googleapis.com/**', async r => { const q = r.request(); istekler.push({ url: q.url(), h: q.headers(), body: JSON.parse(q.postData() || '{}') });
    if (q.headers()['x-goog-api-key'] === 'yanlis') return r.fulfill({ status: 401, headers: { 'access-control-allow-origin': '*' }, body: '{"error":"bad key"}' });
    await r.fulfill({ status: 200, headers: { 'content-type': 'text/event-stream', 'access-control-allow-origin': '*' }, body: 'data: ' + JSON.stringify({ candidates: [{ content: { parts: [{ text: 'Gemini ok' }] } }] }) + '\n\n' }); });
  await p.goto(kok + '/index.html');
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem('ing.ayar', JSON.stringify({ sinif: 3 }));
    localStorage.setItem('ing.seviye', JSON.stringify([{ id: 'sv1', ad: 'Deniz', yas: 17, bant: 'b', tarih: Date.now(), sonuc: { genel: 2, oncelik: 'S', bec: { V: 3, G: 2, R: 3, L: 2, S: 1, W: 2 }, dogru: {} } }])); });
  await p.reload(); await bekle(300);

  // 1) menü
  const menu = await p.$$eval('#menu a', l => l.map(a => a.getAttribute('href')));
  ok(['#asistan', '#portfoy', '#sinavmerkezi'].every(h => menu.includes(h)) && menu.includes('#sinav'), 'menüde yeni sayfalar yok: ' + menu.join(' '));

  // 2) asistan: bağlantısız
  await p.goto(kok + '/index.html#asistan'); await bekle(400);
  ok(await p.$eval('#yz-form [type=submit]', x => x.disabled), 'bağlantı yokken Hazırla açık');
  ok(await p.evaluate(() => /3\. sınıf · \d+\./.test(document.querySelector('.yz-baglam').textContent)), 'ünite bağlamı görünmüyor');
  await p.screenshot({ path: path.join(CIKTI, 'yz-asistan.png') });
  // istem kopyala (pano yerine prompt yakalanır)
  await p.evaluate(() => { window._kopya = null; navigator.clipboard.writeText = t => { window._kopya = t; return Promise.resolve(); }; window.alert = () => {}; });
  await p.click('[data-istem]'); await bekle(100);
  ok(await p.evaluate(() => /SYSTEM:[\s\S]*ORIGINAL[\s\S]*Unit vocabulary:/.test(window._kopya || '')), 'kopyalanan istem eksik');

  // 3) ayar penceresi + Claude bağlantı denemesi
  await p.click('[data-yzayar]'); await bekle(150);
  ok(await p.$eval('.yz-ayar [name=model]', x => x.value) === 'claude-opus-5-5', 'Claude varsayılan modeli');
  await p.fill('.yz-ayar [name=anahtar]', 'sk-ant-test'); await p.click('[data-dene]');
  await p.waitForFunction(() => /✅|❌/.test(document.querySelector('#yz-test').textContent), null, { timeout: 30000 }).catch(() => {});
  const dene = await p.$eval('#yz-test', x => x.textContent);
  await p.screenshot({ path: path.join(CIKTI, 'yz-ayar.png') });
  ok(/✅ Bağlandı: Merhaba öğretmenim/.test(dene), 'Claude bağlantı denemesi: ' + dene);
  const iq = istekler.find(x => x.url.includes('anthropic'));
  ok(iq && iq.body.model === 'claude-opus-5-5' && iq.body.fallbacks === 'default' && iq.body.stream === true && iq.body.output_config && iq.body.output_config.effort === 'medium', 'Claude istek gövdesi: ' + JSON.stringify(iq && iq.body).slice(0, 200));
  ok(iq && /server-side-fallback-2026-07-01/.test(iq.h['anthropic-beta'] || '') && iq.h['anthropic-dangerous-direct-browser-access'] === 'true' && (iq.h.authorization === 'Bearer sk-ant-test' || iq.h['x-api-key'] === 'sk-ant-test'), 'Claude başlıkları: ' + JSON.stringify(iq && iq.h).slice(0, 300));
  ok(iq && !iq.body.thinking && /ORIGINAL/.test(JSON.stringify(iq.body.system)), 'sistem istemi / thinking');
  await p.click('.yz-ayar [type=submit]'); await bekle(300);
  ok(/Claude · claude-opus-5-5/.test(await p.$eval('.yz-bagli', x => x.textContent)), 'bağlı rozeti');

  // 4) görev: ders planı → akış → md
  await p.click('#yz-form [type=submit]');
  await p.waitForFunction(() => /Answer Key/.test((document.querySelector('#yz-cikti') || {}).innerHTML || '') && document.querySelector('[data-yzdur]').hidden, null, { timeout: 20000 }).catch(() => {});
  const html = await p.$eval('#yz-cikti', x => x.innerHTML);
  ok(/<table/.test(html) && /<b>How are you\?<\/b>/.test(html) && /<ol start="1">/.test(html) && /<h3>Answer Key<\/h3>/.test(html), 'md çıktısı: ' + html.slice(0, 200));
  const son = istekler.filter(x => x.url.includes('anthropic')).pop();
  ok(/40-minute lesson plan/.test(son.body.messages[0].content) && /Unit vocabulary/.test(son.body.messages[0].content), 'ders planı istemi');
  await p.screenshot({ path: path.join(CIKTI, 'yz-sonuc.png') });
  // yazdır: Answer Key ayrı sayfa
  await p.evaluate(() => { window.print = () => { window._bas = document.getElementById('baski').innerHTML; }; });
  await p.click('[data-yzbas]'); await bekle(200);
  ok(await p.evaluate(() => (window._bas.match(/<section class="a4 yz-a4/g) || []).length === 2 && /yz-cevap[\s\S]*Answer Key/.test(window._bas)), 'cevap anahtarı ayrı sayfa değil');
  // arşiv
  await p.click('[data-yzkaydet]'); await bekle(300);
  ok(await p.$$eval('[data-arac]', l => l.length) === 1, 'arşive kaydedilmedi');
  // XSS: md kaçış
  ok(await p.evaluate(() => !/<img/.test(YZ.md('<img src=x onerror=alert(1)> **b**')) && /&lt;img/.test(YZ.md('<img>'))), 'md kaçış yapmıyor');

  // 5) OpenAI uyumlu (Ollama) + Gemini
  await p.evaluate(() => localStorage.setItem('ing.yz', JSON.stringify({ sag: 'uyumlu', url: 'http://localhost:11434/v1', model: 'llama3.1', anahtar: '', adGizle: true })));
  ok(await p.evaluate(() => YZ.cagir('hi')) === 'Hello teacher!', 'OpenAI uyumlu akış');
  const oq = istekler.find(x => x.url.includes('11434'));
  ok(oq && oq.body.model === 'llama3.1' && oq.body.stream && oq.body.messages[0].role === 'system' && !oq.h.authorization, 'uyumlu istek gövdesi');
  await p.evaluate(() => localStorage.setItem('ing.yz', JSON.stringify({ sag: 'gemini', model: 'gemini-test', anahtar: 'AIza-x' })));
  ok(await p.evaluate(() => YZ.cagir('hi')) === 'Gemini ok', 'Gemini akışı');
  const gq = istekler.find(x => x.url.includes('generativelanguage'));
  ok(gq && /models\/gemini-test:streamGenerateContent\?alt=sse/.test(gq.url) && !/key=/.test(gq.url) && gq.h['x-goog-api-key'] === 'AIza-x', 'Gemini anahtarı URL yerine başlıkta olmalı');
  await p.evaluate(() => localStorage.setItem('ing.yz', JSON.stringify({ sag: 'gemini', model: 'gemini-test', anahtar: 'yanlis' })));
  ok(/Anahtar kabul edilmedi/.test(await p.evaluate(() => YZ.cagir('hi').then(() => '', e => e.message))), 'Türkçe 401 hatası');
  await p.evaluate(() => localStorage.setItem('ing.yz', JSON.stringify({ sag: 'claude', anahtar: 'sk-ant-test', adGizle: true })));

  // 6) portföy: öğrenci ekle, seviye testinden aktar
  await p.goto(kok + '/index.html#portfoy'); await bekle(300);
  ok(/Henüz öğrenci yok/.test(await p.textContent('.sayfa')), 'boş portföy mesajı');
  await p.goto(kok + '/index.html#portfoy/yeni'); await bekle(300);
  await p.fill('#pf-form [name=ad]', 'Deniz'); await p.click('[data-svdan]'); await bekle(100);
  ok(await p.$eval('#pf-form [name=bS]', x => x.value) === '1' && await p.$eval('#pf-form [name=yas]', x => x.value) === '17', 'seviye testi aktarılmadı');
  await p.fill('#pf-form [name=amac]', 'Üniversite hazırlık, konuşma'); await p.selectOption('#pf-form [name=sinav]', 'pet');
  await p.fill('#pf-form [name=sinavTarih]', '2027-03-15'); await p.fill('#pf-form [name=kelimeler]', 'call - aramak, message - mesaj, reply - cevap');
  await p.selectOption('#pf-form [name=bicim]', 'online'); await p.click('#pf-form [type=submit]'); await bekle(400);
  ok(/#portfoy\/ogr\/p/.test(p.url()) && /Konuşma[\s\S]*A1/.test(await p.textContent('.pf-profil')), 'profil sayfası');
  await p.screenshot({ path: path.join(CIKTI, 'pf-profil.png') });
  const pid = p.url().split('/').pop();
  ok(await p.evaluate(id => { const o = PORTFOY.ozet(id, true); return /the student/.test(o) && !/Deniz/.test(o) && /speaking A1/.test(o) && /B1 Preliminary/.test(o); }, pid), 'YZ özetinde ad gizlenmedi / bilgi eksik');

  // 7) özel ders oluşturucu
  await p.goto(kok + '/index.html#portfoy/ders/' + pid); await bekle(400);
  const dk = await p.$$eval('.pf-ders table tbody tr td.sayi', l => l.map(x => parseInt(x.textContent)));
  ok(dk.reduce((a, b) => a + b, 0) === 60, 'ders süresi toplamı 60 değil: ' + dk);
  ok(/Konuşma:/.test(await p.textContent('.pf-ders table')), 'zayıf beceri (konuşma) öne çıkmadı');
  ok(/toplam %100/.test(await p.textContent('#pf-ders')), 'varsayılan ağırlık toplamı 100 değil');
  ok(await p.evaluate(() => { const x = { yas: 17, dersler: [] }; return [30, 45, 60, 90].every(s => PORTFOY.dersKur(x, { sure: s, agirlik: { S: 60, L: 20, V: 10, R: 10 } }).adim.reduce((a, b) => a + b[1], 0) === s); }), 'farklı sürelerde toplam tutmuyor');
  await p.fill('#pf-ders [name=konu]', 'Communication');
  const once = await p.evaluate(() => Array.from(document.querySelectorAll('.pf-ders table b')).map(x => x.textContent).join('|'));
  await p.click('[data-dkaydet]'); await bekle(300);
  await p.goto(kok + '/index.html#portfoy/ders/' + pid); await bekle(300);
  const sonra = await p.evaluate(() => Array.from(document.querySelectorAll('.pf-ders table b')).map(x => x.textContent).join('|'));
  const ortak = once.split('|').filter(x => /:/.test(x) && sonra.split('|').includes(x));
  ok(ortak.length === 0, 'önceki dersin etkinlikleri tekrarlandı: ' + ortak);
  await p.screenshot({ path: path.join(CIKTI, 'pf-ders.png') });
  // ders ekranı + kelime kartı
  await p.click('[data-dekran]'); await bekle(200);
  for (let i = 0; i < 6 && !(await p.$('.pf-kk')); i++) { await p.click('.pf-ekran [data-k=i]'); await bekle(80); }
  const kk = await p.$('.pf-kk'); ok(!!kk, 'kelime kartı ekranda yok');
  if (kk) { await kk.click(); ok(await kk.textContent() === 'aramak', 'kart çevrilmedi'); await p.screenshot({ path: path.join(CIKTI, 'pf-ekran.png') }); }
  await p.click('.pf-ekran [data-k=x]'); await bekle(100);
  // yapay zekâ ile materyal
  await p.click('[data-dyz]'); await p.waitForFunction(() => /Answer Key/.test(document.querySelector('#pf-yz').innerHTML), null, { timeout: 20000 }).catch(() => {});
  const pq = istekler.filter(x => x.url.includes('anthropic')).pop();
  ok(/following this plan exactly/.test(pq.body.messages[0].content) && /Topic \/ unit: Communication/.test(pq.body.messages[0].content) && !/Deniz/.test(pq.body.messages[0].content), 'özel ders YZ istemi');

  // 8) sınav merkezi
  await p.goto(kok + '/index.html#sinavmerkezi'); await bekle(300);
  ok(await p.$$eval('.sm-kart', l => l.length) >= 15, 'sınav kartları');
  await p.screenshot({ path: path.join(CIKTI, 'sm-liste.png') });
  await p.goto(kok + '/index.html#sinavmerkezi/movers'); await bekle(300);
  ok(/25[\s\S]*35/.test(await p.textContent('.kart-kutu table')), 'Movers yapı tablosu');
  await p.fill('#sm-prog [name=tarih]', new Date(Date.now() + 70 * 864e5).toISOString().slice(0, 10)); await p.dispatchEvent('#sm-prog', 'change'); await bekle(300);
  const hft = await p.$$eval('#sm-prog tbody tr', l => l.map(x => x.children[1].textContent));
  ok(hft.length === 10 && /Başlangıç/.test(hft[0]) && /Son hafta/.test(hft[9]) && /Tam deneme/.test(hft[8]) && hft.includes('Mini deneme'), 'program haftaları: ' + hft);
  await p.screenshot({ path: path.join(CIKTI, 'sm-movers.png'), fullPage: true });
  // üreticiler
  ok(await p.evaluate(() => { const r = SINAVM.GOREV.fark.uret(97); const d = r.ogr.match(/<div class="sm-izgara">([\s\S]*?)<\/div>/g); const a = d[0].match(/<span>(.*?)<\/span>/g), bb = d[1].match(/<span>(.*?)<\/span>/g); return a.filter((x, i) => x !== bb[i]).length === 4 && (r.cev.match(/<li>/g) || []).length === 4; }), '4 fark üretilmedi');
  ok(await p.evaluate(() => Object.keys(SINAVM.GOREV).every(g => { const r = SINAVM.GOREV[g].uret(5); return r.ogr.length > 50 && r.cev.length > 20; })), 'bir üretici boş');
  ok(await p.evaluate(() => SINAVM.havuz().length >= 60), 'emoji kelime havuzu küçük');
  await p.click('[data-gb="fark"]'); await bekle(200);
  ok(await p.evaluate(() => /cevap anahtarı/.test(window._bas || document.getElementById('baski').innerHTML)), 'sınav kâğıdında cevap anahtarı yok');
  await p.click('[data-gt="boya"]'); await bekle(200);
  ok(!!(await p.$('.yz-tahta .sm-izgara')) && !!(await p.$('[data-k=s]')), 'dinle-boya tahta ekranı');
  await p.screenshot({ path: path.join(CIKTI, 'sm-tahta.png') });
  await p.click('.yz-tahta [data-k=x]');
  // öğrenciye bağlı program (portföydeki tarih)
  await p.goto(kok + '/index.html#sinavmerkezi/pet/' + pid); await bekle(300);
  ok(await p.$eval('#sm-prog [name=tarih]', x => x.value) === '2027-03-15', 'portföydeki sınav tarihi gelmedi');
  ok(await p.evaluate(() => { const r = SINAVM.program(SINAVM.bul('udsp'), new Date(Date.now() + 20 * 864e5), 2); return r.n === 2 && r.h[0].odak === 'Başlangıç değerlendirmesi'; }), 'kısa program');

  ok(hatalar.length === 0, 'sayfa hataları: ' + hatalar.join(' | '));
  console.log(`test-yz: ${gecti} geçti, ${kaldi} kaldı`); await b.close(); process.exit(kaldi ? 1 : 0);
})();
