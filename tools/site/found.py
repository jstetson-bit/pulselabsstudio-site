#!/usr/bin/env python3
"""Makes the site easy to find: page names, descriptions, share cards, robots.txt and sitemap.xml, all from the table below.

  python3 tools/site/found.py            writes the tags into every page's <head>, robots.txt and sitemap.xml
  python3 tools/site/found.py --check    changes nothing, exit 1 when something is missing or old

Only the <head> is touched: nothing on a page looks different. A new public page gets a line in PAGES and a card in
assets/share/ (1200 x 630, made with tools/site/share_cards.py). A page that is not in PAGES and not in PRIVATE fails the check.
"""
import html, json, os, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SITE = 'https://pulselabsstudio.com'
S = ' · Pulse Labs Studio'
A, W, C, B = 'Android', 'Windows', 'Chrome', 'Browser'

# address: (page name, description, card, systems, store links' pid or None)
PAGES = {
    '/': ('Pulse Labs Studio: Android apps, Chrome extensions and Windows programs', 'Apps that do the job themselves: PDF, keyboard, clock, files, passwords, pill reminders, screenshots and more. No ads, no subscription, nothing about you kept.', 'pulse', None, None),
    '/products.html': ('All apps for Android, Chrome and Windows' + S, 'Every Pulse app in one place: Android apps, Chrome extensions and Windows programs. No ads, no subscription.', 'pulse', None, None),
    '/games.html': ('Games in your browser: 1992 and Editor of Doom' + S, 'Fly 1992, a jet shooter, drive 1992 Desert Drift and build Doom maps in Editor of Doom. All in your browser, free, with no sign-in.', 'pulse', None, None),
    '/support.html': ('Support' + S, 'Help with an app, a license key or an order from Pulse Labs Studio, and how to write to us.', 'pulse', None, None),
    '/privacy.html': ('Privacy Policy' + S, 'What our apps keep about you: nothing. No analytics, no ads, no account, no copy of your data on a server of ours.', 'pulse', None, None),
    '/terms.html': ('Terms of Service' + S, 'The terms for apps, extensions and programs from Pulse Labs Studio, in plain words.', 'pulse', None, None),
    '/refund.html': ('Refund Policy' + S, 'How to get your money back for something you bought from Pulse Labs Studio.', 'pulse', None, None),
    '/pls-pdf/': ('PLS PDF: scan, edit, fill out and sign PDFs on Android and Windows' + S, 'Scan paper, change words in a PDF, fill out forms, sign, merge and split. Works offline, with no account and no subscription.', 'pls-pdf', (A, W), 'plspdf'),
    '/pls-fill-sign/': ('PLS Fill & Sign: fill out and sign a PDF form on Android' + S, 'Open a PDF form, fill it out right on the page and sign it with your finger. Works offline, with no account, no ads and no watermark.', 'pls-fill-sign', (A,), 'pls-fill-sign'),
    '/pls-radar/': ('PLS Radar: live weather radar and forecast for Android, no ads' + S, 'Live NOAA radar with the time on every picture, hourly and 7-day forecast, and severe weather alerts. United States, no ads, no account.', 'pls-radar', (A,), 'pls-radar'),
    '/keyboard-studio/': ('Keyboard Studio: make your own Android keyboard' + S, 'Build your own keyboard, from the shape of a key to the picture behind it. What you type never leaves your phone.', 'keyboard-studio', (A,), 'keyboardstudio'),
    '/pls-clock-hud/': ('PLS Clock HUD: always-on clock and dashboard for Android' + S, 'Turn a phone or tablet into a big desk clock, night clock or driving display with weather. No ads, no account.', 'pls-clock-hud', (A,), 'plsclockhud'),
    '/pls-authenticator/': ('PLS Authenticator: offline 2FA codes and password vault for Android' + S, 'Sign-in codes free forever and a password vault that stays on your phone. No internet permission, no account.', 'pls-authenticator', (A,), 'plsauth'),
    '/pulse-meds/': ('Pulse Meds: offline pill reminder and medication tracker for Android' + S, 'Reminders that ring like an alarm, refills, history and a doctor report. No account, no ads, and the app can’t go online at all.', 'pulse-meds', (A,), 'pulsemeds'),
    '/pulsemark/': ('PlsMark: screenshots and markup for Windows, Android and Chrome' + S, 'Capture your screen, measure, blur, number the steps, draw on it and share it. Works offline, with no account.', 'plsmark', (W, A, C), 'plsmark'),
    '/pulse-dark/': ('Pulse Darkmode: dark mode for every website, for Chrome and Edge' + S, 'Bright websites turn dark while photos and buttons keep their colors. No account, no ads, and what you browse never leaves your browser.', 'pulse-dark', (C,), 'pulsedark'),
    '/pulse-focus/': ('Pulse Focus: website blocker and focus timer for Chrome' + S, 'Block as many distracting sites as you like, set daily limits and take breaks with a focus timer. No account.', 'pulse-focus', (C,), 'pulse-focus'),
    '/pls-file-explorer/': ('PLS File Explorer: file manager for Android and Windows' + S, 'Find, open, move and clean up files on your phone and PC: duplicates, archives, pictures, documents and more. No ads.', 'pls-file-explorer', (A, W), None),
    '/pulse-qr/': ('Pulse QR: see where a QR code goes before it opens' + S, 'A QR and barcode scanner for Android that shows where a code really leads and checks it before anything opens. No ads, no account.', 'pulse-qr', (A,), None),
    '/pls-notify/': ('PLS Notify: alerts from your own computers, scripts and servers' + S, 'Your PC, your script or your server can ring your phone. Works with ntfy, with no account.', 'pls-notify', (A,), None),
    '/pls-launcher/': ('PLS Launcher: every Pulse app, one tap away' + S, 'Open the Pulse apps on your device from one place.', 'pls-launcher', (A,), None),
    '/pls-sound/': ('Pulse Sound: play media and record PC audio to MP3' + S, 'Play music and video, and record what your PC plays or your microphone hears straight to MP3.', 'pulse-sound', (W,), None),
    '/pls-zip/': ('PLS Zip: open zip, 7z, RAR and tar files' + S, 'Open zip, 7z, RAR, tar, split and password-protected archives.', 'pls-zip', (W, A), None),
    '/pulse-128/': ('Pulse 128: sensors and hardware of your phone or PC' + S, 'See the sensors and hardware inside your phone or PC: temperatures, speeds, memory, battery and more.', 'pulse-128', (A, W), None),
    '/pls-glb-editor/': ('Pulse CAD: open, repair and paint 3D models' + S, 'Open, repair and paint GLB, STL, OBJ and 3MF models with the PLS GLB Editor.', 'pulse-cad', (W, A), None),
    '/pulse-faceplate/': ('Pulse Faceplate: a home screen for Android car stereos' + S, 'Speed, wind and weather, laser-cut steel keys, and every panel movable, on an Android car stereo. No ads, no account, no tracking.', 'pulse-faceplate', (A,), None),
    '/EOD/': ('EOD, Editor of Doom: build Doom maps in your browser' + S, 'Play a demo, build Doom maps, make monsters and weapons. Free, in your browser, no sign-in.', 'eod', (B,), None),
    '/1992/': ('1992: a jet shooter in your browser' + S, 'A test flight of 1992, our jet shooter. Plays in your browser, free, with no sign-in.', '1992', (B,), None),
}
# the how-to pages come from their own text files (tools/site/howto/*.txt, made by tools/site/howto.py)
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import howto   # noqa: E402
if howto.pages(): PAGES['/how-to/'] = ('How to: straight answers for your phone and PC' + S, 'Short guides with real pictures: PDFs, screenshots, sign-in codes, clocks and more, with the free way wherever there is one.', 'pulse', None, None)
for d in howto.pages(): PAGES[d['address']] = (d['title'] + S, d['description'], d.get('card', d['app']), None, None)
# the free tools the same way (tools/site/freetools/*.txt, made by tools/site/freetools.py)
import freetools   # noqa: E402
if freetools.tools(): PAGES['/free-tools/'] = ('Free tools that work right in your browser' + S, 'Small jobs done right on the page: for truck drivers, for paperwork and for home. No sign-up, nothing uploaded, and they work without a signal.', 'pulse', None, None)
for d in freetools.tools(): PAGES[d['address']] = (d['name'], d['description'], d['card'], None, None)
# built somewhere else and put here whole: in the site map, its <head> is left alone
LEFT_ALONE = {'/1992/'}
# served, but not for search engines
PRIVATE = {'account.html', 'cart.html', 'downloads.html', 'listing.html', 'share.html', 'sop.html', 'desert-drift/index.html', 'plsmark/index.html', '1992/blender/index.html'}
SKIP_DIRS = ('admin', 'docs', 'tools', 'store', 'store-listings', 'supabase', 'vault', 'assets', '.github', 'EOD/', 'EOD\\')
BEGIN, END = '<!-- found: tools/site/found.py -->', '<!-- /found -->'
esc = lambda s: html.escape(s, quote=True)


