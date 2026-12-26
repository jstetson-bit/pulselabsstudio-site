#!/usr/bin/env python3
"""Does every page really reach the website? Runs the real recipe (assemble.sh) on a hollow copy of the repo: every
file is there by name, only pages, the site map and the text files at the top have their words in them. Then it looks up what visitors ask for.

  python3 tools/site/served.py          no network, some seconds; exit 1 when something is missing
  python3 tools/site/served.py --live   also asks pulselabsstudio.com for every address in the site map

  1. every address in sitemap.xml ships
  2. every link, picture and script in a page that ships leads to a file that ships
  3. nothing internal ships (tools, tests, docs, store, supabase, admin)
It reads what is staged in git (git add first), so it also works in a work copy that holds only a part of the site.
"""
import os, re, shutil, subprocess, sys, tempfile, urllib.error, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
from html.parser import HTMLParser

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SITE = 'https://pulselabsstudio.com'
INTERNAL = ('tools', 'tests', 'docs', 'store', 'supabase', 'admin', '.github', '.git')
NOT_HERE = ('/v/',)   # sealed build files come from the "vault" release, not from git


def bash():
    """Git's own bash on Windows; plain "bash" there can be the Linux subsystem."""
    if os.name != 'nt': return 'bash'
    d = os.path.dirname(os.path.dirname(shutil.which('git') or ''))
    for b in (os.path.join(d, 'bin', 'bash.exe'), os.path.join(os.path.dirname(d), 'bin', 'bash.exe'), r'C:\Program Files\Git\bin\bash.exe'):
        if os.path.isfile(b): return b
    return 'bash'


def tree(root):
    """{path: blob} of what is staged"""
    out = subprocess.run(['git', '-C', root, 'ls-files', '-s', '-z'], check=True, capture_output=True).stdout.decode('utf-8')
    return {p: meta.split()[1] for meta, p in (e.split('\t', 1) for e in out.split('\0') if e)}


def contents(root, blobs):
    out = subprocess.run(['git', '-C', root, 'cat-file', '--batch'], input='\n'.join(blobs).encode() + b'\n', check=True, capture_output=True).stdout
    res, i = [], 0
    for b in blobs:
        j = out.index(b'\n', i); n = int(out[i:j].split()[2]); res.append(out[j + 1:j + 1 + n]); i = j + 2 + n
    return res


def assemble(root, recipe, tmp):
    """the public files, by running the recipe on the hollow copy"""
    src, out = os.path.join(tmp, 'src'), os.path.join(tmp, 'out')
    files = tree(root)
    words = [p for p in files if p.endswith('.html') or p == 'sitemap.xml' or ('/' not in p and p.endswith('.txt'))]
    text = dict(zip(words, contents(root, [files[p] for p in words])))
    for d in {os.path.dirname(p) for p in files}: os.makedirs(os.path.join(src, d), exist_ok=True)
    for p in files:
        with open(os.path.join(src, p), 'wb') as f: f.write(text.get(p, b''))
    r = subprocess.run([bash(), recipe.replace('\\', '/'), out.replace('\\', '/')], cwd=src, capture_output=True, text=True)
    if r.returncode: sys.exit(f'assemble.sh stopped: {r.stderr.strip()}')
    return {os.path.relpath(os.path.join(d, f), out).replace('\\', '/') for d, _, fs in os.walk(out) for f in fs}, text


class Refs(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True); self.refs, self.base = [], None

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == 'base': self.base = a.get('href'); return
        if tag == 'link' and a.get('rel') in ('preconnect', 'dns-prefetch'): return
        self.refs += [a[k] for k in ('href', 'src', 'poster') if a.get(k)]
        if a.get('srcset'): self.refs += [x.split()[0] for x in a['srcset'].split(',') if x.strip()]


def there(path, pub):
    """does the server find a file for this address? (the same tries as its site file: as is, .html, folder)"""
    p = urllib.parse.unquote(path).lstrip('/')
    return p in pub or p + '.html' in pub or (p.rstrip('/') + '/index.html').lstrip('/') in pub


def look(root, recipe):
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as tmp: pub, text = assemble(root, recipe, tmp)
    listed = re.findall(r'<loc>\s*(.*?)\s*</loc>', text.get('sitemap.xml', b'').decode('utf-8'))
    unlisted = [u for u in listed if not there(urllib.parse.urlsplit(u).path, pub)]
    dead, links = {}, 0
    for page in sorted(p for p in pub if p.endswith('.html') and p in text):
        r = Refs(); r.feed(text[page].decode('utf-8', 'replace'))
        base = urllib.parse.urljoin(f'{SITE}/{page}', r.base or '')
        for ref in r.refs:
            if any(c in ref for c in '{}$<>') or re.match(r'(?i)(data|mailto|tel|javascript|blob|market|intent):|#', ref): continue
            u = urllib.parse.urlsplit(urllib.parse.urljoin(base, ref.strip()))
            if u.netloc != urllib.parse.urlsplit(SITE).netloc or u.path.startswith(NOT_HERE): continue
            links += 1
            if not there(u.path, pub): dead.setdefault(u.path, []).append(page)
    leaked = sorted(p for p in pub if p.split('/')[0] in INTERNAL)
    return pub, listed, unlisted, dead, links, leaked


def live(urls):
    def ask(u):
        for last in (False, True):   # a lost connection gets a second try, an answer from the server doesn't
            try:
                with urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'pulse-site-check'}), timeout=12) as r: return u, r.status
            except urllib.error.HTTPError as e: return u, e.code
            except OSError as e:
                if last: return u, 'no answer: ' + str(e)[:70]
    with ThreadPoolExecutor(6) as ex: return [(u, s) for u, s in ex.map(ask, urls) if s != 200]


def main():
    if hasattr(sys.stdout, 'reconfigure'): sys.stdout.reconfigure(encoding='utf-8')
    pub, listed, unlisted, dead, links, leaked = look(ROOT, os.path.join(ROOT, 'tools', 'site', 'assemble.sh'))
    print(f'{len(pub)} files ship. Site map: {len(listed)} addresses, {len(unlisted)} missing. Links in pages: {links}, {len(dead)} lead nowhere. Internal files: {len(leaked)}.')
    for u in unlisted: print(f'  MISSING, in the site map: {u}')
    for p, pages in sorted(dead.items()): print(f'  MISSING {p}  (linked in {", ".join(pages[:3])}{" and more" if len(pages) > 3 else ""})')
    for p in leaked[:20]: print(f'  INTERNAL file would be public: {p}')
    bad = bool(unlisted or dead or leaked) or not listed
    if '--live' in sys.argv:
        gone = live(listed); bad = bad or bool(gone)
        print(f'Live: {len(listed) - len(gone)} of {len(listed)} addresses answer.')
        for u, s in gone: print(f'  NOT LIVE {u}: {s}')
    print('RESULT: ' + ('something is missing' if bad else 'all there')); sys.exit(1 if bad else 0)


if __name__ == '__main__': main()
