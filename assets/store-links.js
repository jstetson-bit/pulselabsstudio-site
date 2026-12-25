/* Store badges: wherever a product shows on the site (products grid, downloads cards, product pages), add "Get it on
   Google Play" / Microsoft Store / Chrome / Edge buttons from store-links.json once that store link exists.
   The farm copy stays downloadable as before; the store button sits beside it. Owner, 2026-11-30 21:43. */
(function () {
  var root = (document.querySelector('script[src$="store-links.js"]') || {}).getAttribute ? document.querySelector('script[src$="store-links.js"]').getAttribute('src').replace(/assets\/store-links\.js$/, '') : '';
  var LABELS = { play: 'Get it on Google Play', microsoft: 'Get it from Microsoft Store', chrome: 'Add to Chrome', edge: 'Add to Edge' };
  var list = null;
  function norm(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]/g, ''); }
  // Which of our pages brings people to Google Play? The link says the page's name, never who. Same rule as tools/site/storelinks.py.
  var page = location.pathname.toLowerCase().replace(/(index)?\.html$/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'home';
  function named(url) {
    var app = /^https:\/\/play\.google\.com\/store\/apps\/details\?(?:.*&)?id=([\w.]+)/.exec(url); if (!app) return url;
    return 'https://play.google.com/store/apps/details?id=' + app[1] + '&utm_source=pulselabsstudio&utm_campaign=' + page + '&referrer=utm_source%3Dpulselabsstudio%26utm_campaign%3D' + page;
  }
  function find(key) {
    if (!list) return null; var k = norm(key);
    for (var i = 0; i < list.length; i++) {
      var p = list[i]; if (norm(p.pid) === k) return p;
      for (var j = 0; j < (p.names || []).length; j++) if (norm(p.names[j]) === k) return p;
    }
    return null;
  }
  function badges(p, el) {
    var out = '';
    ['play', 'microsoft', 'chrome', 'edge'].forEach(function (s) {
      if (s === 'chrome' && el.parentNode.querySelector('[data-chrome-install]')) return;
      if (p[s]) out += '<a class="storebadge" target="_blank" rel="noopener" href="' + named(p[s]).replace(/"/g, '').replace(/&/g, '&amp;') + '" style="display:inline-block;margin:6px 6px 0 0;padding:6px 12px;border:2px solid #c8102e;border-radius:8px;background:#000;color:#fff;font-weight:700;font-size:14px;text-decoration:none">' + LABELS[s] + '</a>';
    });
    if (p.listing && p.has_listing && !p.play) out += '<a class="storebadge" href="' + root + 'listing.html?app=' + encodeURIComponent(p.listing) + '" style="display:inline-block;margin:6px 6px 0 0;padding:6px 12px;border:2px solid #c8102e;border-radius:8px;background:#000;color:#fff;font-weight:700;font-size:14px;text-decoration:none">Store listing</a>';
    return out;
  }
  function decorate(el, key) {
    if (!el || el.getAttribute('data-storebadges')) return;
    var p = find(key); if (!p) return; var html = badges(p, el); if (!html) return;
    el.setAttribute('data-storebadges', '1');
    var d = document.createElement('div'); d.className = 'storebadges'; d.innerHTML = html;
    el.parentNode.insertBefore(d, el.nextSibling);
    // the prices script may have written "Coming soon" before this button arrived
    var card = el.closest('[data-pid]'), soon = card && card.querySelector('.buy .badge');
    if (soon && /^coming soon$/i.test(soon.textContent.trim()) && d.querySelector('[href^="http"]')) soon.remove();
  }
  function sweep() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-pid] h2'), function (h) { decorate(h, h.closest('[data-pid]').getAttribute('data-pid')); });
    var h1 = document.querySelector('h1'); if (h1 && /\.\.\//.test(root)) decorate(h1, (h1.textContent || '').split(/[:\u2014\u00b7]/)[0].trim());
    Array.prototype.forEach.call(document.querySelectorAll('.name, .titlerow h1, [data-store-for]'), function (n) { decorate(n, n.getAttribute('data-store-for') || n.textContent); });
  }
  fetch(root + 'store-links.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : { products: [] }; }).then(function (j) {
    list = j.products || [];
    // A "Store listing" button only for apps whose listing.json is filed.
    Promise.all(list.map(function (p) {
      if (!p.listing) return null;
      return fetch(root + 'store-listings/' + p.listing + '/listing.json', { method: 'HEAD', cache: 'no-cache' }).then(function (r) { p.has_listing = r.ok; }).catch(function () {});
    })).then(function () {
      sweep();
      new MutationObserver(function () { sweep(); }).observe(document.body, { childList: true, subtree: true });
    });
  }).catch(function () {});
})();
