/* Pulse Labs product page, laid out like a big hardware maker's product page (owner, 2026-12-10: "I want to mirror asus
   web site product pages. the main page has the picture and the basic info with a buy link. then they have the support.
   specs. deep dive. tabs.").

   A product bar sticks under the site header: the product's name, four tabs, and its Buy / Get it button.
     Overview   - the hero (big picture + name, what it runs on, the short pitch, the top features, the buy box), the page's
                  own blocks (prices, store links), then the highlights: one big picture per main feature.
     Gallery    - every picture and recording on one grid, filter by feature, tap for full size.
     Deep Dive  - every capability with all its real screens, and the demo.
     Tech Specs - a spec table (proofs.json "specs"), always ending with what the page can prove on its own.
     Support    - report a problem, frequently asked questions (proofs.json "faq"), privacy, refunds, store links.
   Tabs are addresses (#overview, #deep-dive, #specs, #support), so a link can open any tab; old links (#proofs,
   #demo, #cap-..., #buy) still land in the right place.

   Every product page loads its own proofs.json (same folder) and calls PLSProofs.render().
   proofs.json = {
     name, systems:[...], tagline, overview,
     hero: "proofs/<picture>"                      (optional; else the first picture of the first capability that has one)
     capabilities: [ { id, title, text, proofs: [ { file, kind: "image"|"video", caption, version, captured } ] } ],
     demo: { file, caption, version, captured } | null,
     note: "optional line under the proofs",
     specs: [ { group, rows: [ [label, value], ... ] } ]   (optional)
     faq:   [ { q, a } ]                                 (optional)
     support: { privacy: "privacy.html", refund: true }   (optional)
   }
   A capability with no proofs shows "Proof coming" so the gaps are visible, never hidden. */
