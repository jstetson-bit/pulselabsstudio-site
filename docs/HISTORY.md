# pulselabsstudio.com — History

The story of the conversations: what James asked, in his words, and what was decided. Newest on top.

## 2026-12-26: free tools people search for
Few people find the app pages. Whoever looks for a small job to be done should find a page that does it at once, with the app that does it on the phone below it. The first five: crosswind, the 70-hour recap, detention time and its invoice,
a medicine schedule to print, and a dark PDF. The tools live in /free-tools/ because `tools/` holds scripts. Agencies' numbers are named with their links; the calculator never says "go".

## 2026-12-25: is buying Pro honest from the first click to a refund?
The whole way was walked with a pretend payment service: closed halfway, no signal, a key that comes late, buying twice, refunds. 11 of 29 checks failed, all in the store's server, the cart and the account page. The server repair was partly written on December 22
together with two new products; it is taken out of there, finished and offered by itself, because Pulse Darkmode Pro is on sale today.

## 2026-12-24, 10 PM CT: two pages for PLS Authenticator (E1)
From the "Get found" list. Left out on purpose: a Pulse Meds page about a reminder that rings until you take the pill (not proven that ours does), and one on "did I take my pill?" until there are pictures of today's version.

## 2026-12-24, 9:50 PM CT: How-to pages (HQ)
Out of the two days at full strength (James, 7:53 PM CT: "lets burn baby burn the next 2 days", 7:54 PM: "not a one idle. burn burn"). HQ's idea for the seats: our apps answer questions people type into a search box every day, and nobody who asks
finds us. So each question gets an honest page that answers it whole, also for somebody who never installs anything of ours. HQ made the pattern and the first page; the seats write up to five per app (`idle/LANES.md`, "Get found"). James
sees the first page before the others follow in numbers; his word can change or stop it.

## 2026-12-24, 9:25 PM CT: our own page promised too much (HQ)
Found by HQ while preparing the page for Fill & Sign 0.4.1 (James, 6:05 PM CT: 0.4.1 to Production once Google approves it). The page had been written from the plan in November and nobody had compared it with the
app since. Rule for every page from now on: a feature stands on a product page when the app that people can get has it. The page changes again on the day 0.4.1 is public: Save & send is part of Pro then.

## 2026-12-08 · The site is too big for GitHub; trim it, then move it to New York
James, 6:09 PM ET, on hearing the published site was 2.2 GB: "why is the published site 2 gigabytes? ... Is it all of
the previous versions of the programs? Because if that's the case, then we need to just have it as the only 1 or 2 and
not all the histories. How do we get more space or host it ourselves?" 6:27 PM: "Okay, so we can host it ourselves
then." 6:57 PM: "trim it. Then move the site to the New York server in steps: build it there alongside GitHub on a test
address, check every page and download, then tell me the one GoDaddy record to change. Keep GitHub as the backup. Bring
me any cost before spending." 6:58 PM: "When the GoDaddy record is ready, ring hq. HQ makes the change."
Decided: downloads keep the newest build plus two (site v0.11.1). The site is built on the New York server beside
GitHub; GitHub stays the place for code and the backup; nothing is spent without asking.

## 2026-12-08 · Log in with a name; 1992 off the strip
James, 5:32 PM ET, with a phone screenshot of the Log in box refusing "Elfuego" for lacking an @: "This looks pretty
great, but I don't have an email when I log in. It's just my name, my game name." And: "you got 1992 up there on the
upper right. That needs to be removed."
Decided: one Log in box for both: a name goes to the private downloads, an email to the store account. 1992 comes off
the icon strip (stays under Games & tools). Site v0.10.1.

## 2026-12-08 · Storefront concept
James, 5:15 PM ET, sending "Pulse-Labs-Studio-Storefront-Concept.pdf": "check this shit out. I'm really liking this."
Then 5:20 PM: "Be careful. I think GPT is working on it too."
Decided: the front page is rebuilt to the concept on branch home-storefront-20261208 (site v0.10.0) and held off the
live site until James says whose build lands. v0.9.0 (icon grid) stays live meanwhile.
James, 5:25 PM ET: "I told GPT I didn't want anything published until I see it yet. So in the meantime, I think yours
looks great." On the games: "the games aren't live to anybody yet. Nobody can see them... I want those to be able to be
accessible... Doom... the racing game, Desert Drift... 1992... 1992 Blender." And: "We had 3 doors originally... PC,
Android, and extensions. But I really like this presentation."
Decided: v0.10.0 goes live with all four in Games & tools. The three doors (private downloads) keep working as they
are under Menu → Tester sign in; restyling that page to this look is the next job.

