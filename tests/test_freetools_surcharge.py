"""python3 tests/test_freetools_surcharge.py : the fuel surcharge, against ten cases worked out by hand, and what every free tool has to pass."""
from freetools_page import Site, browser, done, everywhere, expect, many_boxes, without_signal
SLUG = 'fuel-surcharge-calculator'
F = 'base today mpg miles step cents'.split()
# what is typed -> cents a mile by miles a gallon, dollars for the load; cents by the table when a step is full, once it is begun; dollars by the full table
HAND = [
    ((1.20, 1.80, 6, 1000, .06, 1), 10, 100, 10, 10, 100),
    ((1.20, 1.259, 6, 1000, .06, 1), .98333, 9.8333, 0, 1, 0),     # a tenth of a cent short of the first step
    ((1.20, 1.26, 6, 1000, .06, 1), 1, 10, 1, 1, 10),              # exactly one step
    ((1.25, 4.786, 6.5, 700, .06, 1), 54.4, 380.8, 58, 59, 406),   # 3.536 / 6.5 = .544; 3.536 / .06 = 58.9
    ((1.20, 1.20, 6, 1000, .06, 1), 0, 0, 0, 0, 0),
    ((2.50, 2.40, 6, 500, .06, 1), 0, 0, 0, 0, 0),                 # cheaper than the base
    ((3.00, 4.00, 5, 400, .05, 1), 20, 80, 20, 20, 80),
    ((2.00, 3.00, 8, 800, .10, 2), 12.5, 100, 20, 20, 160),        # ten steps of 2 cents
    ((1.15, 1.33, 6, 1000, .06, 1), 3, 30, 3, 3, 30),              # 1.33 - 1.15 is a hair under .18 for a computer
    ((1.25, 1.251, 6.25, 100, .06, 1), .016, .016, 0, 1, 0),
]
site, b = Site(), browser(); g = b.new_page(); g.goto(f'{site.at}/free-tools/{SLUG}/')
expect('it starts without a base price and asks for it', g.input_value('#base') == '' and g.text_content('#fsbig') == 'What is your base price?' and g.locator('#print').is_disabled() and g.text_content('#fsbad') == '')
cents = lambda n: (lambda s: s + (' cent' if s == '1' else ' cents'))(f'{n:.2f}'.rstrip('0').rstrip('.'))
for x, exact, load, full, begun, tload in HAND:
    d = dict(zip(F, x)); r, r2 = g.evaluate('a=>[surcharge.surcharge(a,false),surcharge.surcharge(a,true)]', d)
    expect(f'{x}: {exact} cents, ${load}; table {full} or {begun}', abs(r['exact'] - exact) < 1e-4 and abs(r['exactLoad'] - load) < 1e-3 and r['table'] == full and r2['table'] == begun and abs(r['tableLoad'] - tload) < 1e-9, (r, r2))
    for k, v in d.items(): g.fill('#' + k, str(v))
    for way, count, c, l in (('mpg', 'full', exact, load), ('table', 'full', full, tload), ('table', 'begun', begun, begun * x[3] / 100)):
        g.check(f'[name=how][value={way}]', force=True); g.check(f'[name=count][value={count}]', force=True); big, more = g.text_content('#fsbig'), g.text_content('#fsmore')
        ok = big == 'No surcharge' if x[1] <= x[0] else big == f'${l:,.2f} for the load' and f'That is {cents(c)} a mile' in more; expect(f'  the page says so, {way}, {count}', ok, (big, more))
        span, c2 = g.locator('#fstable tr.pick').evaluate('t=>[t.children[0].textContent,t.children[1].textContent]'); n = full if count == 'full' else begun
        lo, hi = [float(p.strip().lstrip('$')) if p.strip() else 0 for p in span.replace('up to', '$0 to').split(' to ')]; expect('  the marked line of the table holds today\'s price', lo <= x[1] <= hi and c2 == cents(n), (span, c2))
expect('under the base it says by how much', (g.fill('#base', '2.5'), g.fill('#today', '2.4'), 'is 10 cents under the base' in g.text_content('#fsmore'))[2], g.text_content('#fsmore'))
g.fill('#step', '0'); expect('a step of nothing: it asks, and shows no old number', 'step' in g.text_content('#fsbad') and g.text_content('#fsbig') == 'No result yet' and g.locator('#fstable tr').count() == 0)
# the printed table: no gap between the lines, no price twice, today's price on it, also far above the base
for base, today, step in ((1.2, 4.786, .06), (1.2, 4.786, .01)):
    g.fill('#base', str(base)); g.fill('#today', str(today)); g.fill('#step', str(step)); lines = g.evaluate("()=>[...document.querySelectorAll('#fssheet tbody th')].map(e=>e.textContent)"); p = [[float(y.strip().lstrip('$')) for y in l.replace('up to', '$0 to').split(' to ')] for l in lines]
    expect(f'step {step}: {len(p)} printed lines without a gap, today on them', len(p) <= 120 and all(abs(q[0] - o[1] - .001) < 1e-9 for o, q in zip(p, p[1:])) and p[0][0] <= today <= p[-1][1], lines[:3])
import io; from pypdf import PdfReader
expect('the longest table still prints on one page', len(PdfReader(io.BytesIO(g.pdf(format='Letter', prefer_css_page_size=True))).pages) == 1)
g.evaluate('localStorage.clear()'); g.reload(); g.focus('#base'); [(g.keyboard.press('Control+A'), g.keyboard.type(v), g.keyboard.press('Tab')) for v in ('1.20', '1.80', '1000', '6')]; expect('keyboard alone', g.text_content('#fsbig') == '$100.00 for the load', g.text_content('#fsbig'))
def use(p): p.fill('#base', '1.25'); return p.text_content('#fsbig') == '$380.80 for the load'
everywhere(b, site, SLUG); many_boxes(b, site, SLUG, '#base', '1.25', '#fsbig', 'Fuel surcharge table'); without_signal(b, SLUG, use); done()
