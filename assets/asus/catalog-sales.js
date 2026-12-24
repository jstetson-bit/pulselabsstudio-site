
(function () {
  
  if (!PLS.ready) { document.getElementById('soon').style.display = ''; return; }
  PLS.refresh().then(PLS.catalog).then(function (cat) {
    var grid = document.getElementById('catalogCards');
    var gamesPage = grid.dataset.catalog === 'games';
    var gameIds = new Set(['1992', '1992-blender', '1992-desert-drift', 'desert-drift']);
    function isGame(product) {
      return gameIds.has(product.id) || /^1992(?:[-_ ]|$)/i.test(product.id) ||
        /^(?:game|games)$/i.test(product.category || product.kind || '') ||
        (Array.isArray(product.bundle) && product.bundle.length > 0 &&
          product.bundle.every(function (id) { return gameIds.has(id); }));
    }
    var byId = {};
    cat = cat.filter(function (product) { return isGame(product) === gamesPage; });
    cat.forEach(function (product) { byId[product.id] = product; });
    // products on sale that aren't in the static list (bundles, new apps) get a card too
    cat.forEach(function (p) { if (!grid.querySelector('[data-pid="' + p.id + '"]')) { var d = document.createElement('div'); d.className = 'card'; d.dataset.title = p.name; d.dataset.platform = d.textContent; d.setAttribute('data-pid', p.id);
      d.innerHTML = '<h2 style="margin:0;font-size:20px">' + PLS.esc(p.name) + '</h2><div class="sys">' + PLS.sys(p.systems) + '</div><p style="margin:6px 0 12px">' + PLS.esc(p.purpose) + (p.bundle && p.bundle.length ? '<br><span class="save">Bundle: ' + p.bundle.length + ' apps</span>' : '') + '</p><div class="buy"></div>'; d.dataset.platform = d.querySelector('.sys').textContent; grid.appendChild(d); } });
    Array.prototype.forEach.call(grid.querySelectorAll('[data-pid]'), function (card) {
      var p = byId[card.getAttribute('data-pid')], buy = card.querySelector('.buy');
      if (card.getAttribute('data-free')) { buy.innerHTML = '<a class="btn" href="' + card.getAttribute('data-free') + '">Free · Open it</a>'; return; }
      // an app that is already in a store has its own button: no "Coming soon" under it
      if (!p && (gamesPage || card.querySelector('[data-chrome-install], .storebadge[href^="http"]'))) return;
      if (!p) { if (!/coming soon|in testing|in development/i.test(card.textContent)) buy.innerHTML = '<span class="badge">Coming soon</span>'; return; }
      var save = p.play_cents && p.play_cents > p.price_cents ? '<span class="play">' + PLS.money(p.play_cents) + ' on Play</span> <span class="save">save ' + PLS.money(p.play_cents - p.price_cents) + '</span>' : '';
      buy.innerHTML = '<div><span class="price">' + PLS.money(p.price_cents) + '</span> ' + save + '</div><button class="btn" style="margin-top:10px" data-add="' + PLS.esc(p.id) + '">' + (card.hasAttribute('data-pro-offer') ? 'Add Pro to cart' : 'Add to cart') + '</button>';
    });
    grid.addEventListener('click', function (e) { var b = e.target.closest('[data-add]'); if (!b) return; PLS.add(b.getAttribute('data-add')).then(function () { PLS.toast('Added to your cart'); }); });
  }).catch(function () { document.getElementById('soon').style.display = ''; document.getElementById('soon').textContent = 'Prices could not load right now. Try again in a moment.'; });
})();
