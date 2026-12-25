#!/usr/bin/env python3
"""How-to pages: one page for each real question people type into a search box that one of our apps answers.

  python3 tools/site/howto.py            writes /how-to/ and every /how-to/<name>/ page, the links on the apps' own pages and the site search
  python3 tools/site/howto.py --check    changes nothing, exit 1 when something is missing, old or breaks a rule
Then run tools/site/found.py: page names, descriptions, share cards and the site map (it reads the same text files by itself).
tools/site/storelinks.py --check: does every link to Google Play name its page?
And tools/site/howto_buttons.py: are the "quoted buttons" still in the app people have? Run it after every release of an app that has pages here.
(One more line a page may have, not ours: Transfer accounts, Google Docs: quoted names of other programs.)

A page is one text file, tools/site/howto/<name>.txt; <name> becomes the address, so choose it like a question: black-out-text-in-a-pdf.
  title:        the question or "How to …", the page's big headline (70 letters at most)
  short:        the same in a few words, for lists and links
  search:       what people type, with commas. For us, not shown
  description:  what the search engine shows under the name (165 letters at most)
  app:          the app's folder on this site (pls-pdf, plsmark -> pulsemark, …); also needs a line in APPS below
  checked:      date, app and version the steps were tried with: 2026-12-24, PLS PDF 0.46.7
  how:          only when nobody walked through the steps on a device: "Steps checked" stands there in place of "Tried"
Then an empty line and the text. The first paragraph answers the question whole. After it:
  ## a heading        1. steps with **the thing to do** first        - points        [words](address)
  ![what the picture shows](/pls-pdf/proofs/x.png) on a line of its own under a step stands beside that step
House rules it checks: 250 to 900 words, a real picture, a way without our app or without paying, one app link at the end (made by itself), no AI name.
"""
import html, json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import storelinks   # noqa: E402  every link to Google Play names its page
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); SRC = os.path.join(ROOT, 'tools', 'site', 'howto'); SITE = 'https://pulselabsstudio.com'
# folder: (name, what it is in one line, pid in store-links.json)
APPS = {
    'pls-pdf': ('PLS PDF', 'Scan, edit, fill out and sign PDFs on Android and Windows. Works offline, no subscription.', 'plspdf'),
    'pls-fill-sign': ('PLS Fill & Sign', 'Open a PDF form, fill it out right on the page and sign it with your finger.', 'pls-fill-sign'),
    'pls-radar': ('PLS Radar', 'Live radar, the whole forecast and severe weather alerts across the United States. No ads.', 'pls-radar'),
    'pulsemark': ('PlsMark', 'Screenshots and markup for Windows, Android and Chrome. Works offline, no account.', 'plsmark'),
    'pls-authenticator': ('PLS Authenticator', 'Sign-in codes and a password vault that stays on your phone.', 'plsauth'),
    'pulse-meds': ('Pulse Meds', 'Pill reminders that ring like an alarm, refills and history. The app can’t go online at all.', 'pulsemeds'),
    'keyboard-studio': ('Keyboard Studio', 'Build your own Android keyboard. What you type never leaves your phone.', 'keyboardstudio'),
    'pls-clock-hud': ('PLS Clock HUD', 'A big desk clock, night clock or driving display from any phone or tablet.', 'plsclockhud'),
    'pulse-dark': ('Pulse Darkmode', 'Dark mode for every website, for Chrome and Edge.', 'pulsedark'),
    'pls-file-explorer': ('PLS File Explorer', 'Find, open, move and clean up files on your phone and PC.', None),
    'pulse-qr': ('Pulse QR', 'See where a QR code goes before it opens.', None),
    'pls-notify': ('PLS Notify', 'Alerts from your own computers, scripts and servers.', 'pls-notify'),
}
BEGIN, END = '<!-- how-to: tools/site/howto.py -->', '<!-- /how-to -->'
esc = lambda s: html.escape(s, quote=True)
read = lambda f: open(os.path.join(ROOT, f), encoding='utf-8', newline='').read()


def pages():
    """Every text file, read: [{name, title, short, …, body}]; newest first inside an app."""
    out = []
    for f in sorted(os.listdir(SRC)) if os.path.isdir(SRC) else []:
        if not f.endswith('.txt'): continue
        head, _, body = open(os.path.join(SRC, f), encoding='utf-8').read().replace('\r\n', '\n').partition('\n\n')
        d = dict(l.split(':', 1) for l in head.split('\n') if ':' in l); d = {k.strip(): v.strip() for k, v in d.items()}
        d.update(name=f[:-4], body=body.strip() + '\n', address=f'/how-to/{f[:-4]}/'); out.append(d)
    return out


