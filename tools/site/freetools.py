#!/usr/bin/env python3
"""Free tools: small jobs people search for, done right on the page, in the browser. Nothing is uploaded, no sign-up, nobody is counted.

  python3 tools/site/freetools.py            writes /free-tools/, every /free-tools/<name>/ page, the links on the apps' pages, the foot and the site search
  python3 tools/site/freetools.py --check    changes nothing, exit 1 when something is missing, old or breaks a rule
Then run howto.py and found.py (page names, share cards, site map; it reads the same text files). Tests: tests/test_freetools_*.py

A tool is three files; <name> becomes the address, so choose it in the words people type:
  tools/site/freetools/<name>.txt    the words: the lines below, an empty line, then the text (same marks as a how-to page, see howto.py)
  tools/site/freetools/<name>.html   the tool itself: the form and the place for the result
  free-tools/<name>/tool.js          what works it out. No libraries unless a file has to be opened
Lines on top of the text file:
  title:        the big headline (60 letters at most)      name: what the search engine shows as the page's name (60 at most)
  short:        a few words, for lists and links           description: under the name in the search engine (165 at most)
  search:       what people type, with commas. Not shown   app: the app's folder it belongs to (needs a line in howto.APPS)
  keeps:        yes when the page remembers the numbers in this browser (free-tools/numbers.js); leave it out otherwise
  card:         its picture in assets/share (share_cards.py)   checked: the day the numbers and links were read, 2026-12-24
The first paragraph says what it does and stands above the tool. The rest stands below it. "## Questions people ask" comes last:
a line that starts with "? " is a question, what follows is its answer. Four or five.
"""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import howto   # noqa: E402
import storelinks   # noqa: E402
from howto import APPS, ROOT, SITE, esc, read   # noqa: E402
SRC = os.path.join(ROOT, 'tools', 'site', 'freetools')
BEGIN, END = '<!-- free tools: tools/site/freetools.py -->', '<!-- /free tools -->'
ASK = '## Questions people ask'
KEEPS = '. This browser remembers your numbers for the next time; “Start over” makes it forget them'
MONTHS = 'January February March April May June July August September October November December'.split()
V = '7'


def tools():
    out = []
    for f in sorted(os.listdir(SRC)) if os.path.isdir(SRC) else []:
        if not f.endswith('.txt'): continue
        head, _, text = open(os.path.join(SRC, f), encoding='utf-8').read().replace('\r\n', '\n').partition('\n\n')
        d = dict(l.split(':', 1) for l in head.split('\n') if ':' in l); d = {k.strip(): v.strip() for k, v in d.items()}
        text, _, ask = text.partition(ASK); qa = []
        for l in ask.strip().split('\n'):
            if l.startswith('? '): qa.append([l[2:].strip(), ''])
            elif qa and l.strip(): qa[-1][1] = (qa[-1][1] + ' ' + l.strip()).strip()
        d.update(slug=f[:-4], text=text.strip() + '\n', qa=qa, address=f'/free-tools/{f[:-4]}/'); out.append(d)
    return sorted(out, key=lambda d: int(d.get('order', 99)))


def plain(s): return re.sub(r'\*\*(.+?)\*\*', r'\1', re.sub(r'\[([^\]]+)\]\([^)]+\)', r'\1', s))


def frame(main, name, scripts=''):
    s = howto.frame(main, name)
    s = s.replace('</head>', f'<link rel="stylesheet" href="/assets/pulse/freetools.css?v={V}"></head>', 1)
    return s.replace('</body>', f'<script src="/free-tools/offline.js?v={V}"></script>{scripts}</body>', 1)


