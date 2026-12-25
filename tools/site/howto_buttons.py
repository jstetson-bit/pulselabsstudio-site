#!/usr/bin/env python3
"""Do the how-to pages still name the buttons people see?

  python3 tools/site/howto_buttons.py                          every page against the version Google Play gives people today
  python3 tools/site/howto_buttons.py --against pls-pdf=<tag>  one app against another release, before it goes out
  python3 tools/site/howto_buttons.py --page <name>            one page only
Exit 1 when a button is gone or an app's code can't be read. Nothing is changed.

It takes every "quoted name" from a page's text file (tools/site/howto/<name>.txt) and looks for it among the words the app
shows, in the code of that release. Not looked up: headings with "without" in them (other people's programs), and what the
page's own line names, for quotes that are no button of ours:
  not ours: Transfer accounts, Google Docs
The apps' code is in other repositories; copies of them are looked for beside this one and in the home folder
(pulse-main or gundam-farm-note20, keyboard-studio), or say where: --repo <folder>. Release tags are fetched when missing.
"""
import argparse, difflib, io, json, os, re, subprocess, sys, tarfile
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); SRC = os.path.join(ROOT, 'tools', 'site', 'howto')
FARM, KEYS = ('pulse-main', 'gundam-farm-note20'), ('keyboard-studio',)
# the app's folder on this site: (repository, how its release tags start, where its code is, its name at Google Play)
APPS = {
    'pls-pdf': (FARM, 'pls-pdf-v', 'pls-pdf/app', 'com.pulselabs.pdf'),
    'pls-fill-sign': (FARM, 'pls-fill-sign-v', 'pls-fill-sign', 'com.pulselabs.fillsign'),
    'pulsemark': (FARM, 'plsmark-android-v', 'projects/plsmark/android', 'com.pulselabs.plsmark'),
    'pls-authenticator': (FARM, 'pls-authenticator-v', 'pls-authenticator', 'com.pulselabs.plsauthenticator'),
    'pls-radar': (FARM, 'pls-radar-v', 'pls-weather/app', 'com.pulselabs.plsweather'),
    'pulse-meds': (FARM, 'pulse-meds-v', 'projects/pulse-meds/android/app', 'com.pulselabs.pulsemeds'),
    'keyboard-studio': (KEYS, 'v', '.', 'com.pulselabs.mechakeyboards'),
    'pls-clock-hud': (FARM, 'pls-clock-hud-v', 'pls-clock-hud', 'com.pulselabs.hud'),
    'pls-notify': (FARM, 'pls-notify-v', 'pls-notify', 'com.pulselabs.notify'),
    'pulse-qr': (FARM, 'pulse-qr-v', 'pulse-qr', 'com.pulselabs.pulseqr'),
}
CODE = ('.kt', '.java', '.xml', '.js', '.html')
# a comment or a string, whichever comes first: words in comments are no buttons
TOKEN = re.compile(r'//[^\n]*|/\*.*?\*/|"""(.*?)"""|"((?:[^"\\\n]|\\.)*)"', re.S)
TOKEN_JS = re.compile(r'(?<!:)//[^\n]*|/\*.*?\*/|"((?:[^"\\\n]|\\.)*)"|\'((?:[^\'\\\n]|\\.)*)\'|`((?:[^`\\]|\\.)*)`', re.S)


class CantTell(Exception): pass


def git(repo, *a, raw=False):
    r = subprocess.run(['git', '-C', repo, *a], capture_output=True)
    if r.returncode: raise CantTell(f'git {" ".join(a)[:80]}: {r.stderr.decode("utf-8", "replace").strip()[:160]}')
    return r.stdout if raw else r.stdout.decode('utf-8', 'replace')


def plain(s):
    """The words alone: no check mark, arrow or dots around them, one kind of apostrophe, any case."""
    s = re.sub(r'\s+', ' ', s.replace('’', "'")).strip().casefold()
    return re.sub(r'^[^\w(]+|[^\w)]+$', '', s)


def unescape(s):
    s = re.sub(r'\\u([0-9a-fA-F]{4})', lambda m: chr(int(m[1], 16)), s)
    return s.replace('\\n', '\n').replace('\\t', ' ').replace('\\"', '"').replace("\\'", "'")


def shown(name, text):
    """Every piece of text in a source file that could stand on a screen."""
    if name.endswith('.xml'):
        text = re.sub(r'<!--.*?-->', '', text, flags=re.S)
        found = re.findall(r'>([^<>]+)<', text) + re.findall(r'android:(?:text|label|title|hint|contentDescription)="([^"]+)"', text)
    elif name.endswith(('.js', '.html')):
        found = [next((g for g in m.groups() if g is not None), None) for m in TOKEN_JS.finditer(text)]
        if name.endswith('.html'): found += re.findall(r'>([^<>]+)<', re.sub(r'<!--.*?-->', '', text, flags=re.S))
    else: found = [next((g for g in m.groups() if g is not None), None) for m in TOKEN.finditer(text)]
    for s in found:
        if s is None: continue
        for line in unescape(s).split('\n'):
            yield line
            pieces = re.split(r'\$\{[^}]*\}|\$\w+', line)   # "✔ $label": what stands around the changing part
            if len(pieces) > 1: yield from pieces


def folder(names, given):
    home = os.path.expanduser('~')
    for g in given:
        if any(n in git(g, 'remote', '-v') for n in names) or os.path.basename(os.path.normpath(g)) in names: return g
    for base in (os.path.dirname(ROOT), home):
        for n in names:
            if os.path.exists(os.path.join(base, n, '.git')): return os.path.join(base, n)
    raise CantTell(f'no copy of {" or ".join(names)} here, say where with --repo')