def file_of(addr): return addr.lstrip('/') + ('index.html' if addr.endswith('/') else '')


def links():
    d = json.load(open(os.path.join(ROOT, 'store-links.json'), encoding='utf-8'))
    return {p['pid']: p for p in d['products']}


def data_for(addr, name, desc, card, systems, pid):
    """What the page is, for search engines (schema.org). Only what is true and on the page: no ratings, no prices we don't show."""
    img = f'{SITE}/assets/share/{card}.jpg'
    if addr == '/':
        return {'@context': 'https://schema.org', '@type': 'Organization', 'name': 'Pulse Labs Studio', 'url': SITE + '/', 'logo': SITE + '/assets/share/logo.png',
                'email': 'support@pulselabsstudio.com', 'sameAs': ['https://www.youtube.com/@pulselabsstudio']}
    if not pid: return None
    p = links().get(pid) or {}
    where = [p[k] for k in ('play', 'chrome', 'microsoft', 'edge') if p.get(k)]
    if not where: return None
    return {'@context': 'https://schema.org', '@type': 'SoftwareApplication', 'name': name.split(':')[0], 'description': desc, 'url': SITE + addr, 'image': img,
            'operatingSystem': ', '.join(systems), 'applicationCategory': 'UtilitiesApplication', 'installUrl': where[0], 'sameAs': where,
            'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'USD'}, 'publisher': {'@type': 'Organization', 'name': 'Pulse Labs Studio', 'url': SITE + '/'}}


def tags(addr):
    name, desc, card, systems, pid = PAGES[addr]
    url, img = SITE + addr, f'{SITE}/assets/share/{card}.jpg'
    t = [f'<title>{esc(name)}</title>', f'<meta name="description" content="{esc(desc)}">', f'<link rel="canonical" href="{url}">',
         '<meta property="og:site_name" content="Pulse Labs Studio">', '<meta property="og:type" content="website">', f'<meta property="og:url" content="{url}">',
         f'<meta property="og:title" content="{esc(name)}">', f'<meta property="og:description" content="{esc(desc)}">', f'<meta property="og:image" content="{img}">',
         '<meta property="og:image:width" content="1200">', '<meta property="og:image:height" content="630">', '<meta name="twitter:card" content="summary_large_image">']
    d = data_for(addr, name, desc, card, systems, pid)
    if d: t.append('<script type="application/ld+json">' + json.dumps(d, ensure_ascii=False).replace('</', '<\\/') + '</script>')
    return BEGIN + ''.join(t) + END


def with_tags(s, addr):
    i = s.find('</head>'); i = i if i >= 0 else len(s)
    head, rest = s[:i], s[i:]
    a = head.find(BEGIN)
    if a >= 0:
        b = head.index(END, a) + len(END); return head[:a] + tags(addr) + head[b:] + rest
    # first time: the old name and description go, ours stands where the name stood
    head = re.sub(r'\n?<meta\s+name="description"[^>]*>', '', head, count=1)
    head, n = re.subn(r'<title>.*?</title>', lambda m: tags(addr), head, count=1, flags=re.S)
    if n != 1: raise SystemExit(f'{file_of(addr)}: no <title> to put the tags at')
    return head + rest


def last_change(f):
    r = subprocess.run(['git', 'log', '-1', '--format=%cs', '--', f], cwd=ROOT, capture_output=True, text=True).stdout.strip()
    return r


def sitemap():
    out = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    out += [f'  <url><loc>{SITE}{a}</loc></url>' for a in PAGES]
    return '\n'.join(out + ['</urlset>', ''])


ROBOTS = f"""User-agent: *
Disallow: /account.html
Disallow: /cart.html
Disallow: /vault/
Disallow: /1992/blender/

Sitemap: {SITE}/sitemap.xml
"""


def main():
    check = '--check' in sys.argv; bad = []; wrote = []
    def put(f, new):
        p = os.path.join(ROOT, f); old = open(p, encoding='utf-8', newline='').read() if os.path.exists(p) else None
        if old == new: return
        if check: bad.append(f'{f}: not up to date'); return
        open(p, 'w', encoding='utf-8', newline='').write(new); wrote.append(f)
    names, descs = {}, {}
    for addr, (name, desc, card, systems, pid) in PAGES.items():
        f = file_of(addr)
        if not os.path.exists(os.path.join(ROOT, f)): bad.append(f'{f}: in the table, not on the site'); continue
        if not os.path.exists(os.path.join(ROOT, 'assets', 'share', card + '.jpg')): bad.append(f'assets/share/{card}.jpg is missing')
        if name in names: bad.append(f'{f}: same name as {names[name]}')
        if desc in descs: bad.append(f'{f}: same description as {descs[desc]}')
        names[name] = descs[desc] = f
        if len(desc) > 165: bad.append(f'{f}: description too long ({len(desc)})')
        s = open(os.path.join(ROOT, f), encoding='utf-8', newline='').read()
        if re.search(r'<meta[^>]+name="robots"[^>]+noindex', s[:s.find('</head>')]): bad.append(f'{f}: in the table, but the page says noindex')
        if addr not in LEFT_ALONE: put(f, with_tags(s, addr))
    put('robots.txt', ROBOTS); put('sitemap.xml', sitemap())
    known = {file_of(a) for a in PAGES} | PRIVATE
    for d, sub, fs in os.walk(ROOT):
        rel = os.path.relpath(d, ROOT).replace('\\', '/'); rel = '' if rel == '.' else rel + '/'
        if rel.startswith(tuple(x + '/' if not x.endswith(('/', '\\')) else x for x in SKIP_DIRS)) or rel.startswith('.git'): sub[:] = []; continue
        if rel.count('/') > 1: continue
        for x in fs:
            if x == 'index.html' or (rel == '' and x.endswith('.html')):
                if rel + x not in known: bad.append(f'{rel + x}: a page that is in neither list (PAGES or PRIVATE)')
    for b in bad: print('  ' + b)
    print(('RESULT: FAIL - %d' % len(bad)) if bad else f'RESULT: PASS - {len(PAGES)} pages' + (f', wrote {len(wrote)} files' if wrote else ', all up to date'))
    sys.exit(1 if bad else 0)


if __name__ == '__main__': main()
