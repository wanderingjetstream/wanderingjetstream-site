"""Word and phrase frequency across all learner-facing lesson text.
Usage: python3 -I freq.py src.json ref.js (ref.js: a legacy course.js kept from before the Course Packs)"""
import json, re, sys, collections
d = json.load(open(sys.argv[1]))
s = open(sys.argv[2]).read(); live = json.loads(s[s.index('=')+1:].rstrip().rstrip(';'))
texts = []  # (where, text)
def add(where, t):
    if isinstance(t, str) and t.strip(): texts.append((where, t))
    elif isinstance(t, list):
        for x in t: add(where, x)
    elif isinstance(t, dict) and 'text' in t: add(where, t['text'])
for c in d['courses']:
    for u in c['units']:
        for k in ('prompt','notebook','clue','clue_task','before','recap','boss','opening_answer','case_answer','boss_answer','return','notebook_answer'):
            add(f"{c['id']}/{u['code']}/{k}", u.get(k))
        add(f"{c['id']}/{u['code']}/case", u.get('case',{}).get('text'))
        for l in u['lessons']:
            for k in ('title','big','hook','hook_text','points','task','check','flashback','answer','flashback_answer'):
                add(f"{c['id']}/{l['code']}/{k}", l.get(k))
for lid, L in live['play'].items():
    for cd in L['cards']: add('live/'+lid, cd['x'])
    for q in L.get('qs', []): add('live/'+lid, q['p'])
print('segments', len(texts), 'words', sum(len(t.split()) for _, t in texts))
words = collections.Counter(w.lower() for _, t in texts for w in re.findall(r"[A-Za-z’']+", t))
stop = set("the a an and or of to in on at for with by from as is are be was were it its that this these those you your can what which who how why when where would could should do does did not no if than then into one two more most each any some all only same other there their they them have has had will may might but so just also about over under between before after while up out down off been being he she his her we our us i my me very much many such own new first second three four five six".split())
print('\nTOP CONTENT WORDS')
for w, n in words.most_common(400):
    if w not in stop and len(w) > 3: print(n, w, end=' | ')
print()
def grams(n):
    c = collections.Counter()
    for _, t in texts:
        ws = re.findall(r"[a-z’']+", t.lower())
        for i in range(len(ws)-n+1): c[' '.join(ws[i:i+n])] += 1
    return c
for n in (3,4,5):
    print(f'\nTOP {n}-GRAMS')
    for g, k in grams(n).most_common(60): print(k, g, end=' | ')
    print()
op = collections.Counter(' '.join(re.findall(r"[A-Za-z’']+", t)[:2]) for _, t in texts)
print('\nSENTENCE OPENERS (segment starts)'); print(op.most_common(40))
sent = collections.Counter()
for _, t in texts:
    for sn in re.split(r'(?<=[.?!])\s+', t):
        w = re.findall(r"[A-Za-z’']+", sn)
        if len(w) >= 2: sent[' '.join(w[:2])] += 1
print('\nSENTENCE OPENERS (all sentences)'); print(sent.most_common(50))
dash = [(w, t) for w, t in texts if re.search(r"\s[–—-]\s|—|–", t)]
print('\nDASHES', len(dash), dash[:15])
mk = re.compile(r"\b(seamless|curated|immersive|dive in|your journey|unlock|empower|elevate|delve|tapestry|embark|unleash|vibrant|crucial|pivotal|robust|leverage|navigate|landscape of|realm|intricate|nuanced|myriad|testament)\b", re.I)
hits = collections.Counter(m.group(0).lower() for _, t in texts for m in mk.finditer(t))
print('\nMARKETING/AI WORDS', hits)
