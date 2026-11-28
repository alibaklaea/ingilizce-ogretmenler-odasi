# -*- coding: utf-8 -*-
"""MEB 2026-27 İngilizce ders kitaplarının YAPISINI çıkarır (tema sayfaları, beceri bölümleri, etkinlik numaraları)
ve her temanın sayfalarını MEB yıllık planındaki derslere dağıtır → js/kitap.js
Kitap metni KOPYALANMAZ (telif: MEB); yalnız sayfa numaraları ve beceri etiketleri saklanır, öğretmen resmî PDF'e yönlendirilir.
Kaynak PDF'ler: kaynak/kitaplar/{2,3,5,6}-{ders,calisma,kilavuz}.pdf (cdn.eba.gov.tr ve tymm.meb.gov.tr'den)
Çalıştır: python araclar/kitap_uret.py
"""
import fitz, json, re, os, sys
KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KD = os.path.join(KOK, 'kaynak', 'kitaplar')
CDN = 'https://cdn.eba.gov.tr/temel-egitim/yayin/2026-2027/ktp/ingilizce%d%s.pdf'
URL = {s: {'dk': CDN % (s, 'dk'), 'ck': CDN % (s, 'ck'), 'ok': CDN % (s, 'ok')} for s in (2, 3, 5, 6)}
URL[6]['dk'] = 'https://tymm.meb.gov.tr/assets/pdf/ingilizce-dersi-6sinif-ders-kitabi_20260930_115014_740.pdf'
URL[6]['ck'] = 'https://tymm.meb.gov.tr/assets/pdf/ingilizce-dersi-6sinif-calisma-kitabi_20260930_124530_359.pdf'
ETK = {2: 151, 3: 291, 5: 139, 6: 298}  # TYMM etkileşimli kitap kimliği
# 4, 7, 8. sınıf: 2018 programı, MEB Yayınları baskısı (2025-2026). Resmî çevrimiçi PDF adresi yok → bağlantı verilmez,
# öğretmen basılı kitabın sayfa numarasını görür. Kaynak: kaynak/kitaplar/{4,7,8}-ders.pdf (kullanıcının indirdiği kopyalar).
ESKI = (4, 7, 8)
SONSAYFA = {4: 129, 7: 140, 8: 163}  # son ünitenin son sayfası (sonrası: notlar, kesip-yapıştır, dinleme metinleri, sözlük, genel tekrar)
ESKI_BASLIK = [('L', r'^LISTENING$|Listen'), ('S', r'^SPEAKING$|Work in pairs|act out|Act out|Ask and answer|Talk about|\bsay\.?$'), ('R', r'^READING$|^Read '),
    ('W', r'^WRITING$|^Write |write a similar'), ('G', r'KEEP IN MIND|Grammar Box|TIP|CORNER|Useful Language'), ('Pr', r'Pronunciation|Tongue Twister'),
    ('V', r'VISUAL DICTIONARY|Listen, point and say|Lead in|Match the|Find the words|puzzle|PUZZLE'), ('SG', r'sing all together|Listen and sing|chant'),
    ('O', r'FUN TIME|Fun Time|GAME TIME|FU$'), ('P', r'PROJECT|Project'), ('PT', r'TEST YOURSELF|PRACTICE TIME'), ('CY', r'CHECK YOURSELF|Check yourself|Self-Assessment')]

def eski_tema(s, t, beklenen):
    """2018 kitaplarında ünite kapağı: 4/7 'Go to the unit' + 'UNIT N'; 8 'UNIT N' + 'e-Content' (kısa sayfa)."""
    bas = ' | '.join(t[:9])
    if s in (4, 7) and not re.search(r'go to the unit', bas, re.I): return False
    if s == 8 and not (len(t) <= 16 and 'e-Content' in ' '.join(t)): return False
    if s == 8 and beklenen > 1: return True  # 8. sınıf kapaklarında ünite adı bazen 'UNIT N' satırından önce/sonra; sıra yeterli
    return bool(re.search(r'UNIT\s*%d\b' % beklenen, ' | '.join(t[:9]).replace('UNIT 6CEL', 'UNIT 6 CEL')))

