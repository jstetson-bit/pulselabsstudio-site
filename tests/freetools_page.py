"""What every free tool has to pass, for the tests/test_freetools_*.py files. Needs Chrome and playwright (pip install playwright); without them the test says SKIPPED and fails.
Pictures go to the folder named in SHOTS, when it is set."""
import json, os, re, sys, threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
bad = 0


def expect(what, ok, got=''):
    global bad; print(('ok    ' if ok else 'WRONG ') + what + ('' if ok else f': {got}'), flush=True); bad += not ok


def done():
    print('RESULT: ' + (f'{bad} wrong' if bad else 'all right')); sys.exit(1 if bad else 0)


class Site:
    """The site on this computer; stop() is the signal going away."""
    def __init__(self):
        class Quiet(SimpleHTTPRequestHandler):
            def log_message(self, *a): pass
        self.srv = ThreadingHTTPServer(('127.0.0.1', 0), partial(Quiet, directory=ROOT)); self.srv.daemon_threads = True
        threading.Thread(target=self.srv.serve_forever, daemon=True).start(); self.at = f'http://127.0.0.1:{self.srv.server_port}'
    def stop(self): self.srv.shutdown(); self.srv.server_close()


def browser():
    try: from playwright.sync_api import sync_playwright
    except ImportError: print('SKIPPED: no playwright here\nRESULT: not tested'); sys.exit(1)
    p = sync_playwright().start(); return p.chromium.launch(channel='chrome')


def everywhere(b, site, slug, heavy=(), limit=200_000):
    """Both sizes, the three looks, weight, nothing from elsewhere, names for screen readers, the data for search engines, and no signal."""
    url = f'{site.at}/free-tools/{slug}/'; shots = os.environ.get('SHOTS')
    for w, h in ((360, 740), (1920, 1080)):
        c = b.new_context(viewport={'width': w, 'height': h}); g = c.new_page(); seen, faults = [], []
        g.on('request', lambda r: seen.append(r.url)); g.on('pageerror', lambda e: faults.append(str(e)))
        g.goto(url, wait_until='load'); g.wait_for_timeout(300)
        wide = g.evaluate('document.documentElement.scrollWidth'); expect(f'{w}: nothing hangs over the edge', wide <= w, wide)
        first = g.evaluate('''()=>{const e=[...document.querySelectorAll('.tool input,.tool select,.tool textarea,.tool button')].find(x=>x.offsetParent);const r=e.getBoundingClientRect();return r.bottom}''')
        expect(f'{w}: the first field is on the first screen', first <= h, first)
        expect(f'{w}: no fault in the scripts', not faults, faults)
        if shots:
            for look in ('red', 'blue', 'bw') if w == 1920 else ('red', 'blue'):
                g.evaluate('l=>{document.documentElement.dataset.look=l}', look); g.wait_for_timeout(100); g.screenshot(path=os.path.join(shots, f'{slug}-{w}-{look}.png'))
            g.evaluate("document.documentElement.dataset.look='red'"); g.screenshot(path=os.path.join(shots, f'{slug}-{w}-whole.png'), full_page=True)
        if w == 360:
            out = [u for u in seen if not u.startswith((site.at, 'data:', 'blob:'))]; expect('nothing is loaded from anywhere else', not out, out)
            size = g.evaluate('''()=>performance.getEntriesByType('resource').concat(performance.getEntriesByType('navigation')).reduce((n,e)=>n+(e.decodedBodySize||0),0)''')
            expect(f'under {limit // 1000} KB, unpacked: {size // 1000}', 0 < size < limit, size)
            small = g.evaluate('''()=>[...document.querySelectorAll('.tool button,.tool .field,.tool .picks label')].filter(e=>e.offsetParent&&e.getBoundingClientRect().height<44).map(e=>e.id||e.textContent)'''); expect('everything to press is 44 high or more', not small, small)
            slim = g.evaluate('''()=>[...document.querySelectorAll('.tool [type=datetime-local]')].filter(e=>e.offsetWidth<260).map(e=>e.id)'''); expect('date and time fit into their fields', not slim, slim)
            mute = g.evaluate('''()=>[...document.querySelectorAll('.tool input,.tool select,.tool textarea')].filter(e=>!(e.labels&&e.labels.length)&&!e.getAttribute('aria-label')&&!e.getAttribute('aria-labelledby')).map(e=>e.id||e.outerHTML)'''); expect('every field has a name', not mute, mute)
            data = json.loads(g.locator('main script[type="application/ld+json"]').text_content())['@graph']; faq = next(x for x in data if x['@type'] == 'FAQPage')['mainEntity']
            shown = g.locator('.tool-ask h3').all_text_contents(); expect('the questions for search engines are the ones on the page', [q['name'] for q in faq] == shown and 4 <= len(shown) <= 5, shown)
            expect('one headline', g.locator('h1').count() == 1)
        c.close()


