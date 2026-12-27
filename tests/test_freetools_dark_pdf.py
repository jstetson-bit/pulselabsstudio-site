"""python3 tests/test_freetools_dark_pdf.py : made-up PDFs go in, the dark copies are read and drawn by two other programs (MuPDF, and PDFium, which is what Chrome and Android use). Needs PyMuPDF, pypdfium2 and Pillow."""
import io, os, tempfile
from freetools_page import Site, browser, done, everywhere, expect, without_signal
import pymupdf, pypdfium2
from PIL import Image, ImageDraw
SLUG = 'dark-pdf'; shots = os.environ.get('SHOTS'); T = tempfile.mkdtemp(); RED, SKY = (200, 40, 30), (90, 160, 230)

def png(im, **k): b = io.BytesIO(); im.save(b, k.pop('format', 'PNG'), **k); return b.getvalue()
def photo(mode='RGB'):
    im = Image.new('RGB', (200, 100), SKY); ImageDraw.Draw(im).rectangle((0, 50, 199, 99), RED); return im.convert(mode)
def round_logo():
    im = Image.new('RGBA', (200, 200), (0, 0, 0, 0)); ImageDraw.Draw(im).ellipse((20, 20, 180, 180), RED + (255,)); return im
def shadow(): return Image.merge('RGBA', [Image.new('L', (100, 100), 0)] * 3 + [Image.new('L', (100, 100), 128)])
def scan():
    im = Image.new('RGB', (850, 1100), (250, 248, 244)); d = ImageDraw.Draw(im); [d.rectangle((100, y, 700, y + 12), (20, 20, 20)) for y in range(100, 900, 60)]; return im

def everything():
    d = pymupdf.open(); p = d.new_page(width=612, height=792); p.insert_text((72, 80), 'Plain words stay words', fontsize=20); p.insert_text((72, 110), 'Blue words', fontsize=20, color=(0, 0, 1))
    for i, b in enumerate((png(photo(), format='JPEG', quality=95), png(photo('P')), png(photo('CMYK'), format='JPEG', quality=95))): p.insert_image((72 + i * 160, 150, 212 + i * 160, 220), stream=b)
    p.insert_image((72, 260, 172, 360), stream=png(round_logo())); p.insert_image((232, 260, 332, 360), stream=png(shadow()))
    p.insert_link({'kind': pymupdf.LINK_URI, 'from': pymupdf.Rect(72, 60, 300, 90), 'uri': 'https://example.com/'})
    p.insert_text((72, 420), 'Marked words', fontsize=20); p.add_highlight_annot(pymupdf.Rect(72, 402, 200, 426))
    w = pymupdf.Widget(); w.rect = pymupdf.Rect(72, 460, 300, 490); w.field_type = pymupdf.PDF_WIDGET_TYPE_TEXT; w.field_name = 'n'; w.field_value = 'Typed into a field'; w.text_fontsize = 16; p.add_widget(w)
    q = d.new_page(width=612, height=792); q.insert_image(q.rect, stream=png(scan(), format='JPEG', quality=90))              # 2: a scan
    q = d.new_page(width=612, height=792); q.draw_rect(q.rect, color=(0, 0, 0), fill=(.05, .05, .1)); q.insert_text((72, 80), 'Dark already', fontsize=20, color=(1, 1, 1))   # 3
    q = d.new_page(width=612, height=792); q.insert_text((72, 80), 'Turned sideways', fontsize=20); q.set_rotation(90)          # 4
    q = d.new_page(width=612, height=792); q.insert_text((72, 80), 'Badly closed', fontsize=20); x = q.get_contents()[0]; d.update_stream(x, b'q .5 0 0 .5 0 0 cm q\n' + d.xref_stream(x))   # 5: opened twice, never closed
    im = Image.new('RGB', (850, 1100), SKY); q = d.new_page(width=612, height=792); q.insert_image(q.rect, stream=png(im, format='JPEG', quality=95)); q.insert_text((72, 80), 'On a photo', fontsize=20)      # 6: bright picture over the whole page
    f = os.path.join(T, 'everything.pdf'); d.save(f, garbage=3, deflate=True); return f
