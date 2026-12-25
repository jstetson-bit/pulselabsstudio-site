#!/usr/bin/env python3
"""Which of our pages brings people to Google Play? Every link to Google Play carries the name of the page it stands on.

  python3 tools/site/storelinks.py            writes the names into the links of every public page
  python3 tools/site/storelinks.py --check    changes nothing, exit 1 when a link has no name or a wrong one

The Play Console then counts visits by it: Grow users > Store presence > Store listings, traffic source "Ads and referrals", UTM source
"pulselabsstudio", UTM campaign = the page (pls-pdf, products, how-to-black-out-text-in-a-pdf). Pages with few visits are lumped
together there as "Other". The name says which page, never who: it is the same for everybody.
Google's help calls them parameters of the link and shows no example, so the link carries them both ways: plain, and inside "referrer".
Buttons made while a page loads get theirs in assets/store-links.js (the same rule, keep the two alike); How-to pages in howto.py.
"""
import html, os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SOURCE = 'pulselabsstudio'
NOT_PUBLIC = ('admin', 'assets', 'docs', 'store', 'store-listings', 'supabase', 'tests', 'tools', 'vault', '.git', '.github')
LINK = re.compile(r'(<a\b[^>]*?\bhref=")(https://play\.google\.com/store/apps/details\?[^"]*)(")', re.I)


def page_name(address):
    """/ -> home, /products.html -> products, /pls-pdf/ -> pls-pdf, /how-to/a-question/ -> how-to-a-question"""
    a = re.sub(r'(index)?\.html$', '', address.lower()).strip('/')
    return re.sub(r'[^a-z0-9]+', '-', a).strip('-') or 'home'


def named(url, name):
    app = re.search(r'[?&]id=([\w.]+)', url)
    if not app: return url
    return (f'https://play.google.com/store/apps/details?id={app[1]}&utm_source={SOURCE}&utm_campaign={name}'
            f'&referrer=utm_source%3D{SOURCE}%26utm_campaign%3D{name}')


def with_names(page, name):
    """Only links people press; the address in the page's data for search engines stays plain."""
    return LINK.sub(lambda m: m[1] + html.escape(named(html.unescape(m[2]), name)) + m[3], page)


def main():
    check = '--check' in sys.argv; links = pages = 0; old = []
    for d, sub, fs in os.walk(ROOT):
        rel = os.path.relpath(d, ROOT).replace('\\', '/'); rel = '' if rel == '.' else rel + '/'
        if not rel: sub[:] = [x for x in sub if x not in NOT_PUBLIC]
        for x in fs:
            if not x.endswith('.html'): continue
            p = os.path.join(d, x); s = open(p, encoding='utf-8', errors='surrogateescape', newline='').read(); n = len(LINK.findall(s))
            if not n: continue
            links += n; pages += 1; new = with_names(s, page_name(rel + x))
            if new == s: continue
            old.append(rel + x)
            if not check: open(p, 'w', encoding='utf-8', errors='surrogateescape', newline='').write(new)
    for f in old if check else []: print(f'  {f}: a link to Google Play without this page\'s name')
    bad = check and old or not links
    print(f'RESULT: {"FAIL" if bad else "PASS"} - {links} links to Google Play on {pages} pages, ' + (f'{len(old)} pages {"to do" if check else "written"}' if old else 'all named'))
    sys.exit(1 if bad else 0)


if __name__ == '__main__': main()
