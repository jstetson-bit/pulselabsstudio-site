"""python3 tests/test_freetools_detention.py : detention against ten cases worked out by hand, the invoice read back out of its PDF, and what every free tool has to pass. Reading the PDF back needs PyMuPDF."""
import os, tempfile
from freetools_page import Site, browser, done, everywhere, expect, without_signal
import pymupdf
SLUG = 'detention-time-invoice'
# arrived, left, free hours, price, counted, at most -> minutes counted, amount. By hand.
HAND = [
    ('2026-12-26T08:00', '2026-12-26T12:30', '2', '50', '0', '', 150, '$125.00'),        # 4:30 - 2 = 2:30
    ('2026-12-26T08:00', '2026-12-26T12:20', '2', '50', '0', '', 140, '$116.67'),        # 2:20 x 50 = 116.666
    ('2026-12-26T08:00', '2026-12-26T12:20', '2', '50', '15', '', 150, '$125.00'),
    ('2026-12-26T08:00', '2026-12-26T12:20', '2', '50', '60', '', 180, '$150.00'),
    ('2026-12-26T08:00', '2026-12-26T12:20', '2', '50', '-60', '', 120, '$100.00'),
    ('2026-12-26T22:15', '2026-12-27T07:45', '2', '65', '30', '', 450, '$487.50'),       # over midnight: 9:30 - 2 = 7:30
    ('2026-12-26T08:00', '2026-12-27T14:00', '2', '75', '0', '500', 1680, '$500.00'),    # 28 hours, $2,100, held at 500
    ('2026-12-31T20:00', '2027-01-01T04:01', '1.5', '40', '15', '', 405, '$270.00'),     # 8:01 - 1:30 = 6:31, counted 6:45
    ('2026-12-26T08:00', '2026-12-28T20:00', '0', '42.50', '0', '', 3600, '$2,550.00'),  # 60 hours
    ('2026-10-31T22:00', '2026-11-01T06:00', '2', '60', '0', '', 420, '$420.00'),        # the night the clocks go back: 9 real hours
]
site, b = Site(), browser(); g = b.new_page(timezone_id='America/Chicago', accept_downloads=True); g.goto(f'{site.at}/free-tools/{SLUG}/')
hm = lambda m: (f'{m // 60} h' + (f' {m % 60} min' if m % 60 else '')) if m >= 60 else f'{m} min'
def fill(a, z, free, rate, step, cap):
    g.fill('#in', a); g.fill('#out', z); g.fill('#free', free); g.fill('#rate', rate); g.select_option('#step', step); g.fill('#cap', cap)
for *form, minutes, amount in HAND:
    fill(*form); big, rows = g.text_content('#dtbig'), g.locator('#dtrows td').all_text_contents()
    expect(f'{form}: {amount}', big == f'They owe {amount}' and rows[-1] == hm(minutes) and g.text_content('.sheet-sum strong') == amount, (big, rows))
fill('2026-12-26T08:00', '2026-12-26T09:59', '2', '50', '0', ''); expect('inside the free time: nothing owed', g.text_content('#dtbig') == 'Nothing owed yet')
g.fill('#out', '2026-12-26T07:00'); expect('left before arriving: it asks, and there is no invoice', 'before you arrived' in g.text_content('#dtbad') and g.is_disabled('#save') and g.inner_text('#sheet') == '')

def save():
    with g.expect_download() as d: g.click('#save')
    f = os.path.join(tempfile.mkdtemp(), d.value.suggested_filename); d.value.save_as(f); return f
fill(*HAND[1][:6]); shots = os.environ.get('SHOTS')
WORDS = {'#fromwho': 'Muñoz & Sons (Trucking) LLC\n12 Main St\nAmarillo, TX 79101', '#towho': 'Example Brokerage – Accounts\n500 Lake Ave\nToledo, OH', '#place': 'Example Foods, dock 14', '#load': 'L-88/2041', '#num': '107', '#note': 'Pay within 30 days. “Thank you” \\ $'}
for k, v in WORDS.items(): g.fill(k, v)
f = save(); d = pymupdf.open(f); t = ' '.join(d[0].get_text().split()); expect('the file is named after the invoice', f.endswith('detention-invoice-107.pdf'), f)
want = ['Detention invoice 107', 'Muñoz & Sons (Trucking) LLC', '12 Main St', 'Example Brokerage – Accounts', 'Example Foods, dock 14', 'L-88/2041', 'Sat, Dec 26, 2026, 8:00 AM', 'Sat, Dec 26, 2026, 12:20 PM', '4 h 20 min', '2 h 20 min', '$50.00', '$116.67', 'Pay within 30 days. “Thank you” \\ $']
expect('the PDF is one letter page and has every word', len(d) == 1 and tuple(d[0].rect)[2:] == (612, 792) and not [w for w in want if w not in t] and not d.is_repaired, ([w for w in want if w not in t], t))
if shots: d[0].get_pixmap(dpi=80).save(os.path.join(shots, 'invoice-pdf.png'))
g.pdf(path=os.path.join(tempfile.gettempdir(), 'inv-print.pdf'), format='Letter', prefer_css_page_size=False); q = pymupdf.open(os.path.join(tempfile.gettempdir(), 'inv-print.pdf')); t = ' '.join(' '.join(p.get_text().split()) for p in q)
expect('printed: the invoice alone, on one page', len(q) == 1 and '$116.67' in t and 'L-88/2041' in t and 'Questions people ask' not in t and 'Support' not in t, (len(q), t[:300]))
if shots: q[0].get_pixmap(dpi=80).save(os.path.join(shots, 'invoice-print.png'))
g.fill('#note', 'A long line of words that has to break. ' * 15); g.fill('#fromwho', 'W' * 300); g.fill('#place', 'Somewhere far away, ' * 20); d = pymupdf.open(save())
expect('long words break and stay on the paper', all(0 < w[0] and w[2] <= 612 - 40 and w[3] <= 792 - 30 for p in d for w in p.get_text('words')), [w for p in d for w in p.get_text('words') if w[2] > 572][:3])
g.fill('#fromwho', 'Иван'); g.click('#save'); expect('letters the PDF has not got: it says so and saves nothing wrong', 'can’t show these letters' in g.text_content('#ivsay'), g.text_content('#ivsay'))
g.fill('#fromwho', ''); g.focus('#free'); g.keyboard.press('Control+A'); g.keyboard.type('1'); g.keyboard.press('Tab'); g.keyboard.type('60'); expect('keyboard alone', g.text_content('#dtbig') == 'They owe $200.00', g.text_content('#dtbig'))
def use(p):
    p.fill('#in', '2026-12-26T08:00'); p.fill('#out', '2026-12-26T14:00')
    with p.expect_download() as d: p.click('#save')
    return p.text_content('#dtbig') == 'They owe $200.00' and os.path.getsize(d.value.path()) > 1000
everywhere(b, site, SLUG); without_signal(b, SLUG, use); done()