def locked(user):
    d = pymupdf.open(); d.new_page().insert_text((72, 80), 'Protected words', fontsize=20); f = os.path.join(T, f'locked{user}.pdf'); d.save(f, encryption=pymupdf.PDF_ENCRYPT_AES_256, owner_pw='owner', user_pw=user); return f

site, b = Site(), browser(); g = b.new_page(viewport={'width': 1280, 'height': 900}, accept_downloads=True); g.goto(f'{site.at}/free-tools/{SLUG}/')
def take(p, f): p.evaluate("()=>{document.querySelector('#save').disabled=true;const s=document.querySelector('#dpsay');s.textContent='';s.classList.remove('bad')}"); p.set_input_files('#file', f); p.wait_for_function("!document.querySelector('#save').disabled||document.querySelector('#dpsay').classList.contains('bad')", timeout=40000)
def save(p):
    with p.expect_download() as d: p.click('#save')
    f = os.path.join(T, 'out-' + d.value.suggested_filename); d.value.save_as(f); return f, d.value.suggested_filename
def drawn(f):
    d, u = pymupdf.open(f), pypdfium2.PdfDocument(f)
    return {'MuPDF': [Image.frombytes('RGB', (m.width, m.height), m.samples) for m in (p.get_pixmap(annots=True) for p in d)], 'PDFium': [u[i].render(scale=1, may_draw_forms=True).to_pil().convert('RGB') for i in range(len(u))]}
def near(a, want, by=14): return all(abs(x - y) <= by for x, y in zip(a, want))
def spot(name, pages, n, xy, want, by=14): c = pages[n].getpixel(xy); expect(f'  {name}', near(c, want, by), f'{c}, not {want}')
def levels(im, box): x = im.crop(box).tobytes(); return [sum(x[i:i + 3]) for i in range(0, len(x), 3)]
def brightest(im, box): return max(levels(im, box))

f = everything(); take(g, f); expect('opened and turned; the dark page is named', '6 pages' in g.text_content('#dpsay') and '1 was dark already' in g.text_content('#dpsay'), g.text_content('#dpsay'))
out, name = save(g); expect('the name says dark', name == 'everything-dark.pdf', name); d = pymupdf.open(out)
words = [' '.join(p.get_text().split()) for p in d]; expect('text is still text', all(any(w in t for t in words) for w in ('Plain words stay words', 'Blue words', 'Marked words', 'Typed into a field', 'Dark already', 'Turned sideways', 'Badly closed', 'On a photo')), words)
expect('the link still works, nothing had to be repaired', [l.get('uri') for l in d[0].get_links()] == ['https://example.com/'] and not d.is_repaired)
before = drawn(f)   # a picture has to look as the same program draws it in the original
for who, P in drawn(out).items():
    print(f'drawn by {who}:')
    if shots: [im.save(os.path.join(shots, f'dark-{who}-{i + 1}.png')) for i, im in enumerate(P)]
    spot('white paper is black', P, 0, (30, 30), (0, 0, 0)); expect('  black words are white', brightest(P[0], (72, 62, 300, 84)) > 700)
    for i, k in enumerate(('photo', 'picture with a palette', 'photo for print')):
        for y, part in ((165, 'sky'), (205, 'ground')): xy = (140 + i * 160, y); spot(f'{k}: {part}', P, 0, xy, before[who][0].getpixel(xy), 6)
    spot('logo keeps its color', P, 0, (122, 310), RED); spot('and around it is black', P, 0, (76, 264), (0, 0, 0)); spot('a soft black shadow does not glow', P, 0, (282, 310), (0, 0, 0))
    expect('  the filled-in field can be read', brightest(P[0], (74, 462, 298, 488)) > 600); expect('  marked words can be read', brightest(P[0], (74, 404, 198, 424)) - min(levels(P[0], (74, 404, 198, 424))) > 250)
    spot('scan: paper is black', P, 1, (30, 30), (5, 7, 11)); spot('scan: letters are bright', P, 1, (300, 76), (235, 235, 235), 25)
    spot('the dark page stays as it was', P, 2, (300, 400), (13, 13, 26)); expect('  sideways: black, and still sideways', P[3].size == (792, 612) and near(P[3].getpixel((20, 20)), (0, 0, 0)))
    expect('  badly closed: black to all four corners', all(near(P[4].getpixel(c), (0, 0, 0)) for c in ((3, 3), (608, 3), (3, 788), (608, 788))) and brightest(P[4], (0, 380, 612, 792)) + brightest(P[4], (0, 0, 612, 792)) > 700)
