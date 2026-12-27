"""python3 tests/test_freetools_per_diem.py : per diem for truck drivers, against ten cases worked out by hand, and what every free tool has to pass.
$80 and $86 a day: IRS Notice 2026-60, section 3 (the same in 2025-54 and 2024-68). A partial day is three quarters: $60 and $64.50 (Rev. Proc. 2019-48, 6.04)."""
from freetools_page import Site, browser, done, everywhere, expect, many_boxes, without_signal
SLUG = 'truck-driver-per-diem-calculator'
F = 'full part ofull opart paid percent'.split()
# what is typed -> all days at the rate, what can be deducted
HAND = [
    ((100, 0, 0, 0, 0, 80), 8000, 6400),
    ((0, 4, 0, 0, 0, 80), 240, 192),
    ((250, 40, 0, 0, 0, 80), 22400, 17920),        # 20,000 + 2,400
    ((10, 2, 5, 2, 0, 80), 1479, 1183.2),          # 800 + 120 + 430 + 129
    ((100, 0, 0, 0, 3000, 80), 8000, 4000),        # the company's money comes off first, then the 80%
    ((10, 0, 0, 0, 1000, 80), 800, 0),             # paid more than the rate
    ((100, 0, 0, 0, 0, 50), 8000, 4000),           # not under the hours of service
    ((0, 0, 0, 1, 0, 80), 64.5, 51.6),
    ((365, 0, 0, 0, 0, 80), 29200, 23360),
    ((0, 0, 0, 0, 0, 80), 0, 0),
]
site, b = Site(), browser(); g = b.new_page(); g.goto(f'{site.at}/free-tools/{SLUG}/')
expect('it starts with 230 full and 50 partial days: 80% of 21,400', g.text_content('#pdbig') == '$17,120 to deduct', g.text_content('#pdbig'))
for x, all_, deduct in HAND:
    r = g.evaluate('a=>perdiem.perdiem(a)', dict(zip(F, x))); expect(f'{x}: {all_}, {deduct} to deduct', abs(r['all'] - all_) < 1e-6 and abs(r['deduct'] - deduct) < 1e-6, r)
    g.check('[name=who][value=self]', force=True); g.check(f'[name=hos][value={"yes" if x[5] == 80 else "no"}]', force=True)
    for k, v in zip(F[:5], x): g.fill('#' + k, str(v) if v else '')
    big, rows = g.text_content('#pdbig'), dict(g.locator('#pdrows tr').evaluate_all('a=>a.map(t=>[...t.children].map(c=>c.textContent))'))
    expect('  and the page says so', big == (f'${deduct:,.0f} to deduct' if deduct else 'Nothing to deduct') and rows['Days away, all together'] == f'${all_:,.2f}' and f'${deduct:,.2f}' in g.locator('#pdrows .pick').text_content(), (big, rows))
    g.check('#w2', force=True); more = g.text_content('#pdmore'); expect('  on a W-2: no deduction, and what can stay free of tax', g.text_content('#pdbig') == 'No deduction on a W-2' and f'${all_:,.2f}' in more and ('$200.00 above that' in more) == (x[4] == 1000), more)
    g.check('[name=who][value=self]', force=True)
g.fill('#full', '300'); g.fill('#part', '80'); expect('more days than a year: it says so, and shows no old number', 'more days' in g.text_content('#pdbad') and g.text_content('#pdbig') == 'No result yet' and g.locator('#pdrows tr').count() == 0)
words = g.text_content('main'); expect('the notice, its bulletin date, its days and its link are on the page', all(w in words for w in ('Notice 2026-60', 'October 19, 2026', 'September 30, 2027', '$80 a day', '$86 a day')) and g.locator('a[href="https://www.irs.gov/pub/irs-drop/n-26-60.pdf"]').count() == 1)
expect('no warning about old rates while they hold', g.locator('#pdold').is_hidden())
c = b.new_context(); late = c.new_page(); late.clock.set_fixed_time('2027-10-02T12:00:00'); late.goto(f'{site.at}/free-tools/{SLUG}/'); expect('after September 2027 the page says that its rates have ended', late.locator('#pdold').is_visible()); c.close()
g.evaluate('localStorage.clear()'); g.reload(); g.focus('#full'); [(g.keyboard.press('Control+A'), g.keyboard.type(v), g.keyboard.press('Tab')) for v in ('250', '40')]; expect('keyboard alone', g.text_content('#pdbig') == '$17,920 to deduct', g.text_content('#pdbig'))
def use(p): p.fill('#full', '100'); p.fill('#part', '0'); return p.text_content('#pdbig') == '$6,400 to deduct'
everywhere(b, site, SLUG); many_boxes(b, site, SLUG, '#full', '200', '#pdbig', 'Notice 2026-60'); without_signal(b, SLUG, use); done()