def without_signal(b, slug, use, first=None):
    """use(page) does the job once and says whether it was right. First with the page still open, then opened again. first(page): what has to happen once with a signal."""
    site = Site(); c = b.new_context(viewport={'width': 360, 'height': 740}); g = c.new_page(); g.goto(f'{site.at}/free-tools/{slug}/', wait_until='load')
    g.evaluate('navigator.serviceWorker.ready.then(()=>1)')
    g.wait_for_function('''async()=>{const k=await(await caches.open('free-tools')).keys();return k.some(r=>r.url.includes('/tool.js'))&&k.some(r=>r.url.endsWith('/%s/'))}''' % slug, timeout=15000); g.wait_for_timeout(500)
    if first: first(g); g.wait_for_timeout(500)
    site.stop(); expect('works on after the signal is gone', use(g))
    g.goto(f'{site.at}/free-tools/{slug}/', wait_until='load'); expect('opens again without a signal, with its look and its letters', use(g) and g.evaluate("getComputedStyle(document.querySelector('.tool .field,.tool .button')).clipPath").startswith('polygon') and g.evaluate("document.fonts.check('16px PulseCAD')"))
    c.close()


def many_boxes(b, site, slug, field, value, result, sheet_has):
    """The pages that remember (free-tools/numbers.js): two more sizes, all three looks at phone size, the numbers come back, Start over forgets them, one printed page, reached by keyboard."""
    import io
    url = f'{site.at}/free-tools/{slug}/'; shots = os.environ.get('SHOTS'); c = b.new_context(); g = c.new_page()
    for w, h in ((390, 844), (1440, 900)):
        g.set_viewport_size({'width': w, 'height': h}); g.goto(url, wait_until='load'); g.wait_for_timeout(200)
        wide = g.evaluate('document.documentElement.scrollWidth'); expect(f'{w}: nothing hangs over the edge', wide <= w, wide)
        cut = g.evaluate("""()=>[...document.querySelectorAll('.tool label,.tool .button,.tool td,.tool th,.tool .big')].filter(e=>e.offsetParent&&e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!=='inline').map(e=>e.textContent)"""); expect(f'{w}: no words are cut off', not cut, cut)
        if shots: g.screenshot(path=os.path.join(shots, f'{slug}-{w}-whole.png'), full_page=True)
    first = g.input_value(field); g.fill(field, value); was = g.text_content(result); g.reload(); expect('the last numbers are there again', g.input_value(field) == value and g.text_content(result) == was, g.input_value(field))
    names = g.evaluate("""()=>[...document.querySelectorAll('.tool a,.tool button,.tool input,.tool summary')].filter(e=>e.offsetParent&&!e.disabled).length"""); g.focus('.crumb a:last-of-type'); met = set()
    for _ in range(names + 2): g.keyboard.press('Tab'); met.add(g.evaluate("document.activeElement.id||document.activeElement.name||''"))
    expect('Tab reaches the buttons too', {'print', 'over'} <= met, met)
    try: from pypdf import PdfReader
    except ImportError: expect('pypdf is here (pip install pypdf)', False); PdfReader = None
    if PdfReader:
        paper = g.pdf(format='Letter', prefer_css_page_size=True); pages = PdfReader(io.BytesIO(paper)).pages; text = ' '.join(p.extract_text() for p in pages)
        expect('one printed page, with the result and without the site around it', len(pages) == 1 and sheet_has in text and 'Shopping bag' not in text and 'Questions people ask' not in text, (len(pages), text[:300]))
        if shots: open(os.path.join(shots, f'{slug}.pdf'), 'wb').write(paper)
    g.click('#over'); expect('Start over: the first numbers', g.input_value(field) == first); g.reload(); expect('and they stay forgotten', g.input_value(field) == first and g.evaluate("Object.keys(localStorage).filter(k=>k.startsWith('free-tools:')).length") == 0)
    c.close()
