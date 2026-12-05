/* Derslerim · Dersi Başlat (öğretmen + öğrenci ekranı) · Dinleme · Online ders (Zoom/Teams) · Ödevler
   Ortak öğretmenin geliştirme raporuna göre (2.2-2.6, 2.8, 3.4). app.js'e UYGULAMA.SAYFA / EK üzerinden bağlanır. */
(function () {
  const O = ORTAK, $ = O.$, $$ = O.$$, esc = O.esc, U = window.UYGULAMA, SAYFA = U.SAYFA, EK = U.EK;
  const GUN = ['', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma'];
  const DERS_SAATI = 8;
  const rozet = '<span class="rozet claude">✦ Claude</span>';
  const OGR_URL = () => (location.protocol.startsWith('http') ? location.href.split('#')[0].split('?')[0].replace(/[^/]*$/, '') : 'https://alibaklaea.github.io/ingilizce-ogretmenler-odasi/') + 'ogrenci.html';
  const b64 = o => btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const siniflar = () => O.siniflar();
  const sinifYaz = (c) => { const cs = siniflar(), i = cs.findIndex(x => x.kod === c.kod); if (i >= 0) { cs[i] = c; O.yaz('siniflar', cs); } };
  const sinifBul = kod => siniflar().find(c => c.kod === kod);
  const program = () => O.oku('dersProgrami', {}); // {"g-d": kod}

  /* ---------- şube ilerlemesi: sıradaki ders ---------- */
  const temaHaftasiMi = (s, hi) => O.haftalar(s)[hi] && O.haftalar(s)[hi].u != null;
  const ilerleme = (c) => { let p = c.ilerleme; if (!p) { let hi = O.buHafta(c.sinif); while (hi < O.haftalar(c.sinif).length - 1 && !temaHaftasiMi(c.sinif, hi)) hi++; p = { hi, d: 0, asama: 0 }; } return p; };
  const sonraki = (c, p) => { const H = O.sinif(c.sinif).saat; let { hi, d } = p; d++; if (d >= H) { d = 0; hi++; while (hi < O.haftalar(c.sinif).length - 1 && !temaHaftasiMi(c.sinif, hi)) hi++; } return { hi, d, asama: 0 }; };

  /* ---------- ders aşamaları ---------- */
  const OYUN_AD = id => (OYUN.LISTE.find(o => o.id === id) || {}).ad || id;
  function dersKur(c, p) {
    const s = c.sinif, hi = p.hi, d = p.d, h = O.haftalar(s)[hi], u = h.u, a = O.asama(s, hi), un = O.unite(s, u), ark = ARKADAS[s];
    const ks = un.kelimeler, yeni = ks.slice(...a.kelime), onceki = (d === 0 && a.sira === 1 && u > 0) ? O.unite(s, u - 1).kelimeler : ks;
    const uo = (UOYUN[s] || [])[u] || [];
    const oyunlar = [...uo.map((x, j) => ({ id: 'u' + j, ad: x.ad + ' · ' + OYUN.UTUR[x.t].ad })), { id: 'hafiza', ad: OYUN_AD('hafiza') }, { id: 'halat', ad: OYUN_AD('halat') }, { id: 'eksik', ad: OYUN_AD('eksik') }, { id: 'cumle', ad: OYUN_AD('cumle') }, { id: 'av', ad: OYUN_AD('av') }];
    const oyunSira = (a.no + d) % oyunlar.length;
    const ktb = O.kitap(s, hi, d), dinlemeli = ktb ? ktb.bec.some(e => e === 'L' || e === 'DS') : ([2, 3, 4].includes(a.no) && (d % 2 === 1 || a.no === 3));
    const sorular = O.sec(ks, 3).map(k => ({ k, sec: O.karistir([k].concat(O.sec(ks.filter(x => x.en !== k.en), 2))) }));
    const kt = O.kitap(s, hi, d), kitapSayfa = kt ? `${kt.b}${kt.sn > kt.b ? '–' + kt.sn : ''}` : (c.sayfa || '');
    const asamalar = [
      { tip: 'tekrar', ad: d === 0 && a.sira === 1 ? 'Önceki dersin tekrarı' : 'Isınma ve tekrar', dk: 5, ikon: '🔁', kelimeler: O.sec(onceki, 6),
        amac: 'Önceki kelimeleri hatırlatmak, derse hazırlamak (iyi oluş + ön bilgi).',
        yonerge: ['Good morning, everyone! How are you today?', 'Look at the board. What\'s this?', 'Say it together!', 'Well done!'] },
      { tip: 'yeni', ad: 'Yeni kelimeler', dk: 7, ikon: '🔤', kelimeler: yeni,
        amac: `Hedef kelimeleri resim + ses ile sunmak (${a.no === 0 ? 'ilk 5 kelime' : 'tüm kelimeler'}). Koro tekrarı, gölge tekrar, fısıltı zinciri.`,
        yonerge: ['Look and listen.', 'Listen and repeat, please.', 'Say it louder!', 'Whisper it to your friend.'] },
      { tip: 'kitap', ad: 'Ders kitabı etkinliği', dk: 8, ikon: '📖', sayfa: kitapSayfa, kt,
        amac: 'Ders kitabındaki ilgili etkinliği yapmak. Uygulama kitabın yerine geçmez; kitabı destekler.',
        yonerge: [`Open your books at page ${kitapSayfa || '…'}, please.`, 'Look at the pictures.', 'Listen and point.', 'Work in pairs.', 'Let\'s check the answers.'] },
      dinlemeli ? dinlemeAsamasi(s, un, ark) : konusmaAsamasi(s, un, ark),
      { tip: 'oyun', ad: 'Pekiştirme oyunu', dk: 8, ikon: '🎮', oyun: oyunlar[oyunSira].id, oyunAd: oyunlar[oyunSira].ad, alternatifler: oyunlar,
        amac: 'Kelimeleri ve kalıbı oyunla pekiştirmek. Sonuç sınıf raporuna kaydedilir.',
        yonerge: ['Let\'s play a game!', 'Team A, it\'s your turn.', 'Come to the board, please.', 'Great job, everybody!'] },
      { tip: 'degerlendirme', ad: 'Değerlendirme', dk: 3, ikon: '✅', sorular,
        amac: 'Kısa kontrol: hedef kelimeleri tanıyorlar mı? Sınıfça cevap, öğretmen gözlem.',
        yonerge: ['Look at number one. Which word is it?', 'Show me with your fingers: one, two or three?'] },
      { tip: 'odev', ad: 'Kapanış ve ödev', dk: 2, ikon: '📌',
        amac: 'Dersi özetlemek, ödevi vermek (öğrenci uygulamasına gönderilir).',
        yonerge: ['What did we learn today?', 'Your homework is on your phone.', 'See you next lesson. Goodbye!'] }];
    if (!dinlemeli) asamalar[3].alternatif = dinlemeAsamasi(s, un, ark); else asamalar[3].alternatif = konusmaAsamasi(s, un, ark);
    return { s, u, hi, d, h, a, un, ark, asamalar };
  }
  function konusmaAsamasi(s, un, ark) {
    return { tip: 'konusma', ad: 'Konuşma çalışması', dk: 7, ikon: '🗣️', diyalog: un.sohbet.map(t => [t[0], t[1]]), kalip: un.cumle.k, ornekler: un.cumle.o,
      amac: 'Model diyalogu ikili canlandırma, sonra kalıpla kendi cümlesini kurma (Speaking).',
      yonerge: ['Listen to the dialogue.', 'Now work in pairs. Student A, you are ' + ark.ad + '.', 'Change roles!', 'Who wants to act it out?'] };
  }
  function dinlemeAsamasi(s, un, ark) {
    const kim = s <= 4 ? 'Ece' : 'Can', sat = un.sohbet.flatMap(t => [[ark.ad, t[0]], [kim, t[1]]]);
    const sorular = un.sohbet.map((t, i) => ({ q: `${ark.ad}: “${t[0]}” — What does ${kim} say?`, sec: O.karistir([t[1], t[2], t[3]], 11 + i), dogru: t[1] }));
    return { tip: 'dinleme', ad: 'Dinleme etkinliği', dk: 8, ikon: '🎧', satirlar: sat, kim, sorular,
      oncesi: [`Who is ${ark.ad}? Where is ${ark.ad.endsWith('a') ? 'she' : 'he'} from?`, 'Look at the pictures. What can you see?', 'What do you think they talk about?'],
      kelimeler: O.sec(un.kelimeler, 4),
      amac: 'Dinleme: önce tahmin (L1), genel anlam (L2), ayrıntı (L3). Metin öğrencilere gösterilmez.',
      yonerge: ['Listen. Don\'t look at the text.', 'Listen again and choose the answer.', 'Let\'s check together.'] };
  }

  /* ---------- öğrenci görünümü (tahta / ikinci pencere) ---------- */
  function ogrenciHTML(st, ctx, durum) {
    const ark = ctx.ark;
    switch (st.tip) {
      case 'tekrar': return `<div class="og-baslik">🔁 Let's remember!</div><div class="og-izgara">${st.kelimeler.map(k => `<div class="og-kart"><span class="emo">${k.e}</span>${durum.goster ? `<b>${esc(k.en)}</b>` : '<b class="gizli">?</b>'}</div>`).join('')}</div>`;
      case 'yeni': { const k = st.kelimeler[durum.i % st.kelimeler.length]; return `<div class="og-baslik">🔤 New words · ${durum.i % st.kelimeler.length + 1}/${st.kelimeler.length}</div><div class="og-tek"><span class="emo dev2">${k.e}</span><b>${esc(k.en)}</b></div>`; }
      case 'kitap': if (durum.kitap) return `<div class="og-pdf"><canvas data-kgtahta></canvas><div class="kg-durum">Sayfa yükleniyor…</div></div>`;
        if (durum.destek != null) { const x = destekler(st, ctx)[durum.destek]; if (x && x.tahta) return DESTEK.tahtaHTML(x.tahta); }
        return `<div class="og-kitap"><span class="emo dev2">📖</span><h2>Open your books!</h2>${st.sayfa ? `<p class="og-sayfa">Page ${esc(st.sayfa)}</p>` : ''}${st.kt && st.kt.etk.length ? `<p class="og-kalip">Activities ${st.kt.etk.join(', ')}</p>` : ''}<p class="og-kalip">${esc(ctx.un.cumle.k)}</p></div>`;
      case 'konusma': return `<div class="og-baslik">🗣️ Let's talk! <small>${ark.simge} ${esc(ark.ad)} & you</small></div>
        <div class="og-diyalog">${st.diyalog.map((t, i) => `<p class="a"><b>A</b> ${esc(t[0])}</p><p class="b"><b>B</b> ${durum.goster || i === 0 ? esc(t[1]) : '…………'}</p>`).join('')}</div>
        <p class="og-kalip">Your turn: ${esc(st.kalip)}</p>`;
      case 'dinleme': return `<div class="og-baslik">🎧 Listening ${durum.dinleme ? '· ' + (durum.dinleme === 'once' ? 'Before you listen' : 'Listen and choose') : ''}</div>
        ${durum.dinleme === 'secim' ? `<ol class="og-sorular">${st.sorular.map((q, i) => `<li><p>${esc(q.q.replace(/ — .*/, ''))} — What does ${esc(st.kim)} say?</p>${q.sec.map((x, j) => `<span class="${durum.goster && x === q.dogru ? 'dogru' : ''}">${'abc'[j]}) ${esc(x)}</span>`).join('')}</li>`).join('')}</ol>`
          : `<div class="og-izgara k4">${st.kelimeler.map(k => `<div class="og-kart"><span class="emo">${k.e}</span></div>`).join('')}</div><ul class="og-once">${st.oncesi.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`}
        <div class="og-dalga ${durum.caliyor ? 'caliyor' : ''}">${'<i></i>'.repeat(24)}</div>`;
      case 'oyun': return '<div id="og-oyun" class="oyun-alan og-oyun"></div>';
      case 'degerlendirme': return `<div class="og-baslik">✅ Quick check</div><div class="og-test">${st.sorular.map((q, i) => `<div class="og-soru"><span class="no">${i + 1}</span><span class="emo">${q.k.e}</span><div>${q.sec.map((x, j) => `<span class="${durum.goster && x.en === q.k.en ? 'dogru' : ''}">${j + 1}) ${esc(x.en)}</span>`).join('')}</div></div>`).join('')}</div>`;
      case 'odev': return `<div class="og-kitap"><span class="emo dev2">📌</span><h2>Homework</h2><p>Open <b>English Club</b> on your phone 📱</p><p class="og-kalip">See you next lesson! 👋</p></div>`;
    }
    return '';
  }
  function ogrenciBagla(kok, st, ctx, durum) {
    if (st.tip === 'kitap' && window.KG) KG.varMi(ctx.un.s, 'dk').then(v => v && KG.belge(ctx.un.s, 'dk')).catch(() => { }); // kitabı önceden hazırla
    const tv = kok.querySelector('[data-kgtahta]');
    if (tv && window.KG) KG.ciz(tv, ctx.un.s, 'dk', durum.kitap, 'sayfa').then(() => { const d = kok.querySelector('.og-pdf .kg-durum'); if (d) d.remove(); })
      .catch(() => { const d = kok.querySelector('.og-pdf .kg-durum'); if (d) d.textContent = 'Kitap bu cihazda açılamadı. Bu bilgisayarda kitabın PDF\'ini bir kez seçin (Kitabı aç).'; });
    if (st.tip === 'oyun') {
      const alan = kok.querySelector('#og-oyun'); if (!alan) return;
      const id = durum.oyun || st.oyun, uo = /^u\d$/.test(id) ? ((UOYUN[ctx.s] || [])[ctx.u] || [])[+id.slice(1)] : null, motor = uo ? uo.t : id;
      const havuz = O.sinif(ctx.s).uniteler.flatMap((_, i) => O.unite(ctx.s, i).kelimeler);
      OYUN.dur(); OYUN[motor](alan, { uo, u: ctx.un, kelimeler: ctx.un.kelimeler, havuz, mod: 'tahta', oyuncular: ['Team A', 'Team B'],
        kayit: r => { O.sonucEkle({ o: r.takim ? r.o : 'Sınıf', k: ctx.kod, s: ctx.s, u: ctx.u, h: ctx.h.no, t: uo ? uo.t : id, p: r.p, m: r.m, tahta: 1 }); return 'Kaydedildi'; } });
    }
  }

  /* ---------- dinleme oynatıcı (TTS, iki ses) ---------- */
  let dinlemeDur = false;
  function dinlemeCal(st, ctx, hiz, bas, tek) {
    if (!O.sesVar()) return; speechSynthesis.cancel(); dinlemeDur = false;
    const sat = st.satirlar; let i = bas || 0;
    const sonr = () => { if (dinlemeDur || i >= sat.length || (tek && i > bas)) { kanal && kanal.postMessage({ tip: 'calma', caliyor: false }); return; }
      const [kim, metin] = sat[i++];
      if (window.MEDYA && MEDYA.cal(metin, () => setTimeout(sonr, 450))) return; // öğretmenin kaydettiği gerçek ses
      const u = new SpeechSynthesisUtterance(metin); u.lang = kim === ctx.ark.ad ? ctx.ark.ses : 'en-US'; u.rate = hiz; u.pitch = kim === ctx.ark.ad ? 1.05 : 1.35;
      const secilen = O.ayar(kim === ctx.ark.ad ? 'sesArk' : 'sesOgr'), sv = secilen && speechSynthesis.getVoices().find(v => v.name === secilen);
      const v = sv || speechSynthesis.getVoices().find(v => v.lang.replace('_', '-') === u.lang) || speechSynthesis.getVoices().find(v => v.lang.startsWith('en')); if (v) { u.voice = v; if (sv) { u.lang = sv.lang; u.pitch = 1; } }
      u.onend = () => setTimeout(sonr, 450); speechSynthesis.speak(u); };
    kanal && kanal.postMessage({ tip: 'calma', caliyor: true }); sonr();
  }

  /* ---------- kitaba destek (js/destek.js) ---------- */
  const destekler = (st, ctx) => window.DESTEK && st.kt ? DESTEK.oner(ctx.un.s, st.kt, ctx.un, 2) : [];
  function destekPanel(st, ctx, durum) {
    const l = destekler(st, ctx); if (!l.length) return '';
    return `<div class="dp-blok"><h4>🧩 Kitaba destek</h4>${l.map((x, i) => DESTEK.kartHTML(x, i, true)).join('')}${durum.destek != null ? '<button class="btn" data-destek="-1">↩ Tahtada kitap sayfasına dön</button>' : ''}</div>`;
  }

  /* ---------- öğretmen paneli ---------- */
  function ogretmenHTML(st, ctx, durum) {
    const yon = `<div class="dp-blok"><h4>🗣️ Sınıf dili (söyleyin)</h4>${st.yonerge.map(y => `<p class="yon"><button class="mini-btn" data-oku="${esc(y)}">🔊</button> ${esc(y)}</p>`).join('')}</div>`;
    let ozel = '';
    if (st.tip === 'tekrar') ozel = `<div class="dp-blok"><h4>Beklenen cevaplar</h4><p>${st.kelimeler.map(k => `${k.e} ${esc(k.en)}`).join(' · ')}</p><button class="btn" data-k="goster">${durum.goster ? '🙈 Kelimeleri gizle' : '👁 Kelimeleri göster'}</button></div>`;
    if (st.tip === 'yeni') { const k = st.kelimeler[durum.i % st.kelimeler.length]; ozel = `<div class="dp-blok"><h4>${esc(k.en)} · ${esc(k.tr)}</h4><p class="soluk">Örnek: ${esc(ctx.un.cumle.o.find(c => c.toLowerCase().includes(k.en.toLowerCase().split(' ')[0])) || ctx.un.cumle.o[0])}</p>
      <div class="satir"><button class="btn" data-k="geri">◀</button><button class="btn ana" data-k="ses">🔊 Söyle</button><button class="btn" data-k="ileri">▶</button></div><p class="soluk">${st.kelimeler.map((x, j) => j === durum.i % st.kelimeler.length ? `<b>${esc(x.en)}</b>` : esc(x.en)).join(' · ')}</p></div>`; }
    if (st.tip === 'kitap') ozel = st.kt ? `<div class="dp-blok"><h4>📖 ${esc(st.kt.ad)}</h4><p><b>Sayfa ${esc(st.sayfa)}</b> · ${esc(O.kitapBec(st.kt))}${st.kt.etk.length ? ' · etkinlik ' + st.kt.etk.join(', ') : ''}</p><div class="satir"><button class="btn ${durum.kitap ? '' : 'ana'}" data-k="kitaptahta">${durum.kitap ? '🙈 Sayfayı tahtadan kaldır' : '🖥️ Sayfayı tahtada göster'}</button>${durum.kitap ? `<button class="btn" data-k="kp-">◀</button><b>s. ${durum.kitap - (KITAP[ctx.un.s] ? KITAP[ctx.un.s].kayma : 0)}</b><button class="btn" data-k="kp+">▶</button>` : ''}</div>
      <div class="satir"><button class="btn" data-kitapac="${ctx.un.s}|dk|${st.kt.bas}|${st.kt.son}">📖 Kitabı aç</button>${st.kt.ok ? `<button class="btn" data-kitapac="${ctx.un.s}|ok|${st.kt.bas}|${st.kt.son}">👩‍🏫 Öğretmen kılavuzu</button><a class="btn" target="_blank" rel="noopener" href="${st.kt.etkUrl}">🖥️ Etkileşimli kitap</a>` : ''}</div>
      <p class="soluk">${st.kt.ok ? 'Kılavuzda her etkinliğin nasıl yapılacağı ve cevaplar bu sayfada.' : 'İlk açışta kitabın PDF\'ini bir kez seçin (yalnız bu cihazda saklanır).'} Başka bir sayfada kaldıysanız Derslerim → Şube ayarları'na yazın.</p></div>${destekPanel(st, ctx, durum)}`
      : `<div class="dp-blok"><h4>Ders kitabı</h4><label>Kitapta kaldığınız sayfa <input data-sayfa value="${esc(st.sayfa)}" inputmode="numeric" style="width:90px"></label><p class="soluk">${esc(ctx.c.kitap || 'Ders kitabı')} · Sayfa numarası sonraki derse de taşınır.</p></div>`;
    if (st.tip === 'konusma') ozel = `<div class="dp-blok"><h4>Model diyalog (B cevapları)</h4>${st.diyalog.map(t => `<p>A: ${esc(t[0])}<br><b>B: ${esc(t[1])}</b></p>`).join('')}<button class="btn" data-k="goster">${durum.goster ? '🙈 B cevaplarını gizle' : '👁 B cevaplarını göster'}</button>
      <h4>Kalıp örnekleri</h4><ul>${st.ornekler.map(o => `<li>${esc(o)}</li>`).join('')}</ul><p class="soluk">İkili çalışma: A ${esc(ctx.ark.ad)} olur, B kendisi. 2 dk sonra rol değişimi; 2 gönüllü çift tahtada canlandırır.</p></div>`;
    if (st.tip === 'dinleme') ozel = `<div class="dp-blok"><h4>🎧 Dinleme kontrolü</h4>
      <div class="satir"><button class="btn ${durum.dinleme !== 'secim' ? 'ana' : ''}" data-k="once">1. Dinleme öncesi</button><button class="btn ${durum.dinleme === 'secim' ? 'ana' : ''}" data-k="secim">2. Dinle ve seç</button></div>
      <div class="satir"><button class="btn ana" data-k="cal">▶ Dinlet</button><button class="btn" data-k="durdur">⏸</button>
      <select data-hiz>${[0.7, 0.85, 1].map(x => `<option value="${x}" ${durum.hiz == x ? 'selected' : ''}>${x === 1 ? 'Normal' : x === 0.85 ? 'Biraz yavaş' : 'Yavaş'} (${x})</option>`).join('')}</select></div>
      <h4>Dinleme metni (yalnız öğretmen)</h4><div class="dp-metin">${st.satirlar.map(([k, m], j) => `<p><button class="mini-btn" data-satir="${j}">▶</button> <b>${esc(k)}:</b> ${esc(m)}</p>`).join('')}</div>
      <h4>Cevap anahtarı</h4><ol>${st.sorular.map(q => `<li>${esc(q.dogru)}</li>`).join('')}</ol><button class="btn" data-k="goster">${durum.goster ? '🙈 Cevapları gizle' : '👁 Cevapları tahtada göster'}</button></div>`;
    if (st.tip === 'oyun') ozel = `<div class="dp-blok"><h4>Oyun: ${esc((st.alternatifler.find(x => x.id === (durum.oyun || st.oyun)) || {}).ad || '')}</h4>
      <label>Başka oyun seç <select data-oyunsec>${st.alternatifler.map(x => `<option value="${x.id}" ${x.id === (durum.oyun || st.oyun) ? 'selected' : ''}>${esc(x.ad)}</option>`).join('')}</select></label>
      <p class="soluk">Oyun öğrenci ekranında oynanır; sınıf iki takıma ayrılır, sırayla tahtaya gelir. Sonuç raporlara kaydedilir.</p></div>`;
    if (st.tip === 'degerlendirme') ozel = `<div class="dp-blok"><h4>Cevap anahtarı</h4><ol>${st.sorular.map(q => `<li>${q.k.e} <b>${esc(q.k.en)}</b> (${q.sec.findIndex(x => x.en === q.k.en) + 1})</li>`).join('')}</ol><button class="btn" data-k="goster">${durum.goster ? '🙈 Gizle' : '👁 Cevapları göster'}</button></div>`;
    if (st.tip === 'odev') ozel = `<div class="dp-blok"><h4>📌 Ödev</h4>${odevFormHTML(ctx.c, ctx.u)}</div>`;
    return `<div class="dp-amac"><b>${st.ikon} ${esc(st.ad)}</b> · ${st.dk} dk<br><span class="soluk">${esc(st.amac)}</span></div>${yon}${ozel}`;
  }

  /* ---------- Derslerim ---------- */
  const gunOf = (t) => { const g = t.getDay(); return g >= 1 && g <= 5 ? g : null; };
  const yarin = () => { const t = new Date(); t.setDate(t.getDate() + 1); while (!gunOf(t)) t.setDate(t.getDate() + 1); return t; };
  function dersKarti(c, dno) {
    const p = ilerleme(c), h = O.haftalar(c.sinif)[p.hi], a = O.asama(c.sinif, p.hi), un = h && h.u != null ? O.unite(c.sinif, h.u) : null;
    if (!un) return `<div class="ders-kart"><b>${esc(c.ad)}</b> · yıl sonu</div>`;
    const H = O.sinif(c.sinif).saat;
    return `<div class="ders-kart"><div class="dk-sol"><span class="dk-saat">${dno}. ders</span><b class="dk-sinif">${esc(c.ad)}</b></div>
      <div class="dk-orta"><b>${esc(un.ad)}</b> · ${h.no}. hafta · ${p.d + 1}/${H}. ders · ${a.ikon} ${a.ad}<br>
        <span class="soluk">${(k => k ? `📖 Kitap ${O.kitapMetin(k)} (${esc(O.kitapBec(k))}) · ` : c.sayfa ? `📖 s. ${esc(c.sayfa)} · ` : '')(O.kitap(c.sinif, p.hi, p.d))}${un.kelimeler.slice(...a.kelime).map(k => k.e).join(' ')} · ${esc(un.cumle.k)}${p.durum === 'yarim' ? ' · ⏸ yarım kalmıştı' : p.durum === 'tekrar' ? ' · 🔁 tekrar edilecek' : ''}</span></div>
      <div class="dk-sag"><a class="btn ana" href="#ders/${c.kod}">▶ Dersi Başlat</a><a class="btn" href="#hazirlik/${c.kod}">📋 Hazırlık</a><button class="btn" data-paket="${c.kod}">🖨 Yazdırılacaklar</button><a class="btn" href="#odevler/yeni/${c.kod}">📌 Ödev</a>
        ${c.zoom ? `<a class="btn zoom" target="_blank" rel="noopener" href="${O.url(c.zoom)}">🎥 Zoom</a>` : ''}${c.teams ? `<a class="btn teams" target="_blank" rel="noopener" href="${O.url(c.teams)}">🟣 Teams</a>` : ''}</div></div>`;
  }
  SAYFA.derslerim = () => {
    const cs = siniflar(), pr = program(), bg = gunOf(new Date()), yt = yarin(), yg = gunOf(yt);
    const liste = g => Object.keys(pr).filter(k => +k.split('-')[0] === g && sinifBul(pr[k])).sort((a, b) => +a.split('-')[1] - +b.split('-')[1]).map(k => dersKarti(sinifBul(pr[k]), +k.split('-')[1]));
    const bugunL = bg ? liste(bg) : [], yarinL = liste(yg);
    if (!cs.length) return `<div class="sayfa-bas"><div><h1>Derslerim</h1></div></div><div class="kart-kutu"><p>Önce <a href="#siniflar">Sınıflarım</a>'dan şubelerinizi ekleyin (ör. 3-A, 3-B). Sonra burada haftalık ders programınızı bir kez girersiniz.</p></div>`;
    return `<div class="sayfa-bas"><div><h1>Derslerim</h1><p class="soluk">Ders programınızı bir kez girin; her şube kendi hızında, kaldığı yerden devam eder.</p></div>
      <div class="sag"><a class="btn ana" href="#hazirlik">📋 Ders öncesi hazırlık · 🔔 hatırlatma</a><label class="satir">Baskı: <select data-baski><option value="renkli">Renkli</option><option value="sb" ${O.ayar('baski') === 'sb' ? 'selected' : ''}>Siyah-beyaz</option></select></label></div></div>
      <div class="derslerim-gunler"><div class="kart-kutu"><h2>📍 Bugün ${bg ? '· ' + GUN[bg] : '(hafta sonu)'}</h2>${bugunL.join('') || '<p class="soluk">Bugün programda ders yok.</p>'}</div>
      <div class="kart-kutu"><h2>🌙 Yarın · ${GUN[yg]} <small class="soluk">(bir gece önceden hazırlık)</small></h2>${yarinL.join('') || '<p class="soluk">Programda ders yok.</p>'}</div></div>
      <div class="kart-kutu"><h2>🗓️ Haftalık ders programım</h2><p class="soluk">Her hücrede o saatte girdiğiniz şubeyi seçin.</p>
        <div class="tablo-kap"><table class="plan program-tablo"><thead><tr><th>Ders</th>${[1, 2, 3, 4, 5].map(g => `<th>${GUN[g]}</th>`).join('')}</tr></thead><tbody>
        ${Array.from({ length: DERS_SAATI }, (_, i) => `<tr><th>${i + 1}.</th>${[1, 2, 3, 4, 5].map(g => `<td><select data-pr="${g}-${i + 1}"><option value="">—</option>${cs.map(c => `<option value="${c.kod}" ${pr[g + '-' + (i + 1)] === c.kod ? 'selected' : ''}>${esc(c.ad)}</option>`).join('')}</select></td>`).join('')}</tr>`).join('')}</tbody></table></div></div>
      <div class="kart-kutu"><h2>🏫 Şube ayarları</h2><div class="sube-izgara">${cs.map(c => { const p = ilerleme(c), h = O.haftalar(c.sinif)[p.hi];
        return `<form class="sube-k" data-sube="${c.kod}"><h3>${esc(c.ad)} <small class="soluk">${c.kod} · ${c.ogrenciler.length || '?'} öğrenci</small></h3>
          <label>Ders kitabı <input name="kitap" value="${esc(c.kitap || '')}" placeholder="MEB İngilizce ${c.sinif}. sınıf"></label>
          <label>Kitapta kaldığım sayfa <input name="sayfa" value="${esc(c.sayfa || '')}" inputmode="numeric" placeholder="${O.kitapVar(c.sinif) ? 'ör. 34 → o sayfanın dersine geçer' : ''}"></label>
          <label>Sınıf mevcudu <input name="mevcut" type="number" min="1" value="${c.mevcut || c.ogrenciler.length || ''}"></label>
          <label>Zoom linki <input name="zoom" type="url" value="${esc(c.zoom || '')}" placeholder="https://zoom.us/j/…"></label>
          <label>Teams linki <input name="teams" type="url" value="${esc(c.teams || '')}" placeholder="https://teams.microsoft.com/l/meetup-join/…"></label>
          <label>Sıradaki ders <select name="hi">${O.haftalar(c.sinif).map((w, i) => w.u == null ? '' : `<option value="${i}" ${i === p.hi ? 'selected' : ''}>${w.no}. hafta · ${esc(O.sinif(c.sinif).uniteler[w.u].ad)}</option>`).join('')}</select></label>
          <label>Haftanın kaçıncı dersi <select name="d">${Array.from({ length: O.sinif(c.sinif).saat }, (_, j) => `<option value="${j}" ${j === p.d ? 'selected' : ''}>${j + 1}. ders</option>`).join('')}</select></label>
          <button class="btn ana">Kaydet</button>${h ? '' : ''}</form>`; }).join('')}</div></div>`;
  };
  EK.derslerim = () => {
    $$('[data-pr]').forEach(s => s.onchange = () => { const pr = program(); if (s.value) pr[s.dataset.pr] = s.value; else delete pr[s.dataset.pr]; O.yaz('dersProgrami', pr); U.ciz(); });
    $$('[data-sube]').forEach(f => f.onsubmit = e => { e.preventDefault(); const c = sinifBul(f.dataset.sube), eskiSayfa = c.sayfa; ['kitap', 'sayfa', 'zoom', 'teams'].forEach(k => c[k] = f[k].value.trim()); c.mevcut = +f.mevcut.value || null;
      const eskiI = c.ilerleme; c.ilerleme = eskiI && eskiI.hi === +f.hi.value && eskiI.d === +f.d.value ? eskiI : { hi: +f.hi.value, d: +f.d.value, asama: 0 };
      const sd = c.sayfa && c.sayfa !== eskiSayfa ? O.sayfadanDers(c.sinif, c.sayfa) : null; if (sd) c.ilerleme = { hi: sd.hi, d: sd.d, asama: 0 }; sinifYaz(c); O.sunucuGetir({ islem: 'sinif-kaydet', anahtar: O.ayar('anahtar', ''), veri: JSON.stringify(c) }).catch(() => { }); f.querySelector('.ana').textContent = '✅ Kaydedildi'; setTimeout(U.ciz, 700); });
    const bs = $('[data-baski]'); if (bs) bs.onchange = () => O.ayarYaz('baski', bs.value);
    $$('[data-paket]').forEach(b => b.onclick = () => yazdirmaPaketi(sinifBul(b.dataset.paket)));
  };
  function yazdirmaPaketi(c) {
    const p = ilerleme(c), ctx = dersKur(c, p), n = c.mevcut || c.ogrenciler.length || 1, sb = O.ayar('baski') === 'sb';
    const kapak = `<section class="a4"><header class="a4-ust"><b>Yazdırma paketi · ${esc(c.ad)}</b><span>${ctx.h.no}. hafta · ${p.d + 1}. ders · ${esc(ctx.un.ad)}</span></header>
      <table class="rubrik"><tr><th>Materyal</th><th>Kopya</th><th>Not</th></tr>
      <tr><td>Etkinlik kâğıdı (2 sayfa: kâğıt + cevap anahtarı)</td><td><b>${n}</b> öğrenci + 1 öğretmen</td><td>${sb ? 'Siyah-beyaz' : 'Renkli'} · cevap sayfasını yalnız 1 kopya basın</td></tr>
      <tr><td>Konuşma sınavı soru kartları</td><td>1 (kesilir)</td><td>Konuşma aşaması için</td></tr></table>
      <p>Ders akışı: ${ctx.asamalar.map(a => `${a.ikon} ${esc(a.ad)} (${a.dk} dk)`).join(' → ')}</p></section>`;
    $('#baski').innerHTML = kapak + U.kagitHTML(c.sinif, ctx.u, Date.now() % 1000) + U.konusmaHTML(c.sinif, [ctx.u]).split('<section class="a4"><header class="a4-ust"><b>Konuşma sınavı değerlendirme')[0];
    document.body.classList.toggle('baski-sb', sb); setTimeout(() => window.print(), 80);
  }

  /* ---------- Dersi Başlat ---------- */
  let kanal = null, D = null;
  const durumYeni = () => ({ i: 0, goster: false, dinleme: 'once', hiz: 0.85, oyun: null, caliyor: false });
  function yayinla() { if (kanal && D) kanal.postMessage({ tip: 'durum', kod: D.c.kod, p: D.p, adim: D.adim, durum: D.durum, ozel: D.ozel }); }
  SAYFA.ders = (kod) => {
    const c = sinifBul(kod); if (!c) return '<div class="kart-kutu">Sınıf bulunamadı. <a href="#derslerim">Derslerim</a></div>';
    const p = ilerleme(c); if (!temaHaftasiMi(c.sinif, p.hi)) { D = null; return `<div class="kart-kutu"><h2>🎓 ${esc(c.ad)}: yılın bütün dersleri tamamlandı</h2><p>Programdaki son temanın son dersi işlendi. Bir dersi yeniden yapmak için <a href="#derslerim">Derslerim</a>'den haftayı ve dersi seçin.</p></div>`; }
    D = { c, p, ctx: dersKur(c, p), adim: p.durum === 'yarim' ? (p.asama || 0) : 0, durum: durumYeni(), ozel: {}, tek: !O.ayar('ikiEkran'), bas: Date.now() };
    D.ctx.c = c; D.ctx.kod = c.kod;
    return '<div class="ders-kok" id="ders-kok"></div>';
  };
  function aktifAsama() { const st = D.ctx.asamalar[D.adim]; return D.ozel[D.adim] === 'alt' && st.alternatif ? st.alternatif : st; }
  function dersCiz() {
    const kok = $('#ders-kok'); if (!kok) return; const ctx = D.ctx, st = aktifAsama(), toplam = ctx.asamalar.reduce((t, a, i) => t + (D.ozel['dk' + i] || a.dk), 0);
    kok.innerHTML = `<div class="ders-bar"><a class="btn" href="#derslerim">✕</a><b>${esc(D.c.ad)} · ${esc(ctx.un.ad)}</b><span class="soluk">${ctx.h.no}. hafta · ${ctx.d + 1}. ders · ${ctx.a.ikon} ${ctx.a.ad} · ${toplam} dk</span>
        <span class="ders-sure" data-sure></span>
        <button class="btn" data-ekran>${D.tek ? '🖥️ Öğrenci ekranını ayrı aç' : '🖥️ Öğrenci ekranı açık'}</button><button class="btn" data-notgiz>👩‍🏫 Notlar</button>
        ${D.c.zoom ? `<a class="btn zoom" target="_blank" rel="noopener" href="${O.url(D.c.zoom)}">🎥 Zoom</a>` : ''}${D.c.teams ? `<a class="btn teams" target="_blank" rel="noopener" href="${O.url(D.c.teams)}">🟣 Teams</a>` : ''}</div>
      <ol class="ders-adimlar">${ctx.asamalar.map((a, i) => { const x = D.ozel[i] === 'alt' && a.alternatif ? a.alternatif : a;
        return `<li class="${i === D.adim ? 'aktif' : i < D.adim ? 'bitti' : ''} ${D.ozel['atla' + i] ? 'atlandi' : ''}" data-git="${i}"><span>${x.ikon}</span><b>${esc(x.ad)}</b><small>${D.ozel['dk' + i] || x.dk} dk</small></li>`; }).join('')}</ol>
      <div class="ders-govde ${D.notGizli ? 'not-gizli' : ''}"><div class="ders-sahne" id="ders-sahne">${D.tek ? ogrenciHTML(st, ctx, D.durum) : `<div class="og-kitap"><span class="emo dev2">🖥️</span><h2>Öğrenci ekranında gösteriliyor</h2><p class="soluk">Akıllı tahtadaki pencere bu adımı gösteriyor.</p></div>`}</div>
        <aside class="ders-panel">${ogretmenHTML(st, ctx, D.durum)}</aside></div>
      <div class="ders-alt"><button class="btn" data-onceki ${D.adim === 0 ? 'disabled' : ''}>◀ Önceki</button>
        <button class="btn" data-dk="-1">−1 dk</button><button class="btn" data-dk="1">+1 dk</button>
        ${st.alternatif || ctx.asamalar[D.adim].alternatif ? `<button class="btn" data-alt>🔄 Alternatif: ${esc((D.ozel[D.adim] === 'alt' ? ctx.asamalar[D.adim] : ctx.asamalar[D.adim].alternatif).ad)}</button>` : ''}
        <button class="btn" data-atla>⏭ Atla</button>
        ${D.adim < ctx.asamalar.length - 1 ? '<button class="btn ana" data-sonraki>Sonraki ▶</button>' : '<button class="btn ana" data-bitir>🏁 Dersi bitir</button>'}</div>`;
    if (D.tek) ogrenciBagla($('#ders-sahne'), st, ctx, D.durum);
    dersBagla(); yayinla(); sureGuncelle();
  }
  let sureZ = null;
  function sureGuncelle() { clearInterval(sureZ); const st = aktifAsama(), dk = D.ozel['dk' + D.adim] || st.dk; D.adimBas = D.adimBas || Date.now();
    const yaz = () => { const el = $('[data-sure]'); if (!el) return clearInterval(sureZ); const k = Math.round(dk * 60 - (Date.now() - D.adimBas) / 1000); el.textContent = (k < 0 ? '+' : '') + `${Math.floor(Math.abs(k) / 60)}:${String(Math.abs(k) % 60).padStart(2, '0')}`; el.classList.toggle('gecti', k < 0); };
    yaz(); sureZ = setInterval(yaz, 1000); }
  const sureTopla = () => { D.sureler = D.sureler || {}; D.sureler[D.adim] = (D.sureler[D.adim] || 0) + (Date.now() - (D.adimBas || Date.now())) / 1000; };
  function adimaGit(i) { sureTopla(); D.adim =Math.max(0, Math.min(D.ctx.asamalar.length - 1, i)); D.durum = Object.assign(durumYeni(), { hiz: D.durum.hiz }); D.adimBas = Date.now(); OYUN.dur(); if (O.sesVar()) speechSynthesis.cancel(); dersCiz(); }
  function dersBagla() {
    const k = $('#ders-kok'), st = aktifAsama(), ctx = D.ctx;
    k.querySelector('[data-onceki]').onclick = () => adimaGit(D.adim - 1);
    const sn = k.querySelector('[data-sonraki]'); if (sn) sn.onclick = () => adimaGit(D.adim + 1);
    k.querySelector('[data-atla]').onclick = () => { D.ozel['atla' + D.adim] = 1; if (D.adim < ctx.asamalar.length - 1) adimaGit(D.adim + 1); };
    k.querySelectorAll('[data-dk]').forEach(b => b.onclick = () => { D.ozel['dk' + D.adim] = Math.max(1, (D.ozel['dk' + D.adim] || st.dk) + +b.dataset.dk); dersCiz(); });
    const al = k.querySelector('[data-alt]'); if (al) al.onclick = () => { D.ozel[D.adim] = D.ozel[D.adim] === 'alt' ? null : 'alt'; D.durum = durumYeni(); dersCiz(); };
    k.querySelectorAll('[data-git]').forEach(li => li.onclick = () => adimaGit(+li.dataset.git));
    k.querySelector('[data-notgiz]').onclick = () => { D.notGizli = !D.notGizli; dersCiz(); };
    k.querySelector('[data-ekran]').onclick = () => { const w = window.open(location.href.split('#')[0] + '#sahne', 'ing-sahne', 'width=1280,height=760'); if (w) { D.tek = false; O.ayarYaz('ikiEkran', true); dersCiz(); } };
    k.querySelectorAll('[data-oku]').forEach(b => b.onclick = () => O.soyle(b.dataset.oku));
    const deg = (alan, v) => { D.durum[alan] = v; dersCiz(); };
    k.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const x = b.dataset.k, kel = st.kelimeler;
      if (x === 'goster') deg('goster', !D.durum.goster);
      if (x === 'kitaptahta') { D.durum.destek = null; deg('kitap', D.durum.kitap ? null : st.kt.bas); }
      if (x === 'kp-' && D.durum.kitap > 1) deg('kitap', D.durum.kitap - 1);
      if (x === 'kp+') deg('kitap', D.durum.kitap + 1);
      if (x === 'ileri') { D.durum.i = (D.durum.i + 1) % kel.length; dersCiz(); sesGonder(kel[D.durum.i].en); }
      if (x === 'geri') { D.durum.i = (D.durum.i - 1 + kel.length) % kel.length; dersCiz(); sesGonder(kel[D.durum.i].en); }
      if (x === 'ses') sesGonder(kel[D.durum.i % kel.length].en);
      if (x === 'once' || x === 'secim') deg('dinleme', x);
      if (x === 'cal') { dinlemeCal(st, ctx, D.durum.hiz, 0); }
      if (x === 'durdur') { dinlemeDur = true; if (O.sesVar()) speechSynthesis.cancel(); }
    });
    k.querySelectorAll('[data-destek]').forEach(b => b.onclick = () => { D.durum.kitap = null; deg('destek', +b.dataset.destek < 0 ? null : +b.dataset.destek); });
    if (window.KG) KG.tahta = st.tip === 'kitap' ? (s, tur, no) => { if (tur !== 'dk') return alert('Tahtada yalnız ders kitabı gösterilir.'); D.durum.destek = null; KG.kapat(); deg('kitap', no); } : null;
    k.querySelectorAll('[data-satir]').forEach(b => b.onclick = () => dinlemeCal(st, ctx, D.durum.hiz, +b.dataset.satir, true));
    const hz = k.querySelector('[data-hiz]'); if (hz) hz.onchange = () => { D.durum.hiz = +hz.value; yayinla(); };
    const sy = k.querySelector('[data-sayfa]'); if (sy) sy.onchange = () => { D.c.sayfa = sy.value.trim(); sinifYaz(D.c); D.ctx = dersKur(D.c, D.p); D.ctx.c = D.c; D.ctx.kod = D.c.kod; dersCiz(); };
    const os = k.querySelector('[data-oyunsec]'); if (os) os.onchange = () => deg('oyun', os.value);
    const bt = k.querySelector('[data-bitir]'); if (bt) bt.onclick = bitirDiyalog;
    odevFormBagla(k, D.c, ctx.u);
  }
  function sesGonder(metin) { if (D.tek) O.soyle(metin); else kanal && kanal.postMessage({ tip: 'ses', metin }); }
  function bitirDiyalog() {
    const k = $('#ders-kok'); k.insertAdjacentHTML('beforeend', `<div class="perde"><div class="kart-kutu bitir-k"><h2>🏁 Ders nasıl geçti?</h2>
      <button class="btn ana" data-durum="tamam">✅ Tamamlandı — sıradaki derse geç</button><button class="btn" data-durum="yarim">⏸ Yarım kaldı — sonraki derste buradan devam</button><button class="btn" data-durum="tekrar">🔁 Konu tekrar edilmeli — aynı dersi yeniden yap</button>
      <label>Kısa not (isteğe bağlı) <input data-dnot placeholder="ör. 3/B kelimelerde zorlandı"></label><button class="btn" data-iptal>Vazgeç</button></div></div>`);
    k.querySelector('[data-iptal]').onclick = () => k.querySelector('.perde').remove();
    k.querySelectorAll('[data-durum]').forEach(b => b.onclick = () => { const dr = b.dataset.durum, c = D.c; sureTopla(); D.adimBas = Date.now();
      const sureler = D.ctx.asamalar.map((a, i) => [a.tip, a.dk, Math.round((D.sureler[i] || 0) / 6) / 10]); // [tür, planlanan dk, gerçekleşen dk]
      c.gecmis = (c.gecmis || []).concat([{ z: Date.now(), hi: D.p.hi, d: D.p.d, durum: dr, not: k.querySelector('[data-dnot]').value.trim(), sureler }]).slice(-200);
      c.ilerleme = dr === 'tamam' ? sonraki(c, D.p) : Object.assign({}, D.p, { durum: dr, asama: dr === 'yarim' ? D.adim : 0 });
      sinifYaz(c); OYUN.dur(); location.hash = 'derslerim'; });
  }
  EK.ders = () => { if (!D) return; if (!kanal && 'BroadcastChannel' in window) { kanal = new BroadcastChannel('ing-ders'); kanal.onmessage = e => { if (e.data.tip === 'merhaba') yayinla(); if (e.data.tip === 'calma') {} }; }
    dersCiz(); };

  /* ---------- öğrenci ekranı (ikinci pencere / akıllı tahta) ---------- */
  SAYFA.sahne = () => '<div class="sahne-kok" id="sahne-kok"><div class="og-kitap"><span class="emo dev2">🖥️</span><h2>Öğrenci ekranı</h2><p class="soluk">Öğretmen dersi başlattığında burada görünür. Bu pencereyi akıllı tahtaya sürükleyip tam ekran yapın (F11).</p></div></div>';
  EK.sahne = () => {
    if (!('BroadcastChannel' in window)) return; const ch = new BroadcastChannel('ing-ders'); let son = '';
    ch.onmessage = e => { const m = e.data, kok = $('#sahne-kok'); if (!kok) return;
      if (m.tip === 'ses') return O.soyle(m.metin);
      if (m.tip === 'calma') { const d = kok.querySelector('.og-dalga'); if (d) d.classList.toggle('caliyor', m.caliyor); return; }
      if (m.tip !== 'durum') return; const c = sinifBul(m.kod); if (!c) return;
      const ctx = dersKur(c, m.p); ctx.c = c; ctx.kod = c.kod; const st0 = ctx.asamalar[m.adim], st = m.ozel[m.adim] === 'alt' && st0.alternatif ? st0.alternatif : st0;
      const imza = JSON.stringify([m.p, m.adim, m.durum, m.ozel[m.adim]]); if (imza === son) return; son = imza;
      kok.innerHTML = `<div class="ders-sahne tam">${ogrenciHTML(st, ctx, m.durum)}</div>`; ogrenciBagla(kok, st, ctx, m.durum); };
    ch.postMessage({ tip: 'merhaba' });
  };

  /* ---------- Ödevler ---------- */
  const GOREVLER = [['ck', '📘 Çalışma kitabı'], ['kart', '🃏 Kelime kartları'], ['u0', '🎯 Ünite oyunu 1'], ['u1', '🎯 Ünite oyunu 2'], ['cumle', '🧩 Cümle kur'], ['sohbet', '💬 Yabancı arkadaşla sohbet'], ['konusma', '🎙️ Konuşma sınavı provası'], ['dakika', '⏱️ 1 Dakika Kelime'], ['av', '🔎 Kelime avı']];
  const odevler = () => O.oku('odevler', []);
  function odevFormHTML(c, u) {
    const bitis = new Date(); bitis.setDate(bitis.getDate() + 7);
    return `<div class="odev-form" data-odevform="${c ? c.kod : ''}" data-u="${u}">
      ${c ? '' : `<label>Sınıf <select data-osinif>${siniflar().map(x => `<option value="${x.kod}">${esc(x.ad)}</option>`).join('')}</select></label>`}
      <div class="cipler">${GOREVLER.map(([id, ad], j) => `<label class="cip"><input type="checkbox" value="${id}" ${j < 3 ? 'checked' : ''}> ${ad}</label>`).join('')}</div>
      <label>Son gün <input type="date" data-oson value="${bitis.getFullYear()}-${String(bitis.getMonth() + 1).padStart(2, '0')}-${String(bitis.getDate()).padStart(2, '0')}"></label><label>Not <input data-onot placeholder="ör. Kartları sesli tekrar et"></label>
      <button class="btn ana" data-odevyap>📌 Ödevi oluştur ve gönder</button><div data-odevsonuc></div></div>`;
  }
  function odevOlustur(kod, u, gorevler, son, not) {
    const c = sinifBul(kod), o = { i: 'O' + Date.now().toString(36).toUpperCase(), k: kod, s: c.sinif, u, g: gorevler, son, n: not, z: Date.now() };
    if (gorevler.includes('ck')) { const p = ilerleme(c), k = O.kitap(c.sinif, p.hi, p.d); o.ck = k && k.ck ? `s. ${k.ck.b}–${k.ck.sn}` : (c.sayfa ? 'kitaptaki ilgili sayfalar' : ''); }
    const l = odevler(); l.push(o); O.yaz('odevler', l);
    O.sunucuGetir({ islem: 'odev-kaydet', anahtar: O.ayar('anahtar', ''), veri: JSON.stringify(o) }).catch(() => { });
    return o;
  }
  const odevLink = o => `${OGR_URL()}?k=${encodeURIComponent(o.k)}&o=${b64(o)}`;
  function odevSonucHTML(o) {
    const c = sinifBul(o.k), un = O.unite(o.s, o.u), link = odevLink(o), metin = `📌 English homework (${c ? c.ad : o.k}) · ${un.ad}\nSon gün: ${new Date(o.son).toLocaleDateString('tr-TR')}\n${o.n ? o.n + '\n' : ''}Telefonundan aç: ${link}`;
    return `<div class="odev-link"><p>✅ Ödev hazır. Sınıfın WhatsApp grubuna gönderin; öğrenci linke dokununca ödev telefonunda açılır.</p>
      <textarea readonly rows="3">${esc(link)}</textarea><div class="satir"><button class="btn" data-kopya="${esc(link)}">📋 Linki kopyala</button>
      <a class="btn yesil" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(metin)}">WhatsApp ile gönder</a></div></div>`;
  }
  function odevFormBagla(kok, c, u) {
    const f = kok.querySelector('[data-odevform]'); if (!f) return;
    f.querySelector('[data-odevyap]').onclick = () => { const kod = f.dataset.odevform || f.querySelector('[data-osinif]').value, g = $$('input[type=checkbox]:checked', f).map(x => x.value);
      if (!kod || !g.length) return; const o = odevOlustur(kod, +f.dataset.u, g, f.querySelector('[data-oson]').value, f.querySelector('[data-onot]').value.trim());
      f.querySelector('[data-odevsonuc]').innerHTML = odevSonucHTML(o); kopyaBagla(f); };
  }
  function kopyaBagla(kok) { $$('[data-kopya]', kok).forEach(b => b.onclick = () => { const t = b.dataset.kopya; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).catch(() => { }); b.textContent = '✅ Kopyalandı'; }); }
  SAYFA.odevler = (alt, kod) => {
    const l = odevler().slice().reverse(), sn = O.sonuclar();
    const c0 = kod ? sinifBul(kod) : null, u0 = c0 ? (O.haftalar(c0.sinif)[ilerleme(c0).hi].u ?? 0) : (O.haftalar(U.S())[U.HS()].u ?? 0);
    const takip = o => { const c = sinifBul(o.k), ogr = c ? c.ogrenciler : [];
      const yapti = (ad, g) => sn.some(r => r.o === ad && r.k === o.k && (r.odev === o.i || (r.z >= o.z && r.u === o.u && (r.t === g || (/^u\d$/.test(g) && ((UOYUN[o.s] || [])[o.u] || [])[+g[1]] && r.t === UOYUN[o.s][o.u][+g[1]].t)))));
      return `<table class="plan"><thead><tr><th>Öğrenci</th>${o.g.map(g => `<th>${(GOREVLER.find(x => x[0] === g) || [g, g])[1]}</th>`).join('')}<th>Durum</th></tr></thead><tbody>
        ${ogr.map(ad => { const d = o.g.map(g => yapti(ad, g)), t = d.filter(Boolean).length; return `<tr class="${t ? '' : 'pasif'}"><td>${esc(ad)}</td>${d.map(x => `<td>${x ? '✅' : '—'}</td>`).join('')}<td>${t === o.g.length ? '🌟 Tamam' : t ? `${t}/${o.g.length}` : 'Başlamadı'}</td></tr>`; }).join('') || '<tr><td colspan="9">Sınıf listesi yok.</td></tr>'}</tbody></table>`; };
    return `<div class="sayfa-bas"><div><h1>Ödevler</h1><p class="soluk">Ödevler öğrencinin telefonundaki English Club uygulamasına gider. Sonuçlar ${O.sunucu() ? 'sunucudan otomatik' : 'öğrencinin gönderdiği rapor koduyla (Raporlar → içe aktar)'} gelir.</p></div></div>
      <div class="iki-kolon"><div class="kart-kutu"><h2>+ Yeni ödev</h2>${siniflar().length ? (c0 ? `<p><b>${esc(c0.ad)}</b> · ${esc(O.unite(c0.sinif, u0).ad)}</p>` : '') + odevFormHTML(c0, u0) : '<p>Önce <a href="#siniflar">Sınıflarım</a>\'dan sınıf ekleyin.</p>'}</div>
      <div>${l.map(o => { const c = sinifBul(o.k); return `<details class="kart-kutu odev-k"><summary><b>${c ? esc(c.ad) : o.k}</b> · ${esc(O.unite(o.s, o.u).ad)} · son gün ${new Date(o.son).toLocaleDateString('tr-TR')} <span class="soluk">(${o.g.length} görev)</span></summary>${odevSonucHTML(o)}${takip(o)}</details>`; }).join('') || '<div class="kart-kutu soluk">Henüz ödev yok.</div>'}</div></div>`;
  };
  EK.odevler = () => { odevFormBagla(document, null, 0); kopyaBagla(document); };

  /* ---------- Online ders: Zoom / Teams etkinlikleri ---------- */
  const ONLINE = [
    { id: 'gizem', ad: 'Gizemli Resim', ikon: '🧩', zoom: 'Ekranı paylaşın; kareleri birer birer açın. Öğrenciler tahminini Sohbet\'e (Chat) yazar.', teams: 'Ekranı paylaşın; öğrenciler tahminini sohbete yazar ya da el kaldırır (Raise hand).', amac: 'Kelime hatırlama, tahmin (V, S)' },
    { id: 'yaris', ad: 'Sohbet Yarışı', ikon: '⚡', zoom: 'Resmi ya da Türkçesini gösterin; İngilizcesini Chat\'e ilk doğru yazan puan alır.', teams: 'Aynı şekilde toplantı sohbetine yazarlar; ilk doğru cevaba ❤️ tepkisi verin.', amac: 'Kelime + yazım (V, W)' },
    { id: 'goster', ad: 'Show Me!', ikon: '📷', zoom: 'Komutu okuyun; öğrenciler evden nesneyi bulup kameraya gösterir. Galeri görünümüne geçin.', teams: 'Komutu okuyun; öğrenciler kameraya gösterir. "Galeri" ya da "Birlikte modu" (Together mode) kullanın.', amac: 'Dinleme + TPR (L, V)' },
    { id: 'oyla', ad: 'Tepkiyle Oyla (True / False)', ikon: '👍', zoom: 'Doğruysa 👍, yanlışsa 👎 ya da ❌ tepkisi (Reactions) verirler.', teams: 'Doğruysa 👍 Beğen, yanlışsa 😮 Şaşırdım tepkisi; ya da sohbete T / F yazarlar.', amac: 'Okuma/dinleme kontrolü (R, L)' },
    { id: 'isaretle', ad: 'Dinle ve İşaretle', ikon: '✏️', zoom: 'Ekran paylaşımında "Annotate → Stamp" açın; söylenen resmin üstüne damga koyarlar.', teams: 'Teams ekran paylaşımında öğrenci çizemeyebilir: resmin numarasını sohbete yazsınlar.', amac: 'Dinleme (L, P)' },
    { id: 'farkli', ad: 'Farklı Olanı Bul', ikon: '🔍', zoom: 'Dört resimden konuya uymayanın numarasını Chat\'e yazarlar; nedenini birine söyletin.', teams: 'Numarayı sohbete yazarlar; bir öğrenciye mikrofonu açtırıp nedenini söyletin.', amac: 'Kategori + konuşma (V, S)' },
    { id: 'oda', ad: 'Grup Odası Konuşma Kartları', ikon: '🚪', zoom: 'Breakout Rooms açın (2-3 kişi). Kartları "Broadcast message" ile tüm odalara gönderin; 5 dk sonra ana odaya dönün.', teams: 'Breakout rooms açın; kartları her odanın sohbetine yapıştırın ya da duyuru (Announcement) olarak gönderin.', amac: 'İkili konuşma (S)' },
    { id: 'link', ad: 'Oyunu Öğrencilere Gönder', ikon: '📱', zoom: 'Linki Chat\'e yapıştırın; herkes kendi cihazında oynar, sonuçlar rapora gelir.', teams: 'Linki toplantı sohbetine yapıştırın; öğrenciler tarayıcıda açar.', amac: 'Bireysel pekiştirme + rapor' }];
  SAYFA.online = (uArg, eid) => {
    const S = U.S(), u = uArg != null && uArg !== '' ? +uArg : (O.haftalar(S)[U.HS()].u ?? 0), un = O.unite(S, u), cs = siniflar().filter(c => c.sinif === S);
    if (eid) return `<div class="online-sunum" id="online-sunum" data-e="${eid}" data-u="${u}"></div>`;
    return `<div class="sayfa-bas"><div><h1>Online Ders · Zoom / Teams</h1><p class="soluk">${S}. sınıf · ${esc(un.ad)} · ekran paylaşımına uygun etkinlikler</p></div>
      <div class="sag"><a class="btn zoom" target="_blank" rel="noopener" href="https://zoom.us/start/videomeeting">🎥 Yeni Zoom toplantısı</a><a class="btn teams" target="_blank" rel="noopener" href="https://teams.microsoft.com/l/meeting/new">🟣 Yeni Teams toplantısı</a></div></div>
      <div class="unite-sec">${O.sinif(S).uniteler.map((m, i) => `<a class="cip ${i === u ? 'aktif' : ''}" href="#online/${i}">${i + 1}. ${esc(m.ad)}</a>`).join('')}</div>
      ${cs.length ? `<div class="kart-kutu"><h2>🔗 Sınıflarımın toplantı linkleri</h2><div class="satir">${cs.map(c => `<span class="cip">${esc(c.ad)} ${c.zoom ? `<a target="_blank" rel="noopener" href="${O.url(c.zoom)}">🎥 Zoom</a>` : ''} ${c.teams ? `<a target="_blank" rel="noopener" href="${O.url(c.teams)}">🟣 Teams</a>` : ''}${!c.zoom && !c.teams ? '<a href="#derslerim">link ekle</a>' : ''}</span>`).join('')}</div></div>` : ''}
      <div class="kart-kutu ince"><b>Paylaşım ipucu:</b> Zoom'da "Ekran Paylaş → bu pencere" ve <b>"Bilgisayar sesini paylaş"</b> kutusunu işaretleyin; Teams'te "İçerik paylaş → Pencere" ve <b>"Bilgisayar sesini dahil et"</b>i açın. Böylece kelimelerin ve diyalogların sesi öğrencilere gider.</div>
      <div class="online-izgara">${ONLINE.map(e => `<div class="kart-kutu online-k"><h3>${e.ikon} ${e.ad} ${rozet}</h3><p class="soluk">${e.amac}</p>
        <p><b>🎥 Zoom:</b> ${e.zoom}</p><p><b>🟣 Teams:</b> ${e.teams}</p>
        ${e.id === 'link' ? cs.map(c => `<div class="satir"><span class="cip">${esc(c.ad)}</span><button class="btn" data-kopya="${esc(OGR_URL() + '?k=' + c.kod)}">📋 Öğrenci linkini kopyala</button></div>`).join('') + `<a class="btn" href="#odevler/yeni">📌 Ödev olarak gönder</a>`
          : e.id === 'oda' ? `<button class="btn" data-kopya="${esc(odaKartlari(un))}">📋 Kartları kopyala</button> <a class="btn ana" href="#online/${u}/${e.id}">▶ Sunum modu</a>` : `<a class="btn ana" href="#online/${u}/${e.id}">▶ Sunum modunda aç</a>`}</div>`).join('')}</div>`;
  };
  const odaKartlari = un => `🗣️ Speaking cards — ${un.ad}\n` + un.sohbet.map((t, i) => `${i + 1}. ${t[0]}`).join('\n') + `\nUse: ${un.cumle.k}`;
  EK.online = (uArg, eid) => { kopyaBagla(document); if (eid) onlineSunum(+$('#online-sunum').dataset.u, eid); };
  function onlineSunum(u, eid) {
    const S = U.S(), un = O.unite(S, u), ks = un.kelimeler, e = ONLINE.find(x => x.id === eid), kok = $('#online-sunum'); let i = 0, goster = false;
    const tur = { gizem: O.karistir(ks), yaris: O.karistir(ks), goster: O.karistir(ks).slice(0, 8), oyla: O.karistir(ks).map((k, j) => { const dogru = j % 2 === 0, diger = O.sec(ks.filter(x => x.en !== k.en), 1)[0]; return { k, ad: dogru ? k.en : diger.en, dogru }; }),
      isaretle: Array.from({ length: 5 }, () => O.sec(ks, 6)), farkli: Array.from({ length: 5 }, () => { const dort = O.sec(ks, 3), b = O.sec(O.sinif(S).uniteler.map((_, j) => j).filter(j => j !== u), 1)[0], y = O.sec(O.unite(S, b).kelimeler, 1)[0]; const l = O.karistir(dort.concat([y])); return { l, y }; }),
      oda: un.sohbet.map(t => t[0]).concat([un.cumle.k]) }[eid];
    let acik = new Set();
    const ciz = () => {
      const n = tur.length, x = tur[i % n];
      let govde = '';
      if (eid === 'gizem') govde = `<div class="gizem"><span class="emo">${x.e}</span><div class="gizem-ort">${Array.from({ length: 9 }, (_, j) => `<button class="gk ${acik.has(j) ? 'acik' : ''}" data-gk="${j}">${j + 1}</button>`).join('')}</div></div><p class="on-alt">What is it? Write in the chat! ${goster ? `→ <b>${esc(x.en)}</b>` : ''}</p>`;
      if (eid === 'yaris') govde = `<div class="on-tek"><span class="emo">${x.e}</span><p class="on-tr">${esc(x.tr)}</p></div><p class="on-alt">Type the English word in the chat! ${goster ? `→ <b>${esc(x.en)}</b>` : ''}</p>`;
      if (eid === 'goster') govde = `<div class="on-tek"><p class="on-komut">Show me…</p><span class="emo">${x.e}</span><p class="on-komut">${goster ? `<b>${esc(x.en)}</b>` : 'something from your home!'}</p></div>`;
      if (eid === 'oyla') govde = `<div class="on-tek"><span class="emo">${x.k.e}</span><p class="on-komut">This is <b>${esc(x.ad)}</b>.</p></div><p class="on-alt">👍 True or 👎 False? ${goster ? `→ <b>${x.dogru ? 'TRUE ✅' : 'FALSE ❌ (' + esc(x.k.en) + ')'}</b>` : ''}</p>`;
      if (eid === 'isaretle') govde = `<div class="on-izgara">${x.map((k, j) => `<div class="on-kart ${goster && j === (i * 7) % 6 ? 'dogru' : ''}"><span class="no">${j + 1}</span><span class="emo">${k.e}</span></div>`).join('')}</div><p class="on-alt">Listen and stamp the picture! <button class="btn" data-dinle="${esc(x[(i * 7) % 6].en)}">🔊 Söyle</button></p>`;
      if (eid === 'farkli') govde = `<div class="on-izgara k4">${x.l.map((k, j) => `<div class="on-kart ${goster && k === x.y ? 'dogru' : ''}"><span class="no">${j + 1}</span><span class="emo">${k.e}</span><b>${esc(k.en)}</b></div>`).join('')}</div><p class="on-alt">Which one is different? Write the number in the chat!</p>`;
      if (eid === 'oda') govde = `<div class="on-tek"><p class="on-komut">Breakout room card ${i % n + 1}/${n}</p><p class="on-buyuk">${esc(x)}</p><p class="soluk">Ask and answer with your partner. 🗣️</p></div>`;
      kok.innerHTML = `<div class="on-ust"><a class="btn" href="#online/${u}">✕</a><b>${e.ikon} ${e.ad}</b><span class="soluk">${esc(un.ad)} · ${i % n + 1}/${n}</span><button class="btn" data-tam>⛶ Tam ekran</button></div>
        <div class="on-sahne">${govde}</div><div class="on-alt-bar"><button class="btn" data-o="-1">◀</button><button class="btn" data-goster>${goster ? '🙈 Gizle' : '👁 Cevabı göster'}</button><button class="btn ana" data-o="1">Sonraki ▶</button></div>`;
      kok.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { i = (i + +b.dataset.o + n) % n; goster = false; acik = new Set(); ciz(); });
      kok.querySelector('[data-goster]').onclick = () => { goster = !goster; ciz(); };
      kok.querySelectorAll('[data-gk]').forEach(b => b.onclick = () => { acik.add(+b.dataset.gk); ciz(); });
      kok.querySelectorAll('[data-dinle]').forEach(b => b.onclick = () => O.soyle(b.dataset.dinle));
      kok.querySelector('[data-tam]').onclick = () => document.fullscreenElement ? document.exitFullscreen() : kok.requestFullscreen?.();
      if (eid === 'yaris' || eid === 'goster') O.soyle(eid === 'goster' ? 'Show me ' + x.en + '!' : '');
    };
    ciz();
  }

  window.DERS = { dersKur, ilerleme, sonraki, odevOlustur, odevLink, ONLINE };
})();
