"""python3 tests/test_storelinks.py : links to Google Play name their page. The script part runs in Chrome when there is one (or say CHROME=<path>)."""
import html, os, re, shutil, subprocess, sys, tempfile, threading, urllib.parse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, 'tools', 'site'))
import storelinks as s

bad = 0
def expect(what, ok, got=''):
    global bad; print(('ok    ' if ok else 'WRONG ') + what + ('' if ok else f': {got}')); bad += not ok

for a, n in (('/', 'home'), ('index.html', 'home'), ('/products.html', 'products'), ('/products', 'products'), ('pls-pdf/index.html', 'pls-pdf'), ('/how-to/sign-a-pdf/', 'how-to-sign-a-pdf')):
    expect(f'{a} is {n}', s.page_name(a) == n, s.page_name(a))
P = 'https://play.google.com/store/apps/details?id=com.pulselabs.pdf'
q = urllib.parse.parse_qs(urllib.parse.urlsplit(s.named(P, 'pls-pdf')).query)
expect('the app stays, the name is there both ways', q == {'id': ['com.pulselabs.pdf'], 'utm_source': ['pulselabsstudio'], 'utm_campaign': ['pls-pdf'], 'referrer': ['utm_source=pulselabsstudio&utm_campaign=pls-pdf']}, q)
page = f'<script>{{"installUrl": "{P}"}}</script><a class="b" href="{P}">x</a><a href="https://chromewebstore.google.com/detail/x">c</a>'
one = s.with_names(page, 'a')
expect('data for search engines and other shops stay', f'"installUrl": "{P}"' in one and 'detail/x"' in one, one)
expect('twice changes nothing', s.with_names(one, 'a') == one)
expect('a wrong name is put right', s.with_names(one, 'b') == s.with_names(page, 'b'))

chrome = os.environ.get('CHROME') or next((c for c in (r'C:\Program Files\Google\Chrome\Application\chrome.exe', shutil.which('google-chrome'), shutil.which('chromium')) if c and os.path.exists(c)), None)
if not chrome: print('SKIPPED the buttons made while a page loads: no Chrome here')
else:
    class Quiet(SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    srv = ThreadingHTTPServer(('127.0.0.1', 0), partial(Quiet, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as t:
        for f, name, least in (('products.html', 'products', 5), ('pulse-meds/index.html', 'pulse-meds', 1), ('pulsemark/', 'pulsemark', 1)):
            r = subprocess.run([chrome, '--headless=new', '--disable-gpu', '--no-first-run', f'--user-data-dir={t}', '--virtual-time-budget=6000', '--dump-dom', f'http://127.0.0.1:{srv.server_port}/{f}'], capture_output=True, timeout=60)
            got = [html.unescape(m) for m in re.findall(r'<a\b[^>]*?\bhref="(https://play\.google\.com/[^"]*)"', r.stdout.decode('utf-8', 'replace'))]
            wrong = [u for u in got if u != s.named(u, name)]
            expect(f'{f} in Chrome: {len(got)} links, all named {name}', len(got) >= least and not wrong, wrong or got)
    srv.shutdown()
print('RESULT: ' + (f'{bad} wrong' if bad else 'all right')); sys.exit(1 if bad else 0)
