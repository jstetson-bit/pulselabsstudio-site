#!/usr/bin/env python3
"""Draws the share cards (assets/share/*.jpg, 1200 x 630): the picture people see when somebody sends a link to one of our pages.
Our own scene art, the name and one line in PulseCAD, white. Needs Pillow, fonttools and brotli:  python3 tools/site/share_cards.py [card ...]
"""
import io, os, sys
from PIL import Image, ImageDraw, ImageFont
from fontTools.ttLib import TTFont

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
P = os.path.join(ROOT, 'assets', 'pulse'); OUT = os.path.join(ROOT, 'assets', 'share')
# card: (name, line, art, how the art is laid: scene = 1920 wide scene, side = a picture on the right)
CARDS = {
    'pulse': ('Pulse Labs Studio', 'Apps that do the job themselves.', 'scene-launcher.webp', 'scene'),
    'pls-pdf': ('PLS PDF', 'Scan, edit, fill out and sign.', 'scene-pdf.webp', 'scene'),
    'pls-fill-sign': ('PLS Fill & Sign', 'Fill out a form. Sign it. Send it.', 'scene-fill.webp', 'scene'),
    'pls-radar': ('PLS Radar', 'Live radar and the whole forecast. No ads.', 'scene-radar.webp', 'scene'),
    'keyboard-studio': ('Keyboard Studio', 'Build your own keyboard.', 'scene-keyboard.webp', 'scene'),
    'pls-clock-hud': ('PLS Clock HUD', 'Your phone is a clock.', 'scene-clock.webp', 'scene'),
    'pls-authenticator': ('PLS Authenticator', 'Codes and passwords that stay on your phone.', 'scene-vault.webp', 'scene'),
    'pulse-meds': ('Pulse Meds', 'Pill reminders. No account, no ads.', 'scene-meds.webp', 'scene'),
    'plsmark': ('PlsMark', 'Capture your screen and mark it up.', 'scene-mark.webp', 'scene'),
    'pulse-dark': ('Pulse Darkmode', 'Dark mode for every website.', 'scene-moon.webp', 'scene'),
    'pulse-focus': ('Pulse Focus', 'Block the sites that eat your day.', 'scene-focus.webp', 'scene'),
    'pls-file-explorer': ('PLS File Explorer', 'Find it, open it, clean it up.', 'scene-explorer.webp', 'scene'),
    'pulse-qr': ('Pulse QR', 'See where a code goes before it opens.', 'art-qr.webp', 'side'),
    'pls-notify': ('PLS Notify', 'Your own computers can ring your phone.', 'scene-notify.webp', 'scene'),
    'pls-launcher': ('PLS Launcher', 'Every Pulse app, one tap away.', 'scene-launcher.webp', 'scene'),
    'pulse-sound': ('Pulse Sound', 'Play it. Record it.', 'scene-sound.webp', 'scene'),
    'pls-zip': ('PLS Zip', 'Opens zip, 7z, RAR and tar.', 'scene-zip.webp', 'scene'),
    'pulse-128': ('Pulse 128', 'What’s inside your phone and PC.', 'scene-128.webp', 'scene'),
    'pulse-cad': ('Pulse CAD', 'Open, repair and paint 3D models.', 'scene-cad.webp', 'scene'),
    'pulse-faceplate': ('Pulse Faceplate', 'A home screen for your car stereo.', 'card-faceplate.webp', 'side'),
    'tool-crosswind': ('Crosswind calculator', 'How much of the wind hits your trailer.', 'scene-radar.webp', 'scene'),
    'tool-recap': ('70-hour recap', 'What’s left today, what comes back at midnight.', 'scene-clock.webp', 'scene'),
    'tool-detention': ('Detention invoice', 'What they owe you for the wait.', 'scene-fill.webp', 'scene'),
    'tool-medicine': ('Medicine schedule', 'One sheet for the week, with boxes to tick.', 'scene-meds.webp', 'scene'),
    'tool-dark-pdf': ('Dark PDF', 'Read it dark. Save it dark.', 'scene-pdf.webp', 'scene'),
    'tool-load': ('Is this load worth it?', 'What’s left after fuel, costs and empty miles.', 'scene-fill.webp', 'scene'),
    'tool-tandems': ('Slide the tandems', 'Which way, and how many holes.', 'scene-pdf.webp', 'scene'),
    'tool-eta': ('Truck ETA', 'The breaks and the nights counted in.', 'scene-clock.webp', 'scene'),
    'tool-cost-mile': ('Cost per mile', 'What a loaded mile has to bring.', 'scene-pdf.webp', 'scene'),
    'tool-surcharge': ('Fuel surcharge', 'Cents a mile, dollars for the load.', 'scene-fill.webp', 'scene'),
    'tool-per-diem': ('Per diem for truckers', 'Your days away, at the IRS rate.', 'scene-pdf.webp', 'scene'),
    'eod': ('Editor of Doom', 'Build Doom maps in your browser.', '../icons/eod.webp', 'icon'),
    '1992': ('1992', 'A jet shooter in your browser.', '../icons/1992.webp', 'icon'),
}