def page(d, every):
    y, m, day = d['checked'].split('-'); nice = f'{MONTHS[int(m) - 1]} {int(day)}, {y}'
    b = howto.body(d['text']); first = b[0].replace('<p>', '<p class="lead">', 1)
    part = open(os.path.join(SRC, d['slug'] + '.html'), encoding='utf-8').read().replace('\r\n', '\n').strip()
    others = [o for o in every if o is not d]
    data = {'@context': 'https://schema.org', '@graph': [
        {'@type': 'WebApplication', 'name': d['title'], 'description': d['description'], 'url': SITE + d['address'], 'image': f'{SITE}/assets/share/{d["card"]}.jpg', 'applicationCategory': 'UtilitiesApplication',
         'operatingSystem': 'Any', 'browserRequirements': 'Requires JavaScript', 'isAccessibleForFree': True, 'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'USD'}, 'dateModified': d['checked'],
         'publisher': {'@type': 'Organization', 'name': 'Pulse Labs Studio', 'url': SITE + '/'}},
        {'@type': 'FAQPage', 'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': plain(a)}} for q, a in d['qa']]},
        {'@type': 'BreadcrumbList', 'itemListElement': [{'@type': 'ListItem', 'position': 1, 'name': 'Free tools', 'item': SITE + '/free-tools/'}, {'@type': 'ListItem', 'position': 2, 'name': d['short'], 'item': SITE + d['address']}]}]}
    main = (f'<main id="main" tabindex="-1"><article class="wrap howto freetool"><nav class="crumb" aria-label="Breadcrumb"><a href="/">Home</a><span class="sep" aria-hidden="true">/</span><a href="/free-tools/">Free tools</a>'
            f'<span class="sep" aria-hidden="true">/</span><span aria-current="page">{esc(d["short"])}</span></nav><header class="pageintro"><h1>{esc(d["title"])}</h1>{first}</header>'
            f'<div class="tool" id="tool">{part}<noscript><p>This tool works in your browser and needs JavaScript.</p></noscript></div>{"".join(b[1:])}'
            f'<h2>Questions people ask</h2><div class="tool-ask">' + ''.join(f'<h3>{esc(q)}</h3><p>{howto.words(a)}</p>' for q, a in d['qa']) + '</div>'
            f'<p class="howto-checked">Numbers and links checked on {nice}. Everything is worked out in your browser: nothing you type is sent{KEEPS if d.get("keeps") else " or kept"}.</p>{howto.app_card(d["app"])}'
            + ('<section class="howto-more"><h2>More free tools</h2><ul>' + ''.join(f'<li><a href="{o["address"]}">{esc(o["short"])}</a></li>' for o in others) + '</ul></section>' if others else '')
            + '</article><script type="application/ld+json">' + json.dumps(data, ensure_ascii=False).replace('</', '<\\/') + '</script></main>')
    return frame(storelinks.with_names(main, storelinks.page_name(d['address'])), d['title'], (f'<script src="/free-tools/numbers.js?v={V}"></script>' if d.get('keeps') else '') + f'<script src="{d["address"]}tool.js?v={d.get("v", V)}"></script>')


def listing(every):
    return frame('<main id="main" tabindex="-1"><div class="wrap howto"><nav class="crumb" aria-label="Breadcrumb"><a href="/">Home</a><span class="sep" aria-hidden="true">/</span><span aria-current="page">Free tools</span></nav>'
                 '<div class="pageintro"><h1>Free tools</h1><p class="lead">Small jobs, done right on the page. No sign-up, nothing uploaded: your browser does the work, and it keeps working when the signal is gone.</p></div><section class="howto-group">'
                 + ''.join(f'<article class="entry"><h2><a href="{d["address"]}">{esc(d["title"])}</a></h2><p>{esc(d["description"])}</p></article>' for d in every) + '</section></div></main>', 'Free tools')


def on_app_page(s, mine):
    """The app's own page names its tools, above the how-to answers (howto.py puts its own block last)."""
    a = s.find(BEGIN)
    if a >= 0: s = s[:a] + s[s.index(END, a) + len(END):]
    if not mine: return s
    block = (f'{BEGIN}<section class="wrap section"><div class="tab-intro"><h2>Free tools</h2></div><div class="routegrid">' + ''.join(
        f'<article class="entry"><h3>{esc(d["short"])}</h3><p>{esc(d["description"])}</p><a href="{d["address"]}" class="txtlink">Open the tool</a></article>' for d in mine) + f'</div></section>{END}')
    i = s.find(howto.BEGIN); i = i if i >= 0 else s.rindex('</main>'); return s[:i] + block + s[i:]


def in_the_foot(s):
    s = re.sub(r'(<footer class="wrap"[^>]*>[^<]*<a href="\.\./how-to/">How to</a> · )(?!<a href="\.\./free-tools/")', r'\1<a href="../free-tools/">Free tools</a> · ', s, count=1)
    return re.sub(r'(<nav aria-label="Customer service">.*?<a href="/how-to/"[^>]*>How to</a>)(?!<a href="/free-tools/")', r'\1<a href="/free-tools/">Free tools</a>', s, count=1, flags=re.S)


