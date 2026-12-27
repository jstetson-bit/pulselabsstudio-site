# Changelog

## v0.18.43 (2026-12-27): PLS Clock HUD's page shows the version you get
- 43 new pictures, a clip and a film of 34 seconds, all from 2.20.1; before it they came from 2.16.6 to 2.17.15.
- Four features the page didn't have yet: Drive mode, Alarms you can count on, The Phantom look, One color for everything. It says 22 features now.

## v0.18.42 (2026-12-26): cost per mile, fuel surcharge and per diem
- **Cost per mile for owner-operators:** the bills of a month, fuel, tires, repairs, tolls and the empty miles in; what a mile costs, what a loaded one has to bring and which three costs weigh most out. Sliders for miles and fuel. One press takes the numbers over into "Is this load worth it?", in the part of the address that no server sees. It starts with the industry's averages for 2025, named and linked.
- **Fuel surcharge:** by miles a gallon or by a step table, for a step that counts when it is full or once it is begun; the table prints on one page. The base price box starts empty, because it comes from the contract.
- **Per diem for truck drivers:** full and partial days, days outside the continental United States and what the company paid already in; the deduction out, and who may take it. $80 and $86 a day are read from IRS Notice 2026-60 and the two before it, good for October 1, 2024 to September 30, 2027; after that the page says that its rates have ended.
- These three remember the last numbers in the browser (`free-tools/numbers.js`, `keeps: yes` in the text file); "Start over" forgets them. Their tests need `pypdf` as well.

## v0.18.41 (2026-12-26): one sentence on Pulse Darkmode's page
- The line under the pictures says what they are: version 1.3.19 on websites made up for it. It still named the computer the older pictures came from.

## v0.18.40 (2026-12-26): Pulse Darkmode's page shows the version you get
- Its 56 pictures were from 1.0.27, five weeks and an old name ago. 46 new ones from 1.3.19: a store, a magazine, an inbox and a notes site, each a made-up site of our own with pictures we made ourselves, before and after, with the real popup over the real page.
- The divider at the top moves between the new store pages. "Tune a site's brightness" shows the page and the sliders together.
- The recording from November is off the page until there is a new one.

## v0.18.39 (2026-12-26): three more free tools for drivers
- **Is this load worth it?** What it pays, loaded and empty miles, fuel and costs in; what is left in all, a mile and a day out, and what to ask for. It starts with the national diesel average of December 21, 2026 and the industry's own numbers for 2025, both named and linked. PLS Fill & Sign's page leads to it.
- **How many holes to slide the tandems:** the weights of the scale ticket in; which way, how many holes, what drives and tandems weigh after it, hole by hole, and when no hole helps. PLS PDF's page leads to it.
- **Truck ETA with hours of service:** miles, speed and the hours left on the clocks in; the arrival with the 30-minute break, the 14 hours and the 10 hours off counted in, the whole plan, another time zone and an appointment. PLS Clock HUD's page leads to it.

## v0.18.38 (2026-12-26): free tool, a dark PDF
- **Dark PDF:** open a PDF, read it light on black and save it that way. Words stay words, pictures keep their colors, scans turn dark, pages that are dark already stay as they are; notes and filled-in fields become part of the page, links keep working. PLS PDF's page leads to it.
- It uses pdf.js 6.5.438 (Apache 2.0) and pdf-lib 1.17.1 (MIT), kept in `free-tools/dark-pdf/parts/` with their licenses and loaded only when a file is opened. `.mjs` files are named `.js` there.

## v0.18.37 (2026-12-26): free tool, a medicine schedule to print
- **Medicine schedule to print:** names, amounts and notes as the label says them, times and days; one letter-size sheet for the week, sorted by the time of day, with big letters and a box for every dose. Days without a dose get a dash. It can also be printed empty. No advice, no list of medicines, nothing kept. Pulse Meds' page leads to it.

## v0.18.36 (2026-12-26): free tool, detention time and its invoice
- **Detention time calculator and invoice:** arrived, left, free hours, price, how it's counted and the most it can be; what they owe, and an invoice with load number, names and times as a PDF made in the browser, or printed. PLS Fill & Sign's page leads to it.
- Dates and times get the whole width on a phone.

## v0.18.35 (2026-12-26): free tool, the 70-hour recap
- **70-hour recap calculator:** the hours of the last days in, what is left today out, and what comes back at each of the next seven midnights; 70 in 8 days or 60 in 7, a finished 34-hour restart, and when the next one is done. The rules are read from 49 CFR 395.2 and 395.3 and linked. It keeps no log.

