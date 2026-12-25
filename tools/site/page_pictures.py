#!/usr/bin/env python3
"""New pictures on a product's page: writes the page's gallery, its feature pictures and the list of all features from the product's proofs.json.
  python3 tools/site/page_pictures.py pulse-meds            writes the page
  python3 tools/site/page_pictures.py pulse-meds --check    says what is wrong, writes nothing (exit 1)
  python3 tools/site/page_pictures.py pulse-meds --take DIR --version 0.6.5 --taken "Dec 25, 2026"
       first brings DIR/<name>.png in as proofs/<name>-v0.6.5.webp, for every picture proofs.json names in that version
proofs.json: capabilities[].proofs[] = {file, kind, caption, version, captured}. A feature on the page names its picture by its caption's file: "features": {"<heading>": "proofs/<file>"} (optional; a list where a feature has two pictures).
Needs Pillow. Nothing else on the page changes, but for the number of captures."""
import argparse, html, json, os, re, sys
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
esc = lambda t: html.escape(t, quote=True).replace('&#x27;', "'")


text = lambda t: html.escape(t, quote=False)


def images(cap): return [p for p in cap['proofs'] if p['kind'] == 'image']


def one(slug, p):
    f, c = '/%s/%s' % (slug, p['file']), esc(p['caption'])
    return ('<figure><button class="photo-btn" data-photo="%s" data-caption="%s" aria-label="Enlarge %s"><img src="%s" loading="lazy" alt="%s"></button><figcaption>%s<small>%s \u00b7 %s</small></figcaption></figure>'
            % (f, c, c, f, c, c, esc(p['version']), esc(p['captured'])))


def page(slug, d, s):
    caps = [c for c in d['capabilities'] if images(c)]
    # the gallery: the first group stands open, the others fold
    a = s.index('<section class="gallery-group"', s.index('id="gallery"')); b = re.compile(r'</section>\s*</div><div class="product-section" id="support"').search(s, a).start()
    groups = ''
    for i, c in enumerate(caps):
        figs = '<div class="gallery">%s</div>' % ''.join(one(slug, p) for p in images(c)); t = esc(c['title'])
        groups += ('<section class="gallery-group" id="gallery-%s"><h3>%s</h3>%s</section>' if not i else '<details class="gallery-fold" id="gallery-%s"><summary>%s</summary>%s</details>') % (c['id'], t, figs)
    s = s[:a] + groups + s[b:]
    s, n = re.subn(r'\d+ product captures\.', '%d product captures.' % sum(len(images(c)) for c in caps), s); assert n < 2, 'the line with the number of captures'   # PLS PDF's page has none
    # each feature's words, and "View captures" where there are some
    for c in d['capabilities']:
        i = s.index('<article id="cap-%s">' % c['id']); j = s.index('</article>', i); link = '<a href="#gallery-%s" class="txtlink">View captures</a>' % c['id']
        s = s[:i] + '<article id="cap-%s"><h3>%s</h3><p>%s</p>' % (c['id'], text(c['title']), text(c['text'])) + (link if images(c) else '') + s[j:]
    if d.get('demo'): i = s.index('<h3>Product demo</h3><p>') + 24; s = s[:i] + text(d['demo']['caption']) + s[s.index('</p>', i):]
    # the big pictures beside the features
    for head, fs in d.get('features', {}).items():
        i = s.index('<h3>%s</h3>' % esc(head)); end = s.index('</article>', i)
        for f in [fs] if isinstance(fs, str) else fs:
            p = next(p for c in d['capabilities'] for p in c['proofs'] if p['file'] == f); w, h = Image.open(os.path.join(ROOT, slug, f)).size; c = esc(p['caption']); u = '/%s/%s' % (slug, f)
            i = s.index('<button type="button" class="capture-open"', i, end); j = s.index('</button>', i)
            new = '<button type="button" class="capture-open" data-photo="%s" data-caption="%s" aria-label="Enlarge image: %s"><img src="%s" alt="%s" width="%d" height="%d" loading="lazy" decoding="async">' % (u, c, c, u, c, w, h)
            s = s[:i] + new + s[j:]; end += len(new) - (j - i); i += len(new)
    return s


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('slug'); ap.add_argument('--check', action='store_true'); ap.add_argument('--take'); ap.add_argument('--version'); ap.add_argument('--taken'); a = ap.parse_args()
    here = os.path.join(ROOT, a.slug); jf, pf = os.path.join(here, 'proofs.json'), os.path.join(here, 'index.html')
    d = json.load(open(jf, encoding='utf-8')); wrong = []
    all_ = [p for c in d['capabilities'] for p in images(c)]
    if a.take:
        if not (a.version and a.taken): ap.error('--take needs --version and --taken')
        for p in all_:
            m = re.fullmatch(r'proofs/(.+)-v%s\.webp' % re.escape(a.version), p['file'])
            if not m: continue
            src = os.path.join(a.take, m[1] + '.png')
            if not os.path.exists(src): wrong.append('no picture for ' + p['file']); continue
            im = Image.open(src).convert('RGB'); im.save(os.path.join(here, p['file']), 'WEBP', quality=88, method=6); p['captured'] = a.taken
        if not wrong: open(jf, 'w', encoding='utf-8', newline='\n').write(json.dumps(d, ensure_ascii=False, indent=2) + '\n')
    for p in all_:
        if not os.path.exists(os.path.join(here, p['file'])): wrong.append(p['file'] + ' is not there')
        if p['version'] not in p['file']: wrong.append('%s: its name does not say version %s' % (p['file'], p['version']))
    if len({p['file'] for p in all_}) != len(all_): wrong.append('a picture stands there twice')
    if not wrong:
        old = open(pf, encoding='utf-8', newline='').read(); new = page(a.slug, d, old)
        named = set(re.findall(r'/%s/(proofs/[^"\s]+)' % a.slug, new))
        wrong += ['the page names %s, which is not there' % f for f in sorted(named) if not os.path.exists(os.path.join(here, f))]
        if a.check and new != old: wrong.append('the page is not what proofs.json says; run it without --check')
        if not wrong and not a.check: open(pf, 'w', encoding='utf-8', newline='').write(new)
    for w in wrong: print('WRONG', w)
    print('%s: %d pictures, %s' % (a.slug, len(all_), 'NOT right' if wrong else 'right')); return 1 if wrong else 0


if __name__ == '__main__': sys.exit(main())