SHIFT = {'keyboard-studio': 150, 'pls-authenticator': 130, 'pulse-dark': 110, 'pls-file-explorer': 90, 'pls-notify': 60, 'pulse-sound': 40}   # art moved right, clear of the words


def font(cut, size):
    t = TTFont(os.path.join(P, f'PulseCAD-{cut}.woff2')); t.flavor = None; b = io.BytesIO(); t.save(b); b.seek(0)
    return ImageFont.truetype(b, size)


def wrap(d, text, f, width):
    lines, cur = [], ''
    for w in text.split():
        t = (cur + ' ' + w).strip()
        if cur and d.textlength(t, font=f) > width: lines.append(cur); cur = w
        else: cur = t
    return lines + [cur]


def fade(im, start, end):   # darkens the left side so the words can be read on any art
    w, h = im.size; m = Image.new('L', (w, 1))
    for x in range(w): m.putpixel((x, 0), 255 if x <= start else 0 if x >= end else int(255 * (end - x) / (end - start)))
    im.paste(Image.new('RGB', im.size, (0, 0, 0)), (0, 0), m.resize(im.size)); return im


def card(key):
    name, line, art, how = CARDS[key]; W, H = 1200, 630
    src = Image.open(os.path.normpath(os.path.join(P, art)))
    if how == 'scene':
        im = src.convert('RGB'); s = H / im.height; im = im.resize((round(im.width * s), H), Image.LANCZOS); im = im.crop((im.width - W, 0, im.width, H)); sh = SHIFT.get(key, 0)
        if sh: base = Image.new('RGB', (W, H), (0, 0, 0)); base.paste(im.crop((0, 0, W - sh, H)), (sh, 0)); im = base
        im = fade(im, 80 + sh, 430 + sh)
    else:
        im = Image.open(os.path.join(P, 'scene-empty.webp')).convert('RGB'); s = H / im.height; im = im.resize((round(im.width * s), H), Image.LANCZOS); im = im.crop((im.width - W, 0, im.width, H))
        if how == 'side':
            a = src.convert('RGB'); k = max(620 / a.width, H / a.height); a = a.resize((round(a.width * k), round(a.height * k)), Image.LANCZOS); a = a.crop(((a.width - 620) // 2, (a.height - H) // 2, (a.width - 620) // 2 + 620, (a.height - H) // 2 + H))
            m = Image.new('L', (620, 1)); [m.putpixel((x, 0), min(255, int(x * 255 / 140))) for x in range(620)]; im.paste(a, (W - 620, 0), m.resize((620, H)))
        else:
            a = src.convert('RGBA').resize((400, 400), Image.LANCZOS); im.paste(a, (W - 500, 95), a)
    d = ImageDraw.Draw(im); left, room = 64, 470
    size = 84
    while True:
        f = font('Bold', size); lines = wrap(d, name, f, room)
        if len(lines) <= 2 and all(d.textlength(x, font=f) <= room for x in lines): break
        size -= 4
    g = font('Regular', 36); small = wrap(d, line, g, room - 20)
    h1, h2 = round(size * 1.08), 48; total = len(lines) * h1 + 22 + len(small) * h2; y = (H - total) // 2 - 10
    for x in lines: d.text((left, y), x, font=f, fill='white'); y += h1
    y += 22
    for x in small: d.text((left, y), x, font=g, fill='white'); y += h2
    d.text((left, H - 74), 'pulselabsstudio.com', font=font('Medium', 26), fill='white')
    os.makedirs(OUT, exist_ok=True); im.save(os.path.join(OUT, key + '.jpg'), quality=88, progressive=True); return key


def logo():
    im = Image.new('RGB', (512, 512), (0, 0, 0)); d = ImageDraw.Draw(im); s = 512 / 48
    d.line([(3 * s, 25 * s), (12 * s, 25 * s), (19 * s, 8 * s), (27 * s, 40 * s), (34 * s, 22 * s), (45 * s, 22 * s)], fill=(226, 20, 38), width=round(4 * s), joint='curve'); im.save(os.path.join(OUT, 'logo.png'))


if __name__ == '__main__':
    for k in (sys.argv[1:] or CARDS): card(k)
    logo(); print(len(sys.argv[1:] or CARDS), 'cards in', OUT)