BECERI = [  # (etiket, arama kalıbı) — sayfa metninde geçen MEB bölüm başlıkları
    ('DS', r'digital story'), ('L', r'Listening\s*/\s*Watching|Listening-Comprehension'), ('S', r'Speaking-Expression'),
    ('V', r'Vocabulary'), ('G', r'Grammaring'), ('Pr', r'Pronunciation'), ('R', r'Reading-Comprehension'), ('W', r'Writing-Expression'),
    ('ST', r'Strip Story'), ('C', r'\bCLIL\b'), ('P', r'^Project$|\bProject\b')]
FIIL = r"(Look|Listen|Read|Watch|Write|Find|Match|Let.s|Play|Say|Ask|Order|Group|Complete|Draw|Colour|Color|Go|Design|Make|Circle|Put|Choose|Sing|Act|Tick|Number|Talk|Work|Roll|Point|Touch|Answer|Check|Label|Cut|Stick|Prepare|Interview|Present|Discuss|Compare|Fill|Guess|Think|Create|Share|Spell|Count|Mime|Sort|Unscramble)\b"

def satirlar(sayfa):
    return [l.strip() for l in sayfa.get_text().split('\n') if l.strip()]

ARKA = r'Page\s*\d|GLOSSARY|Glossary|CUT-OUTS|Time to Play|DIGITAL STORIES|Digital Scenarios|Activity\s*\d|PICTURE DICTIONARY|Picture Dictionary'
REV = {5: [16, 27], 6: [12, 26]}  # kitaplardaki tekrar bölümleri (5: Revision 1-2, basılı s.15-26; 6: 5. sınıf tekrarı)
ELLE = {2: {2: 27},
        8: {1: 10, 2: 24, 3: 40, 4: 58, 5: 72, 6: 86, 7: 106, 8: 122, 9: 136, 10: 152}}  # 8: 'UNIT N · e-Content' kapakları (PDF sayfası, elle doğrulandı)  # metinde görünmeyen tema açılışı (kitap sonundaki kesip-yapıştır referansından: Theme 1 → s.26, Theme 2 → s.42)

def tema_bas(t):
    """Tema açılış sayfası: ilk satırlarda tek başına 'Theme N' / 'THEME   N'; kitap sonu bölümleri hariç."""
    ilk = t[:12]
    if re.search(ARKA, ' '.join(t[:6])): return None
    for l in ilk:
        m = re.fullmatch(r'(?:Theme|THEME)\s*(\d)', l)
        if m: return int(m.group(1))
    return None

def alt_tema(t):  # 6. sınıf: her sayfanın altında "THEME 1 ▪ School Life"
    for l in t[-4:] + t[:3]:
        m = re.match(r'THEME\s*(\d)\s*▪', l)
        if m: return int(m.group(1))
    return None

