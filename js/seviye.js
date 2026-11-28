/* SEVİYE TESTİ (CEFR yerleştirme) — ortak öğretmenin raporu 3.2.
   Yaşa göre 3 test; kelime/dil bilgisi/okuma/dinleme otomatik puanlanır, konuşma ve yazma öğretmen rubriğiyle.
   Sorular özgündür (Claude); gerçek sınav sorusu kullanılmaz. Alan uzmanı kontrolünden önce "deneme sürümü".
   Bir becerinin seviyesi: alt seviyelerin hepsinde ≥%60 doğru olan en yüksek seviye. */
(function () {
  const O = ORTAK, $ = O.$, esc = O.esc, U = window.UYGULAMA, SAYFA = U.SAYFA, EK = U.EK;
  const SEV = ['Pre-A1', 'A1', 'A2', 'B1', 'B2'];
  const BEC = { V: ['🔤', 'Kelime'], G: ['🧩', 'Dil bilgisi'], R: ['📖', 'Okuma'], L: ['🎧', 'Dinleme'], S: ['🗣️', 'Konuşma'], W: ['✍️', 'Yazma'] };
  const q = (lv, soru, s, ek) => Object.assign({ lv, q: soru, s }, ek || {}); // doğru cevap her zaman s[0]; gösterirken karıştırılır

  /* ---------- ortak soru parçaları ---------- */
  const G_A1 = [q('A1', 'She ___ to school by bus every day.', ['goes', 'go', 'going', 'is go']), q('A1', 'There ___ two cats in the garden.', ['are', 'is', 'am', 'be']), q('A1', '___ you like pizza?', ['Do', 'Does', 'Are', 'Is'])];
  const G_A2 = [q('A2', 'Yesterday we ___ to the cinema.', ['went', 'go', 'gone', 'goes']), q('A2', 'My brother is ___ than me.', ['taller', 'tallest', 'more tall', 'tall']), q('A2', 'Look! It ___.', ['is raining', 'rains', 'rained', 'rain'])];
  const G_B1 = [q('B1', 'I ___ English since 2022.', ['have studied', 'studied', 'study', 'am study']), q('B1', 'If it rains tomorrow, we ___ at home.', ['will stay', 'stayed', 'would stay', 'stays']), q('B1', 'This bridge ___ in 1973.', ['was built', 'built', 'is building', 'has build'])];
  const G_B2 = [q('B2', 'If I ___ about the traffic, I would have left earlier.', ['had known', 'knew', 'have known', 'would know']), q('B2', 'She is used to ___ early.', ['getting up', 'get up', 'got up', 'gets up']), q('B2', 'By the time we arrived, the film ___.', ['had already started', 'already started', 'has already started', 'was already start'])];
  const V_A1 = [q('A1', 'We use ___ to cut paper.', ['scissors', 'glue', 'a ruler', 'a pen']), q('A1', "My mother's brother is my ___.", ['uncle', 'cousin', 'aunt', 'nephew'])];
  const V_A2 = [q('A2', "I'm ___ in science. It's my favourite subject.", ['interested', 'boring', 'tired', 'afraid']), q('A2', 'You should ___ a doctor if you feel ill.', ['see', 'look', 'watch', 'meet']), q('A2', 'The museum is ___ the bank and the post office.', ['between', 'among', 'under', 'through'])];
  const V_B1 = [q('B1', "Can you ___ my cat while I'm on holiday?", ['look after', 'look for', 'look up', 'look into']), q('B1', 'The film was so ___ that I fell asleep.', ['boring', 'bored', 'exciting', 'excited']), q('B1', "He didn't get the job because he had no ___.", ['experience', 'experiment', 'expert', 'expression'])];
  const V_B2 = [q('B2', 'The company had to ___ 200 workers because of the crisis.', ['lay off', 'lay down', 'lay out', 'lay aside']), q('B2', 'Her explanation was so ___ that everyone understood it immediately.', ['straightforward', 'overwhelming', 'reluctant', 'tedious'])];
  const MET_A2 = 'Mert is thirteen years old and lives in Trabzon. He gets up at 7 a.m. on school days and walks to school with his friend Deniz. His favourite lesson is maths, but he finds history difficult. After school, he plays volleyball. At the weekend, he helps his father at their small shop near the sea.';
  const R_A2 = [q('A1', 'How does Mert go to school?', ['On foot', 'By bus', 'By bike', 'By car'], { metin: MET_A2 }), q('A2', 'Which lesson is difficult for Mert?', ['History', 'Maths', 'Science', 'English'], { metin: MET_A2 }),
    q('A2', 'What does Mert do at the weekend?', ['He helps his father at the shop.', 'He plays volleyball with Deniz.', 'He studies maths.', 'He swims in the sea.'], { metin: MET_A2 })];
  const MET_B1 = "Last summer, Zeynep joined a volunteer project to clean a beach in Antalya. At first, she wasn't sure it was a good idea because she had never worked in a team of strangers. However, after the first day, she felt part of the group. The volunteers collected more than 500 kilos of rubbish in two weeks. Zeynep says the experience changed the way she thinks about plastic, and now she always carries her own water bottle.";
  const R_B1 = [q('B1', 'Why was Zeynep unsure at the beginning?', ["She had never worked with people she didn't know.", "She didn't like Antalya.", 'The project was too long.', 'She was afraid of the sea.'], { metin: MET_B1 }),
    q('B1', 'What is the main idea of the text?', ["A volunteer project changed Zeynep's habits.", 'Antalya has the cleanest beaches.', 'Plastic bottles are expensive.', 'Zeynep found a new job.'], { metin: MET_B1 }),
    q('A2', 'What does Zeynep do now?', ['She carries her own water bottle.', 'She works in Antalya.', 'She collects rubbish every day.', 'She buys plastic bottles.'], { metin: MET_B1 })];
  const MET_B2 = 'Remote work was once considered a privilege for a small number of employees. Today, many companies offer it as a standard option. Supporters argue that it saves commuting time and allows people to organise their day more flexibly. Critics, on the other hand, point out that it can blur the line between work and private life, and that younger employees may miss out on learning informally from experienced colleagues. Most experts now agree that a hybrid model, combining office and home working, offers the best balance.';
  const R_B2 = [q('B2', 'According to critics, what may younger employees lose?', ['Informal learning from experienced colleagues', 'Their commuting time', 'Their salaries', 'Their private offices'], { metin: MET_B2 }),
    q('B2', 'In the text, "blur the line" means:', ['make the difference less clear', 'draw a clear border', 'cancel completely', 'make something longer'], { metin: MET_B2 }),
    q('B2', "What is the writer's conclusion?", ['A mix of office and home work is the best option.', 'Remote work should be stopped.', 'Offices are no longer necessary.', 'Only young people should work from home.'], { metin: MET_B2 })];
  const L_A1 = [q('A1', 'How many brothers and sisters has Lucy got?', ['Two', 'One', 'Three', 'None'], { ses: "Hello, I'm Lucy. I'm eleven, and I've got a brother and a sister." }),
    q('A1', 'When does the library close?', ['At five', 'At nine', 'At seven', 'At eleven'], { ses: "The library opens at nine o'clock and closes at five." })];
  const L_A2 = [q('A2', "Why can't the girl go to the park?", ['She has to finish a project.', 'She is ill.', 'It is raining.', "She doesn't like parks."], { ses: "Shall we go to the park? — Sorry, I can't. I have to finish my project. Maybe tomorrow." }),
    q('A2', 'Where is the pharmacy?', ['Next to the bakery', 'Opposite the bank', 'Behind the school', 'At the traffic lights'], { ses: 'Turn left at the traffic lights, then go straight on. The pharmacy is next to the bakery.' })];
  const L_B1 = [q('B1', 'What has changed for the speaker?', ['He plays football less often.', 'He stopped playing football.', 'He plays every day now.', 'He started playing football recently.'], { ses: "I used to play football every day, but since I started high school, I haven't had much free time. Now I only play at weekends." }),
    q('B1', 'What should students do tomorrow?', ['Go to school as usual', 'Go to the museum', 'Stay at home', 'Bring an umbrella'], { ses: 'The trip to the museum has been cancelled because of the storm. Students should come to school as usual tomorrow.' })];
  const L_B2 = [q('B2', 'What are the residents worried about?', ['More traffic and small shops closing', 'Not enough new jobs', 'The shopping centre being too small', 'High prices in local shops'], { ses: 'Although the new shopping centre will create jobs, many residents are worried that it will increase traffic and force small local shops to close.' }),
    q('B2', 'Did the speaker accept the job?', ["No, because the salary wasn't good enough.", 'Yes, because the salary was better.', 'No, because the job was too far away.', 'Yes, but only for a short time.'], { ses: "I'd have taken the job if the salary had been better, but in the end I decided to stay where I am." })];

  /* ---------- rubrikler (0-3) ---------- */
  const RUB_S = { gorev: [], olcut: [
    ['Akıcılık', ['Cevap veremiyor', 'Tek kelimelerle, uzun duraklarla', 'Kısa cümlelerle, ara sıra duraklayarak', 'Rahat, bağlantılı konuşuyor']],
    ['Kelime çeşitliliği', ['Çok sınırlı', 'Temel, tekrarlı kelimeler', 'Konuya uygun yeterli kelime', 'Zengin, yerinde kelime seçimi']],
    ['Dil bilgisi doğruluğu', ['Kalıp kuramıyor', 'Ezber kalıplar, sık hata', 'Temel yapılar çoğunlukla doğru', 'Çeşitli yapılar, az hata']],
    ['Telaffuz ve anlaşılırlık', ['Anlaşılmıyor', 'Çaba ile anlaşılıyor', 'Çoğunlukla anlaşılır', 'Açık ve doğal']]] };
  const RUB_W = { olcut: [
    ['Görevi tamamlama', ['Yazmadı / konu dışı', 'Birkaç kopuk cümle', 'Görev çoğunlukla tamam', 'Görev tam ve ayrıntılı']],
    ['Düzen ve bağlaçlar', ['Düzen yok', 'and/but ile basit', 'Sıralı, birkaç bağlaç', 'Paragraf düzeni, çeşitli bağlaçlar']],
    ['Kelime', ['Çok sınırlı', 'Temel kelimeler', 'Konuya uygun', 'Zengin ve doğru']],
    ['Doğruluk (yazım, yapı)', ['Anlam bozuluyor', 'Sık hata ama anlaşılır', 'Az hata', 'Neredeyse hatasız']]] };

  /* ---------- 3 test ---------- */
  const TEST = {
    k: { ad: '7–10 yaş', aciklama: 'Görsel kelime, dinle-seç, resimli okuma, resim anlatma. Yaklaşık 15 dk.', aralik: [0, 2], dk: 40,
      bol: [
        { b: 'V', yon: 'Look and choose.', s: [q('Pre-A1', '🐱', ['cat', 'dog', 'fish', 'bird']), q('Pre-A1', '🍎', ['apple', 'banana', 'orange', 'grape']), q('Pre-A1', '✏️', ['pencil', 'ruler', 'book', 'bag']), q('Pre-A1', '🔴 What colour is it?', ['red', 'blue', 'green', 'yellow']),
          q('A1', '🌧️', ['rainy', 'sunny', 'windy', 'snowy']), q('A1', '👩‍⚕️', ['doctor', 'teacher', 'pilot', 'farmer']), q('A1', '🧥', ['coat', 'shoes', 'hat', 'scarf']), q('A1', '🚲', ['ride a bike', 'swim', 'fly a kite', 'play chess']),
          q('A2', '🏥', ['hospital', 'library', 'museum', 'bakery']), q('A2', "Which word means 'very big'?", ['huge', 'tiny', 'short', 'slow']), q('A2', "What is the opposite of 'new'?", ['old', 'long', 'cold', 'big'])] },
        { b: 'L', yon: 'Listen and choose.', s: [q('Pre-A1', '👂 ?', ['👃', '👂', '👁️', '👄'], { ses: 'Touch your nose.' }), q('Pre-A1', '👂 ?', ['🍎🍎🍎', '🍎', '🍎🍎', '🍎🍎🍎🍎'], { ses: "I've got three apples." }), q('Pre-A1', '👂 ?', ['🐶', '🐱', '🐭', '🐰'], { ses: "It's a big brown dog." }),
          q('A1', '👂 ?', ['👒👢', '🧢👟', '🧣🧤', '👓👞'], { ses: "She's wearing a hat and boots." }), q('A1', '👂 ?', ['🕖', '🕘', '🕑', '🕛'], { ses: "I get up at seven o'clock." }), q('A1', '👂 ?', ['✈️', '🏥', '🏫', '🚒'], { ses: 'My father is a pilot. He works at the airport.' }),
          q('A2', 'What does Tom like?', ['🏊', '🏃', '⚽', '🚴'], { ses: "Tom likes swimming, but he doesn't like running." }), q('A2', 'What do you need?', ['🧤', '🕶️', '🩳', '👙'], { ses: "It's cold and snowy today. Put on your gloves." }), q('A2', 'What did they eat?', ['🍕', '🍝', '🍔', '🥗'], { ses: 'We had pizza for dinner last night.' })] },
        { b: 'R', yon: 'Read and choose.', s: [q('Pre-A1', 'This is a ball.', ['⚽', '🎈', '📚', '🧸']), q('Pre-A1', 'I can see a yellow sun.', ['☀️', '🌙', '⭐', '☁️']),
          q('A1', 'Ali is from Türkiye. He is Turkish. — Where is Ali from?', ['Türkiye', 'Japan', 'France', 'Germany']), q('A1', "I like fish, but I don't like milk. — What doesn't the child like?", ['🥛', '🐟', '🍞', '🍌']),
          ...(t => [q('A2', 'Where does Elif live?', ['In İzmir', 'In Ankara', 'In a park', 'In London'], { metin: t }), q('A2', 'What do they do every Saturday?', ['They ride their bikes in the park.', 'They swim in the sea.', 'They go to school.', 'They watch TV.'], { metin: t }), q('A2', 'What did they do yesterday?', ['They played board games.', 'They rode their bikes.', 'They went to the park.', 'They visited Ankara.'], { metin: t })])(
            "Hi! I'm Elif. I live in İzmir with my family. Every Saturday, I go to the park with my brother. We ride our bikes there. Yesterday it was rainy, so we stayed at home and played board games.")] },
        { b: 'S', rub: RUB_S, gorev: ["What's your name? How old are you?", 'Resim göster (ör. 🏞️👧🐶⚽): "What can you see?"', 'What do you like doing?', 'Tell me about your family.'] }] },
    o: { ad: '11–14 yaş', aciklama: 'Kelime, dil bilgisi, okuma, dinleme + konuşma ve kısa yazma. Yaklaşık 25 dk.', aralik: [1, 3], dk: 50,
      bol: [{ b: 'V', yon: 'Choose the correct word.', s: [...V_A1, ...V_A2, ...V_B1] }, { b: 'G', yon: 'Choose the correct answer.', s: [...G_A1, ...G_A2, ...G_B1] },
        { b: 'R', yon: 'Read the text and answer.', s: [...R_A2, ...R_B1] }, { b: 'L', yon: 'Listen and choose.', s: [...L_A1, ...L_A2, ...L_B1] },
        { b: 'S', rub: RUB_S, gorev: ['Introduce yourself.', 'Describe your daily routine.', 'Tell me about your last weekend.', 'Do you prefer summer or winter? Why?'] },
        { b: 'W', rub: RUB_W, gorev: ['5–8 cümle yazsın: "My best friend" ya da "My last weekend".'] }] },
    b: { ad: '15 yaş ve üstü', aciklama: 'A1–B2 arası; dört beceri. Yaklaşık 35 dk.', aralik: [1, 4], dk: 60,
      bol: [{ b: 'G', yon: 'Choose the correct answer.', s: [G_A1[0], G_A1[1], ...G_A2, ...G_B1, ...G_B2] }, { b: 'V', yon: 'Choose the correct word.', s: [V_A1[1], ...V_A2.slice(0, 2), ...V_B1, ...V_B2] },
        { b: 'R', yon: 'Read the text and answer.', s: [...R_B1, ...R_B2] }, { b: 'L', yon: 'Listen and choose.', s: [L_A1[1], ...L_A2, ...L_B1, ...L_B2] },
        { b: 'S', rub: RUB_S, gorev: ['Tell me about yourself and your studies or job.', 'Describe a place you would like to visit and explain why.', 'What are the advantages and disadvantages of social media?', 'Tell me about a difficult decision you made.'] },
        { b: 'W', rub: RUB_W, gorev: ['120–150 kelime: "Should students wear school uniforms?" (görüş + gerekçe)'] }] }
  };
  const bantSec = yas => yas <= 10 ? 'k' : yas <= 14 ? 'o' : 'b';

  /* ---------- puanlama ---------- */
  function otoSeviye(sorular, cevap, taban) {
    const lv = [...new Set(sorular.map(x => x.lv))].sort((a, b) => SEV.indexOf(a) - SEV.indexOf(b)); let son = -1;
    for (const l of lv) { const l2 = sorular.map((x, i) => [x, i]).filter(([x]) => x.lv === l), d = l2.filter(([x, i]) => cevap[i] === x.s[0]).length;
      if (d / l2.length >= 0.6) son = SEV.indexOf(l); else break; }
    return son < 0 ? Math.max(0, SEV.indexOf(lv[0]) - 1) : son; // en alt seviyeyi de geçemezse bir altı (en az Pre-A1)
  }
  // 0 puan = aralığın bir altı (en az Pre-A1), 3 puan = aralığın üstü; arası doğrusal, yuvarlanır
  function rubSeviye(puanlar, aralik) { const ort = puanlar.reduce((a, b) => a + b, 0) / puanlar.length, alt = Math.max(0, aralik[0] - 1), ust = aralik[1];
    return alt + Math.round(ort / 3 * (ust - alt)); }
  function hesapla(T, durum) {
    const bec = {}, dogru = {};
    T.bol.forEach((x, i) => {
      if (x.rub) bec[x.b] = rubSeviye(durum.rub[i] || x.rub.olcut.map(() => 0), T.aralik);
      else { bec[x.b] = otoSeviye(x.s, durum.cevap[i] || [], T.aralik[0]); dogru[x.b] = [x.s.filter((s, j) => (durum.cevap[i] || [])[j] === s.s[0]).length, x.s.length]; }
    });
    const d = Object.values(bec), genel = Math.floor(d.reduce((a, b) => a + b, 0) / d.length);
    const sira = ['S', 'L', 'W', 'R', 'G', 'V'].filter(k => k in bec), oncelik = sira.reduce((m, k) => bec[k] < bec[m] ? k : m, sira[0]);
    return { bec, dogru, genel, oncelik };
  }

  /* ---------- öneriler ---------- */
  const CANDO = { // CEFR genel ölçeğinden sadeleştirilmiş "yapabilirim" ifadeleri (Türkçe özet)
    0: ['Selamlaşır, adını ve yaşını söyler.', 'Çok tanıdık kelimeleri resimle eşleştirir.', 'Basit yönergelere hareketle tepki verir.'],
    1: ['Kendini ve ailesini tanıtır, basit sorular sorar ve cevaplar.', 'Kısa, basit metinlerde tanıdık bilgileri bulur.', 'Yavaş ve açık konuşmada temel bilgileri anlar.'],
    2: ['Günlük işler, alışkanlıklar ve geçmiş olaylar hakkında kısa konuşur.', 'Kısa yazışmalar, ilanlar ve basit metinleri anlar.', 'Basit bağlaçlarla kısa paragraf yazar.'],
    3: ['Deneyimlerini, hayallerini anlatır ve görüşünü kısaca gerekçelendirir.', 'Bildik konulardaki metinlerin ana fikrini ve ayrıntısını anlar.', 'Bağlantılı, düzenli metinler yazar.'],
    4: ['Soyut konularda akıcı tartışır, artı-eksi yönleri karşılaştırır.', 'Karmaşık metinlerde yazarın tutumunu ve çıkarımları anlar.', 'Açık, ayrıntılı ve iyi düzenlenmiş metinler yazar.']
  };
  const ODAK = { S: 'konuşma ağırlıklı (her derste en az 15 dk ikili/rol oyunu, cümle çerçeveleri)', L: 'dinleme ağırlıklı (önce ana fikir sonra ayrıntı, gölge tekrar)', W: 'yazma ağırlıklı (model metin + çerçeve + geri bildirimle yeniden yazma)',
    R: 'okuma ağırlıklı (seviyeli kısa metinler, okuma öncesi tahmin, kelime avı)', G: 'dil yapıları ağırlıklı (örneklerden kural bulma, kontrollü → serbest alıştırma)', V: 'kelime ağırlıklı (aralıklı tekrar, haftada 15-20 kelime, oyunla geri çağırma)' };
  function program(T, r) {
    const hedef = Math.min(4, r.genel + 1);
    return { hedef, satirlar: [
      `Haftada 2 ders, ${T.dk} dk; 12 haftalık program. Hedef: ${SEV[r.genel]} → ${SEV[hedef]}.`,
      `Öncelikli alan: ${BEC[r.oncelik][1]} — ${ODAK[r.oncelik]}.`,
      `1–4. hafta: ${SEV[r.genel]} düzeyini sağlamlaştırma; her ders 10 dk ${BEC[r.oncelik][1].toLowerCase()} çalışması.`,
      `5–8. hafta: ${SEV[hedef]} düzeyi kalıplar ve kelimeler; ödevde kelime kartı + kısa ${r.oncelik === 'W' ? 'yazma' : 'konuşma kaydı'}.`,
      `9–12. hafta: karma görevler; 12. haftada bu test yeniden yapılır ve gelişim karşılaştırılır.`] };
  }

  /* ---------- kayıt ---------- */
  const kayitlar = () => O.oku('seviye', []);
  const kaydet = x => { const l = kayitlar().filter(y => y.id !== x.id); l.unshift(x); O.yaz('seviye', l); };

  /* ---------- sayfalar ---------- */
  let D = null; // yürüyen test
  const rozetC = '<span class="rozet claude" title="Claude tarafından hazırlanan özgün içerik; alan uzmanı kontrolü bekliyor">✦ Claude · deneme sürümü</span>';
  SAYFA.seviye = (alt, id) => {
    if (alt === 'rapor') return raporHTML(kayitlar().find(x => x.id === id));
    if (alt === 'test' && D) return '<div id="sv-test" class="sv-test"></div>';
    const l = kayitlar(), gruplar = {}; l.forEach(x => (gruplar[x.ad] = gruplar[x.ad] || []).push(x));
    return `<div class="sayfa-bas"><div><h1>🎯 Seviye Testi ${rozetC}</h1><p class="soluk">CEFR'e göre yerleştirme: öğrencinin genel seviyesi, beceri beceri seviyesi, öncelikli çalışma alanı ve 12 haftalık program önerisi.</p></div></div>
      <div class="sv-izgara"><form class="kart-kutu sv-yeni" id="sv-form"><h2>Yeni test</h2>
        <label>Öğrenci adı <input name="ad" required maxlength="40" list="sv-adlar" placeholder="Ad Soyad"></label><datalist id="sv-adlar">${Object.keys(gruplar).map(a => `<option value="${esc(a)}">`).join('')}</datalist>
        <label>Yaşı <input name="yas" type="number" min="6" max="80" value="10" required></label>
        <div class="sv-bantlar">${Object.entries(TEST).map(([k, t]) => `<label class="sv-bant"><input type="radio" name="bant" value="${k}" ${k === 'k' ? 'checked' : ''}><b>${t.ad}</b><small>${t.aciklama}</small></label>`).join('')}</div>
        <p class="soluk">Test uygulamada çözülür (tablet, bilgisayar ya da akıllı tahta). Dinleme soruları cihazın sesiyle okunur. Konuşma ve yazmayı siz puanlarsınız.</p>
        <button class="btn ana" type="submit">Testi başlat</button></form>
      <div class="kart-kutu"><h2>Öğrencilerim</h2>${l.length ? `<table class="plan sv-liste"><thead><tr><th>Öğrenci</th><th>Son test</th><th>Genel</th><th>Gelişim</th><th></th></tr></thead><tbody>${Object.entries(gruplar).map(([ad, x]) => {
        const s = x[0], o = x[1]; return `<tr><td><b>${esc(ad)}</b><br><small>${esc(TEST[s.bant].ad)}</small></td><td>${new Date(s.tarih).toLocaleDateString('tr-TR')}</td><td><span class="sv-rozet s${s.sonuc.genel}">${SEV[s.sonuc.genel]}</span></td>
          <td>${o ? `${SEV[o.sonuc.genel]} → ${SEV[s.sonuc.genel]}` : '—'}</td><td><a class="mini-btn" href="#seviye/rapor/${s.id}">Rapor</a></td></tr>`; }).join('')}</tbody></table>` : '<p class="soluk">Henüz test yok. Soldan ilk testi başlatın; öğrenci bir kez kaydedilir, sonraki testlerde gelişimi görünür.</p>'}</div></div>
      <details class="kart-kutu"><summary><b>Nasıl puanlanıyor?</b></summary><p>Her soru bir CEFR seviyesine aittir. Bir becerinin seviyesi, alt seviyelerin hepsinde en az %60 doğru yapılan en yüksek seviyedir. Konuşma ve yazma 4 ölçütte 0–3 puanlanır; ortalama, testin seviye aralığına yayılır. Genel seviye beceri seviyelerinin ortalamasıdır (aşağı yuvarlanır); en düşük beceri öncelikli çalışma alanıdır.</p>
      <p class="soluk">Sorular özgündür; gerçek sınav sorusu kullanılmaz. Alan uzmanı kontrolünden sonra "deneme sürümü" etiketi kalkacaktır. Sonuç yönlendiricidir, resmî bir belge değildir.</p></details>`;
  };
  EK.seviye = (alt) => {
    const f = $('#sv-form');
    if (f) { const yas = f.yas; yas.oninput = () => { const b = bantSec(+yas.value); f.querySelector(`[name=bant][value=${b}]`).checked = true; };
      f.ad.oninput = () => { const s = kayitlar().find(x => x.ad === f.ad.value); if (s) { yas.value = s.yas; yas.oninput(); } };
      f.onsubmit = e => { e.preventDefault(); const bant = f.bant.value, T = TEST[bant];
        D = { id: 'sv' + Date.now().toString(36), ad: f.ad.value.trim(), yas: +f.yas.value, bant, b: 0, i: 0, cevap: {}, rub: {},
          kar: T.bol.map(x => x.s ? x.s.map(s => O.karistir(s.s)) : null) };
        location.hash = 'seviye/test'; }; }
    if (alt === 'test') { if (!D) { location.hash = 'seviye'; return; } testCiz(); }
    const yaz = document.querySelector('[data-yazdir]'); if (yaz) yaz.onclick = () => window.print();
    const sil = document.querySelector('[data-svsil]'); if (sil) sil.onclick = () => { if (confirm('Bu test kaydı silinsin mi?')) { O.yaz('seviye', kayitlar().filter(x => x.id !== sil.dataset.svsil)); location.hash = 'seviye'; } };
  };

  function testCiz() {
    const T = TEST[D.bant], x = T.bol[D.b], kok = $('#sv-test'); if (!kok) return;
    const ust = `<div class="sv-ust"><div><b>${esc(D.ad)}</b> · ${T.ad}</div><div class="sv-adimlar">${T.bol.map((y, j) => `<span class="${j === D.b ? 'aktif' : j < D.b ? 'bitti' : ''}">${BEC[y.b][0]} ${BEC[y.b][1]}</span>`).join('')}</div></div>`;
    if (x.rub) { const p = D.rub[D.b] || (D.rub[D.b] = x.rub.olcut.map(() => -1));
      kok.innerHTML = ust + `<div class="sv-rubrik"><h2>${BEC[x.b][0]} ${BEC[x.b][1]} <small>öğretmen puanlar</small></h2>
        <div class="sv-gorev"><b>${x.b === 'S' ? 'Sırayla sorun (2–4 dk):' : 'Görev:'}</b><ul>${x.gorev.map(g => `<li>${x.b === 'S' && !/[ğüşıöçİ]/.test(g) ? `<button class="mini-btn" data-oku="${esc(g)}">🔊</button> ` : ''}${esc(g)}</li>`).join('')}</ul></div>
        ${x.rub.olcut.map(([ad, d], j) => `<div class="sv-olcut"><b>${ad}</b><div>${d.map((t, k) => `<button class="sv-puan ${p[j] === k ? 'secili' : ''}" data-o="${j}" data-p="${k}"><span>${k}</span>${esc(t)}</button>`).join('')}</div></div>`).join('')}
        <div class="satir"><button class="btn" data-atla>Bu bölümü atla</button><button class="btn ana" data-ileri ${p.includes(-1) ? 'disabled' : ''}>${D.b === T.bol.length - 1 ? 'Sonucu gör' : 'Sonraki bölüm'}</button></div></div>`;
      kok.querySelectorAll('[data-oku]').forEach(b => b.onclick = () => O.soyle(b.dataset.oku));
      kok.querySelectorAll('.sv-puan').forEach(b => b.onclick = () => { p[+b.dataset.o] = +b.dataset.p; testCiz(); });
      kok.querySelector('[data-atla]').onclick = () => { delete D.rub[D.b]; D.atla = Object.assign(D.atla || {}, { [D.b]: 1 }); ileri(); };
      kok.querySelector('[data-ileri]').onclick = ileri; return; }
    const s = x.s[D.i], sec = D.kar[D.b][D.i], resimli = sec.every(c => !/[a-z]/i.test(c));
    kok.innerHTML = ust + `<div class="sv-soru"><p class="sv-yon">${esc(x.yon)} <small>${D.i + 1}/${x.s.length}</small></p>
      ${s.metin ? `<div class="sv-metin">${esc(s.metin)}</div>` : ''}${s.ses ? `<button class="btn ana sv-dinle" data-dinle>🔊 Dinle</button>` : ''}
      <h2 class="${/^\p{Extended_Pictographic}/u.test(s.q) && s.q.length < 8 ? 'sv-emo' : ''}">${esc(s.q)}</h2>
      <div class="sv-secenek ${resimli ? 'resimli' : ''}">${sec.map(c => `<button data-c="${esc(c)}">${esc(c)}</button>`).join('')}</div>
      <p class="soluk sv-not">Bilmiyorsan tahmin et ya da <button class="link" data-c="">geç</button>.</p></div>`;
    if (s.ses) { const d = kok.querySelector('[data-dinle]'); d.onclick = () => O.soyle(s.ses, 'en-US', D.bant === 'k' ? 0.8 : 0.9); if (!D['oto' + D.b + '-' + D.i]) { D['oto' + D.b + '-' + D.i] = 1; setTimeout(() => O.soyle(s.ses, 'en-US', D.bant === 'k' ? 0.8 : 0.9), 350); } }
    kok.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { (D.cevap[D.b] = D.cevap[D.b] || [])[D.i] = b.dataset.c;
      if (D.i < x.s.length - 1) { D.i++; testCiz(); } else ileri(); });
  }
  function ileri() {
    const T = TEST[D.bant]; if (D.b < T.bol.length - 1) { D.b++; D.i = 0; testCiz(); return; }
    // atlanan rubrik bölümleri sonuca katılmaz
    const T2 = Object.assign({}, T, { bol: T.bol.filter((x, j) => !(D.atla && D.atla[j])) }), map = T.bol.map((x, j) => j).filter(j => !(D.atla && D.atla[j]));
    const durum = { cevap: {}, rub: {} }; map.forEach((j, k) => { durum.cevap[k] = D.cevap[j]; durum.rub[k] = D.rub[j]; });
    const sonuc = hesapla(T2, durum);
    const x = { id: D.id, ad: D.ad, yas: D.yas, bant: D.bant, tarih: Date.now(), sonuc, rub: D.rub };
    kaydet(x); D = null; location.hash = 'seviye/rapor/' + x.id;
  }

  function raporHTML(x) {
    if (!x) return '<div class="kart-kutu">Kayıt bulunamadı. <a href="#seviye">Seviye Testi</a></div>';
    const T = TEST[x.bant], r = x.sonuc, pr = program(T, r), once = kayitlar().filter(y => y.ad === x.ad && y.tarih < x.tarih)[0];
    return `<div class="sayfa-bas"><div><h1>${esc(x.ad)} · seviye raporu</h1><p class="soluk">${T.ad} testi · ${new Date(x.tarih).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })} · ${rozetC}</p></div>
      <div class="sag"><button class="btn" data-yazdir>🖨️ Yazdır / PDF</button><a class="btn" href="#seviye">Tüm öğrenciler</a></div></div>
      <div class="sv-rapor"><div class="kart-kutu sv-genel"><small>Tahmini genel seviye</small><b class="sv-rozet s${r.genel}">${SEV[r.genel]}</b>${once ? `<p>Önceki test: ${SEV[once.sonuc.genel]} (${new Date(once.tarih).toLocaleDateString('tr-TR')})</p>` : ''}
        <p>Öncelikli alan: <b>${BEC[r.oncelik][0]} ${BEC[r.oncelik][1]}</b></p></div>
      <div class="kart-kutu"><h2>Beceri beceri</h2>${Object.entries(r.bec).map(([k, v]) => `<div class="sv-bar"><span>${BEC[k][0]} ${BEC[k][1]}</span><div class="sv-cubuk">${SEV.map((s, i) => `<i class="${i <= v ? 'dolu' : ''} ${i < T.aralik[0] || i > T.aralik[1] ? 'disi' : ''}">${s}</i>`).join('')}</div>
        <b>${SEV[v]}</b>${r.dogru[k] ? `<small>${r.dogru[k][0]}/${r.dogru[k][1]} doğru</small>` : '<small>öğretmen puanı</small>'}${once && once.sonuc.bec[k] != null && once.sonuc.bec[k] !== v ? `<small class="${v > once.sonuc.bec[k] ? 'artti' : 'azaldi'}">${v > once.sonuc.bec[k] ? '▲' : '▼'} ${SEV[once.sonuc.bec[k]]}</small>` : ''}</div>`).join('')}</div></div>
      <div class="kart-kutu"><h2>Önerilen program</h2><ul>${pr.satirlar.map(s => `<li>${esc(s)}</li>`).join('')}</ul>
        <h3>${SEV[r.genel]} düzeyinde şunları yapabiliyor</h3><ul>${CANDO[r.genel].map(s => `<li>✅ ${esc(s)}</li>`).join('')}</ul>
        <h3>${SEV[pr.hedef]} hedefi için kazanacakları</h3><ul>${CANDO[pr.hedef].map(s => `<li>🎯 ${esc(s)}</li>`).join('')}</ul></div>
      <p class="soluk">Sonuç yönlendiricidir; kısa bir testle verilen tahmindir, resmî seviye belgesi değildir. "Yapabilirim" ifadeleri CEFR genel ölçeğinden sadeleştirilmiştir. <button class="link" data-svsil="${x.id}">Bu kaydı sil</button></p>`;
  }
  window.SEVIYE = { TEST, SEV, hesapla, otoSeviye, rubSeviye, bantSec };
})();