g.wait_for_function("[...document.querySelectorAll('#pages figure')][0].done", timeout=20000)
px = g.evaluate("()=>{const c=document.querySelector('#pages canvas'),k=c.width/612,x=c.getContext('2d');return [[30,30],[140,165],[140,205]].map(p=>[...x.getImageData(p[0]*k,p[1]*k,1,1).data].slice(0,3))}")
expect('what is shown is the dark copy too', near(px[0], (0, 0, 0)) and near(px[1], SKY) and near(px[2], RED), px); expect('and a screen reader finds the words', 'Plain words stay words' in g.locator('#pages figure').first.text_content())
if shots: g.locator('#pages figure').first.scroll_into_view_if_needed(); g.screenshot(path=os.path.join(shots, 'dark-pdf-reading.png'))
def change(sel): g.locator(sel).check(force=True);  g.wait_for_timeout(50); g.wait_for_function("!document.querySelector('#save').disabled", timeout=40000); return drawn(save(g)[0])
for who, P in change('[name=tone][value="0.13"]').items(): print(f'dark gray, {who}:'); spot('paper', P, 0, (30, 30), (33, 33, 33)); spot('photo', P, 0, (140, 165), SKY)
for who, P in change('[name=pics][value=dark]').items(): print(f'pictures too, {who}:'); spot('sky is turned', P, 0, (140, 165), tuple(255 - c for c in SKY))
take(g, locked('')); g.wait_for_function("(document.querySelector('#pages figure')||{}).done", timeout=20000); expect('protected: read, not saved, and it says so', 'protected' in g.text_content('#dpsay') and g.is_disabled('#save') and 'Protected words' in g.locator('#pages').text_content(), g.text_content('#dpsay'))
take(g, locked('secret')); expect('with a password: says so', 'needs a password' in g.text_content('#dpsay') and g.locator('#pages figure').count() == 0, g.text_content('#dpsay'))
bad = os.path.join(T, 'x.pdf'); open(bad, 'w').write('not a pdf'); take(g, bad); expect('not a PDF: says so', 'could not be opened' in g.text_content('#dpsay'), g.text_content('#dpsay'))
g.reload(); g.focus('#file'); expect('keyboard alone: the button can be reached and has a name', g.evaluate("document.activeElement.labels[0].textContent") == 'Open a PDF')
with g.expect_file_chooser() as c: g.keyboard.press('Enter')
c.value.set_files(f); g.wait_for_function("!document.querySelector('#save').disabled", timeout=40000); expect('  and opens a file', '6 pages' in g.text_content('#dpsay'))
long = pymupdf.open(); [long.new_page().insert_text((72, 80), f'Page {i + 1}') for i in range(300)]; long.save(os.path.join(T, 'long.pdf')); import time; t = time.time(); take(g, os.path.join(T, 'long.pdf')); t = time.time() - t; expect(f'300 pages in {t:.0f} seconds', t < 40 and '300 pages' in g.text_content('#dpsay'), g.text_content('#dpsay'))
def use(p):
    take(p, f); ok = '6 pages' in p.text_content('#dpsay') and p.is_enabled('#save')
    if not ok: print('  ', p.text_content('#dpsay'))
    return ok
everywhere(b, site, SLUG); without_signal(b, SLUG, use, first=use); done()
