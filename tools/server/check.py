#!/usr/bin/env python3
"""Checks our own server's copy of pulselabsstudio.com, file by file (owner, 2026-12-08: "check every page and download").

Run ON the server:  python3 check.py --test https://site.<ip>.sslip.io [--live https://pulselabsstudio.com]

  1. Every file in the web folder (pages and sealed build files) is fetched through the test address and must come back
     byte for byte the same as the file on disk, with HTTP 200.
  2. With --live, every file is also fetched from the live site (GitHub today) and compared byte for byte, and the
     content type each side announces is compared. Files that differ are listed (the live site can be a few minutes
     behind or ahead: the sealed list changes every few minutes).
  3. How the server answers: front page, /products without .html, a folder without its slash, a missing page,
     http -> https, part of a big file (resume), nothing internal reachable.
  4. Every link, picture and script in every page is looked up on disk: dead ones are listed by page.
Standard library only. Prints a summary and a final "RESULT:" line; exits 1 when something is wrong on OUR side.
"""
import argparse, hashlib, http.client, os, re, ssl, sys, threading, time, urllib.parse
from concurrent.futures import ThreadPoolExecutor
from html.parser import HTMLParser

ap = argparse.ArgumentParser()
ap.add_argument('--root', default='/var/www/pulse-site/www')
ap.add_argument('--test', required=True)
ap.add_argument('--live')
ap.add_argument('--threads', type=int, default=6)
ap.add_argument('--skip-links', action='store_true')
A = ap.parse_args()
ROOT = os.path.realpath(A.root)
local = threading.local()


def conn(base):
    u = urllib.parse.urlsplit(base)
    key = 'c_' + base
    c = getattr(local, key, None)
    if c is None:
        if u.scheme == 'https':
            c = http.client.HTTPSConnection(u.netloc, timeout=120, context=ssl.create_default_context())
        else:
            c = http.client.HTTPConnection(u.netloc, timeout=120)
        setattr(local, key, c)
    return c, key


def fetch(base, path, method='GET', headers=None, want_body=False):
    """-> (status, sha256 or None, content-type, length, headers, body or None); one retry on a dropped connection."""
    for attempt in (1, 2, 3):
        c, key = conn(base)
        try:
            c.request(method, path, headers=dict({'User-Agent': 'pulse-site-check', 'Accept-Encoding': 'identity'}, **(headers or {})))
            r = c.getresponse()
            h = hashlib.sha256(); n = 0; body = b''
            while True:
                chunk = r.read(1 << 20)
                if not chunk:
                    break
                h.update(chunk); n += len(chunk)
                if want_body and len(body) < 200000:
                    body += chunk
            if r.status in (429, 502, 503) and attempt < 3:
                time.sleep(4 * attempt); continue
            return r.status, h.hexdigest(), (r.getheader('Content-Type') or ''), n, r, (body if want_body else None)
        except Exception as e:  # noqa
            try:
                c.close()
            except Exception:
                pass
            setattr(local, key, None)
            if attempt == 3:
                return 0, None, str(e)[:80], 0, None, None
            time.sleep(1.5 * attempt)


def sha_file(p):
    h = hashlib.sha256()
    with open(p, 'rb') as f:
        for chunk in iter(lambda: f.read(1 << 20), b''):
            h.update(chunk)
    return h.hexdigest()


files = []
for d, dirs, names in os.walk(A.root, followlinks=True):
    for n in names:
        full = os.path.join(d, n)
        rel = os.path.relpath(full, A.root).replace(os.sep, '/')
        if rel.startswith('v/.part/'):
            continue
        files.append((rel, full, os.path.getsize(full)))
files.sort()
total = sum(s for _, _, s in files)
sealed = [f for f in files if f[0].startswith('v/')]
print(f"web folder: {len(files)} files, {total/1e6:,.0f} MB ({len(files)-len(sealed)} page files, {len(sealed)} sealed build files, {sum(s for _,_,s in sealed)/1e6:,.0f} MB)")


def base_type(ct):
    return ct.split(';')[0].strip().lower()