def rules(d):
    bad = [f'no "{k}:"' for k in ('title', 'name', 'short', 'search', 'description', 'app', 'card', 'checked') if not d.get(k)]
    if bad: return bad
    if d['app'] not in APPS: bad.append(f'app {d["app"]} has no line in howto.APPS')
    for k, n in (('title', 60), ('name', 60), ('description', 165)):
        if len(d[k]) > n: bad.append(f'{k} {len(d[k])} letters, {n} at most')
    if not re.fullmatch(r'\d{4}-\d\d-\d\d', d['checked']): bad.append('checked: a date like 2026-12-24')
    if not 4 <= len(d['qa']) <= 5 or not all(a for _, a in d['qa']): bad.append(f'{len(d["qa"])} questions, four or five with answers')
    for f in (os.path.join(SRC, d['slug'] + '.html'), os.path.join(ROOT, 'free-tools', d['slug'], 'tool.js')):
        if not os.path.exists(f): bad.append(f'{os.path.relpath(f, ROOT)} is missing')
    words = d['text'] + ' '.join(a for _, a in d['qa'])
    for a in re.findall(r'\[[^\]]+\]\((/[^)\s]*)\)', words):
        f = a.split('#')[0].lstrip('/'); f += 'index.html' if f.endswith('/') or not f else ''
        if not os.path.exists(os.path.join(ROOT, f)): bad.append(f'link {a} goes nowhere')
    if re.search(r'\b(claude|chatgpt|openai|anthropic|gemini|copilot)\b', words + d['title'] + d['description'], re.I): bad.append('names an AI')
    return bad


def main():
    check = '--check' in sys.argv; bad, wrote = [], []; every = tools()
    for d in every: bad += [f'{d["slug"]}.txt: {b}' for b in rules(d)]
    if bad:
        for b in bad: print('  ' + b)
        print(f'RESULT: FAIL - {len(bad)}'); sys.exit(1)
    cut = lambda s: re.sub(r'<!-- found:.*?<!-- /found -->|<title>.*?</title>', '', s, flags=re.S)   # the <head> tags are found.py's business
    def put(f, new, loose=False):
        p = os.path.join(ROOT, f); old = read(f) if os.path.exists(p) else None
        if old is not None and (old == new or (loose and cut(old) == cut(new))): return
        if check: bad.append(f'{f}: not up to date'); return
        os.makedirs(os.path.dirname(p), exist_ok=True); open(p, 'w', encoding='utf-8', newline='').write(new); wrote.append(f)
    for d, sub, fs in os.walk(ROOT):   # the foot first: our own pages are made from support.html
        rel = os.path.relpath(d, ROOT).replace('\\', '/')
        if rel.split('/')[0] in ('.git', '.github', 'admin', 'assets', 'docs', 'tools', 'supabase', 'vault', 'free-tools', 'EOD', '1992') or rel.count('/') > 1: sub[:] = []; continue
        for x in fs:
            if x.endswith('.html'): f = x if rel == '.' else f'{rel}/{x}'; put(f, in_the_foot(read(f)))
    for d in every: put(d['address'].strip('/') + '/index.html', page(d, every), True)
    put('free-tools/index.html', listing(every), True)
    for app in APPS:
        f = app + '/index.html'
        if os.path.exists(os.path.join(ROOT, f)): put(f, on_app_page(read(f), [d for d in every if d['app'] == app]))
    f = 'assets/asus/search.json'; txt = read(f); old = json.loads(txt); keep = [e for e in old if not e['href'].startswith('/free-tools/')]
    i = next((n for n, e in enumerate(keep) if e['href'].startswith('/how-to/')), len(keep))   # before the answers: howto.py keeps its own last
    new = keep[:i] + [{'name': d['short'], 'info': 'Free tool: ' + d['search'] + '.', 'href': d['address']} for d in every] + keep[i:]
    if new != old: put(f, json.dumps(new, ensure_ascii=False, indent=1) + ('\n' if txt.endswith('\n') else ''))
    for b in bad: print('  ' + b)
    print(f'RESULT: FAIL - {len(bad)}' if bad else f'RESULT: PASS - {len(every)} free tools' + (f', wrote {len(wrote)}: ' + ', '.join(wrote) if wrote else ', all up to date'))
    sys.exit(1 if bad else 0)


if __name__ == '__main__': main()