def analiz(s):
    d = fitz.open(os.path.join(KD, '%d-ders.pdf' % s))
    sayfa = []
    for i in range(d.page_count):
        t = satirlar(d[i]); metin = '\n'.join(t)
        bec = [e for e, k in BECERI if re.search(k, metin, re.I | re.M)]
        if s in (5, 6):  # 5-6. sınıf kitapları beceriyi başlıkla değil, harfli yönergenin fiiliyle verir
            bec = []
            for l in t:
                m = re.match(r'^(?:[a-h]\s+|\d{1,2}\s+)?(Watch|Listen|Read|Talk|Ask|Say|Discuss|Act|Work in pairs|Role-play|Write|Complete|Fill|Play|Match|Find|Guess|Look)\b', l)
                if not m: continue
                v = m.group(1); e = ('DS' if 'digital story' in l.lower() else 'L') if v == 'Watch' else {'Listen': 'L', 'Read': 'R', 'Write': 'W', 'Complete': 'W', 'Fill': 'W', 'Play': 'V', 'Match': 'V', 'Find': 'V', 'Guess': 'L', 'Look': 'R'}.get(v, 'S')
                if e not in bec: bec.append(e)
            for e, k in [('V', r'Time to Play'), ('P', r'Time for a Project|\bProject\b'), ('C', r'\bCLIL|Culture Corner'), ('CY', r'Check Yourself')] + ([('Pr', r'Pronunciation'), ('G', r'Grammar')] if s == 5 else []):
                if re.search(k, metin) and e not in bec: bec.append(e)
        if s in ESKI:  # 2018 kitapları: bölüm başlıkları (LISTENING, KEEP IN MIND…) + yönerge fiilleri
            bec = [e for e, k in ESKI_BASLIK if re.search(k, metin, re.M)]
        etk = set()
        for j, l in enumerate(t):
            m = re.match(r'^(\d{1,2})\.?\s+' + FIIL, l)
            if m: etk.add(int(m.group(1)))
            elif re.fullmatch(r'\d{1,2}', l) and j + 1 < len(t) and re.match(FIIL, t[j + 1]) and int(l) != i + 1: etk.add(int(l))
        bas_no = None
        for x in (t[:1] + t[-1:]):
            if x.isdigit(): bas_no = int(x)
        sayfa.append(dict(no=i + 1, tema=tema_bas(t), alt=alt_tema(t), arka=bool(re.search(ARKA, ' '.join(t[:6]))), basili=bas_no, bec=bec, etk=sorted(x for x in etk if 1 <= x <= 40),
                          revizyon=bool(re.search(r'REVISION|Let.s remember', metin)), sozluk=bool(re.search(r'^Glossary$|PICTURE DICTIONARY|Picture Dictionary', metin, re.M)), bos=len(t) < 3))
    # tema aralıkları: 1, 2, 3… sırayla ilk açılış sayfası (ya da sayfa altı etiketi)
    import collections
    kay = collections.Counter(p['no'] - p['basili'] for p in sayfa if p['basili'] and 5 < p['basili'] < 200).most_common(1)
    kayma = kay[0][0] if kay else 0
    bas, beklenen = [], 1
    for p in sayfa:
        n = ELLE.get(s, {}).get(beklenen)
        if n and p['no'] == n: bas.append((beklenen, p['no'])); beklenen += 1; continue
        if s in ESKI:
            if s == 8: continue
            if beklenen <= 10 and p['no'] <= SONSAYFA[s] and eski_tema(s, satirlar(d[p['no'] - 1]), beklenen): bas.append((beklenen, p['no'])); beklenen += 1
            continue
        if s == 6:  # 6. sınıf: her tema "Get Ready · Introduction · Digital Story" sayfasıyla açılır, bir önceki sayfa tema kapağıdır
            t6 = ' '.join(satirlar(d[p['no'] - 1])[:12])
            if 'Get Ready' in t6 and 'Introduction' in t6 and p['no'] > REV[6][1]: bas.append((beklenen, p['no'] - 1)); beklenen += 1
            continue
        if p['tema'] == beklenen and not p['arka']: bas.append((beklenen, p['no'])); beklenen += 1; continue
    temalar = []
    SON = r'GLOSSARY|Glossary|CUT-OUTS|Time to Play|DIGITAL STORIES|Digital Scenarios|PICTURE DICTIONARY|Theme \d+\s*-\s*Page'
    arka_bas = SONSAYFA[s] + 1 if s in SONSAYFA else next((p['no'] for p in sayfa if bas and p['no'] > bas[-1][1] + 3 and re.search(SON, ' '.join(satirlar(d[p['no'] - 1])[:6]))), d.page_count + 1)
    for k, (no, b) in enumerate(bas):
        son = (bas[k + 1][1] - 1) if k + 1 < len(bas) else arka_bas - 1
        temalar.append(dict(no=no, bas=b, son=son))
    ilk = temalar[0]['bas'] if temalar else d.page_count
    revs = [p['no'] for p in sayfa if p['no'] < ilk and p['revizyon'] and not re.search(r'CONTENTS|TABLE OF CONTENTS', ''.join(satirlar(d[p['no'] - 1])[:6]))]
    rev = REV.get(s) or ([min(revs), ilk - 1] if revs else [])
    if s in ESKI:  # ünite kapağı (Overview / e-Content özeti): ısınma, ünite tanıtımı
        for _, b in bas: sayfa[b - 1]['bec'] = ['UG']; sayfa[b - 1]['etk'] = []
    # beceri devralma: etiketsiz sayfa bir öncekinin bölümünü sürdürür
    once = []
    for p in sayfa:
        if not p['bec'] and not p['tema']: p['bec'] = once[-1:]
        once = p['bec'] or once
    # çalışma kitabı tema sayfaları
    if not os.path.exists(os.path.join(KD, '%d-calisma.pdf' % s)):
        return dict(sayfa=sayfa, temalar=temalar, rev=rev or None, kayma=kayma, sayfaSayisi=d.page_count, ckSayfa=0)
    ck = fitz.open(os.path.join(KD, '%d-calisma.pdf' % s)); ckt, bek = [], 1
    for i in range(ck.page_count):
        t = satirlar(ck[i]); n = tema_bas(t) or alt_tema(t)
        if not n:
            m = re.search(r'\bTHEME\s*(\d)\b', ' '.join(t[:4] + t[-3:]))
            n = int(m.group(1)) if m else None
        if n and n >= bek and n <= 8 and not re.search(ARKA, ' '.join(t[:6])): ckt.append((n, i + 1)); bek = n + 1
    for k, (n, b) in enumerate(ckt):
        t = next((x for x in temalar if x['no'] == n), None)
        if t: t['ck'] = [b, (ckt[k + 1][1] - 1) if k + 1 < len(ckt) else ck.page_count]
    return dict(sayfa=sayfa, temalar=temalar, rev=rev or None, kayma=kayma, sayfaSayisi=d.page_count, ckSayfa=ck.page_count)