def one(item):
    rel, full, size = item
    url = '/' + urllib.parse.quote(rel)
    want = sha_file(full)
    out = {'rel': rel, 'size': size}
    st, sha, ct, n, _, _ = fetch(A.test, url)
    out['test'] = 'ok' if (st == 200 and sha == want) else f'HTTP {st}, {"same bytes" if sha == want else "DIFFERENT bytes"}'
    out['test_ct'] = base_type(ct)
    if A.live:
        st2, sha2, ct2, n2, _, _ = fetch(A.live, url)
        out['live_status'] = st2
        out['live'] = 'same' if (st2 == 200 and sha2 == want) else ('missing' if st2 == 404 else ('different' if st2 == 200 else f'HTTP {st2} {ct2}'))
        out['live_ct'] = base_type(ct2) if st2 == 200 else ''
    return out


t0 = time.time()
with ThreadPoolExecutor(A.threads) as ex:
    res = list(ex.map(one, files))
print(f"fetched everything in {time.time()-t0:,.0f} s")

bad_test = [r for r in res if r['test'] != 'ok']
print(f"\n1. through the test address: {len(res)-len(bad_test)} of {len(res)} files come back byte for byte")
for r in bad_test[:30]:
    print(f"   WRONG {r['rel']}: {r['test']}")

live_other = []
if A.live:
    same = [r for r in res if r['live'] == 'same']
    diff = [r for r in res if r['live'] == 'different']
    miss = [r for r in res if r['live'] == 'missing']
    live_other = [r for r in res if r['live'] not in ('same', 'different', 'missing')]
    print(f"\n2. against the live site ({A.live}): {len(same)} of {len(res)} identical; {len(diff)} differ; {len(miss)} not on the live site; {len(live_other)} could not be fetched")
    for r in diff[:25]:
        print(f"   differs: {r['rel']}")
    for r in miss[:25]:
        print(f"   only here: {r['rel']} ({r['size']/1e6:,.1f} MB)")
    for r in live_other[:10]:
        print(f"   not fetched: {r['rel']}: {r['live']}")
    ctd = {}
    for r in res:
        if r['live'] == 'same' and r['live_ct'] != r['test_ct']:
            ext = os.path.splitext(r['rel'])[1].lower() or '(none)'
            ctd.setdefault((ext, r['live_ct'], r['test_ct']), []).append(r['rel'])
    print(f"   announced file types that differ from the live site: {len(ctd)} kinds")
    for (ext, a, b), rels in sorted(ctd.items(), key=lambda kv: -len(kv[1])):
        print(f"   {ext}: live says '{a}', here '{b}' ({len(rels)} files, e.g. {rels[0]})")

# ---- 3. how the server answers ------------------------------------------------------------------------------------
print("\n3. how the server answers")
problems = []


def expect(name, ok, got):
    print(f"   {'ok  ' if ok else 'FAIL'} {name}: {got}")
    if not ok:
        problems.append(name)


st, _, ct, n, r, body = fetch(A.test, '/', want_body=True)
expect('front page', st == 200 and 'text/html' in ct and b'Pulse' in (body or b''), f"{st} {ct} {n} bytes")
st, _, ct, n, r, _ = fetch(A.test, '/products')
expect('/products (no .html)', st == 200 and 'text/html' in ct, f"{st} {ct}")
st, _, ct, n, r, _ = fetch(A.test, '/EOD')
loc = r.getheader('Location') if r else ''
expect('/EOD (folder, no slash) redirects to /EOD/', st in (301, 302, 307, 308) and (loc or '').rstrip().endswith('/EOD/'), f"{st} -> {loc}")
st, _, ct, n, r, body = fetch(A.test, '/no-such-page-' + str(int(time.time())), want_body=True)
expect('missing page gives 404 with our page', st == 404 and b'Pulse Labs Studio' in (body or b''), f"{st} {ct}")
for hidden in ('/docs/CHANGELOG.md', '/tools/PlsVault.ps1', '/.git/config', '/supabase/'):
    st, _, ct, n, r, _ = fetch(A.test, hidden)
    expect(f'internal file {hidden} is not served', st == 404, st)
