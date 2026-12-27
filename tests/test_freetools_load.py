"""python3 tests/test_freetools_load.py : what a load leaves, against ten cases worked out by hand, and what every free tool has to pass."""
from freetools_page import Site, browser, done, everywhere, expect, without_signal
SLUG = 'is-this-load-worth-it'
F = 'pay loaded empty fuel mpg cost tolls want days'.split()
# what is typed -> left, ask for at least, pay a mile (all miles), left a day. Fuel 4 / 8 mpg is 50 cents a mile, so 500 miles are $250 of fuel; costs of .5 the same again.
HAND = [
    ((1000, 500, 0, 4, 8, .5, 0, .5, 0), 500, 750, 2, None),
    ((1000, 400, 100, 4, 8, .5, 0, .5, 0), 500, 750, 2, None),          # the same 500 miles, a fifth of them empty
    ((600, 500, 0, 4, 8, .5, 0, 1, 0), 100, 1000, 1.2, None),
    ((400, 500, 0, 4, 8, .5, 0, .5, 0), -100, 750, .8, None),           # costs more than it pays
    ((1000, 500, 0, 4, 8, .5, 75, .5, 0), 425, 825, 2, None),           # tolls
    ((1000, 500, 0, 4, 8, .5, 0, .5, 2), 500, 750, 2, 250),             # two days
    ((2400, 1000, 0, 4.8, 6.4, .83, 0, .82, 0), 820, 2400, 2.4, None),  # 750 + 830 = 1580, and 82 cents a mile are exactly what is left
    ((300, 0, 300, 4, 8, .5, 0, 0, 0), 0, 300, 1, None),                # only empty miles
    ((1001, 500, 0, 4, 8, .5, 501, 0, 0), 0, 1005, 2.002, None),        # 1,001 of costs: the next five up
    ((1800, 700, 90, 4.79, 6.5, .83, 0, .82, 0), 562.13, 1890, 2.2785, None),   # what stands there at first: 582.17 + 655.70
]
site, b = Site(), browser(); g = b.new_page(); g.goto(f'{site.at}/free-tools/{SLUG}/')
money = lambda n: ('−' if n < 0 else '') + f'${abs(n):,.2f}'
for x, left, ask, mile, day in HAND:
    r = g.evaluate('a=>loadworth.load(a)', dict(zip(F, x)))
    expect(f'{x}: {left} left, ask {ask}', abs(r['left'] - left) < .006 and r['ask'] == ask and abs(r['perAll'] - mile) < 1e-4 and (r['leftDay'] is None if day is None else abs(r['leftDay'] - day) < 1e-9), r)
    for k, v in zip(F, x): g.fill('#' + k, '' if k in ('tolls', 'days') and not v else str(v))
    big, rows = g.text_content('#lwbig'), dict(t.split('\t') for t in g.locator('#lwrows tr').evaluate_all('a=>a.map(t=>[...t.children].map(c=>c.textContent).join("\\t"))'))
    said = 'Nothing left for you' if round(left) == 0 else f'${round(left):,} left for you' if left > 0 else f'You pay ${round(-left):,} to haul it'
    expect('  and the page says so', big == said and rows['Ask for at least'] == f'${ask:,}' and rows['Pay a mile, empty ones too'] == money(round(mile + 1e-9, 2)) and ('Left a day' in rows) == bool(day) and ('Tolls and extras' in rows) == bool(x[6]), (big, rows))
g.fill('#mpg', '0'); expect('no miles a gallon: it asks, and shows no old number', 'miles a gallon' in g.text_content('#lwbad') and g.text_content('#lwbig') == 'No result yet' and g.locator('#lwrows tr').count() == 0); g.fill('#mpg', '6.5')
g.fill('#loaded', ''); g.fill('#empty', ''); expect('no miles: it asks', g.text_content('#lwbad') == 'Type the miles.')
g.focus('#pay'); [(g.keyboard.press('Control+A'), g.keyboard.type(v), g.keyboard.press('Tab')) for v in ('1000', '400', '100', '4', '8', '.5', '0', '.5')]
expect('keyboard alone', g.text_content('#lwbig') == '$500 left for you', g.text_content('#lwbig'))
def use(p): p.fill('#pay', '3000'); return 'left for you' in p.text_content('#lwbig') and '$1,762' in p.text_content('#lwbig')
everywhere(b, site, SLUG); without_signal(b, SLUG, use); done()