(function () {
  var css = '' +
    '.pp-bar{position:sticky;top:64px;z-index:4;background:var(--bg,#0a0a0b);border-bottom:1px solid var(--line,#2a2a2f);margin:0 -16px;padding:0 16px}' +
    '.pp-bar .in{display:flex;align-items:center;gap:14px;min-height:54px}' +
    '.pp-bar .nm{font-weight:800;font-size:17px;color:#e63329;white-space:nowrap}' +
    '.pp-tabs{display:flex;gap:2px;overflow-x:auto;flex:1}' +
    '.pp-tabs a{color:var(--text,#fff);text-decoration:none;font-weight:600;font-size:15px;padding:16px 12px 13px;border-bottom:3px solid transparent;white-space:nowrap}' +
    '.pp-tabs a.on{border-bottom-color:#e63329}' +
    '.pp-get{display:flex;align-items:center;gap:10px;margin-left:auto}' +
    '.pp-get .pr{font-weight:800;white-space:nowrap}' +
    '.pp-btn{display:inline-block;border:2px solid #e63329;background:#000;color:#fff;border-radius:10px;padding:8px 16px;font:inherit;font-weight:700;text-decoration:none;cursor:pointer;white-space:nowrap}' +
    '@media (max-width:640px){.pp-bar .nm{display:none}.pp-bar .in{gap:6px}.pp-tabs a{padding:13px 5px 10px;font-size:13px}.pp-gal{grid-template-columns:1fr 1fr;gap:8px}.pp-gal figcaption{font-size:12px}.pp-get .pr{display:none}.pp-bar .pp-btn{padding:6px 12px}}' +
    '.pp-hero{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:28px;align-items:center;padding:26px 0 10px}' +
    '@media (max-width:760px){.pp-hero{grid-template-columns:1fr}}' +
    '.pp-hero .pic{text-align:center}.pp-hero .pic img,.pp-hero .pic video{max-width:100%;max-height:560px;width:auto;border-radius:14px;border:1px solid var(--line,#2a2a2f);background:#000;cursor:zoom-in;display:inline-block}' +
    '.pp-ttl{display:flex;align-items:center;gap:14px}.pp-icon{width:84px;height:84px;border-radius:18px;flex:0 0 auto}' +
    '.pp-hero h1{font-size:36px;margin:0 0 6px}.pp-hero .tag{font-size:19px;font-weight:600;margin:10px 0}' +
    '.pp-hero ul{margin:12px 0;padding-left:20px}.pp-hero li{margin:4px 0}' +
    '.pp-hero .getbox{margin-top:14px;display:flex;flex-wrap:wrap;gap:10px;align-items:center}' +
    '.pp-hl{display:grid;grid-template-columns:1fr 1fr;gap:26px;align-items:center;padding:30px 0;border-top:1px solid var(--line,#2a2a2f)}' +
    '.pp-hl.flip .pic{order:2}' +
    '@media (max-width:760px){.pp-hl{grid-template-columns:1fr}.pp-hl.flip .pic{order:0}}' +
    '.pp-hl img,.pp-hl video{width:100%;border-radius:14px;border:1px solid var(--line,#2a2a2f);background:#000;cursor:zoom-in;display:block}' +
    '.pp-hl h3{font-size:24px;margin:0 0 8px}.pp-hl p{margin:0 0 10px;color:var(--dim,#c9c9c4)}' +
    '.pp-more{text-align:center;padding:20px 0}' +
    '.pp-hls{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:14px;margin:22px 0 0}' +
    '.pp-hlc{display:block;text-decoration:none;color:inherit;background:var(--panel,#141416);border:1px solid var(--line,#2a2a2f);border-radius:14px;padding:10px}' +
    '.pp-hlc img,.pp-hlc video{width:100%;aspect-ratio:16/10;object-fit:cover;object-position:top;border-radius:10px;display:block;margin-bottom:8px}' +
    '.pp-hlc b{display:block;font-size:17px}.pp-hlc span{display:block;font-size:14px;color:var(--dim,#c9c9c4);margin-top:4px}' +
    '.pp-spec{width:100%;border-collapse:collapse;margin:8px 0 22px}' +
    '.pp-spec th{text-align:left;width:32%;vertical-align:top;padding:12px 14px 12px 0;color:var(--dim,#c9c9c4);font-weight:600}' +
    '.pp-spec td{padding:12px 0;vertical-align:top}.pp-spec tr{border-top:1px solid var(--line,#2a2a2f)}' +
    '.pp-g{font-size:20px;margin:22px 0 4px;color:#e63329}' +
    '.pp-sup{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:14px;margin:14px 0 24px}' +
    '.pp-sup a.card{text-decoration:none;color:inherit;display:block}.pp-sup b{display:block;margin-bottom:4px}' +
    '.pp-faq details{border-top:1px solid var(--line,#2a2a2f);padding:12px 0}.pp-faq summary{cursor:pointer;font-weight:700}' +
    '.pp-faq p{margin:8px 0 0;color:var(--dim,#c9c9c4)}' +
    '.pf-sec{margin-top:28px}.pf-sec>h2{border-bottom:2px solid #e63329;padding-bottom:6px}' +
    '.pf-cap{display:grid;grid-template-columns:1fr;gap:6px;padding:14px 0;border-bottom:1px solid var(--line,#333)}' +
    '.pf-cap h3{margin:0;font-size:18px}.pf-cap p{margin:0}' +
    '.pf-pics{display:flex;gap:10px;overflow-x:auto;padding:6px 0}' +
    '.pf-pic{flex:0 0 auto;width:200px}.pf-pic img,.pf-pic video{width:200px;border-radius:10px;border:1px solid var(--line,#333);background:#000;cursor:zoom-in}' +
    '.pf-pic .cap{font-size:13px;margin-top:4px}.pf-pic .stamp{font-size:11px;opacity:.7}' +
    '.pf-none{font-size:13px;border:1px dashed #e6332999;border-radius:8px;padding:8px 10px;display:inline-block}' +
    '.pf-count{font-size:14px;opacity:.85}' +
    '.pf-demo video{width:100%;max-width:420px;border-radius:12px;border:1px solid var(--line,#333);background:#000}' +
    '#pfZoom{position:fixed;inset:0;background:#000d;display:none;align-items:center;justify-content:center;z-index:50}' +
    '#pfZoom img,#pfZoom video{max-width:94vw;max-height:88vh;border-radius:10px}' +
    '#pfZoom .x{position:absolute;top:12px;right:16px;font-size:28px;color:#fff;background:none;border:0;cursor:pointer}' +
    '.pp-gal{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px;margin:14px 0}' +
    '.pp-gal figure{margin:0}.pp-gal img,.pp-gal video{width:100%;aspect-ratio:16/10;object-fit:cover;object-position:top;border-radius:10px;border:1px solid var(--line,#2a2a2f);background:#000;cursor:zoom-in;display:block}' +
    '.pp-gal figcaption{font-size:13px;margin-top:4px;color:var(--dim,#c9c9c4)}' +
    '.pp-galf{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}.pp-galf select{margin-left:8px;border:2px solid #e63329;background:#000;color:#fff;border-radius:10px;padding:7px 10px;font:inherit;font-size:15px;max-width:90vw}' +
    '.pp-tab[hidden]{display:none}';
  var TABS = [['overview', 'Overview'], ['gallery', 'Gallery'], ['deep-dive', 'Deep Dive'], ['specs', 'Tech Specs'], ['support', 'Support']];
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function stamp(p) { return (p.version ? 'v' + esc(p.version) : '') + (p.captured ? ' · captured ' + esc(p.captured) : ''); }
  function media(p, big) {
    return p.kind === 'video'
      ? '<video src="' + esc(p.file) + '" muted loop playsinline preload="metadata"' + (big ? ' autoplay' : ' onmouseover="this.play()" onmouseout="this.pause()"') + '></video>'
      : '<img src="' + esc(p.file) + '" alt="' + esc(p.caption) + '" loading="lazy">';
  }
  function vnum(v) { return String(v || '').split('.').map(function (x) { return ('00000' + (parseInt(x, 10) || 0)).slice(-5); }).join('.'); }
  function firstPic(c) { var ps = (c.proofs || []); for (var i = 0; i < ps.length; i++) if (ps[i].kind !== 'video') return ps[i]; return ps[0] || null; }

  function render(data) {
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var root = document.getElementById('pf');
    var wrap = root.parentNode;
    var caps = data.capabilities || [];
    var proven = caps.filter(function (c) { return (c.proofs || []).length; }).length;
    var allProofs = []; caps.forEach(function (c) { (c.proofs || []).forEach(function (p) { allProofs.push(p); }); });
    var newest = allProofs.reduce(function (a, p) { return p.version && (!a || vnum(p.version) > vnum(a)) ? p.version : a; }, '');

    // The page's own top blocks: title, badges and pitch go into the hero; the rest (prices, notices) under it.
    var own = []; for (var n = wrap.firstChild; n && n !== root; n = n.nextSibling) own.push(n);
    var h1 = wrap.querySelector('h1'), sys = wrap.querySelector('.sys'), sub = wrap.querySelector('p.sub');
    var buyEl = document.getElementById('buy');
    var priceTxt = buyEl ? ((buyEl.querySelector('.price') || {}).textContent || '').replace(/\s+/g, ' ').trim() : '';
    var d0 = data.demo;
    var priceNum = (priceTxt.match(/\$[\d.,]+/) || [''])[0];

    // product bar
    var bar = document.createElement('div'); bar.className = 'pp-bar';
    bar.innerHTML = '<div class="in"><span class="nm">' + esc(data.name) + '</span><nav class="pp-tabs">' +
      TABS.map(function (t) { return '<a href="#' + t[0] + '" data-tab="' + t[0] + '">' + t[1] + '</a>'; }).join('') +
      '</nav><div class="pp-get">' + (priceNum ? '<span class="pr">' + esc(priceNum) + '</span>' : '') + '<span class="slot"></span></div></div>';
    wrap.insertBefore(bar, wrap.firstChild);
    var getSlot = bar.querySelector('.slot');
    var hdr = document.querySelector('header');
    function hTop() { return hdr ? hdr.getBoundingClientRect().height : 0; }
    function fitBar() { bar.style.top = Math.max(0, Math.round(hTop()) - 1) + 'px'; }
    fitBar(); window.addEventListener('resize', fitBar); if (window.ResizeObserver && hdr) new ResizeObserver(fitBar).observe(hdr);
    if (buyEl) getSlot.innerHTML = '<a class="pp-btn" href="#buy">Buy</a>';

    // OVERVIEW
    var ov = document.createElement('section'); ov.className = 'pp-tab'; ov.id = 'overview';
    var heroPic = data.hero ? { file: data.hero, kind: /\.(mp4|webm)$/i.test(data.hero) ? 'video' : 'image', caption: data.name } : null;
    for (var i = 0; i < caps.length && !heroPic; i++) heroPic = firstPic(caps[i]);
    var hero = document.createElement('div'); hero.className = 'pp-hero';
    hero.innerHTML = '<div class="pic">' + (heroPic ? media(heroPic, true) : '<span class="pf-none">Picture coming.</span>') + '</div><div class="info"></div>';
    var info = hero.querySelector('.info');
    var slug = (location.pathname.match(/\/([^\/]+)\/(?:index\.html)?$/) || [])[1] || '';
    var ttl = document.createElement('div'); ttl.className = 'pp-ttl';
    if (slug) { var ic = document.createElement('img'); ic.className = 'pp-icon'; ic.alt = ''; ic.src = '../assets/icons/' + slug + '.webp'; ic.onerror = function () { ic.remove(); }; ttl.appendChild(ic); }
    if (h1) { h1.style.margin = '0'; ttl.appendChild(h1); } else ttl.insertAdjacentHTML('beforeend', '<h1 style="color:#e63329;margin:0">' + esc(data.name) + '</h1>');
    info.appendChild(ttl);
    if (sys) info.appendChild(sys);
    if (data.tagline && !sub) info.insertAdjacentHTML('beforeend', '<p class="tag">' + esc(data.tagline) + '</p>');
    if (sub) info.appendChild(sub);
    info.insertAdjacentHTML('beforeend', '<ul>' + caps.slice(0, 5).map(function (c) { return '<li>' + esc(c.title) + '</li>'; }).join('') + '</ul>' +
      '<div class="getbox">' + (buyEl ? (priceNum ? '<span class="price">' + esc(priceNum) + '</span>' : '') + '<a class="pp-btn" href="#buy">Buy</a>' : '') +
      '<a class="pp-btn" href="#specs" style="border-color:var(--line,#2a2a2f)">Tech Specs</a></div>');
    ov.appendChild(hero);
    own.forEach(function (nd) { if (nd !== h1 && nd !== sys && nd !== sub) ov.appendChild(nd); });
    var hl = caps.filter(function (c) { var f = firstPic(c); return f && !(heroPic && f.file === heroPic.file); }).slice(0, 3);
    ov.insertAdjacentHTML('beforeend', '<div class="pp-hls">' + hl.map(function (c) {
      var p = firstPic(c);
      return '<a class="pp-hlc" href="#cap-' + esc(c.id) + '">' + media(p) + '<b>' + esc(c.title) + '</b><span>' + esc(c.text) + '</span></a>';
    }).join('') + '</div><div class="pp-more"><a class="pp-btn" href="#gallery">See all ' + allProofs.length + ' pictures: Gallery</a> &nbsp; <a class="pp-btn" href="#deep-dive">Every feature explained: Deep Dive</a></div>');

    // GALLERY: every picture and recording on one grid, filter by feature, tap to see it full size
    var ga = document.createElement('section'); ga.className = 'pp-tab'; ga.id = 'gallery';
    var withPics = caps.filter(function (c) { return (c.proofs || []).length; });
    ga.innerHTML = '<section class="pf-sec"><h2>Gallery</h2><p class="pf-count">' + allProofs.length + ' real screens from the app' + (newest ? ', newest from v' + esc(newest) : '') + '. Tap one to see it full size.</p></section>' +
      '<div class="pp-galf"><label>Show <select><option value="">Every feature (' + allProofs.length + ')</option>' + withPics.map(function (c) { return '<option value="' + esc(c.id) + '">' + esc(c.title) + ' (' + c.proofs.length + ')</option>'; }).join('') + '</select></label></div>' +
      '<div class="pp-gal">' + withPics.map(function (c) { return (c.proofs || []).map(function (p) {
        return '<figure data-c="' + esc(c.id) + '">' + media(p) + '<figcaption>' + esc(p.caption) + '</figcaption></figure>'; }).join(''); }).join('') +
      (d0 ? '<figure data-c="demo">' + media({ file: d0.file, kind: 'video', caption: d0.caption }) + '<figcaption>Demo: ' + esc(d0.caption) + '</figcaption></figure>' : '') + '</div>';
    ga.querySelector('.pp-galf select').addEventListener('change', function (e) {
      var f = e.target.value;
      Array.prototype.forEach.call(ga.querySelectorAll('figure'), function (fg) { fg.style.display = !f || fg.getAttribute('data-c') === f ? '' : 'none'; });
    });

    // DEEP DIVE
    var dd = document.createElement('section'); dd.className = 'pp-tab'; dd.id = 'deep-dive';
    var h = '<section class="pf-sec"><h2>Deep Dive</h2><p>' + esc(data.overview) + '</p></section>';
    h += '<section class="pf-sec" id="does"><h2>What it does</h2><ul>' + caps.map(function (c) {
      return '<li><a href="#cap-' + esc(c.id) + '"><b>' + esc(c.title) + '</b></a> — ' + esc(c.text) + '</li>'; }).join('') + '</ul></section>';
    h += '<section class="pf-sec" id="proofs"><h2>Proofs</h2><p class="pf-count">Real screens from the app on our test bench, never mock-ups. ' +
      proven + ' of ' + caps.length + ' capabilities shown so far.' + (data.note ? ' ' + esc(data.note) : '') + '</p>' +
      caps.map(function (c) {
        var ps = c.proofs || [];
        return '<div class="pf-cap" id="cap-' + esc(c.id) + '"><h3>' + esc(c.title) + '</h3><p>' + esc(c.text) + '</p>' +
          (ps.length ? '<div class="pf-pics">' + ps.map(function (p) {
            return '<div class="pf-pic">' + media(p) + '<div class="cap">' + esc(p.caption) + '</div><div class="stamp">' + stamp(p) + '</div></div>'; }).join('') + '</div>'
            : '<span class="pf-none">Proof coming: the next bench run captures this.</span>') + '</div>';
      }).join('') + '</section>';
    var d = data.demo;
    h += '<section class="pf-sec pf-demo" id="demo"><h2>Demo</h2>' + (d
      ? '<video src="' + esc(d.file) + '" controls muted loop playsinline preload="metadata"></video><p>' + esc(d.caption) + '<br><span class="pf-count">' + stamp(d) + '</span></p>'
      : '<span class="pf-none">Demo recording coming.</span>') + '</section>';
    dd.innerHTML = h;

    // TECH SPECS
    var sp = document.createElement('section'); sp.className = 'pp-tab'; sp.id = 'specs';
    var groups = (data.specs || []).slice();
    var auto = [['Runs on', (data.systems || []).join(', ') || 'To be announced'], ['Features', caps.length + ' (' + proven + ' shown with real screens)']];
    if (newest) auto.push(['Newest version pictured here', 'v' + newest]);
    if (priceTxt) auto.push(['Price', priceTxt]);
    groups.push({ group: groups.length ? 'On this page' : 'At a glance', rows: auto });
    sp.innerHTML = '<section class="pf-sec"><h2>Tech Specs</h2></section>' + groups.map(function (g) {
      return '<h3 class="pp-g">' + esc(g.group) + '</h3><table class="pp-spec">' + (g.rows || []).map(function (r) {
        return '<tr><th>' + esc(r[0]) + '</th><td>' + esc(r[1]) + '</td></tr>'; }).join('') + '</table>';
    }).join('');

    // SUPPORT
    var su = document.createElement('section'); su.className = 'pp-tab'; su.id = 'support';
    var s = data.support || {};
    var mail = 'mailto:support@pulselabsstudio.com?subject=' + encodeURIComponent(data.name + ' problem');
    var cards = '<a class="card" href="' + mail + '"><b>Report a problem</b>Email support@pulselabsstudio.com. Say what you did and what went wrong; a screenshot helps.</a>';
    cards += '<a class="card" href="' + esc(s.privacy || '../privacy.html') + '"><b>Privacy</b>What ' + esc(data.name) + ' keeps, what it never sends, and why.</a>';
    if (s.refund || buyEl) cards += '<a class="card" href="../refund.html"><b>Refunds</b>30 days, no questions.</a>';
    cards += '<a class="card" href="#deep-dive"><b>How it works</b>Every feature with real screens, in the Deep Dive.</a>';
    var faq = data.faq || [];
    su.innerHTML = '<section class="pf-sec"><h2>Support</h2></section><div class="pp-sup">' + cards + '</div><div class="storeslot"></div>' +
      (faq.length ? '<h3 class="pp-g">Questions people ask</h3><div class="pp-faq">' + faq.map(function (f) {
        return '<details><summary>' + esc(f.q) + '</summary><p>' + esc(f.a) + '</p></details>'; }).join('') + '</div>' : '');

    root.appendChild(ov); root.appendChild(ga); root.appendChild(dd); root.appendChild(sp); root.appendChild(su);

    // store buttons (store-links.js puts them after the title): copy them into the bar and Support once they appear
    var tries = 0;
    (function copyStore() {
      var b = wrap.querySelector('.storebadges');
      if (b) {
        if (!buyEl) { var a = b.querySelector('a'); if (a) getSlot.innerHTML = '<a class="pp-btn" target="_blank" rel="noopener" href="' + a.getAttribute('href') + '">Get it</a>'; }
        su.querySelector('.storeslot').innerHTML = '<h3 class="pp-g">Get it, and get updates</h3>' + b.innerHTML;
      } else if (tries++ < 20) setTimeout(copyStore, 300);
    })();

    // tabs by address
    function where(hash) {
      var id = (hash || '').replace(/^#/, '');
      for (var t = 0; t < TABS.length; t++) if (TABS[t][0] === id) return { tab: id };
      if (!id) return { tab: 'overview' };
      var el = document.getElementById(id); if (!el) return { tab: 'overview' };
      var host = el.closest ? el.closest('.pp-tab') : null;
      return { tab: host ? host.id : 'overview', el: el };
    }
    function show(hash, scroll) {
      var w = where(hash);
      [ov, ga, dd, sp, su].forEach(function (sec) { sec.hidden = sec.id !== w.tab; });
      Array.prototype.forEach.call(bar.querySelectorAll('[data-tab]'), function (a) { a.classList.toggle('on', a.getAttribute('data-tab') === w.tab); });
      if (!scroll) return;
      if (w.el) { window.scrollTo(0, w.el.getBoundingClientRect().top + window.pageYOffset - hTop() - bar.offsetHeight - 10); }
      else { var top = root.getBoundingClientRect().top + window.pageYOffset - hTop() - bar.offsetHeight - 8; if (window.pageYOffset > top) window.scrollTo(0, top); }
    }
    window.addEventListener('hashchange', function () { show(location.hash, true); });
    setTimeout(function () { show(location.hash, !!location.hash); }, 0);

    // tap a picture to see it full size
    var z = document.createElement('div'); z.id = 'pfZoom'; z.innerHTML = '<button class="x" aria-label="Close">✕</button><div class="in"></div>'; document.body.appendChild(z);
    root.addEventListener('click', function (e) {
      var m = e.target.closest('.pp-gal img, .pp-gal video, .pf-pic img, .pf-pic video, .pp-hero .pic img, .pp-hero .pic video, .pp-hl img, .pp-hl video'); if (!m) return;
      z.querySelector('.in').innerHTML = m.tagName === 'VIDEO' ? '<video src="' + m.getAttribute('src') + '" controls autoplay muted loop playsinline></video>' : '<img src="' + m.getAttribute('src') + '">';
      z.style.display = 'flex';
    });
    z.addEventListener('click', function (e) { if (e.target === z || e.target.classList.contains('x')) { z.style.display = 'none'; z.querySelector('.in').innerHTML = ''; } });
  }
  window.PLSProofs = { render: function () {
    fetch('proofs.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(render).catch(function (e) {
      document.getElementById('pf').innerHTML = '<p class="soon">This page could not load right now.</p>'; if (window.console) console.error(e); });
  } };
})();