st, _, ct, n, r, _ = fetch(A.test, '/', headers={'Accept-Encoding': 'gzip'})
expect('pages are compressed when the browser asks', (r.getheader('Content-Encoding') or '') in ('gzip', 'zstd'), r.getheader('Content-Encoding'))
expect('pages may be kept 10 minutes', 'max-age=600' in (r.getheader('Cache-Control') or ''), r.getheader('Cache-Control'))
if sealed:
    big = max(sealed, key=lambda f: f[2])
    st, _, ct, n, r, _ = fetch(A.test, '/' + big[0], headers={'Range': 'bytes=1000-1999'})
    expect(f'part of the biggest build file ({big[2]/1e6:,.0f} MB) can be fetched (resume)', st == 206 and n == 1000, f"{st} {r.getheader('Content-Range')}")
    st, _, ct, n, r, _ = fetch(A.test, '/' + big[0], method='HEAD')
    expect('its size is announced right', st == 200 and int(r.getheader('Content-Length') or 0) == big[2], r.getheader('Content-Length'))
    expect('sealed files are plain downloads, kept by browsers', base_type(ct) == 'application/octet-stream' and 'immutable' in (r.getheader('Cache-Control') or ''), f"{ct} / {r.getheader('Cache-Control')}")
u = urllib.parse.urlsplit(A.test)
if u.scheme == 'https':
    try:
        c = http.client.HTTPConnection(u.hostname, 80, timeout=20)
        c.request('GET', '/'); r = c.getresponse(); r.read()
        expect('http is sent to https', r.status in (301, 302, 307, 308) and (r.getheader('Location') or '').startswith('https://'), f"{r.status} -> {r.getheader('Location')}")
    except Exception as e:  # noqa
        expect('http is sent to https', False, str(e)[:80])

# ---- 4. links in every page ---------------------------------------------------------------------------------------
dead = {}
pages = 0
if not A.skip_links:
    class P(HTMLParser):
        def __init__(self):
            super().__init__(convert_charrefs=True)
            self.refs = []; self.base = None; self.in_script = False

        def handle_starttag(self, tag, attrs):
            d = dict(attrs)
            if tag == 'base' and d.get('href'):
                self.base = d['href']
            for k in ('href', 'src', 'poster'):
                v = d.get(k)
                if v and tag in ('a', 'link', 'script', 'img', 'source', 'video', 'audio', 'iframe', 'area'):
                    self.refs.append(v.strip())

    def exists(urlpath):
        p = urllib.parse.unquote(urlpath)
        full = os.path.normpath(os.path.join(A.root, p.lstrip('/')))
        real = os.path.realpath(full)
        if not (real == ROOT or real.startswith(ROOT + os.sep) or real.startswith(os.path.realpath(os.path.join(A.root, 'v')))):
            return False
        if p.endswith('/'):
            return os.path.isfile(os.path.join(full, 'index.html'))
        return os.path.isfile(full) or os.path.isfile(full + '.html') or os.path.isdir(full)

    for rel, full, size in files:
        if not rel.lower().endswith(('.html', '.htm')):
            continue
        pages += 1
        try:
            text = open(full, encoding='utf-8', errors='replace').read()
        except Exception:
            continue
        p = P()
        try:
            p.feed(text)
        except Exception:
            continue
        here = '/' + rel
        if p.base:
            here = urllib.parse.urljoin(here, p.base)
        for ref in set(p.refs):
            if not ref or ref.startswith(('#', 'mailto:', 'tel:', 'javascript:', 'data:', 'blob:', 'about:')):
                continue
            if any(t in ref for t in ("' +", '" +', '${', '{{', '<%')):
                continue
            s = urllib.parse.urlsplit(ref)
            if s.scheme or s.netloc:
                if s.netloc.lower() in ('pulselabsstudio.com', 'www.pulselabsstudio.com'):
                    target = s.path or '/'
                else:
                    continue
            else:
                target = urllib.parse.urlsplit(urllib.parse.urljoin(here, ref)).path
            if not exists(target):
                dead.setdefault(rel, []).append(ref)
    n_dead = sum(len(v) for v in dead.values())
    print(f"\n4. links, pictures and scripts in {pages} pages: {n_dead} point at something that is not there ({len(dead)} pages)")
    for rel, refs in sorted(dead.items())[:40]:
        print(f"   {rel}: {', '.join(sorted(refs)[:6])}{' ...' if len(refs) > 6 else ''}")

ours_ok = not bad_test and not problems
line = f"{len(res)-len(bad_test)}/{len(res)} files byte for byte through the test address; server answers {'all ok' if not problems else 'FAIL: ' + '; '.join(problems)}"
if A.live:
    line += f"; vs live site: {len(same)} identical, {len(diff)} differ, {len(miss)} only here"
if not A.skip_links:
    line += f"; dead links in pages: {sum(len(v) for v in dead.values())}"
print("\nRESULT: " + ('' if ours_ok else 'FAILED: ') + line)
sys.exit(0 if ours_ok else 1)
