"""python3 tests/test_freetools_eta.py : when a truck gets there, against cases worked out by hand, and what every free tool has to pass."""
from freetools_page import Site, browser, done, everywhere, expect, without_signal
SLUG = 'truck-eta-calculator'
# miles, mph, driving left, window left, driven since the last break, stops a day (all minutes) -> minutes to the door, nights, breaks. At 60 mph a mile is a minute.
HAND = [
    ((0, 60, 660, 840, 0, 30), 0, 0, 0),
    ((480, 60, 660, 840, 0, 0), 480, 0, 0),              # exactly eight hours: there before a break is due
    ((481, 60, 660, 840, 0, 0), 511, 0, 1),              # one mile more: 480 + 30 + 1
    ((660, 60, 660, 840, 0, 0), 690, 0, 1),
    ((661, 60, 660, 840, 0, 0), 1291, 1, 1),             # eleven hours are up one mile before the door: 690 + 600 + 1
    ((900, 55, 660, 840, 0, 30), 1671.8, 1, 1),          # the example on the page: 30 + 480 + 30 + 180 + 600 + 30 + 321.8
    ((600, 60, 660, 300, 0, 0), 1200, 1, 0),             # the 14 hours end first: 300 + 600 + 300
    ((180, 60, 660, 840, 360, 0), 210, 0, 1),            # six hours driven already: 120 + 30 + 60
    ((60, 60, 0, 840, 0, 45), 705, 1, 0),                # no driving left: 600 off, 45 of stops, 60
    ((300, 60, 660, 500, 450, 0), 330, 0, 1),            # 30 + 30 + 270
    ((30, 60, 120, 45, 480, 0), 630, 1, 0),              # a break would only buy 15 minutes: off right away, 600 + 30
    ((15, 60, 120, 45, 480, 0), 45, 0, 1),               # but here those 15 minutes reach the door: 30 + 15
    ((1500, 60, 660, 840, 0, 0), 2760, 2, 2),            # 690 + 600 + 690 + 600 + 180
]
site, b = Site(), browser(); g = b.new_page(timezone_id='America/Chicago'); g.goto(f'{site.at}/free-tools/{SLUG}/')
t = lambda m: f'{int(m // 60)}:{int(m % 60):02d}'
g.fill('#start', '2026-12-28T06:00')
from datetime import datetime, timedelta
for x, at, nights, breaks in HAND:
    r = g.evaluate('a=>trucketa.trip(...a)', list(x)); expect(f'{x}: {at} minutes, {nights} nights, {breaks} breaks', abs(r['at'] - at) < .05 and (r['nights'], r['breaks']) == (nights, breaks) and abs(r['driven'] - x[0] / x[1] * 60) < 1e-6, r)
    g.fill('#miles', str(x[0])); g.fill('#speed', str(x[1])); g.fill('#drive', t(x[2])); g.fill('#window', t(x[3])); g.fill('#since', t(x[4])); g.fill('#stops', str(x[5]))
    d = datetime(2026, 12, 28, 6) + timedelta(minutes=round(at)); want = f'{d:%A, %B} {d.day} at {d.hour % 12 or 12}:{d:%M %p}'; expect('  and the page says so', g.text_content('#etbig') == want, (g.text_content('#etbig'), want))
rows = lambda: [r.split('\t') for r in g.locator('#etrows tr').evaluate_all('a=>a.map(t=>[...t.children].map(c=>c.textContent).join("\\t"))')]
for k, v in dict(miles=900, speed=55, drive='11', window='14', since='', stops=30).items(): g.fill('#' + k, str(v))
expect('the plan of the example', [r[1] for r in rows()] == ['Stops, 30 min', 'Drive 8 h', '30-minute break', 'Drive 3 h', '10 hours off', 'Stops, 30 min', 'Drive 5 h 22 min', 'There'] and [r[2] for r in rows()] == ['900', '460', '460', '295', '295', '295', '0', '0'] and rows()[-1][0] == 'Tue 9:52 AM', rows())
g.select_option('#zone', '1'); g.fill('#appt', '2026-12-29T12:00'); more = g.text_content('#etmore'); expect('an hour ahead, and before the appointment', '10:52 AM' in g.text_content('#etbig') and 'Tue 9:52 AM by your clock' in more and '1 h 8 min before the appointment' in more, (g.text_content('#etbig'), more))
g.fill('#appt', '2026-12-29T10:00'); expect('after the appointment', '52 min after the appointment' in g.text_content('#etmore'), g.text_content('#etmore')); g.select_option('#zone', '0'); g.fill('#appt', '')
g.fill('#start', '2027-03-13T20:00'); g.fill('#miles', '60'); g.fill('#speed', '60'); g.fill('#drive', '0'); g.fill('#stops', '0'); expect('ten hours off over the night the clocks change', g.text_content('#etbig') == 'Sunday, March 14 at 8:00 AM', g.text_content('#etbig'))
g.fill('#drive', '12'); expect('more than 11: it asks, and shows no old number', '11 at most' in g.text_content('#etbad') and g.text_content('#etbig') == 'No result yet' and not rows())
g.reload(); g.fill('#start', '2026-12-28T06:00'); g.focus('#miles'); g.keyboard.press('Control+A'); g.keyboard.type('110'); g.keyboard.press('Tab'); g.keyboard.press('Control+A'); g.keyboard.type('55'); expect('keyboard alone', g.text_content('#etbig') == 'Monday, December 28 at 8:30 AM', g.text_content('#etbig'))
def use(p): p.fill('#start', '2026-12-28T06:00'); p.fill('#miles', '110'); p.fill('#stops', '0'); return p.text_content('#etbig') == 'Monday, December 28 at 8:00 AM'
everywhere(b, site, SLUG); without_signal(b, SLUG, use); done()
