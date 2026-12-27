"""python3 tests/test_freetools_medicine.py : the medicine sheet: what is typed is what is printed, in the order of the day, on letter paper. Reading the paper back needs PyMuPDF."""
import os, tempfile
from freetools_page import Site, browser, done, everywhere, expect, without_signal
import pymupdf
SLUG = 'medicine-schedule-to-print'; shots = os.environ.get('SHOTS')
site, b = Site(), browser(); g = b.new_page(viewport={'width': 1280, 'height': 900}); g.goto(f'{site.at}/free-tools/{SLUG}/')
def paper(name):
    f = os.path.join(tempfile.mkdtemp(), 'p.pdf'); g.pdf(path=f, format='Letter'); d = pymupdf.open(f)
    if shots:
        for i, p in enumerate(d): p.get_pixmap(dpi=80).save(os.path.join(shots, f'meds-{name}-{i + 1}.png'))
    return d, [' '.join(p.get_text().split()) for p in d]
rows = lambda: g.locator('#sheet tbody tr').evaluate_all('a=>a.map(t=>[(t.querySelector(".when")||{}).textContent||"",t.querySelector(".what").innerText.trim().replace(/\\s*\\n\\s*/g," | "),[...t.querySelectorAll(".d")].map(d=>d.querySelector(".tick")?"x":"-").join("")])')
d, t = paper('empty'); expect('empty: nine lines of seven boxes on one page', len(d) == 1 and rows() == [['', '', 'xxxxxxx']] * 9 and 'My medicines' in t[0] and 'Questions people ask' not in t[0], (len(d), t[0][:200]))
def med(n, name, amount, note='', parts=(), times=(), off=()):
    if n > 1: g.click('#add')
    f = g.locator('.med').nth(n - 1)
    for i, v in enumerate((name, amount, note, *times)): f.locator('input.field').nth(i).fill(v)
    for k in parts: f.locator(f'[data-part="{k}"]').check(force=True)
    for k in off: f.locator(f'[data-day="{k}"]').uncheck(force=True)
med(1, 'Example A 10 mg', '1 tablet', 'with food', (0, 2)); med(2, 'Example B', '5 mL', '', (), ('13:30', '08:15')); med(3, 'Example C 2.5 mg', '4 tablets', 'once a week', (0,), (), (0, 1, 3, 4, 5, 6))
want = [['Morning', 'Example A 10 mg | 1 tablet | with food', 'xxxxxxx'], ['Morning', 'Example C 2.5 mg | 4 tablets | once a week', '--x----'], ['8:15 AM', 'Example B | 5 mL', 'xxxxxxx'], ['1:30 PM', 'Example B | 5 mL', 'xxxxxxx'], ['Evening', 'Example A 10 mg | 1 tablet | with food', 'xxxxxxx']]
expect('sorted by the time of day; once a week has one box', rows() == want, rows())
g.fill('#who', 'Rosa Example'); g.fill('#phone', 'Example Pharmacy 555-0100'); g.fill('#week', '2026-12-30')
heads = g.locator('#sheet thead th.d').all_text_contents(); expect('a week that starts on a Wednesday, over the new year', heads == ['Wed12/30', 'Thu12/31', 'Fri1/1', 'Sat1/2', 'Sun1/3', 'Mon1/4', 'Tue1/5'], heads)
expect('  and the one box moves along', rows()[1][2] == 'x------', rows()[1])
d, t = paper('three'); size = min(s['size'] for p in d for bl in p.get_text('dict')['blocks'] for l in bl.get('lines', []) for s in l['spans'] if s['text'].startswith('Example'))
expect('on paper: one letter page, every word, names 14 points or more', len(d) == 1 and tuple(d[0].rect)[2:] == (612, 792) and size >= 14 - .01 and all(w in t[0] for w in ('Medicines for Rosa Example', 'Example C 2.5 mg', '4 tablets', 'Example Pharmacy 555-0100', 'Week of December 30, 2026')), (len(d), size, t[0][:300]))
g.click('#add'); f = g.locator('.med').nth(3); expect('a new one gets the cursor', f.locator('input').first.evaluate('e=>e===document.activeElement'))
g.keyboard.type('Example D'); expect('no time picked: it says so, and the sheet asks', 'No time picked yet for: Example D' in g.text_content('#mdsay') and rows()[-1][0] == 'When?', rows()[-1])
g.keyboard.press('Tab'); g.keyboard.type('2 drops'); g.keyboard.press('Tab'); g.keyboard.press('Tab'); g.keyboard.press('Space'); expect('keyboard alone', ['Morning', 'Example D | 2 drops', 'xxxxxxx'] in rows() and g.text_content('#mdsay') == '', rows())
f.get_by_role('button').click(); expect('removed', g.locator('.med').count() == 3 and len(rows()) == 5)
for i in range(4, 16): med(i, f'Example {i} with a rather long name, extended release', '1 capsule', 'swallow whole with a glass of water', (0, 3))
d, t = paper('many'); n = len(rows())
expect(f'{n} lines on {len(d)} pages: the days on top of each, no line cut in two', 1 < len(d) <= 8 and 'Example A' in t[0] and all('Mon' in x and 'Medicine and amount' in x and any(w in x for w in ('Morning', 'AM', 'PM', 'Evening', 'Bedtime')) for x in t) and sum(x.count('swallow whole') for x in t) == 24, [x[:80] for x in t])
over = [w for p in d for w in p.get_text('words') if w[2] > 612 - 30 or w[3] > 792 - 25]; expect('nothing runs off the paper', not over, over[:3])
def use(p): p.fill('#m1', 'Example'); p.locator('[data-part="1"]').check(force=True); return p.locator('#sheet .when').all_text_contents() == ['Noon']
everywhere(b, site, SLUG); without_signal(b, SLUG, use); done()
