/* SES VE VİDEO — ortak öğretmenin raporu 2.6 (video, dinleme metni, gerçek ses).
   1) Ses stüdyosu: ünitenin bütün cümleleri (sohbet, örnek cümleler, kelimeler) öğretmenin ya da bir ana dili İngilizce olan konuşucunun
      sesiyle kaydedilir (MediaRecorder → IndexedDB 'ing-ses'). Kayıt varsa uygulama HER YERDE cihaz sesi yerine kaydı çalar
      (O.soyle ve Dersi Başlat'taki dinleme oynatıcısı).
   2) Ses seçimi: cihazdaki en doğal İngilizce sesler (Natural/Online) listelenir; arkadaş ve öğrenci rolüne ayrı ses.
   3) Video: her üniteye öğretmenin seçtiği video bağlantıları (YouTube gizlilik modunda gömülür), tahtada tam ekran. */
(function () {
  const O = ORTAK, $ = O.$, esc = O.esc, U = window.UYGULAMA, SAYFA = U.SAYFA, EK = U.EK;
  const norm = t => String(t || '').trim().toLowerCase().replace(/\s+/g, ' ');
  let db = null; const VAR = new Set();
  const dbAc = () => db || (db = new Promise((ok, hata) => { const r = indexedDB.open('ing-ses', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('kayit'); r.onsuccess = () => ok(r.result); r.onerror = () => hata(r.error); }));
  const islem = (kip, f) => dbAc().then(d => new Promise((ok, hata) => { const t = d.transaction('kayit', kip), s = t.objectStore('kayit'), r = f(s); t.oncomplete = () => ok(r && r.result); t.onerror = () => hata(t.error); }));
  const yukle = () => islem('readonly', s => s.getAllKeys()).then(l => { VAR.clear(); (l || []).forEach(k => VAR.add(k)); }).catch(() => {});
  try { yukle(); } catch (e) { }
  const kaydet = (metin, blob) => islem('readwrite', s => s.put(blob, norm(metin))).then(() => VAR.add(norm(metin)));
  const sil = metin => islem('readwrite', s => s.delete(norm(metin))).then(() => VAR.delete(norm(metin)));
  let calan = null;
  function cal(metin, bitti) {
    if (!VAR.has(norm(metin))) return false;
    if (calan) { calan.pause(); calan = null; }
    islem('readonly', s => s.get(norm(metin))).then(b => { if (!b) return bitti && bitti(); const a = new Audio(URL.createObjectURL(b)); calan = a;
      a.onended = () => { URL.revokeObjectURL(a.src); calan = null; bitti && bitti(); }; a.play().catch(() => bitti && bitti()); });
    return true;
  }

  /* ---------- O.soyle: kayıt varsa kayıt, yoksa seçilen cihaz sesi ---------- */
  const eski = O.soyle;
  const sesBul = ad => ad && 'speechSynthesis' in window ? speechSynthesis.getVoices().find(v => v.name === ad) : null;
  O.soyle = (metin, dil, hiz) => {
    if (VAR.has(norm(metin))) { if ('speechSynthesis' in window) speechSynthesis.cancel(); const o = {}; cal(metin, () => o.onend && o.onend()); return o; }
    const v = sesBul(O.ayar('sesAdi')); if (!v || dil) return eski(metin, dil, hiz);
    speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(String(metin).replace(/___/g, 'blank')); u.voice = v; u.lang = v.lang; u.rate = hiz || Number(O.ayar('hiz', 0.9)); speechSynthesis.speak(u); return u;
  };
  const dogalSesler = () => ('speechSynthesis' in window ? speechSynthesis.getVoices() : []).filter(v => /^en/i.test(v.lang)).sort((a, b) => (/natural|online|neural/i.test(b.name) ? 1 : 0) - (/natural|online|neural/i.test(a.name) ? 1 : 0) || a.lang.localeCompare(b.lang));

  /* ---------- video ---------- */
  const videolar = (s, u) => O.oku(`video.${s}.${u}`, []);
  const ytKimlik = url => { const m = String(url).match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/))([\w-]{11})/); return m ? m[1] : null; };
  function videoOynat(v) {
    const id = ytKimlik(v.url); if (!id) { window.open(v.url, '_blank', 'noopener'); return; }
    const d = document.createElement('div'); d.className = 'yz-tahta md-video';
    d.innerHTML = `<div class="yz-tahta-bar"><b>🎬 ${esc(v.ad)}</b><span><button class="btn" data-k="x">✕</button></span></div><div class="md-cerceve"><iframe src="https://www.youtube-nocookie.com/embed/${id}?rel=0" title="${esc(v.ad)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`;
    d.querySelector('[data-k]').onclick = () => { d.remove(); if (document.fullscreenElement) document.exitFullscreen(); };
    document.body.appendChild(d); if (d.requestFullscreen) d.requestFullscreen().catch(() => {});
  }

  /* ---------- ünitenin seslendirilecek satırları ---------- */
  function satirlar(s, u) {
    const un = O.unite(s, u), ark = ARKADAS[s], l = [];
    un.sohbet.forEach(t => { l.push({ kim: ark.ad, metin: t[0], tur: 'Sohbet' }); l.push({ kim: 'Öğrenci', metin: t[1], tur: 'Sohbet' }); });
    un.cumle.o.forEach(c => l.push({ kim: '', metin: c, tur: 'Örnek cümle' }));
    un.kelimeler.forEach(k => l.push({ kim: '', metin: k.en, tur: 'Kelime', e: k.e }));
    return l;
  }

  /* ---------- sayfa ---------- */
  let D = {}, kayitci = null;
  SAYFA.medya = () => {
    const S = U.S(), h = O.haftalar(S)[U.HS()], u = D.u != null && D.s === S ? D.u : (h && h.u != null ? h.u : 0); D.s = S; D.u = u;
    const l = satirlar(S, u), kayitli = l.filter(x => VAR.has(norm(x.metin))).length, vs = videolar(S, u), sesler = dogalSesler();
    const sesSec = (ad, k) => `<label>${ad} <select data-ses="${k}"><option value="">Otomatik (en doğal ses)</option>${sesler.map(v => `<option ${O.ayar(k) === v.name ? 'selected' : ''}>${esc(v.name)}</option>`).join('')}</select></label>`;
    return `<div class="sayfa-bas"><div><h1>🎬 Ses ve Video</h1><p class="soluk">Ünitenin dinleme cümlelerini gerçek sesle kaydedin, videolar ekleyin. Kayıtlar bu cihazda saklanır; kayıt olan cümlede uygulama cihaz sesi yerine kaydı çalar.</p></div></div>
      <div class="satir"><label>Ünite <select data-u>${O.sinif(S).uniteler.map((m, i) => `<option value="${i}" ${i === u ? 'selected' : ''}>${i + 1}. ${esc(m.ad)}</option>`).join('')}</select></label></div>
      <div class="iki-kolon"><div class="kart-kutu"><h2>🎙️ Ses stüdyosu <small class="soluk">${kayitli}/${l.length} kayıtlı</small></h2>
        <p class="soluk yz-kucuk">🔴'ya basın, cümleyi okuyun, ■ ile bitirin (en çok 20 sn). Sessiz bir ortamda, mikrofona 20-30 cm uzaktan, doğal hızda okuyun. Öğrenci rolünü bir öğrenciniz seslendirebilir.</p>
        <table class="plan md-tablo"><tbody>${l.map((x, i) => { const v = VAR.has(norm(x.metin)); return `<tr class="${v ? 'var' : ''}"><td><small class="soluk">${x.tur}${x.kim ? ' · ' + esc(x.kim) : ''}</small><br>${x.e || ''} ${esc(x.metin)}</td>
          <td class="sag-hiza"><button class="mini-btn" data-dinle="${i}" title="Dinle">▶</button> <button class="mini-btn md-kayit" data-kayit="${i}" title="Kaydet">🔴</button>${v ? ` <button class="mini-btn" data-ssil="${i}" title="Kaydı sil">🗑</button>` : ''}</td></tr>`; }).join('')}</tbody></table></div>
      <div><div class="kart-kutu"><h2>🎬 Ünitenin videoları</h2>${vs.length ? `<ul class="md-videolar">${vs.map((v, i) => `<li><b>${esc(v.ad)}</b> <small class="soluk">${esc(v.not || '')}</small><span><button class="mini-btn" data-oynat="${i}">▶ Tahtada</button> <button class="mini-btn" data-vsil="${i}">🗑</button></span></li>`).join('')}</ul>` : '<p class="soluk">Henüz video yok.</p>'}
        <form class="md-vform" data-vekle><input name="ad" required placeholder="Video adı (örn. Greetings song)"><input name="url" type="url" required placeholder="https://www.youtube.com/watch?v=…"><input name="not" placeholder="Not: hangi aşamada, kaçıncı dakika (isteğe bağlı)"><button class="btn ana">+ Ekle</button></form>
        <p class="soluk yz-kucuk">YouTube videoları gizlilik modunda (youtube-nocookie) açılır. Telif: yalnız herkese açık, paylaşıma izin verilen videoları ekleyin; video uygulamaya kopyalanmaz, kaynağında oynar. Seçerken: kısa (1-4 dk), konuşma hızı seviyeye uygun, altyazısı açılabilen videolar.</p></div>
      <div class="kart-kutu"><h2>🗣️ Cihaz sesi seçimi</h2><p class="soluk yz-kucuk">Kaydı olmayan cümleler bu seslerle okunur. "Natural" ya da "Online" geçen sesler en doğal olanlardır (Edge'de bol bulunur).</p>
        ${sesler.length ? sesSec('Genel ses (kelimeler, yönergeler)', 'sesAdi') + sesSec(`${esc(ARKADAS[S].ad)} (yabancı arkadaş)`, 'sesArk') + sesSec('Öğrenci rolü', 'sesOgr') + '<button class="btn" data-sesdene>🔊 Dene</button>' : '<p>Bu tarayıcıda İngilizce ses bulunamadı.</p>'}</div></div></div>`;
  };
  EK.medya = () => {
    const sel = $('[data-u]'); if (!sel) return; const S = U.S(), l = satirlar(S, D.u);
    sel.onchange = e => { D.u = +e.target.value; U.ciz(); };
    document.querySelectorAll('[data-dinle]').forEach(b => b.onclick = () => { const x = l[+b.dataset.dinle]; if (!cal(x.metin)) O.soyle(x.metin); });
    document.querySelectorAll('[data-ssil]').forEach(b => b.onclick = () => sil(l[+b.dataset.ssil].metin).then(() => U.ciz()));
    document.querySelectorAll('[data-kayit]').forEach(b => b.onclick = async () => {
      if (kayitci) { kayitci.stop(); return; }
      if (!navigator.mediaDevices || !window.MediaRecorder) return alert('Bu tarayıcı ses kaydını desteklemiyor (Chrome ya da Edge kullanın).');
      let akis; try { akis = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); } catch (e) { return alert('Mikrofon izni verilmedi.'); }
      const parca = [], r = new MediaRecorder(akis); kayitci = r; b.textContent = '■'; b.classList.add('kayitta'); const z = setTimeout(() => r.state !== 'inactive' && r.stop(), 20000);
      r.ondataavailable = e => e.data.size && parca.push(e.data);
      r.onstop = () => { clearTimeout(z); akis.getTracks().forEach(t => t.stop()); kayitci = null; const blob = new Blob(parca, { type: r.mimeType || 'audio/webm' });
        if (blob.size < 200) { alert('Kayıt boş geldi, tekrar deneyin.'); return U.ciz(); } kaydet(l[+b.dataset.kayit].metin, blob).then(() => { const y = scrollY; U.ciz(); scrollTo(0, y); }); };
      r.start(); });
    const vs = videolar(S, D.u), vk = `video.${S}.${D.u}`;
    document.querySelectorAll('[data-oynat]').forEach(b => b.onclick = () => videoOynat(vs[+b.dataset.oynat]));
    document.querySelectorAll('[data-vsil]').forEach(b => b.onclick = () => { vs.splice(+b.dataset.vsil, 1); O.yaz(vk, vs); U.ciz(); });
    const f = $('[data-vekle]'); f.onsubmit = e => { e.preventDefault(); if (!/^https:\/\//.test(f.url.value)) return alert('Bağlantı https:// ile başlamalı.'); vs.push({ ad: f.ad.value.trim(), url: f.url.value.trim(), not: f.not.value.trim() }); O.yaz(vk, vs); U.ciz(); };
    document.querySelectorAll('[data-ses]').forEach(x => x.onchange = () => O.ayarYaz(x.dataset.ses, x.value));
    const sd = $('[data-sesdene]'); if (sd) sd.onclick = () => O.soyle('Hello! Nice to meet you. How are you today?');
  };
  if ('speechSynthesis' in window) speechSynthesis.addEventListener('voiceschanged', () => { if (location.hash.startsWith('#medya')) U.ciz(); });
  window.MEDYA = { var: t => VAR.has(norm(t)), cal, kaydet, sil, yukle, videolar, ytKimlik, videoOynat, sesBul, dogalSesler, hazir: () => yukle() };
})();