def public_versions(given):
    """{package: version code} as the farm read it from Google Play, or nothing."""
    try:
        r = folder(FARM, given); git(r, 'fetch', '-q', 'origin', 'hq-feed')
        return {a['pkg']: a.get('production_vc') for a in json.loads(git(r, 'show', 'FETCH_HEAD:play/status.json').lstrip('\ufeff'))['apps']}
    except (CantTell, ValueError, KeyError): return {}


def release(app, public, given, tag=None):
    """(tag, {plain text: as written}) of the release people have."""
    names, start, code, pkg = APPS[app]; repo = folder(names, given)
    if not tag:
        tags = [m[1] for m in re.finditer(r'refs/tags/(\S+)$', git(repo, 'ls-remote', '--tags', 'origin'), re.M)]
        tags = [(int(m[1]), t) for t in tags for m in [re.fullmatch(re.escape(start) + r'[\d.]+-vc(\d+)', t)] if m]
        vc = public.get(pkg); mine = [t for t in tags if t[0] == vc] if vc else tags   # not public yet: the newest there is
        if not mine: raise CantTell(f'no release tag {start}…-vc{vc or ""}')
        tag = max(mine)[1]
    try: git(repo, 'rev-parse', '-q', '--verify', f'refs/tags/{tag}')
    except CantTell: git(repo, 'fetch', '-q', '--no-tags', 'origin', f'refs/tags/{tag}:refs/tags/{tag}')
    version = re.sub(r'-vc\d+$', '', tag)[len(start):]; words, build = {}, ''
    with tarfile.open(fileobj=io.BytesIO(git(repo, 'archive', '--format=tar', f'refs/tags/{tag}', *([] if code == '.' else [code]), raw=True))) as t:
        for f in t:
            low = f.name.lower()
            if not f.isfile() or re.search(r'(^|/)(test|androidtest|tests|docs|robot|ci)/', low): continue
            if low.endswith(('.gradle', '.kts', 'androidmanifest.xml')): build += t.extractfile(f).read().decode('utf-8', 'replace')
            if low.endswith(CODE):
                for s in shown(low, t.extractfile(f).read().decode('utf-8', 'replace')):
                    p = plain(s)
                    if p: words.setdefault(p, s.strip())
    if f'"{version}"' not in build and f"'{version}'" not in build: raise CantTell(f'{tag} does not hold the code of {version}')
    return tag, words


def quoted(text):
    """(line number, name) of every "quoted name" outside pictures' captions and the parts about other programs."""
    head, _, body = text.replace('\r\n', '\n').partition('\n\n'); at = head.count('\n') + 2; other = False; out = []
    for i, l in enumerate(body.split('\n')):
        if l.startswith('## '): other = 'without' in l.lower(); continue
        if other or l.strip().startswith('!['): continue
        for m in re.finditer(r'"([^"]+)"|“([^”]+)”', l): out.append((at + 1 + i, (m[1] or m[2]).rstrip('.,')))
    return out


def main():
    sys.stdout.reconfigure(encoding='utf-8')
    p = argparse.ArgumentParser(); p.add_argument('--repo', action='append', default=[]); p.add_argument('--against', action='append', default=[]); p.add_argument('--page')
    a = p.parse_args(); against = dict(x.split('=', 1) for x in a.against); public = public_versions(a.repo); gone = blind = looked = pages = 0; have = {}
    for f in sorted(os.listdir(SRC)):
        if not f.endswith('.txt') or (a.page and f[:-4] != a.page): continue
        text = open(os.path.join(SRC, f), encoding='utf-8').read(); head = dict(l.split(':', 1) for l in text.replace('\r\n', '\n').split('\n\n')[0].split('\n') if ':' in l)
        head = {k.strip(): v.strip() for k, v in head.items()}; app = head.get('app', ''); skip = {plain(x) for x in head.get('not ours', '').split(',')}
        if against and app not in against: continue
        pages += 1
        if app not in have:
            try:
                if app not in APPS: raise CantTell('this app has no line in howto_buttons.py')
                have[app] = release(app, public, a.repo, against.get(app))
            except CantTell as e: have[app] = e
        if isinstance(have[app], CantTell): blind += 1; print(f"{f}: can't tell, {have[app]}"); continue
        tag, words = have[app]; seen = set(); print(f'{f}: {tag}, page tried with {head.get("checked", "").partition(",")[2].strip() or "?"}')
        for line, name in quoted(text):
            key = plain(name)
            if not key or key in skip or key in seen: continue
            seen.add(key); looked += 1
            if key in words: continue
            inside = [w for w in words if re.search(r'(?<!\w)' + re.escape(key) + r'(?!\w)', w)]
            near = (sorted((w for w in words if len(w) < 60 and set(key.split()) <= set(w.split())), key=len)[:2] + difflib.get_close_matches(key, words, 2, .6) + sorted(inside, key=len)[:1])[:3]
            gone += 1; print(f'  line {line}: "{name}" is on no button or line of the app' + (', close: ' + ', '.join(f'"{words[n][:70]}"' for n in near) if near else ''))
    print(f'RESULT: {"FAIL" if gone or blind or not pages else "PASS"} - {pages} pages, {looked} names looked up, {gone} not found' + (f", {blind} pages can't be checked" if blind else ''))
    sys.exit(1 if gone or blind or not pages else 0)


if __name__ == '__main__': main()
