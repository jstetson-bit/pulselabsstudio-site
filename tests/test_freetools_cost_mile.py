"""python3 tests/test_freetools_cost_mile.py : cost per mile, against ten cases worked out by hand, and what every free tool has to pass."""
from freetools_page import Site, browser, done, everywhere, expect, many_boxes, without_signal
SLUG = 'cost-per-mile-calculator'
F = 'truck ins plates eld phone parking other own miles empty fuel mpg tires repair tolls'.split()
# what is typed -> all together a month, a mile, a loaded mile, the heaviest three. $4 a gallon at 8 miles is 50 cents a mile, so 10,000 miles are $5,000 of fuel.
HAND = [
    ((2000, 1000, 0, 0, 0, 0, 0, 4000, 10000, 0, 4, 8, 0, 0, 0), 12000, 1.2, 1.2, ['fuel', 'own', 'truck']),
    ((2000, 1000, 0, 0, 0, 0, 0, 4000, 10000, 2000, 4, 8, 0, 0, 0), 12000, 1.2, 1.5, ['fuel', 'own', 'truck']),            # 12,000 on 8,000 loaded miles
    ((2000, 1000, 0, 0, 0, 0, 0, 4000, 5000, 0, 4, 8, 0, 0, 0), 9500, 1.9, 1.9, ['own', 'fuel', 'truck']),                 # half the miles: the 7,000 weigh double
    ((0, 0, 0, 0, 0, 0, 0, 0, 10000, 0, 4, 8, .05, .15, .04), 7400, .74, .74, ['fuel', 'repair', 'tires']),                # nothing a month
    ((1800, 900, 150, 40, 60, 200, 350, 4500, 8000, 1600, 4.8, 6.4, .05, .15, .05), 16000, 2, 2.5, ['fuel', 'own', 'truck']),   # 8,000 a month + a dollar a mile
    ((3000, 600, 100, 0, 0, 0, 300, 0, 4000, 1000, 3.5, 7, .1, .3, .1), 8000, 2, 2.66667, ['truck', 'fuel', 'repair']),    # pays himself nothing
    ((0, 500, 0, 0, 0, 0, 0, 0, 100, 0, 4, 8, 0, 0, 0), 550, 5.5, 5.5, ['ins', 'fuel']),                                   # hardly rolled
    ((0, 0, 0, 0, 0, 0, 0, 0, 2000, 1000, 5, 5, 0, 0, 0), 2000, 1, 2, ['fuel']),                                           # every other mile empty
    ((0, 1000, 200, 0, 0, 300, 0, 6000, 12000, 1200, 4.2, 6, .04, .2, .06), 19500, 1.625, 1.80556, ['fuel', 'own', 'repair']),  # truck paid off
    ((2880, 760, 60, 0, 0, 0, 0, 5890, 7200, 1200, 4.79, 6.5, .05, .215, .043), 17113.45, 2.37687, 2.85224, ['own', 'fuel', 'truck']),   # what stands there at first: 9,590 + 5,305.85 + 2,217.60
]
site, b = Site(), browser(); g = b.new_page(); g.goto(f'{site.at}/free-tools/{SLUG}/')
expect('it starts with the last case', g.text_content('#cmbig') == '$2.38 a mile' and '$2.85:' in g.text_content('#cmmore'), g.text_content('#cmbig'))
NAMES = {'fuel': 'fuel', 'own': 'your own pay', 'truck': 'truck and trailer payment', 'repair': 'repairs and maintenance', 'tires': 'tires', 'ins': 'insurance'}
for x, total, mile, loaded, top in HAND:
    r = g.evaluate('a=>costmile.cost(a)', dict(zip(F, x)))
    expect(f'{x}: {mile} a mile, {loaded} loaded', abs(r['total'] - total) < .006 and abs(r['mile'] - mile) < 1e-5 and abs(r['loaded'] - loaded) < 1e-5 and [i[0] for i in r['items'][:3]] == top, r)
    for k, v in zip(F, x): g.fill('#' + k, str(v) if v else '')
    big, more = g.text_content('#cmbig'), g.text_content('#cmmore'); weighs = more.split('What weighs most: ')[1]; at = [weighs.find(NAMES[t]) for t in top]
    last = g.locator('#cmrows tr').last.locator('td').all_text_contents()
    expect('  and the page says so', big == f'${mile + 1e-9:.2f} a mile' and (not x[9] or f'bring ${loaded:.2f}:' in more) and at == sorted(at) and at[0] == 0 and last[0] == f'${total:,.0f}' and g.locator('#cmrows .pick').count() == len(top), (big, more, last))
    # handed over: a load that runs this month's miles has to come out at the same total, less what each box cuts off
    h = dict(p.split('=') for p in g.get_attribute('#take', 'href').split('#')[1].split('&'))
    same = x[8] * (float(h['fuel']) / float(h['mpg']) + float(h['cost']) + float(h['want'])); expect('  the other page gets the same total', abs(same - total) < 1.3, same)
g.click('#over'); g.click('#take'); g.wait_for_selector('#lwbig')
expect('Check a load: four boxes filled, the address clean', [g.input_value('#' + k) for k in ('fuel', 'mpg', 'cost', 'want')] == ['4.79', '6.5', '0.8219', '0.8181'] and g.input_value('#pay') == '1800' and '#' not in g.url, g.url)
g.goto(f'{site.at}/free-tools/is-this-load-worth-it/#fuel=abc&mpg=0&cost=9999&pay=5'); g.reload(); expect('nonsense in the address changes nothing', [g.input_value('#' + k) for k in ('fuel', 'mpg', 'cost', 'pay')] == ['4.79', '6.5', '0.83', '1800'])
g.goto(f'{site.at}/free-tools/{SLUG}/')
for k, v in zip(F, HAND[0][0]): g.fill('#' + k, str(v))
g.fill('#ifmiles', '5000'); expect('what if, 5,000 miles: 70 cents more', 'A mile costs $1.90' in g.text_content('#ifsay') and '70 cents more' in g.text_content('#ifsay'), g.text_content('#ifsay'))
g.fill('#ifmiles', '10000'); g.fill('#iffuel', '3.2'); expect('what if, fuel at $3.20: 10 cents less', 'A mile costs $1.10' in g.text_content('#ifsay') and '10 cents less' in g.text_content('#ifsay'), g.text_content('#ifsay'))
expect('the result above stays', g.text_content('#cmbig') == '$1.20 a mile')
g.focus('#ifmiles'); g.keyboard.press('ArrowRight'); expect('the slider moves by keyboard and says where it is', g.get_attribute('#ifmiles', 'aria-valuetext') == '10,100 miles a month', g.get_attribute('#ifmiles', 'aria-valuetext'))
g.fill('#miles', '7250'); expect('the slider follows the box', g.input_value('#ifmiles') == '7250' and 'The same' in g.text_content('#ifsay'), g.input_value('#ifmiles'))
g.fill('#empty', '7250'); expect('only empty miles: it asks, and shows no old number', 'fewer' in g.text_content('#cmbad') and g.text_content('#cmbig') == 'No result yet' and g.locator('#cmrows tr').count() == 0 and g.locator('#take').is_hidden())
g.fill('#empty', '0'); g.fill('#mpg', '0'); expect('no miles a gallon: it asks', 'miles a gallon' in g.text_content('#cmbad'))
def use(p): p.fill('#own', '0'); return p.text_content('#cmbig') == '$1.56 a mile'   # 11,223.45 / 7,200
everywhere(b, site, SLUG); many_boxes(b, site, SLUG, '#own', '3000', '#cmbig', 'A loaded mile has to bring'); without_signal(b, SLUG, use); done()