def words(s):
    """**bold**, [link](address) and everything else as it stands."""
    s = esc(s)
    s = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', s)
    def link(m):
        a = m[2]; out = a.startswith('http') and not a.startswith(SITE)
        return f'<a href="{a}"' + (' rel="noopener"' if out else '') + f'>{m[1]}</a>'
    return re.sub(r'\[([^\]]+)\]\(([^)\s]+)\)', link, s)


def picture(cap, src):
    size = ''
    try:
        from PIL import Image
        with Image.open(os.path.join(ROOT, src.lstrip('/'))) as im: size = f' width="{im.width}" height="{im.height}"'
    except Exception: pass
    return (f'<figure><button type="button" class="photo-btn howto-pic" data-photo="{esc(src)}" data-caption="{esc(cap)}" aria-label="{esc("Enlarge: " + cap)}">'
            f'<img src="{esc(src)}" alt="{esc(cap)}" loading="lazy"{size}></button><figcaption>{esc(cap)}</figcaption></figure>')


def body(text):
    out, items, kind = [], [], None
    def close():
        nonlocal items, kind
        if kind == 'ol':
            rows = []
            for t, pic in items: rows.append(f'<li class="{"with-pic" if pic else ""}"><div class="step-words"><p>{words(t)}</p></div>{pic or ""}</li>'.replace(' class=""', ''))
            out.append('<ol class="howto-steps">' + ''.join(rows) + '</ol>')
        elif kind == 'ul': out.append('<ul class="howto-points">' + ''.join(f'<li>{words(t)}</li>' for t, _ in items) + '</ul>')
        items, kind = [], None
    para = []
    def flush():
        nonlocal para
        if para: out.append(f'<p>{words(" ".join(para))}</p>'); para = []
    for l in text.split('\n'):
        t = l.strip(); pic = re.fullmatch(r'!\[([^\]]+)\]\(([^)\s]+)\)', t); num = re.match(r'\d+\.\s+(.*)', t); dot = re.match(r'-\s+(.*)', t)
        if pic:
            flush()
            if items: items[-1] = (items[-1][0], picture(pic[1], pic[2]))
            else: out.append(picture(pic[1], pic[2]))
        elif num or dot:
            flush(); k = 'ol' if num else 'ul'
            if kind and kind != k: close()
            kind = k; items.append(((num or dot)[1], None))
        elif t.startswith('## '): flush(); close(); out.append(f'<h2>{words(t[3:])}</h2>')
        elif not t: flush()
        elif items and l.startswith('   ') and not para: items[-1] = (items[-1][0] + ' ' + t, items[-1][1])
        else: close(); para.append(t)
    flush(); close()
    return out


def frame(main, name):
    """The site's own header, footer and windows, taken from support.html, with this page's middle."""
    s = read('support.html'); i, j = s.index('<main'), s.index('</main>') + 7
    head = s[:i]; a, b = head.index('<!-- found:'), head.index('<!-- /found -->') + len('<!-- /found -->')
    head = head[:a] + f'<title>{esc(name)}</title>' + head[b:]   # found.py puts the whole set here
    head = head.replace('</head>', '<link rel="stylesheet" href="/assets/pulse/howto.css?v=1"></head>', 1).replace(' aria-current="page"', '')
    return head + main + s[j:]


def play(pid):
    if not pid: return ''
    return next((p.get('play') or p.get('chrome') or '' for p in json.loads(read('store-links.json'))['products'] if p['pid'] == pid), '')


def app_card(app):
    name, line, pid = APPS[app]; url = play(pid); shop = 'Get it on Google Play' if 'play.google' in url else 'Get it in the Chrome Web Store'
    return (f'<aside class="howto-app"><div><h2>{esc(name)}</h2><p>{esc(line)}</p></div><div class="inline"><a class="button" href="/{app}/">See {esc(name)}</a>'
            + (f'<a class="button outline" href="{esc(url)}" rel="noopener">{shop}</a>' if url else '') + '</div></aside>')


