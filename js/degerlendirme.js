/* TEMA SONU DEĞERLENDİRME — ortak öğretmenin raporu 2.6: dört beceri + puanlama anahtarı.
   Sorular ünitenin elle hazırlanmış içeriğinden kurulur (kelime+resim, örnek cümleler, sohbetin doğru/yanlış cevapları);
   yeni İngilizce üretilmez. Kâğıt ve cevap anahtarı aynı tohumla üretilir (s*100+u), her zaman eşleşir.
   Puan: her beceri 25 → toplam 100. Düzey: <40 Henüz değil · <60 Gelişiyor · <80 Yeterli · ≥80 Çok iyi. */
(function () {
  const O = ORTAK, $ = O.$, $$ = O.$$, esc = O.esc, U = window.UYGULAMA, SAYFA = U.SAYFA, EK = U.EK;
  const DUZEY = [[40, 'Henüz değil', 'd0'], [60, 'Gelişiyor', 'd1'], [80, 'Yeterli', 'd2'], [101, 'Çok iyi', 'd3']];
  const duzey = p => DUZEY.find(d => p < d[0]);
  const BEC = { L: '🎧 Dinleme', R: '📖 Okuma', W: '✍️ Yazma', S: '🗣️ Konuşma' };
  const RUB_S = [['Anlama ve etkileşim', ['Soruyu anlamıyor', 'Tekrar/jestle anlıyor', 'Çoğunu anlayıp cevaplıyor', 'Rahatça anlayıp sürdürüyor']],
    ['Akıcılık', ['Cevap yok', 'Tek kelime', 'Kısa cümle, duraklamalı', 'Akıcı, bağlantılı']],
    ['Dil doğruluğu (kalıp)', ['Kalıp yok', 'Kalıp hatalı', 'Kalıp çoğunlukla doğru', 'Kalıp doğru ve çeşitli']],
    ['Telaffuz', ['Anlaşılmıyor', 'Çaba ile anlaşılıyor', 'Anlaşılır', 'Açık ve doğal']]];
  const RUB_W = [['Görev', ['Yazmadı', '1 cümle', '2–3 cümle', '3+ cümle, görev tam']], ['Kalıp ve kelime', ['Yok', 'Kopya ya da hatalı', 'Kalıp ve ünite kelimeleri var', 'Kalıp doğru, kelime zengin']],
    ['Yazım ve noktalama', ['Okunmuyor', 'Sık hata', 'Az hata', 'Neredeyse hatasız']]];
  const kucuk = s => s <= 4;
  const temel = e => [...e].filter(c => !/[\u{1F3FB}-\u{1F3FF}️]/u.test(c)).join(''); // ten rengi/varyasyon farkını yok say

  /* ---------- sorular (tohumlu) ---------- */
  function kur(s, u) {
    const un = O.unite(s, u), t = s * 100 + u;
    // resmi başka bir kelimeyle karışanlar (👋 hello / 👋🏻 goodbye) dinleme ve yazmada kullanılmaz
    const ks = un.kelimeler.filter(k => un.kelimeler.filter(x => temel(x.e) === temel(k.e)).length === 1);
    const cumleli = k => un.cumle.o.some(c => c.toLowerCase().includes(k.en.toLowerCase()));
    const sira = O.karistir(ks, t), hedef = (kucuk(s) ? sira : [...sira.filter(cumleli), ...sira.filter(k => !cumleli(k))]).slice(0, 5);
    const kullanilan = new Set(); // aynı cümle iki soruda çalınmasın
    const dinleme = hedef.map((k, i) => {
      const cumle = kucuk(s) ? null : un.cumle.o.find(c => !kullanilan.has(c) && c.toLowerCase().includes(k.en.toLowerCase()));
      if (cumle) kullanilan.add(cumle);
      const ses = cumle || k.en, hav = ks.filter(x => x !== k && temel(x.e) !== temel(k.e) && !ses.toLowerCase().includes(x.en.toLowerCase()));
      const cel = O.karistir(hav, t + i).filter((x, j, a) => a.findIndex(y => temel(y.e) === temel(x.e)) === j).slice(0, 3);
      const sec = O.karistir([k, ...cel], t + 7 * i);
      return { ses, sec, d: sec.indexOf(k) };
    });
    const okuma = un.sohbet.map((x, i) => { const sec = O.karistir([x[1], x[2], x[3]], t + 11 * i); return { q: x[0], sec, d: sec.indexOf(x[1]) }; });
    const yazmaK = O.karistir(ks.filter(k => /^[a-z ]{3,12}$/i.test(k.en)), t + 5).slice(0, 4);
    return { un, dinleme, okuma, yazmaK, konusma: un.sohbet.map(x => x[0]) };
  }

  /* ---------- kâğıtlar ---------- */
  function kagit(s, u) {
    const T = kur(s, u), un = T.un;
    return `<section class="a4 tema-d"><header class="a4-ust"><div><b>English · ${s}. Sınıf</b> — ${u + 1}. ${esc(un.ad)} · Unit assessment</div><div>Name: ______________ Class: ____ Date: ______</div></header>
      <h3>1. Listen and circle. 🎧</h3><ol class="td-dinle">${T.dinleme.map(x => `<li>${x.sec.map((k, j) => `<span>${'abcd'[j]}) <i>${k.e}</i></span>`).join('')}</li>`).join('')}</ol>
      <h3>2. Read and circle the best answer. 📖</h3><ol class="sohbet-k">${T.okuma.map(x => `<li><b>${esc(ARKADAS[s].ad)}:</b> ${esc(x.q)}<br>${x.sec.map((y, j) => `<span class="sec-k">${'abc'[j]}) ${esc(y)}</span>`).join(' ')}</li>`).join('')}</ol>
      ${kucuk(s) ? `<h3>3. Look and write. ✍️</h3><p class="td-banka">${O.karistir(T.yazmaK.map(k => k.en), s + u).map(esc).join(' · ')}</p><ol class="td-yaz">${T.yazmaK.map(k => `<li><i>${k.e}</i><span class="cizgi-alan"></span></li>`).join('')}</ol>`
        : `<h3>3. Write 3–5 sentences about you. ✍️ <small>Use: <i>${esc(un.cumle.k)}</i></small></h3><div class="yazi-alan"></div><div class="yazi-alan"></div><div class="yazi-alan"></div><div class="yazi-alan"></div><div class="yazi-alan"></div>`}
      <p class="td-not">4. Speaking: your teacher will talk to you. 🗣️</p>
      <footer class="a4-alt">✦ Claude · ünitenin kendi içeriğinden hazırlanmış özgün değerlendirme · Öğretmenler Odası · English</footer></section>`;
  }
  function anahtar(s, u) {
    const T = kur(s, u), un = T.un, rub = (ad, l) => `<table class="td-rub"><thead><tr><th>${ad}</th><th>0</th><th>1</th><th>2</th><th>3</th></tr></thead><tbody>${l.map(([o, d]) => `<tr><th>${esc(o)}</th>${d.map(x => `<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    return `<section class="a4 tema-d"><header class="a4-ust"><b>Öğretmen · cevap anahtarı ve puanlama</b><span>${s}. Sınıf · ${u + 1}. ${esc(un.ad)}</span></header>
      <h3>1. Dinleme (5 × 5 puan = 25)</h3><p>Her maddeyi iki kez okuyun (uygulamadaki 🔊 düğmesi ya da siz).</p><ol>${T.dinleme.map(x => `<li>"${esc(x.ses)}" → <b>${'abcd'[x.d]}</b> ${x.sec[x.d].e}</li>`).join('')}</ol>
      <h3>2. Okuma (4 soru; doğru × 6,25 = 25)</h3><ol>${T.okuma.map(x => `<li><b>${'abc'[x.d]}</b>) ${esc(x.sec[x.d])}</li>`).join('')}</ol>
      <h3>3. Yazma (25)</h3>${kucuk(s) ? `<p>Her doğru kelime 6,25 puan: ${T.yazmaK.map(k => `${k.e} <b>${esc(k.en)}</b>`).join(' · ')}</p>` : `<p>Üç ölçüt × 0–3; toplam/9 × 25.</p>${rub('Yazma', RUB_W)}`}
      <h3>4. Konuşma (25) — bire bir ya da ikili, öğrenci başına 1–2 dk</h3><ol>${T.konusma.map(q => `<li>${esc(q)}</li>`).join('')}</ol>${rub('Konuşma', RUB_S)}<p>Dört ölçüt × 0–3; toplam/12 × 25.</p>
      <p><b>Düzey:</b> 0–39 Henüz değil · 40–59 Gelişiyor · 60–79 Yeterli · 80–100 Çok iyi</p>
      <footer class="a4-alt">Kaynak: ünitenin sohbet ve kelime içeriği (Claude, özgün). Rubrik: CEFR "can-do" yaklaşımına göre sadeleştirilmiştir.</footer></section>`;
  }

  /* ---------- puanlar ---------- */
  const kayit = () => O.oku('degerlendirme', {});
  const puanHesap = (s, x) => { if (!x) return null; const L = (x.L ?? null), R = (x.R ?? null);
    const W = kucuk(s) ? (x.Wk ?? null) : (x.W && x.W.every(v => v >= 0) ? x.W.reduce((a, b) => a + b, 0) : null), Sp = x.S && x.S.every(v => v >= 0) ? x.S.reduce((a, b) => a + b, 0) : null;
    const b = { L: L == null ? null : L / 5 * 25, R: R == null ? null : R / 4 * 25, W: W == null ? null : W / (kucuk(s) ? 4 : 9) * 25, S: Sp == null ? null : Sp / 12 * 25 };
    const dolu = Object.values(b).filter(v => v != null); return { b, top: dolu.length === 4 ? Math.round(dolu.reduce((a, c) => a + c, 0)) : null }; };

  /* sınıf özeti (puan girildikçe yerinde yenilenir) */
  function ozetHTML(S, c, k) {
    if (!c || !c.ogrenciler.length) return '';
    const bs = { L: [], R: [], W: [], S: [] }; c.ogrenciler.forEach(a => { const p = puanHesap(S, k[a]); if (p) for (const e in bs) if (p.b[e] != null) bs[e].push(p.b[e]); });
    const var_ = Object.entries(bs).filter(([, l]) => l.length).map(([e, l]) => [e, l.reduce((a, b) => a + b, 0) / l.length * 4]);
    if (!var_.length) return '';
    const zayif = var_.reduce((m, x) => x[1] < m[1] ? x : m);
    return `<div class="kart-kutu"><h2>Sınıf özeti</h2>${var_.map(([e, v]) => `<div class="td-bar"><span>${BEC[e]}</span><div><i style="width:${v}%"></i></div><b>%${Math.round(v)}</b></div>`).join('')}
      <p>En çok desteğe ihtiyaç duyulan beceri: <b>${BEC[zayif[0]]}</b>. Sonraki ünitede ${BEC[zayif[0]].split(' ')[1].toLowerCase()} için "🧩 Kitaba destek" önerilerini öne alın${zayif[0] === 'S' ? '; derste ikili konuşma süresini artırın' : ''}.</p></div>`;
  }
  const topHTML = (S, x) => { const p = puanHesap(S, x), d = p && p.top != null ? duzey(p.top) : null; return d ? `<b>${p.top}</b> <span class="td-duzey ${d[2]}">${d[1]}</span>` : '<small class="soluk">eksik</small>'; };

  SAYFA.degerlendirme = (uArg, kodArg) => {
    const S = U.S(), u = Math.min(uArg != null && uArg !== '' ? +uArg : (O.haftalar(S)[U.HS()].u ?? 0), O.uniteSayisi(S) - 1), T = kur(S, u), un = T.un;
    const cs = O.siniflar().filter(c => c.sinif === S), kod = kodArg || (cs.find(c => c.kod === O.ayar('aktifSinif')) || cs[0] || {}).kod, c = cs.find(x => x.kod === kod);
    const k = (kayit()[kod + '-' + u] || {}).p || {};
    const sel = (ad, i, j, v, n) => `<select data-p="${esc(ad)}|${i}|${j}" title="0–3">${['–', 0, 1, 2, 3].slice(0, n + 2).map((x, m) => `<option value="${m - 1}" ${v === m - 1 ? 'selected' : ''}>${x}</option>`).join('')}</select>`;
    const satir = ad => { const x = k[ad] || {};
      return `<tr data-ogr="${esc(ad)}"><th>${esc(ad)}</th><td><input type="number" min="0" max="5" data-p="${esc(ad)}|L" value="${x.L ?? ''}"></td><td><input type="number" min="0" max="4" data-p="${esc(ad)}|R" value="${x.R ?? ''}"></td>
        <td>${kucuk(S) ? `<input type="number" min="0" max="4" data-p="${esc(ad)}|Wk" value="${x.Wk ?? ''}">` : RUB_W.map((_, j) => sel(ad, 'W', j, x.W ? x.W[j] : -1, 3)).join('')}</td>
        <td>${RUB_S.map((_, j) => sel(ad, 'S', j, x.S ? x.S[j] : -1, 3)).join('')}</td><td class="td-top">${topHTML(S, x)}</td></tr>`; };
    return `<div class="sayfa-bas"><div><h1>📝 Tema sonu değerlendirme <span class="rozet claude">✦ Claude</span></h1><p class="soluk">${S}. sınıf · dört beceri, puanlama anahtarı ve şube şube puan tablosu.</p></div>
      <div class="sag"><select data-unite>${Array.from({ length: O.uniteSayisi(S) }, (_, i) => `<option value="${i}" ${i === u ? 'selected' : ''}>${i + 1}. ${esc(O.unite(S, i).ad)}</option>`).join('')}</select>
      <button class="btn" data-tdkagit>🖨️ Öğrenci kâğıdı</button><button class="btn" data-tdanahtar>🖨️ Cevap anahtarı + rubrik</button></div></div>
      <div class="td-izgara"><div class="kart-kutu"><h2>🎧 Dinleme</h2><p class="soluk">Tahtada ya da hoparlörden; her maddeyi iki kez dinletin.</p><ol class="td-dl">${T.dinleme.map((x, i) => `<li><button class="mini-btn" data-oku="${esc(x.ses)}">🔊 ${i + 1}</button> <span class="soluk">${esc(x.ses)}</span> → <b>${'abcd'[x.d]}</b> ${x.sec[x.d].e}</li>`).join('')}</ol></div>
        <div class="kart-kutu"><h2>🗣️ Konuşma soruları</h2><ol>${T.konusma.map(q => `<li><button class="mini-btn" data-oku="${esc(q)}">🔊</button> ${esc(q)}</li>`).join('')}</ol><p class="soluk">Ölçütler: ${RUB_S.map(r => r[0]).join(' · ')} (her biri 0–3). Ayrıntı cevap anahtarında.</p></div></div>
      ${cs.length ? `<div class="kart-kutu"><h2>Puan tablosu <select data-sube>${cs.map(x => `<option value="${x.kod}" ${x.kod === kod ? 'selected' : ''}>${esc(x.ad)}</option>`).join('')}</select></h2>
        ${c && c.ogrenciler.length ? `<div class="tasma"><table class="plan td-tablo"><thead><tr><th>Öğrenci</th><th>Dinleme<br><small>doğru /5</small></th><th>Okuma<br><small>doğru /4</small></th><th>Yazma<br><small>${kucuk(S) ? 'doğru /4' : RUB_W.map(r => r[0]).join(' · ')}</small></th><th>Konuşma<br><small>${RUB_S.map(r => r[0].split(' ')[0]).join(' · ')}</small></th><th>Toplam</th></tr></thead>
          <tbody>${c.ogrenciler.map(satir).join('')}</tbody></table></div><p class="soluk">Değerler girildikçe kaydedilir. Puan: her beceri 25, toplam 100.</p>` : `<p>Bu şubede öğrenci yok. <a href="#siniflar">Sınıflarım</a>'dan öğrenci ekleyin.</p>`}</div><div id="td-ozet">${ozetHTML(S, c, k)}</div>`
        : `<div class="kart-kutu"><p>Puan tablosu için önce <a href="#siniflar">Sınıflarım</a>'dan ${S}. sınıf şubesi ekleyin. Kâğıt ve cevap anahtarını şimdiden yazdırabilirsiniz.</p></div>`}`;
  };
  EK.degerlendirme = (uArg, kodArg) => {
    const S = U.S(), us = $('[data-unite]'), u = +us.value, sb = $('[data-sube]');
    us.onchange = () => location.hash = 'degerlendirme/' + us.value + (sb ? '/' + sb.value : '');
    if (sb) sb.onchange = () => location.hash = 'degerlendirme/' + u + '/' + sb.value;
    $$('[data-oku]').forEach(b => b.onclick = () => O.soyle(b.dataset.oku, 'en-US', S <= 4 ? 0.8 : 0.9));
    const bas = (h, ad) => { $('#baski').innerHTML = h; const t = document.title; document.title = ad; setTimeout(() => { window.print(); document.title = t; }, 60); };
    $('[data-tdkagit]').onclick = () => bas(kagit(S, u), `${S}. sınıf ${u + 1}. ünite değerlendirme`);
    $('[data-tdanahtar]').onclick = () => bas(anahtar(S, u), `${S}. sınıf ${u + 1}. ünite cevap anahtarı`);
    const kod = sb && sb.value; if (!kod) return;
    $$('[data-p]').forEach(el => el.onchange = () => {
      const [ad, alan, j] = el.dataset.p.split('|'), hep = kayit(), key = kod + '-' + u, r = hep[key] || (hep[key] = { s: S, u, p: {} }), x = r.p[ad] || (r.p[ad] = {});
      let v = el.value === '' ? null : +el.value;
      if (j != null) { const n = alan === 'W' ? RUB_W.length : RUB_S.length; x[alan] = x[alan] || Array(n).fill(-1); x[alan][+j] = v; }
      else { const mx = { L: 5, R: 4, Wk: 4 }[alan]; if (v != null) v = Math.max(0, Math.min(mx, Math.round(v))); x[alan] = v; el.value = v ?? ''; }
      r.tarih = Date.now(); O.yaz('degerlendirme', hep);
      el.closest('tr').querySelector('.td-top').innerHTML = topHTML(S, x);
      const c = O.siniflar().find(y => y.kod === kod); $('#td-ozet').innerHTML = ozetHTML(S, c, r.p);
    });
  };
  window.DEGERLENDIRME = { kur, kagit, anahtar, puanHesap, duzey };
})();
