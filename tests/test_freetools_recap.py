"""python3 tests/test_freetools_recap.py : the 70-hour recap against ten cases worked out by hand, the restart, and what every free tool has to pass."""
from freetools_page import Site, browser, done, everywhere, expect, without_signal
SLUG = '70-hour-recap'
H = lambda *a: [round(x * 60) for x in a]
# limit, days (oldest first, today last), days before a restart, plan -> left, over, [(comes back, start with) x 7]. Worked out by hand, in hours.
HAND = [
    (70, (10, 9, 8, 11, 10, 9, 7, 3), 0, 0, 3, 0, [(10, 13), (9, 22), (8, 30), (11, 41), (10, 51), (9, 60), (7, 67)]),
    (70, (0,) * 8, 0, 0, 70, 0, [(0, 70)] * 7),
    (70, (8.75,) * 8, 0, 8.75, 0, 0, [(8.75, 8.75)] * 7),                               # 8 x 8:45 is exactly 70: every midnight gives back one day
    (70, (10,) * 8, 0, 0, 0, 10, [(10, 0), (10, 10), (10, 20), (10, 30), (10, 40), (10, 50), (10, 60)]),   # 80: ten over, the first midnight only brings it to 70
    (60, (10, 10, 10, 10, 10, 5, 2), 0, 0, 3, 0, [(10, 13), (10, 23), (10, 33), (10, 43), (10, 53), (5, 58), (2, 60)]),
    (60, (0, 0, 12, 12, 12, 12, 11.5), 0, 10, .5, 0, [(0, .5), (0, 0), (12, 12), (12, 14), (12, 16), (12, 18), (11.5, 19.5)]),
    (70, (11, 11, 11, 11, 5, 6, 7, 8), 4, 0, 44, 0, [(0, 44), (0, 44), (0, 44), (0, 44), (5, 49), (6, 55), (7, 62)]),   # restart ended on the fifth day: the four before it are gone
    (70, (14, 14, 14, 14, 0, 0, 0, 6), 7, 11, 64, 0, [(0, 64), (0, 53), (0, 42), (0, 31), (0, 20), (0, 9), (0, 0)]),    # restart ended today
    (70, (9.5, 0, 0, 0, 0, 0, 0, 0), 0, 0, 60.5, 0, [(9.5, 70)] + [(0, 70)] * 6),
    (60, (8, 8, 8, 8, 8, 0, 0), 0, 8, 20, 0, [(8, 28), (8, 28), (8, 28), (8, 28), (8, 28), (0, 20), (0, 12)]),
]
site, b = Site(), browser(); g = b.new_page(timezone_id='America/Chicago'); g.goto(f'{site.at}/free-tools/{SLUG}/')
for limit, days, before, plan, left, over, nxt in HAND:
    r = g.evaluate('a=>recap.recap(...a)', [limit * 60, H(*days), before, round(plan * 60)])
    expect(f'{limit}: {days}, restart after {before}, plan {plan}: {left} left', (r['left'], r['over']) == tuple(H(left, over)) and [(x['back'], x['start']) for x in r['next']] == [tuple(H(*x)) for x in nxt], r)
    g.check(f'[value="{limit}"]', force=True); n = len(days)
    g.select_option('#restart', str(before - n + 1) if before else '')
    for i, v in enumerate(days):
        if i >= before: g.fill(f'#d{n - 1 - i}', str(v))
    g.fill('#plan', str(plan)); t = lambda x: f'{int(x)}:{round(x % 1 * 60):02d}'
    rows = [[c.strip() for c in tr.split('\t')][1:] for tr in g.locator('#rcnext tr').evaluate_all('a=>a.map(t=>[...t.children].map(c=>c.textContent).join("\\t"))')]
    expect('  and the page says so', g.text_content('#rcbig') == f'{t(left)} left today' and rows == [[('+' if a else '') + t(a), t(s)] for a, s in nxt] and ('over the' in g.text_content('#rcmore')) == bool(over), (g.text_content('#rcbig'), rows))
for t, want in (('8:30', 510), ('8.5', 510), ('8,5', 510), ('8h30', 510), ('8h', 480), ('', 0), ('.5', 30), ('24', 1440), ('24:01', None), ('25', None), ('8:75', None), ('-3', None), ('ten', None), ('1e1', None)):
    got = g.evaluate('t=>recap.minutes(t)', t); expect(f'"{t}" is {want} minutes', got == want, got)
g.fill('#d0', 'abc'); expect('nonsense: it asks, and shows no old number', 'Today' in g.text_content('#rcbad') and g.text_content('#rcbig') == 'No result yet' and g.locator('#rcnext tr').count() == 0); g.fill('#d0', '')
for off, want in (('2026-12-25T18:00', 'Sunday, December 27 at 4:00 AM'), ('2027-03-13T20:00', 'Monday, March 15 at 7:00 AM'), ('2026-10-31T20:00', 'Monday, November 2 at 5:00 AM')):   # 34 real hours, also over the nights the clocks change
    g.fill('#off', off); got = g.text_content('#rsout'); expect(f'off since {off}: {want}', want in got, got)
g.check('[value="70"]', force=True); g.select_option('#restart', ''); g.focus('#d7'); [(g.keyboard.press('Control+A'), g.keyboard.type('8'), g.keyboard.press('Tab')) for _ in range(8)]
expect('keyboard alone', g.text_content('#rcbig') == '6:00 left today', g.text_content('#rcbig'))
def use(p): p.fill('#d3', '9:15'); return p.text_content('#rcbig') == '60:45 left today'
everywhere(b, site, SLUG); without_signal(b, SLUG, use); done()