def page(d, every):
    date, _, with_what = d['checked'].partition(','); y, m, day = date.split('-'); nice = f'{["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"][int(m) - 1]} {int(day)}, {y}'
    b = body(d['body']); first = b[0]; rest = ''.join(b[1:])
    others = [o for o in every if o is not d]; others.sort(key=lambda o: o['app'] != d['app']); others = others[:4]
    data = {'@context': 'https://schema.org', '@graph': [
        {'@type': 'Article', 'headline': d['title'], 'description': d['description'], 'datePublished': d.get('published', date), 'dateModified': date, 'mainEntityOfPage': SITE + d['address'],
         'image': f'{SITE}/assets/share/{d.get("card", d["app"])}.jpg', 'author': {'@type': 'Organization', 'name': 'Pulse Labs Studio', 'url': SITE + '/'},
         'publisher': {'@type': 'Organization', 'name': 'Pulse Labs Studio', 'logo': {'@type': 'ImageObject', 'url': SITE + '/assets/share/logo.png'}}},
        {'@type': 'BreadcrumbList', 'itemListElement': [{'@type': 'ListItem', 'position': 1, 'name': 'How to', 'item': SITE + '/how-to/'}, {'@type': 'ListItem', 'position': 2, 'name': d['short'], 'item': SITE + d['address']}]}]}
    main = (f'<main id="main" tabindex="-1"><article class="wrap howto"><nav class="crumb" aria-label="Breadcrumb"><a href="/">Home</a><span class="sep" aria-hidden="true">/</span><a href="/how-to/">How to</a>'
            f'<span class="sep" aria-hidden="true">/</span><span aria-current="page">{esc(d["short"])}</span></nav><header class="pageintro"><h1>{esc(d["title"])}</h1>{first.replace("<p>", chr(60) + "p class=" + chr(34) + "lead" + chr(34) + ">", 1)}</header>'
            f'{rest}<p class="howto-checked">{esc(d.get("how", "Tried"))} on {nice}{" with" + with_what if with_what else ""}.</p>{app_card(d["app"])}'
            + ('<section class="howto-more"><h2>More answers</h2><ul>' + ''.join(f'<li><a href="{o["address"]}">{esc(o["short"])}</a></li>' for o in others) + '</ul></section>' if others else '')
            + '</article><script type="application/ld+json">' + json.dumps(data, ensure_ascii=False).replace('</', '<\\/') + '</script></main>')
    return frame(storelinks.with_names(main, storelinks.page_name(d['address'])), d['title'])


def listing(every):
    groups = ''
    for app in APPS:
        mine = [d for d in every if d['app'] == app]
        if mine: groups += (f'<section class="howto-group"><h2>{esc(APPS[app][0])}</h2>' + ''.join(f'<article class="entry"><h3><a href="{d["address"]}">{esc(d["title"])}</a></h3><p>{esc(d["description"])}</p></article>' for d in mine) + '</section>')
    return frame('<main id="main" tabindex="-1"><div class="wrap howto"><nav class="crumb" aria-label="Breadcrumb"><a href="/">Home</a><span class="sep" aria-hidden="true">/</span><span aria-current="page">How to</span></nav>'
                 '<div class="pageintro"><h1>How to</h1><p class="lead">Straight answers, checked step by step, with the free way wherever there is one.</p></div>' + groups + '</div></main>', 'How to')


def on_app_page(s, mine):
    """The app's own page links to its answers, above its foot. No answers: no block."""
    a = s.find(BEGIN)
    if a >= 0: s = s[:a] + s[s.index(END, a) + len(END):]
    if not mine: return s
    block = (f'{BEGIN}<section class="wrap section"><div class="tab-intro"><h2>How to</h2></div><div class="routegrid">' + ''.join(
        f'<article class="entry"><h3>{esc(d["short"])}</h3><p>{esc(d["description"])}</p><a href="{d["address"]}" class="txtlink">Read how</a></article>' for d in mine) + f'</div></section>{END}')
    i = s.rindex('</main>'); return s[:i] + block + s[i:]


def on_home_page(s, every):
    """The home page shows one answer per app (the first), six at the most, and the way to all of them."""
    a = s.find(BEGIN)
    if a >= 0: s = s[:a] + s[s.index(END, a) + len(END):]
    first = [next(d for d in every if d['app'] == app) for app in APPS if any(d['app'] == app for d in every)][:6]
    if not first: return s
    block = (f'{BEGIN}<section class="wrap section home-howto" aria-label="How to"><div class="tab-intro"><h2>How to</h2><p class="lead">Straight answers, with the free way wherever there is one.</p></div><div class="routegrid">' + ''.join(
        f'<article class="entry"><h3>{esc(d["short"])}</h3><p>{esc(d["description"])}</p><a href="{d["address"]}" class="txtlink">Read how</a></article>' for d in first)
        + f'</div><p><a href="/how-to/" class="txtlink">All {len(every)} answers</a></p></section>{END}')
    i = s.rindex('</main>'); return s[:i] + block + s[i:]


def in_the_foot(s):
    """"How to" beside "Support" at the foot of every page that has our foot; before the privacy link in the short foot some app pages still have."""
    s = re.sub(r'(<footer class="wrap"[^>]*>[^<]*)(<a href="\.\./privacy\.html">)', r'\1<a href="../how-to/">How to</a> · \2', s, count=1)
    return re.sub(r'(<nav aria-label="Customer service"><h3>Customer service</h3><a href="/support\.html"[^>]*>Support</a>)(?!<a href="/how-to/")', r'\1<a href="/how-to/">How to</a>', s, count=1)


