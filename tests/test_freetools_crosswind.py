"""python3 tests/test_freetools_crosswind.py : the crosswind calculator against ten cases worked out by hand, the published numbers at their edges, and what every free tool has to pass."""
from freetools_page import Site, browser, done, everywhere, expect, without_signal
SLUG = 'crosswind-calculator'
# wind, gust, from, driving: side, on the side, gust on the side, against (+) or from behind (-). By hand: wind x sine and cosine of the angle between them.
HAND = [
    (30, 45, 270, 0, 'left', 30, 45, 0),              # 90 degrees: all of it
    (20, 20, 0, 0, '', 0, 0, 20),                     # straight ahead
    (40, 50, 45, 0, 'right', 28.28, 35.36, 28.28),    # 45 degrees: 0.7071
    (40, 40, 30, 0, 'right', 20, 20, 34.64),          # 30 degrees: 0.5 and 0.8660
    (30, 30, 180, 0, '', 0, 0, -30),                  # straight behind
    (50, 60, 225, 90, 'right', 35.36, 42.43, -35.36), # 225 - 90 = 135
    (25, 25, 337.5, 0, 'left', 9.57, 9.57, 23.10),    # 22.5 to the left: 0.3827 and 0.9239
    (60, 60, 90, 247.5, 'left', 22.96, 22.96, -55.43),# 90 - 247.5 = -157.5
    (10, 20, 270, 202.5, 'right', 9.24, 18.48, 3.83), # 67.5
    (35, 35, 22.5, 337.5, 'right', 24.75, 24.75, 24.75), # over north: 45
]
# wind, gust, kind, empty: which of the five lines are reached (Mackinac, Chesapeake Bay, Nevada, Wyoming, Weather Service)
LINES = [
    ((19, 19, 'box', True), '00000'), ((20, 34, 'box', True), '10000'), ((29, 35, 'box', True), '11000'), ((30, 40, 'box', True), '11001'), ((30, 40, 'box', False), '10001'),
    ((30, 41, 'flat', True), '10101'), ((30, 45, 'truck', False), '11101'), ((35, 50, 'flat', False), '11101'), ((35, 51, 'tank', False), '11111'), ((10, 58, 'towed', True), '01111'), ((65, 65, 'box', False), '11111'),
]
site, b = Site(), browser(); g = b.new_page(); g.goto(f'{site.at}/free-tools/{SLUG}/')
for w, gu, f, h, side, cross, cg, along in HAND:
    r = g.evaluate('a=>crosswind.calc(...a)', [w, gu, f, h]); ok = r['side'] == side and all(abs(a - x) < .006 for a, x in ((r['cross'], cross), (r['crossGust'], cg), (r['along'], along)))
    expect(f'{w} gusting {gu} from {f}, driving {h}: {cross} {side}', ok, r)
    if f % 22.5: continue
    g.fill('#wind', str(w)); g.fill('#gust', str(gu)); g.select_option('#from', str(f)); g.select_option('#head', str(h)); big = g.text_content('#cwbig')
    expect('  and the page says so', big == (f'{round(cross)} mph on your {side} side' if side else 'Nothing on your side'), big)
for a, want in LINES:
    got = ''.join('1' if x['hit'] else '0' for x in g.evaluate('a=>crosswind.published(...a)', list(a))); expect(f'published numbers for {a}: {want}', got == want, got)
g.fill('#wind', ''); expect('no wind typed: it asks, and shows no old number', 'Type the wind' in g.text_content('#cwbad') and g.text_content('#cwbig') == 'No result yet')
g.fill('#wind', '30'); g.fill('#gust', ''); g.select_option('#from', '270'); g.select_option('#head', '0'); expect('no gusts typed: the wind counts', g.text_content('#cwbig') == '30 mph on your left side' and 'NaN' not in g.inner_text('#tool'))
g.fill('#gust', '10'); expect('gusts under the wind: it says so', 'lower than the wind' in g.text_content('#cwmore'))
g.focus('#wind'); g.keyboard.press('Control+A'); g.keyboard.type('20'); g.keyboard.press('Tab'); g.keyboard.type('40'); g.keyboard.press('Tab'); g.keyboard.type('E'); [g.keyboard.press('Tab') for _ in range(3)]; g.keyboard.press('ArrowRight')
# E lands on ENE, the first of the list that starts with it: 20 x 0.9239
expect('keyboard alone', g.text_content('#cwbig') == '18 mph on your right side' and g.is_checked('[value=loaded]'), g.text_content('#cwbig'))
def use(p):
    p.fill('#wind', '40'); p.select_option('#from', '45'); p.select_option('#head', '0'); return p.text_content('#cwbig') == '28 mph on your right side'
everywhere(b, site, SLUG); without_signal(b, SLUG, use); done()