## v0.18.34 (2026-12-26): free tools, the first one is a crosswind calculator
- **New: /free-tools/**, small jobs people search for, done in the browser: nothing uploaded, no sign-up, nobody counted. They keep working without a signal. In the foot of every page, in the site search and on the page of the app they belong to.
- **Crosswind calculator for trucks and trailers:** wind, gusts, where from, your direction, trailer and cargo. How many mph hit which side, drawn from above, and what two bridges, two states and the Weather Service publish for that wind, each with its link. PLS Radar's page and the How-to about empty trailers lead to it.
- `tools/site/freetools.py` makes the pages out of a text file and a form for each tool; `tests/freetools_page.py` is what every tool has to pass.

## v0.18.33 (2026-12-25): Keyboard Studio 1.26.0 on its page
- Eighteen new pictures of 1.26.0, the version on Google Play today, on a phone, a tablet and an open foldable, in the black and red look. New subjects: KeyBasher, the split keyboard and the 108 keys in the gallery, the editor on a phone and a tablet.
- What needs Pro says so under its picture. The 26-second recording is still from 1.24.281.

## v0.18.32 (2026-12-25): PlsMark 0.11.15 on its page
- Ten new pictures of the Android app, 0.11.15, the version on Google Play today; two are new subjects: Cover, the solid black box for codes and numbers, and the tablet in the dark look. The shop, the order and the address are made up.
- The words name Cover, which is free. The Windows and Chrome pictures are unchanged.

## v0.18.31 (2026-12-25): PLS Fill & Sign 0.6.1 on its page
- Nine new pictures of 0.6.1, the version on Google Play today: the filled-in form, My info, the small bar, the signature, Saved, a tablet, an open foldable, and the two light looks. The form and the people on it are made up.
- New in the words: My info, words that sit on the line, initials on every page, and what the app no longer shows or keeps.
- The two How-to pages show the new pictures; their buttons were looked up in 0.6.1.

## v0.18.30 (2026-12-25): Pulse Darkmode's privacy page says what Pro really does
- A Pro key is checked about once a day, not once a week; the request holds the key, a random number for the browser and its kind; the key is also kept in the browser's own sync.
- What the extension keeps on your computer: a history of your changes, and which sites are dark on their own. From 1.3.19 on that list is kept under codes, not under names.

## v0.18.29 (2026-12-25): PLS PDF's privacy page and the scanner's camera
- From 0.48.0 on the scanner can use the camera itself, after Android asked. The page says when it is on, where the pictures stay, and what happens after a no.
  It is true for the versions before as well, so it can stand before the new one is out.

## v0.18.28 (2026-12-25): PLS Fill & Sign 0.4.1 is public
- **PLS Fill & Sign's page** says what is free (opening, filling in, signing) and what Pro does (saving and sending, $9.99 once), and that whoever had the app before keeps it free. Six new pictures from version 0.4.1. The price stands in the table.
- **Its privacy page** says how buying Pro works: Google Play handles the payment, we never see the details.
- **Two How-to pages:** "How to fill out a PDF that won't let you type in it" and "How to fill out a form on your phone and send it back, no printer". The price stands on both pages before the first step, and so do the free ways, from Google's own help pages.
- **Make a PDF small enough to email:** since PLS PDF 0.47.0, public today, scans made with the app shrink like any other PDF. The page said they kept their size.

## v0.18.27 (2026-12-25): pictures of what is public today
- **PLS PDF's page:** 49 new pictures from version 0.46.9, the five big ones too, with the version and the day under each. New subjects: the menu in the light look, the cleanup brush before and after.
- **PLS Authenticator's page:** 50 pictures from version 2.1.0 and the words for it. Setup asks for the top or the bottom row of the recovery key.
- **How to black out text in a PDF:** what 0.46.9 takes out that older versions left in the file, and what to do with a file made by an older one.
- Seven How-to pages show the new pictures. Each step and button name was compared with the public version.
- **Keyboard Studio's page:** KeyBasher's right name, 26 fonts, and which parts are Pro.
- `tools/site/page_pictures.py` writes a page's gallery from its `proofs.json`.

## v0.18.26 (2026-12-25): two answers, a PDF for email and a keyboard for a new phone
- Make a PDF small enough to email: on a phone, a Mac and a PC, with the sizes we measured and the free ways. It says that scans made with PLS PDF itself keep their size in version 0.46.8.
- Move your keyboard and its words to a new phone: what Gboard, SwiftKey and Samsung Keyboard bring along, and Keyboard Studio's one file, saved and brought back for free.

## v0.18.25 (2026-12-25): the cart tells the price as it is
- **Cart:** it said sales tax is added in the payment window. Our prices include it: what the cart shows is what you pay.
- **PLS Clock HUD's page:** ten one-tap looks, not nine; the speed limit sign needs data too; the status bar shows mobile data, not 5G or LTE; how alarms and reminders ring.
- With the store repairs below.

## Store repairs (2026-12-25): paid means key
- **Server:** when an order or its key could not be saved, the payment service was told "fine" and never asked again: paid, no key. Now it gets an error, sends its message again, and the second try finishes the order.
- **Server:** a refund approved at once takes the key back; money back on a part of the price doesn't. A refund the server could not look up is no longer lost.
- **Server:** a database hiccup no longer answers "no such key" to somebody who just bought one.
- **Cart:** one of each. Pressing "Add" again, for example after closing the payment window, made it two, at twice the price, for one key. The cart also says when you already have a product.
- **Account page after paying:** says the key is on its way and looks for up to four minutes, where it said "Nothing bought yet".
- The key email names the right product and says how to unlock that one.
- Needs the store's "setup" job once after the merge (migration 006, then the functions).

## v0.18.24 (2026-12-25): four answers for truck drivers
- Scan a bill of lading and send it as a PDF. Sign a rate confirmation on your phone. Both with PLS PDF, where scanning and signing are free, and both with ways that need no app of ours.
- Is it too windy to pull an empty trailer? No number of our own: the National Weather Service's three wind alerts, what Wyoming, Montana and the Mackinac Bridge do, each linked, and how to check a route.
- An old phone as a dash clock with speed, and what the federal rule 49 CFR 393.60 says about devices on the windshield of a truck. Speed is part of PLS Clock HUD Pro, and the page says so.

## v0.18.23 (2026-12-25): what PLS PDF 0.46.8 does
- PLS PDF 0.46.8 is on Google Play since 3:20 AM CT. The black-out answer: from that version on a drawn signature or barcode under a box is removed by itself; older versions only covered it; a soft color blend is still only covered.
- The scanning answer: Chinese, Japanese, Korean and Hindi, and the cleanup brush. The app's own page names the languages too.
- The black-out answer also says what 0.46.8 does not do yet: PDFs from office programs and browsers can repeat words in a hidden copy for screen readers. It says how to be safe until the next version, which takes that copy out.

## v0.18.22 (2026-12-25): four sentences put right
- PLS Authenticator's privacy page said backups happen only when you export one yourself. Since 1.8.0 the app can also save them by itself, if you turn that on, in the folder you picked; the page says so now, and what a cloud app may do with that folder.
- PLS Clock HUD's privacy page: the town's name on a LIVE card comes from the phone's own place name service (on most phones, Google's), and gets the same position the forecast gets. Both addresses of the page say it.
- Pulse Meds: every kind of schedule is free. The page said weekly and other patterns cost the unlock; they never did in the version on Google Play. The two November pictures that showed an unlock there are off the page.
- How-to "Circle or point to something on a screenshot": why a blurred code or number is not hidden, and a highlighter neither.

## v0.18.21 (2026-12-25): the answers are on the home page
- Until now the home page named the How-to pages only in its foot. Under the apps it now shows one answer per app, six at the most, and the way to all of them. `tools/site/howto.py` writes it, so a new answer finds its way there by itself; its `--check` keeps it.
- Looked at in Chrome at 1400 and 390 wide.

## v0.18.20 (2026-12-25): which of our pages brings people to Google Play?
- Every link to Google Play now carries the name of the page it stands on: on the apps' pages, the How-to pages, and the buttons the products and downloads pages make while they load. The Play Console counts visits by that name (Grow users > Store presence > Store listings, traffic source "Ads and referrals", UTM source "pulselabsstudio", UTM campaign = the page).
- It says which page, never who. The privacy policy says so, under "This website".
- Google's help doesn't show how such a link has to look, so it carries the name both ways, plain and inside "referrer". Not proven until the Play Console shows it. Pages with few visits are lumped together there as "Other".
- New: `tools/site/storelinks.py` (writes the names; `--check` finds a link without one), test `tests/test_storelinks.py`. The address in a page's data for search engines stays plain.

## v0.18.19 (2026-12-25): "How to" on every app page
- Pulse QR and Pulse Faceplate still have the short foot, and it had no link to the How-to pages. `tools/site/howto.py` puts it there now, and its `--check` keeps it there.
- Looked at for the question "which of our own pages link to the How-to pages?": every app page that has answers shows them in a "How to" block and each answer links back to its app; every other app page has "How to" at its foot.

## v0.18.18 (2026-12-25): Keyboard Studio 1.25.0, and "Can a keyboard see what you type?"
- 1.25.0 is public on Google Play since 1:23 AM CT, so the page may say what it does.
- Keyboard Studio's page: "Save everything" with a real screen, and the space bar that moves the cursor. 22 features, 12 captures.
- Its privacy policy now names everything the keyboard learns. Until today it spoke of words only; it also remembers email addresses, phone numbers, street and web addresses you type, to offer them again, and has for a long time. New since 1.25.0: card, social security and account numbers never, nothing in private browser tabs, number and date boxes.
- A tenth How-to page: "Can a keyboard app see what you type? How to check yours", with Android's own warning explained. By the RT0 seat; the paragraph about our keyboard brought up to 1.25.0.

## v0.18.17 (2026-12-25): Keyboard Studio's page says what the app asks for
- The page said "The only permission at install is vibration." Not true: the app also declares the microphone and screen capture. It now says when each is asked for, the way the privacy page already does. Read in the app's own code: the microphone on the first use of voice typing, screen capture by Android's own question.

## v0.18.16 (2026-12-25): the How-to pages really are on the website
- **They never were.** Every address under /how-to/ answered "That page isn't here" since the first one went in on December 24, while the site map sent search engines there. Seen on December 25, 1:16 AM CT. The recipe that picks the public folders (`tools/site/assemble.sh`) only took folders with a `proofs.json` or a `privacy.html`, and how-to/ has neither. Now every folder the site map names ships too.
- **New check, `tools/site/served.py`:** runs the real recipe on a hollow copy of the site and says which address of the site map, and which link or picture in a page, would lead nowhere, and whether anything internal would be public. `--live` asks the website for every address in the site map. With the old recipe it names 10 of 38 addresses; now 0, and 2,616 links lead somewhere. Its own test: `tests/test_served.py`, 7 of 7.
- The server's README no longer asks to change two recipes together: GitHub's own copy only forwards here.

## v0.18.14 (2026-12-25): PLS Radar has its own page, and two answers
- PLS Radar is live on Google Play, but its address here only forwarded to the products page. Now a real page like the other apps have: features, specs, nine real screens, support, share card, in the site map. The home page, the products page and the site search lead to it; its button goes to Google Play.
- Two How-to pages: "Why does the radar show rain when it isn't raining?" and "What do the colors on a weather radar mean?" Facts from the National Weather Service and NOAA, read on December 24, linked where they stand.
- Every step and button name was checked in the code of 0.8.1, the version people get today. The pictures are real screens of 0.8.0 with live weather data; the parts shown did not change in 0.8.1. It was a dry day, so no picture shows a storm.
- Not on the page: Drive mode, because it becomes part of Pro for new people with the next version.
- Looked at in Chrome at 1400 and 390 wide; the wide pages in dark, black and white, and one answer in white and blue.

## v0.18.13 (2026-12-25): PlsMark's page shows the Android app
- The page sold an Android app and showed not one picture of it. Now: four parts with real screens (snip any app, point and hide, steps and copy text, tablet) and a gallery group "On your phone and tablet" with eight.
- All from the released 0.11.13 on test devices with Android 15; the shop and the names are made up. What needs PlsMark Pro says so beside the picture.
- Looked at in Chrome at 1400 and 390 wide, dark and light: no broken picture, nothing hangs over the edge.
- **Still old:** the five Windows pictures are of 2.10.0, and two of them are the same file ("Box drawn around the chart" and "The three choices"). New ones need the Windows program on a farm machine.

## v0.18.12 (2026-12-24): two How-to pages for PlsMark
- "How to take a screenshot of a whole web page in Chrome" and "How to circle or point to something on a screenshot on Android". Every step shown is free in the versions people get today (PlsMark 0.11.13 for Android, 0.1.1 for Chrome).
- The two phone pictures are real screens of 0.11.13. The three Chrome pictures are cut from the store pictures of 0.1.1; Chrome's button names were read by hand in that version's code, because the button check only knows the Android app.
- The ways without our app: Google Photos from Google's help page, Chrome's own command from Chrome's developer page and guides, read on December 24.
- The overview says "checked step by step" in place of "tried on real devices": the steps are read in the released code and tapped on virtual phones, and each page says which.

## v0.18.11 (2026-12-24): the black-out page says what a box can miss
- PLS PDF up to 0.46.7 only covers a signature, a logo or a barcode that is made of lines; words and photos are taken out. Found by the Gundam seat in the code tonight, repaired in 0.46.8 (in test). Until that is public the page tells people to tap "Flatten those pages" for such a page, and to do old ones again from the original.
- The check at the end of the page says that searching and copying can't find a drawing, whatever tool made the box.
- **When 0.46.8 is public:** change "Up to version 0.46.7 ... The next version does it by itself" to "From version 0.46.8 on".

## v0.18.10 (2026-12-24): do the How-to pages still name the right buttons?
- **New check, `tools/site/howto_buttons.py`:** takes every "quoted button" of a page and looks for it in the code of the version Google Play gives people today. A button that got a new name is reported with its line and the closest new name. When a release tag doesn't hold the app's code it says "can't tell" and does not pass.
- Today: 5 pages, 34 names, all there. Against PLS PDF 0.46.4 it finds the one that changed since ("Add another page" became "Add page"). Its own test: `tests/test_howto_buttons.py`, 6 of 6.
- "Turn a photo of paper into a PDF you can search" no longer sends people to the setting for Chinese, Japanese, Korean and Hindi. Read in the app's code: on Android 15 those words don't reach the file. The fix is built (farm pull request 975) and waits for its phone test; the line comes back with the version that has it.

## v0.18.9 (2026-12-24): two privacy pages say what the apps do today
- **Pulse Gallery:** the page still described the plan of December 18 (cloud folders, "internet only for cloud folders"). Version 0.16.0, the one Google is looking at, has no cloud folders; it finds pictures by what is in them, groups people and reads places, all on the phone. The page says what is worked out, where it stays, how to erase it, what each permission is for, and that the locked folder goes with the app.
- **Pulse 128:** the page said "no internet permission". Since 0.15 the app has it for one thing, PC link: your own PC's readings on your phone, over your home Wi-Fi, after a 6-digit code, read-only. The page says so, with the permission named.
- Both checked against the permissions in the apps' own code (Pulse Gallery 0.16.0, Pulse 128 for Android 0.23.1). From pull requests 154 and 143, which had never gone in.

## v0.18.8 (2026-12-24): two How-to pages for PLS PDF
- "How to sign a PDF on an Android phone for free" and "How to turn a photo of paper into a PDF you can search". Both ways are free in PLS PDF 0.46.7; every button name was read in that version's code. What costs money (words added to a PDF you already have) is named with its price.
- The ways without our app come from Google's and Apple's own help pages, read on December 24: Files by Google, the Drive scanner, Google Docs, Preview. What could not be confirmed there is not on the pages.
- The pictures are the real ones of 0.46.4 that the PLS PDF page shows already. Looked at in Chrome at 1400 and 390 wide, in all three looks; nothing hangs over the edge.

## v0.18.7 (2026-12-24): two How-to pages for PLS Authenticator
- "How to move Google Authenticator to a new phone" and "Lost your phone with the authenticator app? How to get back in". Google's own free way comes first; the menu names are from Google's help pages, read on December 24.
- The pictures are the real ones of 2.0.0 from December 22. Looked at in a browser at 1400 and 390 wide, dark look only; nothing hangs over the edge on a phone.

## v0.18.6 (2026-12-24): How to, straight answers to what people really ask
- **New part of the site, `/how-to/`:** one page for each real question people type into a search box that one of our apps answers. The answer first, then the steps with real pictures from our test devices, the way without our app
  and without paying, and how to check that it worked. One plain link to the app at the end.
- **The first page:** "How to black out text in a PDF so nobody can get it back" (`/how-to/black-out-text-in-a-pdf/`), on a phone with PLS PDF, on a Mac with Preview, on a PC with LibreOffice, on any phone with two screenshots, on paper.
- **A page is one text file** in `tools/site/howto/`; `tools/site/howto.py` makes the page, the list, the link on the app's own page, the line in the site search and the link at every page's foot, then `tools/site/found.py` puts it into the site
  map. `--check` refuses a page without a real picture, without a way that doesn't need us, with a dead link or with more than 900 words.
- Looked at in Chrome at 1400, 900 and 390 wide and in all three looks; nothing hangs over the edge, no errors.

## v0.18.5 (2026-12-24): the Fill & Sign page says what the app does today
- The page still spoke of plans from November: taking a picture of a paper form, boxes that fill in place, a stored name and address, "it's in development". The app on Google Play has none of these.
  It now names what is really in it: open any PDF form, type, date, check and X, zoom, signature and initials, Move and Resize, save as a new file and send.
- The description for search engines (written this evening from that page) and the product card said the same; both are right now.
- Checked against the app's own code and its store text. The other live apps' pages show pictures from the app beside every feature; no such claim was found there.

## v0.18.4 — 2026-12-24 — the site can be found
- **Every public page says what it is:** a name with the words people type into a search box, a description of its own, one true address. Terms and Refund carried the privacy page's description until now.
- **Share cards:** send somebody a link to a page and they see our art, the product's name and one line in PulseCAD (`assets/share/`, 21 cards, drawn by `tools/site/share_cards.py`).
- **`sitemap.xml` and `robots.txt`:** 27 pages for search engines; the account, the bag and the sealed downloads stay out. They were written on December 18 (pull request 151) and never went live.
- **For search engines:** the ten products people can install say where (Google Play, Chrome Web Store), for which system, and that installing is free.
- All of it comes from one table in `tools/site/found.py`; `--check` names a page that is missing. Nothing on a page looks different: 26 pages compared before and after, the same picture on each.

## v0.18.3 — 2026-12-24 — PLS PDF finds the corners itself
- The PLS PDF page says again that Scan finds the page's corners by itself, now that it does (0.46.6): right on 221 of 249 photos it had never seen, wrong on none, no guess on 28, where you place them. Since this morning the page had said you place
  them yourself (owner, 9:05 AM CT). Goes live the moment Google Play shows 0.46.6, not before.

## v0.18.2 — 2026-12-24 — no round corners left
- House rule HR-PILL ("nothing should be rounded anymore"): the account, cart, store listing, tester downloads, share, Pulse QR and Pulse Faceplate pages still had round corners, round
  buttons and pills. Every corner is cut at 45 degrees now and the border follows the cut (`corner-shape: bevel`; a browser that doesn't know it yet shows small round corners).
- The two music windows on the tester page had no line on their cut corners; they have one now.
- `sop.html` asks search engines to stay away: it is about how we work, and nothing on the site links to it.

## v0.18.1 — 2026-12-24 — Add to Chrome is a button
- On the products page the three Chrome extensions had a small underlined link where the Android apps have a red button. "Add to Chrome" is the same button now, and all store buttons share one weight.
- Checked on the products page at PC, open Fold and phone size.

## v0.18.0 — 2026-12-24 — PulseCAD everywhere, and a Chrome Extensions button you can see working
- Owner, 12:02 PM CT: "and all of this ttf font needs to be Pulse CAD". Headings, menu, buttons, text and the PULSE logo are in PulseCAD v0.004 (Regular, Medium, Bold, Black), on the
  store pages and on the account, cart, support, legal, tester and forwarding pages. `assets/pulse/pulsecad.css` holds it for pages that do not load `site.css`.
- License keys and checksums keep their fixed-width letters, so a 0 and an O can't be mixed up. The games (1992, Desert Drift) and Editor of Doom keep their own art letters.
- PulseCAD has no copyright sign yet: the footer says "Copyright 2026".
- Owner, 12:01 PM CT: "clicing chrome extensionsis just changing colors..". On an open Fold the first two apps under All software were the same two as under Chrome Extensions, so a click only
  recolored the button. Now the apps you can get today lead the list, phone and Chrome mixed; the line above the list says what you picked ("3 Chrome extensions") in large letters; and the
  list moves in on every pick.
- The 1992 page has the site's look now (its eye was still the old half circle). Headers fit on a 360 pixel phone.
- Checked: 80 pages at six sizes from a small phone to a PC, the header every 20 pixels from 340 to 1700 on five pages, every text's font. Not seen on a real Fold.

## v0.17.3 — 2026-12-24 — true words about messages, backup and scanning
- Owner, 9:05 AM CT: "Put the corrected Clock HUD privacy page on the website" / "say you set the scan corners yourself until the new corner finder is out" / website 161, 168 and 171.
- **PLS Clock HUD's privacy pages** said notification content is never stored. The app keeps the newest messages (up to 12 per account) on the phone for its mail and messages card, and
  Android's own backup can copy them in versions up to 2.18.22. Both pages say so now (171). **PLS Radar's** page got the Android backup part it was missing. New effective date on all three.
- **PLS PDF:** the scan text says you drag the four corners yourself. It goes back to "finds the corners" with 0.46.6. The list of its pictures is complete (161).
- **Pulse 128:** two Windows pictures from 0.46.0, with a made-up PC name (168).

## v0.17.2 — 2026-12-23 — every thin letter the same weight
- In the Thin cut of Pulse Armor the k, a, r, J, Q and 1 were a third heavier than the letters beside them (Clock, Darkmode, Keyboard, Labs). Redrawn to match, in the site's copy of the font.

## v0.17.1 — 2026-12-23 — thinner letters
- Owner, 10:31 PM CT, looking at v0.17.0: "def thinner fonts".
- Headings and product names use the Thin cut of our own Pulse Armor. The menu, buttons, links and small headings went from bold to regular. Only the PULSE logo stays heavy.
- The Thin cut's dash was as heavy and as wide as the bold one; the site's copy has a short, thin dash. Curly quotes are in it too.
- Checked: 20 pages at six sizes, the header at every width, the three looks, and every control. Not seen on a real Fold.

## v0.17.0 — 2026-12-23 — the ASUS layout is back, with the new art on it
- Owner, 9:53 and 9:54 PM CT: "what happened to my asus style?" / "i want the asus style, but the pulse visual language" / "the art of the new is good, just not the layout".
- **Home** is the two-column wall of big product tiles again, exactly as it was before v0.15.0. The slideshow, the icon row and the mixed card sizes are gone. Each tile holds its
  product's steel piece. PLS Radar and Pulse QR have a tile too, and every tile says truly where to get it.
- **Product pages** open with the picture on the left and the words, the three points and the button on the right again. The bands, column widths, letter sizes and spacing are the original ones.
- **The rule from here on:** `assets/asus/studio.css` owns every size, grid and position. `assets/pulse/site.css` only dresses it: color, steel edges, cut corners, lettering, the eye.
- Takes in pull request 163 (privacy pages that match the apps, dead links, new pictures for PLS PDF and PLS Authenticator).
- Checked: 20 pages at six sizes from a folded Fold to a PC, the header every 20 pixels from 340 to 1680, 333 inside links, all three looks. Not seen on a real Fold.

## v0.16.1 — 2026-12-23 — new pictures, true privacy pages, no dead links
- **PLS Authenticator** has 45 pictures from 2.0.0; **PLS PDF** has 23 pictures and its clip from 0.46.4 (pull requests 158 and 161).
- **Privacy pages match what the apps do** (159 and 160). Both had rewritten the PLS Clock HUD, PLS PDF and PLS Radar pages; each is one text now, checked
  in the code. PLS Radar names every address it talks to, Drive mode, the alert checks while it is closed, and what a problem report holds.
- **Dead links:** forwarding pages for `/plsmark/` and `/pls-radar/`, the addresses Google Play shows, and nine product links that went nowhere (159).
- **A small update list** (`vault/latest.json`) beside the full one, so "Check for updates" no longer needs 8 MB (157).

## v0.16.1 — 2026-12-23 — first fixes after going live
- **Products:** an app with a Google Play or Chrome button no longer says "Coming soon" under it, and no card says it twice. It only showed on the live site,
  where the price list loads; the check now runs the page with a price list.
- **Home:** the old headline leaves at once when the show moves on, so two headlines never sit on top of each other. The steel still cross-fades.
- **Header:** nothing hangs over the edge at 860 to 960 or around 1300 pixels wide (found by Gundam). Checked every 20 pixels from 340 to 1680.
- The last half circles are gone from the pages' code; the button was already drawn as the eye.

## v0.16.0 — 2026-12-23 — every product page in Pulse's own language
- **All 16 product pages, Products, Games and Support** wear the look of the new home page: one layer (`assets/pulse/site.css`, `look.js`) on top of
  the pages as they were. Each product stands on the stage as its own steel piece from the approved set (art/icons-v3-insides): the vault, the moon,
  the 128 chip, the zipper, the clock, the wire cube. Keyboard Studio has its Mecha keys, PLS Notify its map, and File Explorer the steel folder with
  its file kinds coming out of it. The heartbeat runs along the floor and lights the piece when it hits.
- **PLS File Explorer shows File Explorer 0.18.0** for Windows, nine new screens in place of 0.9.0 (owner, 9:44 AM CT: "expolorer doesnt even LOOK
  like this"). Shot on the farm; also on PLS Zip's page (this takes in pull request 156).
- **Where to get it is true again.** PLS PDF, PLS Authenticator, Pulse Meds, PLS Fill & Sign and PlsMark have their Google Play button; they said
  "Coming soon" or "In development". Same on Products, which also gets PLS Radar. `store-links.json` has the Play link of all eight live apps.
- **The names the stores use:** PlsMark (was PulseMark here), Pulse Sound (was PLS Sound), PLS Clock HUD, Pulse CAD.
- The eye shows an eye, half black and half white, and goes through the three looks; the choice stays from page to page, home page included.
- Checked: 20 pages at six sizes from a folded Fold to a PC, 333 links inside the site, none broken; eye, search, picture viewer, filters and phone
  menu work. Not seen on a real Fold.
- Not touched: Pulse QR's page (new this morning, in its own style), downloads, account, bag, the policies.
- Still old on the other product pages: most of the screenshots (the farm keeps a list, oldest first).

## v0.15.0 — 2026-12-23 — the home page in Pulse's own language
- **New home page.** Steel product art under red light, a heartbeat line that lights each product when it hits, a character-select row of icons
  (1P cursor), cut-corner plates (HR-PILL), our own Pulse Armor font, and three looks on the eye: black and red, white and blue (with the real
  Mecha Ice keys), black and white. The moon, the vault, the QR tile and the alert map are the owner's approved art; the other banners are built
  from the approved steel set (art/icons-v3-insides).
- **Every app that's live on Google Play has its button.** The old page said "Coming soon" on PLS PDF, PLS Authenticator and Pulse Meds, "In
  development" on PLS Fill & Sign, and didn't show PLS Radar at all. All five are live.
- **Current screens** from the store kits in place of old builds (File Explorer's picture was build 8 of 2026-11-21).
- Pulse Darkmode: drag the moon across a page to see it bright and dark. File Explorer: a real clip of the F-14 turning.
- Light: 1.5 MB with every picture, no libraries; the animation stops off screen, in a hidden tab and for people who ask for less motion.
- The tester login box, account, bag, products, games and support links work as before.

## 2026-12-17 — Pulse QR
- New product page `/pulse-qr/` (six capabilities, free + Pro $9.99 once, the Pulse promise), `/pulse-qr/privacy.html` (the Play listing's privacy URL: only a single link leaves the phone, only on the user's tap) and `proofs.json`; card on Products. Owner kickoff 2026-12-16 "kick off Pulse QR"; free/Pro split owner 2026-12-17 10:33.

## v0.14.0 — 2026-12-13
- Pulse Dark is now **Pulse Darkmode** on every page (James's decision Dec 11, 17:06 ET); the address stays /pulse-dark/ so no link breaks; store-links keeps both names.
- The Buy button is live (PR #138 merged 2026-12-13, after Chrome published 1.3.3).

## v0.13.3 — 2026-12-10
- The product bar now sits flush under the site header whatever the header's height (it measured 65 px fixed; on
  James's Fold the header is taller, so page text showed scrolling through a gap). Jump-to scrolling uses the real height too.
- Each product's own icon art (assets/icons/<page>.webp) shows beside its name in the hero, and tall phone screenshots
  are capped at 560 px instead of filling the screen. PLS Authenticator's hero is now its codes screen, not the welcome
  screen with the old flat safe drawing. James: "Postlab's Vault doesn't have the right artwork on it."

## v0.13.2 — 2026-12-10
- Product pages load the page script as proofs.js?v=<date>, so a phone that kept the old copy (GitHub Pages lets
  browsers keep files 10 minutes, phones sometimes longer) gets the new layout at once. James saw the old cluttered
  page at 8:12 PM after the new one was live. Change the ?v= whenever assets/proofs.js changes.

## v0.13.1 — 2026-12-10
- **Gallery tab** on every product page: every picture and recording on one grid (two across on a phone), a "Show"
  picker to see one feature's pictures, tap any picture for full size. James: "Do we have a pictures and screenshots
  side as well? ... when you got to that main page, it just scrolled forever like it was on Angel Fire."
- **Overview is short now**: hero, prices, store link, three feature cards, then buttons to the Gallery and the Deep
  Dive (Pulse Dark's Overview went from about 4,100 to 1,700 pixels tall).

## v0.13.0 — 2026-12-10
- **Product pages laid out like ASUS's.** A product bar sticks under the header with the product's name, four tabs
  (Overview, Deep Dive, Tech Specs, Support) and its Buy or Get it button. Overview is the hero (big picture, name, what
  it runs on, the pitch, top features, price and Buy), the page's own blocks, then up to six big feature highlights.
  Deep Dive is the old proofs page (every feature with real screens, the demo). Tech Specs is a spec table from
  proofs.json "specs" plus what the page proves on its own. Support: report a problem, privacy, refunds, store buttons
  and questions (proofs.json "faq"). Tabs are addresses (#overview, #deep-dive, #specs, #support); old links still land.
  One file (assets/proofs.js), so all 16 product pages changed at once; each page's "i" manual explains the tabs.
- Pulse Dark gets full Tech Specs (browsers, speed, privacy, permissions, Pro terms) and seven questions.

## v0.12.0 — 2026-12-08
- **Result, same evening.** Installed on the New York droplet by droplet job at 7:24 PM ET; test address
  https://site.157-245-252-168.sslip.io (real certificate). First copy: 2,903 page files (606 MB) and 301 sealed files in
  2 minutes. File-by-file check run on the server twice (7:25 and 7:42 PM ET): every file comes back byte for byte through
  the test address (3,204, then 3,198 after the trim); against the live site on GitHub all but the sealed list were
  identical (it changes every few minutes; the second time the server also held one new build file GitHub's copy did not
  have yet); every server answer passed (front page, /products, folder redirect, our 404, internal files not served,
  compression, resume of the biggest file, http -> https). PLS Notify on the same box answered throughout. The copier
  used 9 of GitHub's 60 hourly unsigned calls in 20 minutes. Cost: $0. pulselabsstudio.com is still on GitHub until the
  GoDaddy A record is changed (rung to hq).
- Announced file types that differ from GitHub, harmless: `.js` as text/javascript (GitHub: application/javascript), `.py`
  under EOD/tools as text/x-python (GitHub: application/octet-stream).
- **The site can now run on our own server, beside GitHub** (owner, 6:57 PM ET: "move the site to the New York server in
  steps: build it there alongside GitHub on a test address, check every page and download, then tell me the one GoDaddy
  record to change. Keep GitHub as the backup."). Nothing about the live site changes with this version: GitHub still
  serves pulselabsstudio.com until the GoDaddy record is changed.
- New `tools/server/` (see its README): the copier that mirrors pages and sealed build files from GitHub every 2 minutes,
  the switch-watcher that turns pulselabsstudio.com on by itself when its record points at the server (and off again if
  it moves back), the Caddy pieces, the installer and the file-by-file checker. New `tools/site/assemble.sh`: the public
  file recipe as one script (same output as the deploy step in pages.yml: compared, 2,903 files, identical).
- No cost: existing New York droplet, free software (Caddy, already there for PLS Notify), free certificates.
- Tested here on Linux before it touched the server: the copier against the real GitHub (clone, listing of 301 sealed
  files, download, publish, retire, a no-change pass in 1 s, republish keeps file dates); the switch-watcher against
  every record situation (GitHub's four addresses, half-changed, ours only, www following, name servers silent, rolled
  back) with Caddy 2.11.9 validating each result; Caddy serving the copy locally (front page, /products without .html,
  folder redirect, our 404 page, internal files not served, compression, resume of a 271 MB file); the checker over all
  3,204 files.
- The checker found 10 links that are dead today on GitHub too: 9 privacy pages link to a product page that does not
  exist yet (ai-toolbox, pls-radar, pls-scale, pls-stream, pls-theme, pulse-64, pulse-audio-factory, pulse-messenger,
  ttf-factory) and pls-notify links to ../pls-scale/. Not changed here.

## v0.11.1 — 2026-12-08
- **Result (Snow White, 7:35 PM ET; tickets 20261209-000845 dry run, 20261209-003245 real).** Every app was already at
  its newest 3 (nothing older to take off). What had piled up was 7 sealed files the list never mentioned, 749 MB:
  removed. Downloads: 1,658 MB in 301 files -> 909 MB in 294. The published site is therefore about 1.5 GB (606 MB of
  pages, 518 MB of that the 1992 models): still over GitHub's 1 GB, so the trim helps but does not replace the move.
- The first ticket was written from the cloud without "ran_on" and "pid"; with two other tickets of the same kind it
  stopped Snow White's door from 6:11 to 6:27 PM CT until the fields were added (farm PR #650 makes the door immune).
- **Private downloads trimmed to the newest build plus the two before it** (owner, 6:57 PM ET: "trim it"; his 2026-11-24
  decision, never applied: the watcher still kept 8). Why now: the published site had grown to 2.2 GB, 1.66 GB of it
  sealed builds in 301 files; GitHub's hosting limit is 1 GB and deploys were timing out and failing.
- `tools/PlsSite.ps1`, `tools/Watch-Builds.ps1`: keep-per-door default 8 -> 3 (music sets still keep every song).
- `tools/Trim-Vault.ps1` (new; replaces the older script in PR #36): one run on the machine with the vault key. Older
  builds become history-only entries (changelog and farm Release link stay); Lab tools, icons, pictures and music are
  never touched; leftovers the list never mentions (failed uploads older than a day) are removed too. It saves the list
  first with one all-or-nothing write to GitHub (a clashing change makes it start over), reads it back, and only then
  removes files the saved list no longer points to. It never uses the watcher's folder. `-DryRun` shows only.
- Tested on Linux, PowerShell 7.5.4, against a made-up vault and a stand-in for GitHub: dry run changes nothing; real run
  keeps the newest 3 per app and platform, all 5 songs and the Lab tool; a file used in two places stays; a 3-minute-old
  leftover stays; a simulated clashing write is retried; dates in the list come back unchanged; a second run does
  nothing; a wrong key stops before anything changes. Not run on Windows PowerShell 5.1 here: the farm's dry run is that
  test.

## v0.11.1 — 2026-12-08 (evening)
- **The Lab is live behind the sign-in.** The farm locked the SVG Tracer into the vault at 7:40 PM ET ("Vault: lab tools");
  it opens only from the Lab row after sign-in.
- Why it took three tries: (1) Watch-Lab's download call was not Windows PowerShell 5.1 safe (PR #123, WebClient + TLS
  1.2); (2) on 5.1 `$PSScriptRoot` is empty inside param() defaults, so the script died before its first log line. Found
  by the Snow White seat on SYSTEMF0RMULA, fixed in PR #125. Same pattern swept everywhere: the only other case was
  gundam-farm-note20 scripts/house-audit/Sweep-Products.ps1 (farm PR #654).
- **Deploys stopped hitting GitHub's API limit** (PRs #121, #122). Every deploy since 5:48 PM had failed: each one fetched
  all 301 sealed files one API call at a time. Now 4 calls to list them and plain download links for the files (301 in
  ~10 s); a deploy that cannot read the list fails instead of shipping a site without its files.

## v0.11.0 — 2026-12-08
- **The Lab is locked like the downloads** (owner, 5:51 PM ET: "Yes, obviously I want them locked the way the downloads
  list is locked. This is all internal stuff."). The public /lab/ pages are gone from the site. The farm's new
  tools/Watch-Lab.ps1 (run with the other watchers) reads tools/lab.json, fetches each Lab tool's page and seals it in the
  vault with its own key, like every build; it reseals only when the page changes. On the downloads page the Lab cards
  open a tool by unlocking it inside the signed-in browser into a new tab. Tested end to end on a throwaway vault
  (seal, skip-when-unchanged, unlock, trace a picture, download the SVG).
- Until the farm's first Lab round runs, the SVG Tracer card says it is being locked in.

## v0.10.2 — 2026-12-08
- **The Lab is first thing after sign-in** (owner, 5:38 PM ET). The private downloads page now opens with a "The Lab"
  row above the shelves: SVG Tracer (opens /lab/svg-tracer/), TTF Factory (opens its PC download card with the
  version; the web version is still being built), and the Lab page. Site PR #117. The /lab/ pages themselves are
  unlisted and kept out of search engines; the sign-in guards the downloads list, not those page addresses.

## v0.10.1 — 2026-12-08
- **Log in takes a name, not only an email** (owner, 5:32 PM ET, after the box refused "Elfuego": "I don't have an email
  when I log in. It's just my name, my game name"). The box now says "Name or email". A name (no @) is handed to the
  private downloads sign-in, which checks it and opens the downloads; an email goes to the store account as before. The
  hand-over is used once and wiped the moment the downloads page reads it; nothing is put in the address bar.
- Once the downloads are unlocked on a device, the front page's Log in button shows the tester's name and opens the
  downloads directly.
- **1992 removed from the top icon strip** (owner: "you got 1992 up there on the upper right. That needs to be
  removed"); PulseMark takes the slot. 1992 stays in Games & tools and in search.
- Checked in headless Chromium at PC and phone width: a name with a wrong password lands on the downloads page with
  "That name or password didn't work." and the hand-over is gone; an email still gets the store message; no script
  errors, all links open. Not checked: a real name + real password (no test account here).

## v0.10.0 — 2026-12-08 (live 5:3x PM ET, site PR #115)
- **Front page rebuilt to the owner's Storefront Concept** (PDF sent 5:15 PM ET, saved in `docs/concepts/`): header with
  the PULSE / LABS STUDIO mark, menu, info, invert eye, Storefront / Games & tools, product search and Log in; icon strip
  of 8; Pulse Dark as the big feature with the steel crescent ("Free core / Pro $14.99 one time / Paddle checkout coming
  soon"); On Google Play cards with the keyboard and clock pictures; More from the studio (every other product, with its
  state); footer with Support / Privacy / Terms / Refunds and the company line.
- **Log in** drops down from the header (email, password, Forgot password, Create an account). The store keys in
  `store-config.js` are still empty, so today it answers "Accounts open with the store. Coming soon."; it logs in for
  real the moment the keys are filled in.
- **Games & tools** drop-down opens all four browser games and tools: 1992, 1992 Blender Test, 1992 Desert Drift and
  Editor of Doom (owner, 5:25 PM ET: "I want those to be able to be accessible"). They were already on the site by
  address, just not linked from anywhere. All four also come up in the search.
- **Search products**: type a few letters, pick from the list (every product on the page + the two games & tools).
- Art from the concept PDF saved in `assets/home/` (hero, phone hero, keyboard and clock banners, about 135 KB together).
- Kept from the standing rules where the concept differs: the v3 red-outline icons (decision 2026-12-06) instead of the
  framed PLS ones; buttons as black plates with a red rim instead of filled red capsules; panels close with the red undo
  arrow instead of an X; the invert eye stays beside the "i".
- Held off main at first because another lane (GPT, concept PDF on farm repo branch
  `design/studio-homepage-faceplate-20261208`) might build the same page; owner 5:25 PM ET: GPT publishes nothing until
  he sees it, "in the meantime, I think yours looks great" → merged.
- Checked in headless Chromium at 1600 px (PC) and 432 px (phone): no script errors, no missing pictures, no sideways
  scroll, all 28 links on the page open; the four games load with no script errors, log-in message, both drop-downs, search and invert work.

## v0.9.0 — 2026-12-08
- **New front page ("faceplate").** Asked 2026-12-08 4:54 PM ET, built and added the same day. The old page still said
  "First release: EVA Clock, coming soon to Google Play" and linked the Doom editor from the footer.
- The front page now shows the product icons (v3 set: the symbol inside the thin red chamfered outline, from the farm
  repo's `art/icons-v3-insides/rim/`, saved small in `assets/icons/`, 256 px webp, 16 files, about 150 KB together).
  Tap an icon to open that product's page.
- **Live on Google Play** strip on top: Keyboard Studio and PLS Clock HUD with their store links.
- **Sign in** is in the header and in the hero ("Sign in / Create account" → account.html). The private downloads
  sign-in stays in the footer as "Tester sign in".
- Header is now the same one as Products (Products, Cart, Sign in, ghost manual, invert).
- EOD link removed from the footer (the /EOD/ page itself is untouched). "On the horizon" audiobook lines removed.
- Company block kept: Pulse National LLC, Homestead address, support email, Privacy / Terms / Refund links, Paddle line.
- Pulse CAD is shown under its new name with its own mark; its product page and products.html still say
  "PLS GLB Editor" (to be renamed by the Pulse CAD lane).
- Checked in headless Chromium at 1280 px (PC) and 412 px (phone): no script errors, no missing pictures.

## v0.8.0 — 2026-11-25
- Paddle-ready legal pages: **Terms** (terms.html), **Refund policy** (refund.html: 30 days, no questions), and a rewritten
  **Privacy** page that tells the truth about the store, accounts and reports (EVA Clock / PLS Clock HUD section kept as it was).
  The private contact email on the old Privacy page and the home page is replaced with support@pulselabsstudio.com.
- Every page footer links Terms, Refund policy and Privacy.
- Pulse Dark page: Free vs Pro ($14.99 one time, tax included, 14-day trial, 30-day refund), with the Pro buy button that
  turns on once the store is open. Pulse Dark privacy page rewritten for 1.1.0 (Report this page, daily fixes list, Pro unlock).
- Store backend for Pulse Dark: migration 002 (pulse-dark-pro product, admins, page_reports, site_fixes, private
  report-picture bucket), Edge Functions `page-report` (checks, rate limit, 180-day keep, also writes a farm ticket) and
  `key-status` (refund check for Pulse keys), and the admin page admin/reports.html (see each report with its screenshot,
  set its status, write and publish a site fix that every Pulse Dark downloads within a day).
- pls-store.js exposes `PLS.call` for our own pages.

## v0.7.48 — 2026-11-22
- EOD 0.8.28 + EOD Classic 0.1.0: the compatibility editor at /EOD/classic.html (Vanilla, Boom, MBF21, ID24, UDMF) with a real node builder; hub link added.

## v0.7.47 — 2026-11-22
- EOD 0.8.27: UAC Sawed-Off moved to the floor.

## v0.7.46 — 2026-11-22
- EOD 0.8.26: UAC Corridor more than doubled (north corridor, storage room with blue key, blue door, reactor with sludge pit, exit room); items on ledges can be picked up.

## v0.7.45 — 2026-11-22
- EOD 0.8.25: weapon frames from the clean sprite pack; Carbine magazine reload frame.

## v0.7.44 — 2026-11-22
- EOD 0.8.24: Carbine alternates two painted firing frames.

## v0.7.43 — 2026-11-22
- EOD 0.8.23: new shouldered firing pose art for the Carbine.

## v0.7.42 — 2026-11-22
- EOD 0.8.22: UAC Corridor's raised hall platform gets a step so the exit can be reached.

## v0.7.41 — 2026-11-22
- EOD 0.8.21: the Carbine shoulders to the center to fire and drops back to its carry pose.

## v0.7.40 — 2026-11-22
- EOD 0.8.20: painted closing frame for the Coach Gun.

## v0.7.39 — 2026-11-22
- EOD 0.8.19: the Coach Gun's full painted reload (open, shells out, load, close).

## v0.7.38 — 2026-11-22
- EOD 0.8.18: final Coach Gun firing frame; Carbine flash alternates two painted stars.

## v0.7.37 — 2026-11-22
- EOD 0.8.17: Coach Gun recoil frame and rising gun smoke.

## v0.7.36 — 2026-11-22
- EOD 0.8.16: painted Coach Gun firing frame; painted muzzle star on the Carbine.

## v0.7.35 — 2026-11-22
- EOD 0.8.15: painted Coach Gun art on the Sawed-Off, new painted Carbine with a 30-round magazine.

## v0.7.34 — 2026-11-22
- EOD 0.8.14: new demo level UAC Corridor (MAP08); weapon cutter tool.

## v0.7.33 — 2026-11-22
- EOD 0.8.13: shots follow the crosshair when looking up/down; puffs at the real impact height.

## v0.7.32 — 2026-11-22
- EOD 0.8.12: crash guard (safe mode after a tab crash) and glass cracks sent to render cores only when they change.

## v0.7.31 — 2026-11-22
- EOD 0.8.11: gunfire/fireball/blast lighting; the water plant lights trap shows a message.

## v0.7.30 — 2026-11-22
- EOD 0.8.10: monster infighting; floor junk under the camera no longer flickers across the screen.

## v0.7.29 — 2026-11-22
- EOD 0.8.9: bulletproof glass announces itself; glass demo names its panes.

## v0.7.28 — 2026-11-22
- EOD 0.8.8: Kev's Water Plant hall back to its original layout; Baron still sealed in the pipe.

## v0.7.27 — 2026-11-22
- EOD 0.8.7: Kev's Water Plant rework (Baron sealed in the pipe, stairs back up, east catwalk stairs, cover pillars).

## v0.7.26 — 2026-11-22
- EOD 0.8.6: boss health bar (The Clog in Kev's Water Plant).

## v0.7.25 — 2026-11-22
- EOD 0.8.5: animated break-open reload with ejecting shells on the Sawed-Off.

## v0.7.24 — 2026-11-22
- EOD 0.8.4: in-game Menu (Esc, pauses) with volume sliders.

## v0.7.23 — 2026-11-22
- EOD 0.8.3: the Sawed-Off (both barrels, close-range power, reload every blast).

## v0.7.22 — 2026-11-22
- EOD 0.8.2: bullets aim up/down at monsters; monsters partly behind ledges can be hit.

## v0.7.21 — 2026-11-22
- EOD 0.8.1: status bar cleanup (gun name, full ammo words, KEYS), kills/items in the top bar, face art order sheet.

## v0.7.20 — 2026-11-22
- EOD 0.8.0: multi-core 3D view, Classic/Modern look with a sharp status bar, death-screen fix, Restart button.

## v0.7.19 — 2026-11-22
- EOD 0.7.3: 3D view up to 2.3× faster at high detail.

## v0.7.18 — 2026-11-22
- EOD 0.7.2: Auto picture detail up to Native 4K, in-game Detail button.

## v0.7.17 — 2026-11-22
- EOD 0.7.1: Kev's Water Plant entrance door opens fully.

## v0.7.25 — 2026-11-21 — status watcher fixed on Windows PowerShell 5.1; privacy pages always ship
- The status watcher's "latest commit" lookup used a jq filter with quotes inside; Windows PowerShell 5.1 strips those when it
  calls another program, so every run failed ("failed to parse jq expression") once Snow White ran the current copy. It now reads
  the commit as JSON inside PowerShell. No other watcher command has the same pattern.
- Behind that error sat a second one: with "stop on any error", Windows PowerShell 5.1 treated GitHub's normal "not found"
  (a status file that isn't at the first place looked) as fatal. The status watcher's GitHub lookups now treat it as an answer.
- The deploy ships any product folder that holds a privacy page (Pulse 64's and PlsMark's were "page not found").

## v0.7.24 — 2026-11-21 — clean public site (owner)
- Owner: no outside product names anywhere, including in the code and the builds.
- Three in-house tools are off the public site: their cards and folders moved to the private farm repo (nothing lost).
- Editor of Doom: removed a leftover hook for one host app's download feature, and renamed the demo monsters' behavior label.
- Deploy no longer publishes any `docs/` folder (internal design history).

## v0.7.23 — 2026-11-21 — store bundles don't break the watcher
- The store weekend puts an unsigned Play bundle (.aab) beside each APK in a Release (first: PLS Clock HUD v2.17.39).
  The watcher counted .aab as an Android download and its APK check failed ("Missing AndroidManifest.xml").
- Fix: .aab files are skipped. They are for Google Play, not for installing from the downloads page. APKs post as before.

## v0.7.22 — 2026-11-20 — new builds reach the site within minutes again (owner)
- Owner: "It should be immediate the second they're built… There's easily 20 different versions in the last hour."
- Cause: every farm update started three deploys. The good one, from the push, was cancelled by two extra runs that
  the vault release's "edited" event started from the old `vault` tag. Those runs then failed, because the Pages
  environment only deploys main. So most farm updates since this morning never went live. The site only caught up
  when an unrelated push (a "where it stands" status update) deployed.
- Fix: the deploy runs on pushes to main only, in its own lane (`site-deploy-main`). The old tag's runs read the
  tag's copy of the file, so they still start, but they can no longer cancel the real deploy. The watcher uploads
  files before it pushes, so nothing is lost.

## v0.7.21 — 2026-11-19 — proof pages live for 11 products (owner)
- HQ picture check of every proof PR (338 pictures: text read off every screen, every sheet looked at). Covered two spots: a real person's name and home town on one EOD screen, and the retired $9.99 price on one PLS PDF screen.
- Merged: Keyboard Studio, PLS Authenticator, PulseMark, PLS Zip, EOD, PLS PDF, PLS Launcher, Pulse Meds, Pulse Dark, Clock HUD (now 17 of 18), PLS File Explorer.
- Two in-house tools held for the owner.
- Products: every card with a page links to it with "See every feature, with proofs (N of M shown)"; new PLS File Explorer card.

## v0.7.20 — 2026-11-19 — product pages with proofs (owner)
- New shared `assets/proofs.js`: every product page shows Overview · What it does · Proofs · Demo from its own `proofs.json`. Each capability gets real bench pictures/clips stamped with version and capture date; one with no proof yet says "Proof coming" so gaps stay visible.
- First page: `/pls-clock-hud/` (18 capabilities, 6 proven with Release pictures and the v2.17.0 hologram clip). Pictures that show saved home cities were left out on purpose.
- Products: PLS Clock HUD card, linking to its page.
- Deploy: any folder with a `proofs.json` now ships automatically (the deploy only copied folders it named, so /pls-clock-hud/ wasn't going out).

## v0.7.19 — 2026-11-19
- Owner: "I don't want my downloads, once I've logged in … to log me out … I don't have to keep typing that shit … Once I'm in, I
  don't need to re-sign in." Sign-in now stays on that device until **Sign out** (⏻) is pressed: the unlock is kept in the
  browser's local storage instead of per-tab session storage (which forgot it whenever the tab or browser closed). Applies to every
  sign-in (ElFuego, KatieCakes). Sign out clears it. If the vault's lock is ever changed, the page asks once more.

## v0.7.18 — 2026-11-19
- Fix: the repo held both `EOD/` and a lowercase `eod/index.html` (the /eod redirect). Windows treats those as the same folder, so
  every Windows clone (the farm's site watcher) broke on pull from 2026-11-18 ~9:44 PM and the downloads page stopped updating for
  ~16 hours. The lowercase redirect is now generated at deploy time in `pages.yml` instead of stored in the repo; /eod still works.
  Rule for every lane: no two paths in this repo may differ only by capital letters.

## v0.7.17 — 2026-11-19
- Owner: "These need to say last updated with the time and the date stamp to the second … within the last 5 minutes … just now … within the last hour, 1 hour ago." Every time on the downloads pages now reads like `Nov 19, 2026 · 12:06:42 PM (just now)` in the viewer's own time zone: card "Last updated" (was "code touched"), Released, product page "Last updated" / "Last delivered", status "checked", the shelf header and the farm-problem bar. Ages: under 5 min "just now", under an hour "within the last hour", then "1 hour ago" / "N hours ago", "1 day ago" / "N days ago". Date-only values (Built on older builds) show just the date.

## v0.7.16 — 2026-11-19
- EOD 0.7.0: King of Shit Hill, Kev's Water Plant Concept, 68 Freedoom maps on the hub (res/freedoom-maps.wad.gz, 2.6 MB).

## v0.7.15 — 2026-11-19
- EOD 0.6.1: LOOK stick, turn-around, look up/down; chainsaw, double barrel and rocket launcher in Chaingun Carnage.

## v0.7.14 — 2026-11-18
- EOD 0.6.0: Doom status bar with the marine's face; demo map 5 Chaingun Carnage (6 waves, 156 monsters).

## v0.7.13 — 2026-11-18
- An in-house tool got a product page and a card (since moved off the public site).

## v0.7.12 — 2026-11-18
- EOD 0.5.0: /EOD/ is now a no-login hub (play demo, create monster/weapon, edit map, demo maps); old page at /EOD/community.html.

## v0.7.11 — 2026-11-18
- EOD 0.4.3: art library 74 monsters / 61 weapons (EOD/res/art ~7 MB, loaded per map).

## v0.7.10 — 2026-11-18
- Pulse Forge 0.1.1: export each creature as a zip; copy fallback.

## v0.7.9 — 2026-11-18
- **Pulse Forge** launched at /forge (free, browser): monster/weapon DNA builder, art orders, sprite cutter, sends art to EOD. Product card added (Free · Open it). Deploy copies forge/ without src and docs.
- EOD 0.4.2 reads Forge art.

## v0.7.8 — 2026-11-18
- EOD 0.4.1: 46 painted monsters, 22 guns, turning monsters, firing animations, thrown weapons.

## v0.7.7 — 2026-11-18
- EOD 0.4.0: painted art library (EOD/res/art) behind the monster and weapon generators.

## v0.7.6 — 2026-11-17
- EOD 0.3.3: weapon art overhaul (space rifles, railguns, power slider).

## v0.7.2 — 2026-11-17
- PLS Zip gets its own product page at /pls-zip/ and a card in Products (Windows PC, Android inside PLS Explorer; "Coming soon"
  until it has a price). James: it "needs to be uploaded onto the website as a product that we offer now." The deploy now copies
  the pls-zip folder.

## v0.7.5 — 2026-11-17
- EOD 0.3.2: glass panes (see-through, reflecting, breakable; every part on/off).

## v0.7.4 — 2026-11-17
- EOD 0.3.0/0.3.1: monster generator and weapon generator.

## v0.7.3 — 2026-11-17
- EOD 0.2.2: Vanilla limits check (Off/On) with live counters, warnings and a whole-map scan.

## v0.7.2 — 2026-11-17
- EOD 0.2.1 at /EOD: members can add their own wall/floor textures (saved in the map, exported into WADs); About + Check for updates.

## v0.7.1 — 2026-11-17
- EOD 0.2.0 at /EOD: opens any community map (.wad / idgames .zip / .pk3) and plays it with its own art, the player's own
  IWAD (device only) or the free Freedoom art pack (EOD/res, BSD license, 7.2 MB gzip, loaded on demand and cached).

## v0.7 — 2026-11-17
- EOD · Editor of Doom (preview v0.1.1) added at /EOD (public, no sign-in): web Doom map editor + game, map library,
  forums, accounts, keyboard/mouse/controller mapping. Runs in its Local test mode until it gets Supabase keys
  (EOD/assets/config.js). Lowercase /eod forwards to /EOD. Home page footer links to it.
- Deploy fix: the workflow now also copies `assets/` and the root `.js` files (store-config.js), which the store pages
  (products, cart, account) load but were not being published.

## v0.6 — 2026-11-17
- First real farm run (Snow White, PowerShell 5.1): Keyboard Studio (30 builds of history), PLS File Explorer (7),
  Pulse Meter Android (7), PLS Launcher (1) on the private shelves.
- Vault master key replaced (the old one had been written into a mailbox Order); same sign-ins.
- Product overviews written for those four (what it's for, bullets, description).
- "Where it stands" on every app page: state (farm project directory), last touched (last commit: when + message,
  linked), last delivered (newest build), where the code is (repo + branch), status notes (top of STATUS.md /
  CHANGELOG). Shelf cards show "code touched X ago". New `tools/Watch-Status.ps1`, every 30 minutes from the same task.
- Fixes: publishing an update with no files (overview/pictures only) crashed; dry-run log wording.

## v0.5 — 2026-11-16
- The store: products.html, cart.html, account.html, assets/pls.css, assets/pls-store.js, store-config.js; home page
  links to Products and Account. Opens "soon" until docs/STORE-SETUP.md is done.
- Supabase schema with row-level security (001_store.sql); Paddle webhook edge function + lib.js (signature check,
  idempotent orders, bundle unlocks, refund revokes); Pulse key signer; offline key checkers for Android and Windows;
  key-pair maker.
- Tested: store core (node: forged/tampered/wrong-product keys refused, Paddle signature + replay, bundles); schema on
  real Postgres 16 with Supabase stand-ins (other users' orders/keys/cart invisible, no self-made orders or keys,
  unverified accounts can't use the cart, profile trigger); Windows checker via .NET 8 and Android checker via Java,
  20/20 real keys each; full browser flow with fake Supabase + fake Paddle (sign up, unverified sign-in refused,
  email link verifies, cart follows into the account, Paddle opens with the account id, keys + order appear, cart
  cleared). Not yet tested against the real Supabase or Paddle.

## v0.4 — 2026-11-16
- Build history: every build kept newest-first with its own changelog (from the farm Release notes), date, size,
  download, share and fingerprint; newest 8 per shelf stored on the site, older ones "Archived · farm copy" links.
  First watcher run backfills history from the farm's existing Releases.
- Tickets: "Report a problem" form (build picker, text, pasted log, screenshot pick/paste) writing to the private
  pls-tickets repo; ticket list with status on each app page (New / Being fixed / Fixed in v… / Needs James).
- New `tools/Watch-Tickets.ps1` (ticket → seat mailbox, wake only on new tickets, "Fixes T-..." → fixed) and
  `tools/Set-TicketKey.ps1`; `run-hidden.vbs` runs builds then tickets every 2 minutes.
- Tested on Linux/PowerShell 7 + headless Chrome against a fake farm: 3 builds → 2 downloadable + 1 archived, then a
  4th; ticket → mailbox → fixed in v1.24.303 by release notes; browser ticket sent 3 files with the right key;
  history, changelog toggle and ticket status render on a phone-size screen.

## v0.3 — 2026-11-16
- Automatic: `Watch-Builds.ps1` + `Install-Watcher.ps1` + `run-hidden.vbs`: farm Releases → vault every 2 min.
- Shared publish engine `PlsSite.ps1`; `Publish-ToSite.ps1` now a thin by-hand wrapper.
- Every stored file has its own key; product list format v2 (purpose, bullets, captioned shots, signer,
  source release). Share links + `share.html` (no sign-in, one build only, key never sent to a server).
- Shelf cards show purpose, system, Test build/Release badge, version, dates, size, plus Download and Share.
- Product page: name, what it's for, system at the top; bullets; "What it looks like" captioned screens;
  per-platform download + share; what changed; fingerprints and source release.
- Red "Farm watcher problem" bar when the farm can't publish.
- Sign-in names ignore spaces/case/symbols ("El Fuego" = "ElFuego"). Min password 8.
- Real vault created: sign-ins ElFuego, KatieCakes, KatyCakes.
- Tested on Linux, PowerShell 7 + headless Chrome (phone size) against a fake farm of 3 repos: FAIL release and
  source zip skipped; second run silent; newer build replaced older and old file retired; download and share
  link byte-identical to the source; "katy cakes" sign-in works. Not yet run on Windows PowerShell 5.1.

## v0.2 — 2026-11-16
- Downloads are now PRIVATE and ENCRYPTED. Sign-in box (name + password, green check) is the first
  thing anyone sees; nothing is listed until it unlocks. Sign-out button (⏻) in the header.
- Landing screen = three jump cards: Pulse Labs PC (monitor art), Pulse Labs Droid (Fold-style phone
  opened at an angle with our own robot in the glass), Chrome Extensions (puzzle piece). Each shows
  its app count; tap → that shelf's app cards → app page with downloads. Red undo arrow goes back.
- Downloads are decrypted and fingerprint-checked in the browser before saving with the real file name.
- New farm tools: PlsVault.ps1 (crypto), Vault-User.ps1 (set up vault, add/remove people),
  Publish-ToSite.ps1 rewritten to encrypt and upload to the `vault` release, auto-pick the shelf,
  keep only the newest build per shelf.
- New deploy workflow (.github/workflows/pages.yml) that serves the encrypted files from the site.
- Removed public products.json and the big home-page Downloads button (footer "Sign in" link instead).
- Tested end-to-end on Linux with PowerShell 7 + headless Chrome (phone size): wrong password refused,
  right one unlocks, downloaded APK byte-identical to the original. Not yet run on Windows PowerShell 5.1.

## v0.1 — 2026-11-16
- Added `downloads.html`: jump-card grid (screenshot, icon, name, Android/PC badges, short description,
  version, build date, release date, size). Tap a card → it jumps open to the full page: hero
  screenshot, download buttons per platform (file name + size), description, screenshot strip,
  what changed, SHA-256 fingerprints. Back arrow / phone back button closes it. Cards are deep-linkable
  (`downloads.html#pls-pdf`). Filter chips All / Android / PC. Remembers filter + scroll.
- Ghost "i" manual and invert button in the header.
- Added `products.json` (empty — fills as builds are published).
- Added `tools/Publish-ToSite.ps1` (farm → Releases → card), with debug-signer refusal and 2 GB check.
- Home page: Downloads button.
- Queued: accounts/forums (needs backend decision).
