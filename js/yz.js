/* YAPAY ZEKÂ ÖĞRETMEN ASİSTANI — ortak öğretmenin raporu bölüm 6.
   Öğretmen KENDİ yapay zekâsını bağlar: Claude (Anthropic), OpenAI, Google Gemini ya da OpenAI uyumlu herhangi bir servis
   (OpenRouter, Groq, bilgisayardaki Ollama / LM Studio). Anahtar yalnız bu cihazda (localStorage) durur; bizim sunucumuz yoktur,
   istek doğrudan tarayıcıdan öğretmenin seçtiği servise gider. Anahtar yoksa "istemi kopyala": hazırlanan istem
   ChatGPT / Claude / Gemini sohbetine yapıştırılır.
   Bağlam otomatik: seçili hafta, sınıf, ünite, ünitenin kelimeleri ve kalıbı, istenirse portföydeki öğrencinin profili. */
(function () {
  const O = ORTAK, $ = O.$, esc = O.esc, U = window.UYGULAMA, SAYFA = U.SAYFA, EK = U.EK;
  const SDK = 'https://cdn.jsdelivr.net/npm/@anthropic-ai/sdk@1.7.0/+esm';

  /* ---------- sağlayıcılar ---------- */
  const SAG = {
    claude: { ad: 'Claude (Anthropic)', model: 'claude-opus-5-5', modeller: ['claude-opus-5-5', 'claude-sonnet-5-5', 'claude-haiku-5-5'], anahtar: 'sk-ant-…', link: 'https://console.anthropic.com/settings/keys' },
    openai: { ad: 'OpenAI (ChatGPT)', model: '', modeller: [], anahtar: 'sk-…', link: 'https://platform.openai.com/api-keys', url: 'https://api.openai.com/v1' },
    gemini: { ad: 'Google Gemini', model: 'gemini-flash-latest', modeller: ['gemini-flash-latest', 'gemini-pro-latest', 'gemini-flash-lite-latest'], anahtar: 'AIza…', link: 'https://aistudio.google.com/apikey' },
    uyumlu: { ad: 'OpenAI uyumlu (OpenRouter, Groq, Ollama, LM Studio…)', model: '', modeller: [], anahtar: 'gerekmiyorsa boş bırakın', link: '', url: 'http://localhost:11434/v1' }
  };
  const ayar = () => Object.assign({ sag: 'claude', model: '', anahtar: '', url: '', adGizle: true }, O.oku('yz', {}));
  const ayarYaz = a => O.yaz('yz', a);
  const hazir = a => !!(a.sag === 'uyumlu' ? (a.url || SAG.uyumlu.url) && a.model : a.anahtar && (a.model || SAG[a.sag].model));

  const SISTEM = `You are an experienced English teacher and materials writer working with teachers in Türkiye (state schools grades 2–8, private lessons, exam preparation).
Rules:
- Write ORIGINAL material. Never copy text from published textbooks, exam papers or websites; you may imitate task formats only.
- Match the learners' CEFR level and age. Keep student-facing English natural, short and correct.
- Teacher notes and instructions to the teacher in Turkish; student-facing material in English (very young learners: simple English with emoji/picture cues).
- Use Markdown: headings (##), bullet lists, numbered questions, simple tables.
- Whenever there are questions, finish with a section titled exactly "## Answer Key".
- No real student names; say "the student" or use the nickname given.`;

  /* ---------- bağlam ---------- */
  const CEFR = { 2: 'Pre-A1', 3: 'Pre-A1', 4: 'Pre-A1/A1', 5: 'A1', 6: 'A1', 7: 'A1/A2', 8: 'A2' };
  function baglam(s, hi) {
    const h = O.haftalar(s)[hi]; if (!h || h.u == null) return { metin: `Grade ${s} (approx. CEFR ${CEFR[s]}).`, kisa: `${s}. sınıf` };
    const un = O.unite(s, h.u), a = O.asama(s, hi);
    return { s, u: h.u, kisa: `${s}. sınıf · ${h.u + 1}. ${un.ad}`, metin: `Context: Turkish state school, grade ${s} (approx. CEFR ${CEFR[s]}), learners aged ${s + 5}–${s + 6}. Unit ${h.u + 1}: "${un.ad}". Week stage: ${a ? a.en : ''}.
Unit vocabulary: ${un.kelimeler.map(k => k.en).join(', ')}.
Target pattern: ${un.cumle.k}  Examples: ${un.cumle.o.join(' / ')}` };
  }
  const ogrBaglam = (id, gizle) => window.PORTFOY ? PORTFOY.ozet(id, gizle) : '';

  /* ---------- hazır görevler ---------- */
  const G = [
    { id: 'plan', ikon: '🗓️', ad: 'Ders planı', acik: 'Haftanın ünitesine 40 dakikalık, aşamalı ders planı', alan: ['sure', 'not'], istem: (b, x) => `${b}\nWrite a ${x.sure || 40}-minute lesson plan for this unit: stages with minutes, teacher actions, student actions, materials, a short game and an exit ticket. ${x.not}` },
    { id: 'okuma', ikon: '📖', ad: 'Okuma metni + sorular', acik: 'Ünite kelimeleriyle özgün kısa metin, 6 soru, cevap anahtarı', alan: ['not'], istem: (b, x) => `${b}\nWrite an original short reading text (age-appropriate length) that uses at least 6 unit words. Then: 3 true/false, 2 multiple-choice (A/B/C), 1 open question. Add a 5-item glossary (English–Turkish). ${x.not}` },
    { id: 'diyalog', ikon: '💬', ad: 'Diyalog ve rol kartları', acik: 'Model diyalog + ikili çalışma için A/B rol kartları', alan: ['not'], istem: (b, x) => `${b}\nWrite a model dialogue (8–10 lines) using the target pattern, then 4 pairs of role cards (Student A / Student B) for pair work, and 3 follow-up questions. ${x.not}` },
    { id: 'konusma', ikon: '🗣️', ad: 'Konuşma kartları', acik: 'Seviyeli konuşma soruları + örnek cevaplar', alan: ['not'], istem: (b, x) => `${b}\nCreate 12 speaking cards in 3 levels (easy / medium / challenge). For each card give a sample answer and one follow-up question. ${x.not}` },
    { id: 'kagit', ikon: '📝', ad: 'Çalışma kâğıdı', acik: 'Eşleştirme, boşluk doldurma, cümle kurma — cevaplı', alan: ['not'], istem: (b, x) => `${b}\nCreate a one-page worksheet: 1) matching (6 items), 2) gap fill with a word box (6 items), 3) sentence ordering (4 items), 4) a short writing task with a model answer. ${x.not}` },
    { id: 'sinav', ikon: '✅', ad: 'Sınav / yazılı soruları', acik: 'Okul yazılısı ya da LGS tarzı çoktan seçmeli', alan: ['adet', 'not'], istem: (b, x) => `${b}\nWrite ${x.adet || 10} exam questions for this unit in the style of Turkish school written exams${'' /* LGS 8 */}: multiple choice A–D (dialogue completion, vocabulary in context, short reading). One correct answer each; plausible distractors. ${x.not}` },
    { id: 'fark', ikon: '🎚️', ad: 'Farklılaştırma', acik: 'Aynı etkinliğin destek / temel / ileri üç sürümü', alan: ['not'], istem: (b, x) => `${b}\nTake one core activity for this unit and write it in three versions: Support (more scaffolding, pictures, word bank), Core, and Extension (more open, higher level). Explain in Turkish when to use each. ${x.not || ''}` },
    { id: 'kelime', ikon: '🔤', ad: 'Kendi kelime listemden ders', acik: 'Kitabınızdaki ünitenin kelimelerini yapıştırın: konuşma dersi, metin, diyalog, ödev', alan: ['kelimeler', 'ogrenci', 'sure', 'not'], istem: (b, x) => `${x.ogr || b}\nThe teacher's own word list (from the learner's course book): ${x.kelimeler}\nUsing ONLY these words plus basic language, prepare a ${x.sure || 40}-minute speaking-focused lesson: warm-up questions, vocabulary practice, a short original reading or dialogue, 8 speaking questions with sample answers, a role play, and homework. ${x.not}` },
    { id: 'ozel', ikon: '👤', ad: 'Öğrenciye özel ders', acik: 'Portföydeki öğrencinin seviyesine, hedefine ve beceri ağırlıklarına göre tam ders', alan: ['ogrenci', 'sure', 'agirlik', 'not'], istem: (b, x) => `${x.ogr}\nPrepare a complete ${x.sure || 60}-minute private lesson. Skill weighting: ${x.agirlik}. Give a timed table, then ALL materials: warm-up questions, vocabulary with examples, listening/reading text, speaking questions with sample answers, role play, error-correction focus, summary and homework. ${x.not}` },
    { id: 'veli', ikon: '✉️', ad: 'Veli mesajı / geri bildirim', acik: 'Türkçe, nazik, kısa veli bilgilendirmesi', alan: ['ogrenci', 'not'], istem: (b, x) => `${x.ogr || b}\nWrite in TURKISH a short, warm, professional message to the parents (WhatsApp length, max 90 words): what we studied, one strength, one thing to practise at home, one simple home activity. Teacher's notes: ${x.not}` },
    { id: 'serbest', ikon: '💡', ad: 'Serbest soru', acik: 'İstediğinizi yazın; ünite bilgisi otomatik eklenir', alan: ['not'], istem: (b, x) => `${b}\n${x.not}` }
  ];

  /* ---------- servis çağrıları ---------- */
  async function sseOku(cevap, parca, onDelta) {
    const r = cevap.body.getReader(), td = new TextDecoder(); let tam = '', tampon = '';
    for (;;) { const { done, value } = await r.read(); if (done) break; tampon += td.decode(value, { stream: true });
      let i; while ((i = tampon.indexOf('\n')) >= 0) { const satir = tampon.slice(0, i).trim(); tampon = tampon.slice(i + 1);
        if (!satir.startsWith('data:')) continue; const v = satir.slice(5).trim(); if (v === '[DONE]') continue;
        try { const t = parca(JSON.parse(v)); if (t) { tam += t; onDelta(t, tam); } } catch (e) { } } }
    return tam;
  }
  // sunucunun kendi açıklaması her zaman gösterilir (model kapatıldı, kota, yanlış parametre…)
  function sunucuMesaji(ek) { if (!ek) return ''; try { const j = JSON.parse(ek), e = Array.isArray(j) ? j[0] && j[0].error : j.error; return (e && (e.message || e)) || ek; } catch (x) { return String(ek); } }
  function hataMetni(kod, ek) {
    const m = sunucuMesaji(ek), ay = m ? ' — Servisin açıklaması: ' + String(m).slice(0, 300) : '';
    if (kod === 401 || kod === 403) return 'Anahtar kabul edilmedi (' + kod + '). Ayarlardaki anahtarı kontrol edin.' + ay;
    if (kod === 429) return 'Kullanım sınırı ya da kota doldu (429). Biraz bekleyin veya hesabınızdaki krediyi/kotayı kontrol edin.' + ay;
    if (kod === 503 || kod === 529 || kod === 500) return 'Servis şu an çok yoğun (' + kod + '). Bu sizin hatanız değil; bir iki dakika sonra yeniden deneyin ya da ⚙️ Bağlantı\'dan başka bir model seçin.' + ay;
    if (kod === 404) return 'Model ya da adres bulunamadı (404). ⚙️ Bağlantı → "Modelleri getir" ile güncel bir model seçin.' + ay;
    return 'Servis hata verdi' + (kod ? ` (${kod})` : '') + '.' + ay;
  }
  // istem: düz metin ya da { metin, resimler: [{ mime, b64 }], sistem } (el yazısı okuma gibi görsel işler için)
  const coz = x => typeof x === 'string' ? { metin: x, resimler: [], sistem: SISTEM } : { metin: x.metin, resimler: x.resimler || [], sistem: x.sistem || SISTEM };
  let anthropicSinif = null;
  async function claudeCagir(a, istem, onDelta, sinyal, yedeksiz) {
    if (!anthropicSinif) anthropicSinif = (await import(SDK)).default;
    const client = new anthropicSinif({ apiKey: a.anahtar, dangerouslyAllowBrowser: true, maxRetries: 1 });
    const model = a.model || SAG.claude.model, yedekli = !yedeksiz && /opus-5-5|sonnet-5-5/.test(model);
    const q = coz(istem), icerik = q.resimler.length ? q.resimler.map(r => ({ type: 'image', source: { type: 'base64', media_type: r.mime, data: r.b64 } })).concat([{ type: 'text', text: q.metin }]) : q.metin;
    const p = { model, max_tokens: 16000, system: q.sistem, messages: [{ role: 'user', content: icerik }] };
    if (/opus-5-5|haiku-5-5/.test(model)) p.output_config = { effort: 'medium' };
    if (yedekli) { p.betas = ['server-side-fallback-2026-07-01']; p.fallbacks = 'default'; }
    const stream = (yedekli ? client.beta.messages : client.messages).stream(p, { signal: sinyal });
    let tam = '';
    try {
      for await (const ev of stream) if (ev.type === 'content_block_delta' && ev.delta.type === 'text_delta') { tam += ev.delta.text; onDelta(ev.delta.text, tam); }
      const m = await stream.finalMessage();
      if (m.stop_reason === 'refusal') throw new Error('Model bu isteği yanıtlamadı (güvenlik reddi). İsteği farklı biçimde yazmayı deneyin.');
      if (m.stop_reason === 'max_tokens') tam += '\n\n_(Yanıt uzunluk sınırında kesildi.)_';
    } catch (e) { if (e.name === 'AbortError' || sinyal.aborted) throw e;
      const msj = e.error && e.error.error && e.error.error.message;
      // hesap yedek model (fallbacks) özelliğini kabul etmezse aynı isteği onsuz tekrarla
      if (yedekli && !tam && e.status === 400 && /fallback|beta/i.test(msj || '')) return claudeCagir(a, istem, onDelta, sinyal, true);
      throw new Error(e.status ? hataMetni(e.status, msj && JSON.stringify({ error: { message: msj } })) : e.message); }
    return tam;
  }
  async function openaiCagir(a, istem, onDelta, sinyal) {
    const taban = (a.url || SAG[a.sag].url || '').replace(/\/+$/, ''), bas = { 'content-type': 'application/json' };
    if (a.anahtar) bas.authorization = 'Bearer ' + a.anahtar;
    const c = await fetch(taban + '/chat/completions', { method: 'POST', headers: bas, signal: sinyal,
      body: (() => { const q = coz(istem), icerik = q.resimler.length ? [{ type: 'text', text: q.metin }].concat(q.resimler.map(r => ({ type: 'image_url', image_url: { url: `data:${r.mime};base64,${r.b64}` } }))) : q.metin;
        return JSON.stringify({ model: a.model, stream: true, messages: [{ role: 'system', content: q.sistem }, { role: 'user', content: icerik }] }); })() });
    if (!c.ok) throw new Error(hataMetni(c.status, await c.text().catch(() => '')));
    return sseOku(c, j => j.choices && j.choices[0] && j.choices[0].delta && j.choices[0].delta.content, onDelta);
  }
  // Gemini: model kapatılmışsa (404) önerilen modele, aşırı yoğunsa (503/500) sıradaki modele kendiliğinden geçer
  async function geminiCagir(a, istem, onDelta, sinyal) {
    const sira = [a.model || SAG.gemini.model, 'gemini-flash-latest', 'gemini-flash-lite-latest', 'gemini-pro-latest'], denendi = new Set(); let son = null;
    while (sira.length) {
      const model = sira.shift(); if (denendi.has(model)) continue; denendi.add(model);
      // yanıt başlığı 20 sn içinde gelmezse (model takıldıysa) bu denemeyi bırak, sıradaki modele geç
      const ak = new AbortController(), dur = () => ak.abort(); sinyal.addEventListener('abort', dur); const zaman = setTimeout(() => { ak.zaman = 1; ak.abort(); }, 20000);
      let c;
      try { c = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:streamGenerateContent?alt=sse`, { method: 'POST', signal: ak.signal,
        headers: { 'content-type': 'application/json', 'x-goog-api-key': a.anahtar },
        body: (() => { const q = coz(istem); return JSON.stringify({ systemInstruction: { parts: [{ text: q.sistem }] }, contents: [{ role: 'user', parts: q.resimler.map(r => ({ inline_data: { mime_type: r.mime, data: r.b64 } })).concat([{ text: q.metin }]) }] }); })() }); }
      catch (e) { clearTimeout(zaman); if (ak.zaman && !sinyal.aborted) { son = { kod: 504, govde: JSON.stringify({ error: { message: model + ' 20 saniyede yanıt vermedi.' } }) }; continue; } throw e; }
      clearTimeout(zaman);
      if (c.ok) {
        if (model !== (a.model || SAG.gemini.model)) ayarYaz(Object.assign(ayar(), { model })); // çalışan modeli kaydet; bir dahaki istek beklemeden ona gider
        return sseOku(c, j => { const p = j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts; return p ? p.map(x => x.text || '').join('') : ''; }, onDelta);
      }
      const govde = await c.text().catch(() => ''); son = { kod: c.status, govde };
      if (c.status === 404) { const m = sunucuMesaji(govde).match(/use models\/([\w.-]+)/); if (m) sira.unshift(m[1]); continue; }
      if (c.status === 503 || c.status === 500 || c.status === 504) continue;
      break;
    }
    throw new Error(hataMetni(son.kod, son.govde));
  }
  function cagir(istem, onDelta, sinyal) {
    const a = ayar(); if (!hazir(a)) return Promise.reject(new Error('Önce yapay zekâ bağlantısını kurun (⚙️ Bağlantı).'));
    const f = a.sag === 'claude' ? claudeCagir : a.sag === 'gemini' ? geminiCagir : openaiCagir;
    return f(a, istem, onDelta || (() => {}), sinyal || new AbortController().signal).catch(e => {
      if (e.name === 'AbortError') throw e;
      if (e instanceof TypeError) throw new Error(a.sag === 'openai' ? 'OpenAI isteği reddetti ya da servise ulaşılamadı. En sık sebep: anahtar hatalı, hesapta kredi yok ya da model adı yanlış (OpenAI bu durumda ayrıntıyı tarayıcıya göstermiyor). "Modelleri getir" ile anahtarı deneyin.'
        : a.sag === 'uyumlu' ? 'Servise ulaşılamadı. Adresi kontrol edin; Ollama için OLLAMA_ORIGINS=* ayarı gerekir.' : 'Servise ulaşılamadı. İnternet bağlantısını kontrol edin.');
      throw e; });
  }

  async function modelleriGetir(a) {
    if (a.sag === 'claude') { if (!anthropicSinif) anthropicSinif = (await import(SDK)).default;
      const c = new anthropicSinif({ apiKey: a.anahtar, dangerouslyAllowBrowser: true, maxRetries: 0 }), l = [];
      try { for await (const m of c.models.list()) l.push(m.id); } catch (e) { throw new Error(e.status ? hataMetni(e.status, e.error && e.error.error && JSON.stringify({ error: { message: e.error.error.message } })) : 'Servise ulaşılamadı.'); }
      return l; }
    if (a.sag === 'gemini') { const c = await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200', { headers: { 'x-goog-api-key': a.anahtar } });
      if (!c.ok) throw new Error(hataMetni(c.status, await c.text().catch(() => '')));
      const j = await c.json(); return (j.models || []).filter(m => (m.supportedGenerationMethods || []).includes('generateContent') && /gemini/.test(m.name) && !/tts|image|banana|robotics|computer|transcribe|omni/.test(m.name)).map(m => m.name.replace('models/', '')); }
    const taban = (a.url || SAG[a.sag].url || '').replace(/\/+$/, ''), c = await fetch(taban + '/models', { headers: a.anahtar ? { authorization: 'Bearer ' + a.anahtar } : {} });
    if (!c.ok) throw new Error(hataMetni(c.status, await c.text().catch(() => '')));
    const j = await c.json(); return (j.data || j.models || []).map(m => m.id || m.name).filter(Boolean);
  }

  /* ---------- Markdown → HTML (güvenli: önce kaçış) ---------- */
  function md(t) {
    const satir = esc(t || '').split('\n'), out = []; let liste = null, tablo = null;
    const ic = s => s.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<i>$2</i>').replace(/_\((.+?)\)_/g, '<i>($1)</i>').replace(/`([^`]+)`/g, '<code>$1</code>');
    const kapat = () => { if (liste) { out.push(`</${liste}>`); liste = null; } if (tablo) { out.push('</tbody></table>'); tablo = null; } };
    for (const s of satir) {
      let m;
      if (/^\s*\|.*\|\s*$/.test(s)) { const h = s.trim().slice(1, -1).split('|').map(x => x.trim()); if (h.every(x => /^:?-{2,}:?$/.test(x))) continue;
        if (!tablo) { kapat(); tablo = 1; out.push(`<table class="plan yz-tablo"><thead><tr>${h.map(x => `<th>${ic(x)}</th>`).join('')}</tr></thead><tbody>`); } else out.push(`<tr>${h.map(x => `<td>${ic(x)}</td>`).join('')}</tr>`); continue; }
      if ((m = s.match(/^(#{1,4})\s+(.*)/))) { kapat(); const n = Math.min(4, m[1].length + 1); out.push(`<h${n}>${ic(m[2])}</h${n}>`); continue; }
      if ((m = s.match(/^\s*[-*•]\s+(.*)/))) { if (liste !== 'ul') { kapat(); liste = 'ul'; out.push('<ul>'); } out.push(`<li>${ic(m[1])}</li>`); continue; }
      if ((m = s.match(/^\s*(\d+)[.)]\s+(.*)/))) { if (liste !== 'ol') { kapat(); liste = 'ol'; out.push(`<ol start="${m[1]}">`); } out.push(`<li>${ic(m[2])}</li>`); continue; }
      if (!s.trim()) { kapat(); continue; }
      if (/^-{3,}$/.test(s.trim())) { kapat(); out.push('<hr>'); continue; }
      kapat(); out.push(`<p>${ic(s)}</p>`);
    }
    kapat(); return out.join('\n');
  }
  // yazdırma: "Answer Key" başlığından sonrası ayrı sayfa (kırmızı)
  function baskiHTML(baslik, metin, kim) {
    const i = metin.search(/^#{1,4}\s*(answer key|cevap anahtar)/im), ana = i >= 0 ? metin.slice(0, i) : metin, cvp = i >= 0 ? metin.slice(i) : '';
    const ust = `<header class="a4-ust"><div><b>${esc(baslik)}</b></div><div>Name: ____________ Date: ______</div></header>`;
    const alt = `<footer class="a4-alt">Yapay zekâ ile hazırlandı (${esc(kim)}) · öğretmen kontrolünden geçirin · Öğretmenler Odası · English</footer>`;
    return `<section class="a4 yz-a4">${ust}<div class="yz-govde">${md(ana)}</div>${alt}</section>` + (cvp ? `<section class="a4 yz-a4 yz-cevap"><header class="a4-ust"><div><b>${esc(baslik)}</b> — öğretmen kopyası</div></header><div class="yz-govde">${md(cvp)}</div>${alt}</section>` : '');
  }
  function bas(html) { $('#baski').innerHTML = html; setTimeout(() => window.print(), 80); }

  /* ---------- arşiv ---------- */
  const arsiv = () => O.oku('arsiv', []);
  const arsivEkle = x => { const l = arsiv(); l.unshift(x); O.yaz('arsiv', l.slice(0, 300)); };

  /* ---------- sayfa ---------- */
  let D = { gorev: 'plan', metin: '', calisiyor: null, istem: '' };
  const kimAd = a => SAG[a.sag].ad.split(' (')[0] + (a.model ? ' · ' + a.model : a.sag === 'claude' ? ' · ' + SAG.claude.model : '');
  SAYFA.asistan = (alt) => {
    const a = ayar(), S = U.S(), hi = U.HS(), b = baglam(S, hi), g = G.find(x => x.id === D.gorev) || G[0];
    const ogr = window.PORTFOY ? PORTFOY.liste() : [], al = new Set(g.alan);
    const bag = hazir(a) ? `<span class="yz-bagli">● ${esc(kimAd(a))}</span>` : '<span class="yz-bagsiz">○ Bağlı değil</span>';
    const ar = arsiv();
    return `<div class="sayfa-bas"><div><h1>🤖 Yapay Zekâ Asistanı</h1><p class="soluk">Kendi yapay zekânızı bağlayın; ünite bilgisi isteğe otomatik eklenir. ${bag}</p></div>
      <div class="sag"><button class="btn" data-yzayar>⚙️ Bağlantı</button></div></div>
      <div class="yz-izgara"><div class="kart-kutu"><h2>1. Ne hazırlayalım?</h2><div class="yz-gorevler">${G.map(x => `<button class="yz-gorev ${x.id === g.id ? 'secili' : ''}" data-gorev="${x.id}"><span>${x.ikon}</span><b>${x.ad}</b><small>${x.acik}</small></button>`).join('')}</div></div>
      <form class="kart-kutu" id="yz-form"><h2>2. Ayrıntılar</h2><p class="yz-baglam">📌 ${esc(b.kisa)} <small class="soluk">(üstteki hafta çubuğundan değişir)</small></p>
        ${al.has('ogrenci') ? `<label>Öğrenci (portföy) <select name="ogrenci"><option value="">— seçin —</option>${ogr.map(o => `<option value="${o.id}" ${o.id === D.ogr ? 'selected' : ''}>${esc(o.ad)} · ${esc(o.seviye || '')}</option>`).join('')}</select></label>${ogr.length ? '' : '<p class="soluk">Portföyde öğrenci yok. <a href="#portfoy">Öğrencilerim</a>\'den ekleyin.</p>'}` : ''}
        ${al.has('kelimeler') ? '<label>Kelime listesi (kitaptaki ünite) <textarea name="kelimeler" rows="3" placeholder="call, message, reply, online, keep in touch…" required></textarea></label>' : ''}
        ${al.has('sure') ? `<label>Süre (dk) <input name="sure" type="number" min="10" max="120" value="${g.id === 'ozel' ? 60 : 40}"></label>` : ''}
        ${al.has('adet') ? '<label>Soru sayısı <input name="adet" type="number" min="3" max="30" value="10"></label>' : ''}
        ${al.has('agirlik') ? `<label>Beceri ağırlığı <input name="agirlik" value="${esc(D.agirlik || '60% speaking, 20% listening, 10% vocabulary, 10% reading')}"></label>` : ''}
        <label>${g.id === 'serbest' ? 'İsteğiniz' : 'Ek not (isteğe bağlı)'} <textarea name="not" rows="${g.id === 'serbest' ? 4 : 2}" ${g.id === 'serbest' ? 'required' : ''} placeholder="${g.id === 'veli' ? 'Bu hafta kelimelerde çok iyiydi, konuşurken çekiniyor…' : 'örn. sınıf kalabalık, 30 öğrenci; oyunlu olsun'}"></textarea></label>
        <div class="satir"><button class="btn ana" type="submit" ${hazir(a) ? '' : 'disabled title="Önce bağlantı kurun"'}>✨ Hazırla</button><button class="btn" type="button" data-istem>📋 İstemi kopyala</button></div>
        <p class="soluk yz-kucuk">Anahtar yoksa "İstemi kopyala"ya basıp ChatGPT, Claude ya da Gemini sohbetine yapıştırın. ${a.adGizle ? 'Öğrenci adları gönderilmez (takma ad / "the student").' : ''}</p></form></div>
      <div class="kart-kutu yz-sonuc" ${D.metin || D.calisiyor ? '' : 'hidden'}><div class="yz-sonuc-bas"><h2>3. Sonuç</h2><div class="satir">
        <button class="btn" data-yzdur ${D.calisiyor ? '' : 'hidden'}>■ Durdur</button><button class="btn" data-yzkopya>📋 Kopyala</button><button class="btn" data-yzbas>🖨️ Yazdır</button><button class="btn" data-yztahta>⛶ Tahtada</button><button class="btn" data-yzatolye>🛠️ Düzenle</button><button class="btn ana" data-yzkaydet>💾 Arşive kaydet</button></div></div>
        <div id="yz-cikti" class="yz-cikti">${md(D.metin)}</div><p class="soluk yz-kucuk">⚠️ Yapay zekâ hata yapabilir: dil ve içeriği sınıfta kullanmadan önce kontrol edin.</p></div>
      <div class="kart-kutu"><h2>📁 Materyal arşivim <small class="soluk">(${ar.length})</small></h2>${ar.length ? `<table class="plan"><tbody>${ar.slice(0, 40).map(x => `<tr><td>${esc(x.ikon || '📄')} <b>${esc(x.baslik)}</b><br><small class="soluk">${esc(x.kisa || '')} · ${new Date(x.tarih).toLocaleDateString('tr-TR')} · ${esc(x.kim || '')}</small></td>
        <td class="sag-hiza"><button class="mini-btn" data-arac="${x.id}">Aç</button> <button class="mini-btn" data-aratolye="${x.id}" title="Atölyede düzenle">🛠️</button> <button class="mini-btn" data-arbas="${x.id}">🖨️</button> <button class="mini-btn" data-arsil="${x.id}">🗑</button></td></tr>`).join('')}</tbody></table>` : '<p class="soluk">Kaydettiğiniz materyaller burada toplanır; bu cihazda saklanır.</p>'}</div>
      <details class="kart-kutu" ${hazir(a) ? '' : 'open'}><summary><b>Kendi yapay zekâmı nasıl bağlarım?</b></summary>${rehber()}</details>`;
  };
  function rehber() {
    return `<ol><li>Sağlayıcınızın sitesinden bir <b>API anahtarı</b> alın: <a href="${SAG.claude.link}" target="_blank" rel="noopener">Claude</a> · <a href="${SAG.openai.link}" target="_blank" rel="noopener">OpenAI</a> · <a href="${SAG.gemini.link}" target="_blank" rel="noopener">Gemini</a>. Kullanım ücretini sağlayıcı kendi hesabınızdan alır.</li>
      <li><b>⚙️ Bağlantı</b>'ya basın, sağlayıcıyı seçin, anahtarı yapıştırın, <b>Bağlantıyı dene</b>'ye basın.</li>
      <li>Bilgisayarınızda çalışan ücretsiz bir model de bağlanabilir (Ollama / LM Studio): "OpenAI uyumlu" seçin, adres <code>http://localhost:11434/v1</code>, model adı (örn. llama3.1). Ollama'da tarayıcı erişimi için <code>OLLAMA_ORIGINS=*</code> ayarı gerekir.</li></ol>
      <p class="soluk">Güvenlik: anahtar yalnız bu tarayıcıda saklanır, hiçbir sunucumuza gitmez; istek doğrudan seçtiğiniz servise gider. Ortak kullanılan bilgisayarda işiniz bitince "Anahtarı sil"e basın. Sağlayıcı panelinden harcama sınırı koymanızı öneririz.</p>`;
  }
  function ayarPenceresi() {
    const a = ayar(), d = document.createElement('div'); d.className = 'yz-perde';
    const ciz = () => { const s = SAG[a.sag];
      d.innerHTML = `<form class="kart-kutu yz-ayar"><h2>⚙️ Yapay zekâ bağlantısı</h2>
        <label>Sağlayıcı <select name="sag">${Object.entries(SAG).map(([k, v]) => `<option value="${k}" ${k === a.sag ? 'selected' : ''}>${v.ad}</option>`).join('')}</select></label>
        ${a.sag === 'uyumlu' || a.sag === 'openai' ? `<label>Adres (base URL) <input name="url" value="${esc(a.url || s.url)}"></label>` : ''}
        <label>Model <span class="yz-model"><input name="model" list="yz-modeller" value="${esc(a.model || s.model)}" placeholder="${a.sag === 'claude' ? '' : 'sağlayıcınızın model adı'}" ${a.sag === 'claude' ? '' : 'required'}><button class="btn" type="button" data-modeller>📋 Modelleri getir</button></span></label><datalist id="yz-modeller">${s.modeller.map(m => `<option value="${m}">`).join('')}</datalist>
        <label>API anahtarı <input name="anahtar" type="password" autocomplete="off" value="${esc(a.anahtar)}" placeholder="${s.anahtar}"></label>
        ${s.link ? `<p class="soluk yz-kucuk">Anahtar almak için: <a href="${s.link}" target="_blank" rel="noopener">${s.link.replace('https://', '')}</a></p>` : ''}
        <label class="cip"><input type="checkbox" name="adGizle" ${a.adGizle ? 'checked' : ''}> Öğrenci adlarını gönderme (önerilir)</label>
        <p id="yz-test" class="yz-kucuk"></p>
        <div class="satir"><button class="btn ana" type="submit">Kaydet</button><button class="btn" type="button" data-dene>Bağlantıyı dene</button><button class="btn" type="button" data-sil>Anahtarı sil</button><button class="btn" type="button" data-kapat>Kapat</button></div></form>`;
      const f = d.querySelector('form'), oku = () => { a.sag = f.sag.value; if (f.url) a.url = f.url.value.trim(); a.model = f.model.value.trim(); a.anahtar = f.anahtar.value.trim(); a.adGizle = f.adGizle.checked; };
      f.sag.onchange = () => { a.sag = f.sag.value; a.model = ''; a.url = ''; ciz(); };
      f.onsubmit = e => { e.preventDefault(); oku(); ayarYaz(a); d.remove(); U.ciz(); };
      f.querySelector('[data-kapat]').onclick = () => d.remove();
      f.querySelector('[data-sil]').onclick = () => { a.anahtar = ''; ayarYaz(Object.assign(ayar(), { anahtar: '' })); ciz(); };
      f.querySelector('[data-modeller]').onclick = async () => { oku(); const t = d.querySelector('#yz-test'); t.textContent = '⏳ Modeller getiriliyor…'; t.className = 'yz-kucuk';
        try { const l = await modelleriGetir(a); if (!l.length) throw new Error('Liste boş geldi.');
          d.querySelector('#yz-modeller').innerHTML = l.map(m => `<option value="${esc(m)}">`).join('');
          if (!l.includes(f.model.value)) f.model.value = l.find(m => /flash-latest|opus|mini/.test(m)) || l[0];
          t.textContent = `✅ Anahtar geçerli, ${l.length} model bulundu. Model kutusuna tıklayıp listeden seçebilirsiniz.`; t.className = 'yz-kucuk yz-ok'; }
        catch (e) { t.textContent = '❌ ' + e.message; t.className = 'yz-kucuk yz-hata'; } };
      f.querySelector('[data-dene]').onclick = async () => { oku(); ayarYaz(a); const t = d.querySelector('#yz-test'); t.textContent = '⏳ Deneniyor…'; t.className = 'yz-kucuk';
        try { const c = await cagir('Reply with exactly: Merhaba öğretmenim! 👋'); t.textContent = '✅ Bağlandı: ' + c.trim().slice(0, 80); t.className = 'yz-kucuk yz-ok'; }
        catch (e) { t.textContent = '❌ ' + e.message; t.className = 'yz-kucuk yz-hata'; } };
    };
    ciz(); document.body.appendChild(d);
  }
  function formIstem(f) {
    const a = ayar(), g = G.find(x => x.id === D.gorev), b = baglam(U.S(), U.HS()), x = {};
    ['not', 'sure', 'adet', 'agirlik', 'kelimeler'].forEach(k => { if (f[k]) x[k] = f[k].value.trim(); });
    if (f.ogrenci) { D.ogr = f.ogrenci.value; if (D.ogr) x.ogr = ogrBaglam(D.ogr, a.adGizle); }
    if (g.id === 'ozel' && !x.ogr) return null;
    if (x.agirlik) D.agirlik = x.agirlik;
    return { g, b, istem: g.istem(b.metin, x).replace(/\n{3,}/g, '\n\n').trim() };
  }
  let kontrol = null;
  EK.asistan = () => {
    const k = document.querySelector('[data-yzayar]'); if (!k) return; k.onclick = ayarPenceresi;
    document.querySelectorAll('[data-gorev]').forEach(b => b.onclick = () => { D.gorev = b.dataset.gorev; U.ciz(); });
    const f = $('#yz-form');
    f.querySelector('[data-istem]').onclick = async () => { const r = formIstem(f); if (!r) return alert('Önce portföyden bir öğrenci seçin.');
      const t = 'SYSTEM:\n' + SISTEM + '\n\nTASK:\n' + r.istem; try { await navigator.clipboard.writeText(t); alert('İstem kopyalandı. ChatGPT / Claude / Gemini sohbetine yapıştırın.'); } catch (e) { prompt('Kopyalayın:', t); } };
    f.onsubmit = async e => { e.preventDefault(); const r = formIstem(f); if (!r) return alert('Önce portföyden bir öğrenci seçin.');
      D.metin = ''; D.calisiyor = r; D.baslik = r.g.ad + ' — ' + r.b.kisa; D.ikon = r.g.ikon; D.kisa = r.b.kisa; U.ciz();
      const sk = $('.yz-sonuc'); if (sk && sk.scrollIntoView) sk.scrollIntoView({ block: 'start' });
      kontrol = new AbortController(); const el = () => $('#yz-cikti');
      let son = 0; const guncelle = tam => { D.metin = tam; const t = Date.now(); if (t - son > 120 && el()) { son = t; el().innerHTML = md(tam); } };
      try { D.metin = await cagir(r.istem, (d, tam) => guncelle(tam), kontrol.signal); D.kim = kimAd(ayar()); }
      catch (err) { D.metin = (D.metin ? D.metin + '\n\n' : '') + (err.name === 'AbortError' ? '_(Durduruldu.)_' : '**❌ ' + err.message + '**'); }
      D.calisiyor = null; kontrol = null; if (el()) { el().innerHTML = md(D.metin); const du = $('[data-yzdur]'); if (du) du.hidden = true; } };
    const q = s => document.querySelector(s);
    if (q('[data-yzdur]')) q('[data-yzdur]').onclick = () => kontrol && kontrol.abort();
    if (q('[data-yzkopya]')) q('[data-yzkopya]').onclick = () => navigator.clipboard.writeText(D.metin).then(() => alert('Kopyalandı.'));
    if (q('[data-yzbas]')) q('[data-yzbas]').onclick = () => bas(baskiHTML(D.baslik || 'Materyal', D.metin, D.kim || ''));
    if (q('[data-yzatolye]')) q('[data-yzatolye]').onclick = () => ATOLYE.ac({ baslik: D.baslik, metin: D.metin, kim: D.kim });
    if (q('[data-yztahta]')) q('[data-yztahta]').onclick = () => tahta(D.baslik, D.metin);
    if (q('[data-yzkaydet]')) q('[data-yzkaydet]').onclick = () => { if (!D.metin) return; arsivEkle({ id: 'm' + Date.now().toString(36), baslik: D.baslik, ikon: D.ikon, kisa: D.kisa, metin: D.metin, kim: D.kim, tarih: Date.now() }); U.ciz(); };
    document.querySelectorAll('[data-aratolye]').forEach(b => b.onclick = () => ATOLYE.ac(arsiv().find(y => y.id === b.dataset.aratolye)));
    document.querySelectorAll('[data-arac]').forEach(b => b.onclick = () => { const x = arsiv().find(y => y.id === b.dataset.arac); if (x.html) return ATOLYE.ac(x); Object.assign(D, { metin: x.metin, baslik: x.baslik, ikon: x.ikon, kisa: x.kisa, kim: x.kim }); U.ciz(); scrollTo(0, 0); });
    document.querySelectorAll('[data-arbas]').forEach(b => b.onclick = () => { const x = arsiv().find(y => y.id === b.dataset.arbas); bas(x.html ? ATOLYE.temizle(x.html) : baskiHTML(x.baslik, x.metin, x.kim || '')); });
    document.querySelectorAll('[data-arsil]').forEach(b => b.onclick = () => { if (confirm('Arşivden silinsin mi?')) { O.yaz('arsiv', arsiv().filter(y => y.id !== b.dataset.arsil)); U.ciz(); } });
  };
  function tahta(baslik, metin) {
    const d = document.createElement('div'); d.className = 'yz-tahta';
    d.innerHTML = `<div class="yz-tahta-bar"><b>${esc(baslik || '')}</b><span><button class="btn" data-k="-">A−</button><button class="btn" data-k="+">A+</button><button class="btn" data-k="x">✕</button></span></div><div class="yz-tahta-govde">${md(metin.split(/^#{1,4}\s*(answer key|cevap anahtar)/im)[0])}</div>`;
    let boy = 26; const g = d.querySelector('.yz-tahta-govde'); g.style.fontSize = boy + 'px';
    d.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const k = b.dataset.k; if (k === 'x') { d.remove(); if (document.fullscreenElement) document.exitFullscreen(); return; } boy = Math.max(14, Math.min(60, boy + (k === '+' ? 4 : -4))); g.style.fontSize = boy + 'px'; });
    document.body.appendChild(d); if (d.requestFullscreen) d.requestFullscreen().catch(() => {});
  }

  window.YZ = { cagir, hazir: () => hazir(ayar()), md, baskiHTML, bas, arsivEkle, SISTEM, G, baglam, istemKopyala: async t => { const m = 'SYSTEM:\n' + SISTEM + '\n\nTASK:\n' + t; try { await navigator.clipboard.writeText(m); alert('İstem kopyalandı. ChatGPT / Claude / Gemini sohbetine yapıştırın.'); } catch (e) { prompt('Kopyalayın:', m); } } };
})();
