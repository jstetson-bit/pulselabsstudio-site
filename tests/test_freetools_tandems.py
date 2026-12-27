"""python3 tests/test_freetools_tandems.py : sliding the tandems, against cases worked out by hand with the lever, and what every free tool has to pass."""
from freetools_page import Site, browser, done, everywhere, expect, without_signal
SLUG = 'slide-tandems-calculator'
# drives, tandems, inches a hole, feet from the kingpin, limit of the trailer axles -> hole picked (forward +), drives and tandems then, all holes inside the limits
# The lever: (tandems - 5,000) x distance stays the same. 26,400 x 480 / 456 = 27,789: 1,389 lb more on the tandems after 24 inches.
HAND = [
    ((35200, 31400, 6, 40, 34000), 4, 33811, 32789, [4, 5, 6, 7]),
    ((35200, 31400, 4, 40, 34000), 6, 33811, 32789, [6, 7, 8, 9, 10]),
    ((32000, 35000, 6, 40, 34000), -4, 33429, 33571, [-5, -4, -3]),      # 3 holes back leave only 84 lb of room, so 4
    ((33000, 33000, 6, 40, 34000), 0, 33000, 33000, None),
    ((35000, 34500, 6, 40, 34000), None, None, None, []),               # 1,500 too much in all
    ((34150, 33830, 6, 40, 34000), None, None, None, []),               # 20 lb to spare, a hole moves 365
    ((35000, 36000, 6, 40, 40000), 3, 33792, 37208, None),              # spread axle
    ((35200, 31400, 6, 38, 34000), 4, 33733, 32867, None),              # shorter: 26,400 x 456 / 432
    ((20000, 12000, 6, 40, 34000), 0, 20000, 12000, None),
    ((38000, 29000, 6, 40, 34000), 12, 33765, 33235, None),             # 24,000 x 480 / 408 = 28,235
]
site, b = Site(), browser(); g = b.new_page(); g.goto(f'{site.at}/free-tools/{SLUG}/')
near = lambda n: f'{round(n / 10) * 10:,} lb'
for (d, t, h, ft, lim), n, nd, nt, good in HAND:
    r = g.evaluate('a=>tandems.slide(...a)', [d, t, h, ft, lim]); p = r['pick']
    expect(f'{d:,} and {t:,}, {h} inches: {n}', (p is None) == (n is None) and (n is None or (p['n'] == n and abs(p['drives'] - nd) < 1 and abs(p['tandems'] - nt) < 1)) and (good is None or r['good'] == good) and r['over'] == d + t - 34000 - lim, r)
    g.fill('#drives', str(d)); g.fill('#tandems', str(t)); g.fill('#king', '' if ft == 40 else str(ft)); g.check(f'[name=hole][value="{h}"]', force=True); g.select_option('#kind', str(lim))
    big, more = g.text_content('#stbig'), g.text_content('#stmore'); over = d + t - 34000 - lim
    said = 'Legal as it is' if n == 0 else f'Slide {abs(n)} holes ' + ('forward' if n > 0 else 'back') if n else f'{over:,} lb too much' if over > 0 else 'No hole fits both'
    expect('  and the page says so', big == said and (not n or (near(nd) in more and near(nt) in more)), (big, more))
    if n: row = g.locator('#strows tr.pick').text_content(); expect('  the table marks it', row.startswith(f'{abs(n)} ') and near(nd)[:-3] in row and 'over' not in row, row)
one = g.evaluate('()=>[4,6].map(h=>tandems.after(34000,34000,1,h,40).tandems-34000)'); expect('a full tandem: about 245 and 365 pounds a hole', [round(x) for x in one] == [244, 367], one)
g.fill('#drives', '35200'); g.fill('#tandems', '31400'); g.fill('#king', '40'); g.fill('#steer', '12100'); g.check('[value="6"]', force=True); g.select_option('#kind', '34000'); more = g.text_content('#stmore')
expect('all together, and the kingpin line', 'All together 78,700 lb.' in more and 'about 40 feet.' in more, more)
g.fill('#steer', '14000'); expect('over 80,000', '600 lb over 80,000' in g.text_content('#stmore'), g.text_content('#stmore')); g.fill('#king', '43'); expect('too long for California', 'California allows 40' in g.text_content('#stmore'))
g.fill('#drives', ''); expect('no weight: it asks, and shows no old number', 'drives' in g.text_content('#stbad') and g.text_content('#stbig') == 'No result yet' and g.locator('#strows tr').count() == 0)
g.reload(); g.focus('#drives'); [(g.keyboard.press('Control+A'), g.keyboard.type(v), g.keyboard.press('Tab')) for v in ('32000', '35000')]; expect('keyboard alone', g.text_content('#stbig') == 'Slide 4 holes back', g.text_content('#stbig'))
def use(p): p.fill('#drives', '35200'); p.fill('#tandems', '31400'); return p.text_content('#stbig') == 'Slide 4 holes forward'
everywhere(b, site, SLUG); without_signal(b, SLUG, use); done()