def derslere_dagit(s, A, MEB):
    """Her temanın sayfalarını o temanın ders saatlerine sırayla böler. Çıktı: dersler[(hafta, ders)] = {bas, son, bec, etk}."""
    hs = MEB['sinif'][str(s)]['haftalar']; saat = MEB['sinif'][str(s)]['saat']; out = {}
    for t in A['temalar']:
        u = t['no'] - 1
        dersler = [(i, d) for i, h in enumerate(hs) if h['u'] == u for d in range(h['saat'] or saat)]
        sayfalar = [p for p in A['sayfa'][t['bas'] - 1:t['son']] if not p['bos']]
        n, m = len(dersler), len(sayfalar)
        if not n or not m: continue
        for k, (hi, d) in enumerate(dersler):
            a, b = (k * m) // n, max((k * m) // n + 1, ((k + 1) * m) // n)
            ps = sayfalar[a:min(b, m)] or [sayfalar[-1]]
            bec = []
            for p in ps:
                for e in p['bec']:
                    if e not in bec: bec.append(e)
            out['%d-%d' % (hi, d)] = dict(bas=ps[0]['no'], son=ps[-1]['no'], bec=bec, etk=sorted(set(x for p in ps for x in p['etk'])), tema=t['no'])
    if A['rev']:  # tekrar (REVISION) haftaları
        rh = [(i, d) for i, h in enumerate(hs) if h['tema'].upper().startswith('REVISION') for d in range(h['saat'] or saat)]
        r0, r1 = A['rev']; m = r1 - r0 + 1
        for k, (hi, d) in enumerate(rh):
            a = r0 + (k * m) // len(rh); b = r0 + max(((k + 1) * m) // len(rh) - 1, (k * m) // len(rh))
            out['%d-%d' % (hi, d)] = dict(bas=a, son=min(b, r1), bec=['RV'], etk=[], tema=0)
    return out

def main():
    t = open(os.path.join(KOK, 'js', 'veri-meb.js'), encoding='utf-8').read()
    MEB = json.loads(t[t.index('{'):t.rindex('}') + 1])
    KITAP = {}
    for s in (2, 3, 4, 5, 6, 7, 8):
        A = analiz(s)
        dersler = derslere_dagit(s, A, MEB)
        eski = s in ESKI
        KITAP[s] = dict(ad=('MEB Yayınları English %d (2018 programı)' if eski else 'MEB İngilizce %d. Sınıf Ders Kitabı (2026-2027)') % s,
                        url=None if eski else URL[s], etk=None if eski else 'https://tymm.meb.gov.tr/etkilesimli-kitap/_shared/index.html?kitap=%d' % ETK[s],
                        sayfaSayisi=A['sayfaSayisi'], kayma=A['kayma'], temalar=A['temalar'], rev=A['rev'], dersler=dersler,
                        sayfaBec={p['no']: p['bec'] for p in A['sayfa'] if p['bec']})
        print('%d. sınıf: %d sayfa · kayma %d · temalar %s · tekrar %s · %d ders eşlendi' % (s, A['sayfaSayisi'], A['kayma'], [(x['no'], x['bas'], x['son'], x.get('ck')) for x in A['temalar']], A['rev'], len(dersler)))
    js = '/* OTOMATİK: python araclar/kitap_uret.py — MEB ders kitabı YAPISI (sayfa/beceri). Kitap metni yoktur; resmî PDF bağlantıları. */\nwindow.KITAP = ' + json.dumps(KITAP, ensure_ascii=False, separators=(',', ':')) + ';\n'
    open(os.path.join(KOK, 'js', 'kitap.js'), 'w', encoding='utf-8').write(js)
    print('js/kitap.js', len(js) // 1024, 'KB')

if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8'); main()