def rules(d):
    bad = []
    for k in ('title', 'short', 'search', 'description', 'app', 'checked'):
        if not d.get(k): bad.append(f'no "{k}:"')
    if bad: return bad
    if d['app'] not in APPS: bad.append(f'app {d["app"]} has no line in APPS')
    elif not os.path.exists(os.path.join(ROOT, d['app'], 'index.html')): bad.append(f'no page /{d["app"]}/')
    if len(d['title']) > 70: bad.append(f'title {len(d["title"])} letters, 70 at most')
    if len(d['description']) > 165: bad.append(f'description {len(d["description"])} letters, 165 at most')
    if not re.match(r'\d{4}-\d\d-\d\d', d['checked']): bad.append('checked: starts with a date like 2026-12-24')
    n = len(re.sub(r'!\[[^\]]*\]\([^)]*\)', '', d['body']).split())
    if not 250 <= n <= 900: bad.append(f'{n} words, 250 to 900')
    pics = re.findall(r'!\[([^\]]*)\]\(([^)\s]+)\)', d['body'])
    if not pics: bad.append('no picture: at least one real one from the farm')
    for cap, src in pics:
        if not src.startswith('/') or not os.path.exists(os.path.join(ROOT, src.lstrip('/'))): bad.append(f'picture {src} is not on the site')
    for a in re.findall(r'(?<!!)\[[^\]]+\]\((/[^)\s]*)\)', d['body']):
        f = a.split('#')[0].lstrip('/'); f += 'index.html' if f.endswith('/') or not f else ''
        if not os.path.exists(os.path.join(ROOT, f)): bad.append(f'link {a} goes nowhere')
    if not re.search(r'without (our|the) app|without paying|for free|free way', d['body'], re.I): bad.append('says nothing about a way without our app or without paying (if there is none, say that)')
    if re.search(r'\b(claude|chatgpt|openai|anthropic|gemini|copilot)\b', d['body'] + d['title'] + d['description'], re.I): bad.append('names an AI')
    return bad


def main():
    check = '--check' in sys.argv; bad, wrote = [], []
    every = pages()
    for d in every: bad += [f'{d["name"]}.txt: {b}' for b in rules(d)]
    if bad:
        for b in bad: print('  ' + b)
        print(f'RESULT: FAIL - {len(bad)}'); sys.exit(1)
    def same(a, b):   # the <head> tags are found.py's business
        cut = lambda s: re.sub(r'<!-- found:.*?<!-- /found -->|<title>.*?</title>', '', s, flags=re.S)
        return cut(a) == cut(b)
    def put(f, new, loose=False):
        p = os.path.join(ROOT, f); old = read(f) if os.path.exists(p) else None
        if old is not None and (old == new or (loose and same(old, new))): return
        if check: bad.append(f'{f}: not up to date'); return
        os.makedirs(os.path.dirname(p), exist_ok=True); open(p, 'w', encoding='utf-8', newline='').write(new); wrote.append(f)
    if every:   # first, so that the pages made from support.html carry it too
        for d, sub, fs in os.walk(ROOT):
            rel = os.path.relpath(d, ROOT).replace('\\', '/'); sub[:] = [] if rel.count('/') >= 1 or rel.split('/')[0] in ('.git', 'admin', 'assets', 'docs', 'tools', 'supabase', 'vault', 'how-to') else sub
            for x in fs:
                f = x if rel == '.' else f'{rel}/{x}'
                if x.endswith('.html') and not f.startswith('how-to/'): put(f, in_the_foot(read(f)))
    for d in every: put(d['address'].strip('/') + '/index.html', page(d, every), True)
    put('how-to/index.html', listing(every), True)
    for app in APPS:
        f = app + '/index.html'
        if os.path.exists(os.path.join(ROOT, f)): put(f, on_app_page(read(f), [d for d in every if d['app'] == app]))
    put('index.html', on_home_page(read('index.html'), every))
    f = 'assets/asus/search.json'; old = json.loads(read(f)); keep = [e for e in old if not e['href'].startswith('/how-to/')]
    new = keep + [{'name': d['short'], 'info': 'How to: ' + d['title'].removeprefix('How to ').rstrip('?') + '.', 'href': d['address']} for d in every]
    if new != old:
        txt = read(f); put(f, json.dumps(new, ensure_ascii=False, indent=1) + ('\n' if txt.endswith('\n') else ''))
    for b in bad: print('  ' + b)
    print(f'RESULT: FAIL - {len(bad)}' if bad else f'RESULT: PASS - {len(every)} how-to pages' + (f', wrote {len(wrote)}: ' + ', '.join(wrote) if wrote else ', all up to date'))
    sys.exit(1 if bad else 0)


if __name__ == '__main__': main()