## 2026-12-08 · New front page
James, 4:54 PM ET, while Paddle was reviewing the business for Pulse Dark sales: "I think we need to do a better Pulse
Lab Studio faceplate. I think now that we have a bunch of different icons for all of our different projects, maybe those
get put onto the faceplate instead on the main screen. And then, because like right now it has like Doom Editor at the
bottom, and like that probably shouldn't be there. With a login and ... maybe now's the time to start facing some of the
items we have."
Decided: the front page leads with the icons (v3 red-outline set), the two apps live on Google Play on top, sign-in in
the header and hero, the Doom editor link off the footer. Site v0.9.0.

## 2026-12-08 5:38 PM ET — The Lab on the main page after sign-in
James: "Pulse Labs, SVG Tracer, and the TTF editor. Those need to be available when I log in to the website on the back
end. So when I log in as the behind the security check, that needs to be on the main page."
Decided: a "The Lab" row at the top of the private downloads page (SVG Tracer, TTF Factory, the Lab page). Site v0.10.2.

## 2026-12-08 5:51 PM ET — Lab tools locked behind the sign-in
James: "Yes, obviously I want them locked the way the downloads list is locked. This is all internal stuff."
Decided: Lab pages are sealed in the vault by the farm (Watch-Lab.ps1, tools/lab.json) and opened only after sign-in;
the public /lab/ folder is removed from the site. Site v0.11.0.

### 2026-12-10 · product pages like ASUS
James: "I want to mirror asus web sight product pages. the main page has the picture and the basic info with a buy
link. then they have the support. specs. deep dive. tabs."
Decided: every product page gets a sticky bar with Overview · Deep Dive · Tech Specs · Support and the Buy / Get it
button; built once in assets/proofs.js so all 16 pages follow. Pulse Dark first with full specs and questions. Site v0.13.0.

### 2026-12-10 · Gallery tab, shorter Overview
James: "Do we have a pictures and screenshots side as well? That's where like when you got to that main page, it just
scrolled forever like it was on Angel Fire."
Decided: a Gallery tab (all pictures, pick a feature, tap for full size); Overview cut to hero + prices + three cards. Site v0.13.1.

## 2026-12-23 9:43-9:45 AM CT — "it feels.. bland?"
James: "this is our website. I wanted it molded after asus.com. wich it mostly is. but it feels.. bland?" Then: "Pulse Labs Studio has strong
visual language, look at our products. the page should have that same language." And, with a screenshot of File Explorer's page showing build 8
from November 21: "i mean expolorer doesnt even LOOK like this,".
Found: Asus opens with about a dozen full-size banners before its product grid; our copy (2026-12-18, PR #150) kept the grid and dropped the
banners, and with them the steel moon he loved on 2026-12-08.
Decided: home page rebuilt in the products' own look (v0.15.0) on branch home-pulse-look-20261223, shown to him as a private working page. It
goes live only on his word. Next: the product pages in the same look, and a farm check that every picture on the site matches the newest build.

## 2026-12-23 12:30-1:30 PM CT — the product pages follow
Nothing new from James since 9:45 AM. His morning words cover it: "the page should have that same language", and File Explorer's page "doesnt even
LOOK like this". The farm shot File Explorer for Windows 0.18.0 for that page the same morning.
Decided: the product pages, Products, Games and Support take the home page's look through one shared layer, on the same branch (v0.16.0). His word
puts all of it live together. The old layout stays underneath, so taking the layer off brings the old pages back.

## 2026-12-23, 9:53 PM CT: the layout goes back
An hour after the new look went live, the owner saw it: "woah bro wt FUCK happened to my asus style?" Then: "i want the asus style, but the pulse visual language" and "the art of the new is good, just not the layout".
Decided: the layout is the ASUS one he had, untouched. The Pulse language is what goes on it: the steel pieces, red and black, cut corners, the lettering, the eye. The home page HQ had rebuilt as a slideshow with
mixed cards was the mistake; the art stayed. (v0.17.0)

## 2026-12-23, 10:31 PM CT: thinner letters
Looking at the page with his layout back: "def thinner fonts". Decided: our own Pulse Armor in its Thin cut for headings and names, regular weight for everything that was bold. The PULSE logo stays as it is. (v0.17.1)

## 2026-12-24, 8:30 PM CT: the site can be found
James, 12-18: "We really got to defeat this whole no stars thing and no being seen". Tonight, 7:53 PM: "its reset. lets burn baby burn the next 2 days", and his rule from a minute before: HQ puts every tested farm and website pull request in by itself.
Found on the way: the site map and the share cards of December 18 had never gone live, so search engines had no list of our pages and a link sent to a friend showed no picture. Done again on today's site (v0.18.4). Nothing on a page looks different.
