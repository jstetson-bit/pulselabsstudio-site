
(function () {
  
  if (!PLS.ready) { document.getElementById('soon').style.display = ''; return; }
  PLS.refresh().then(PLS.catalog).then(function (cat) {
    var byId = {}; cat.forEach(function (p) { byId[p.id] = p; });
    var grid = document.getElementById('catalogCards');
    // products on sale that aren't in the static list (bundles, new apps) get a card too
    cat.forEach(function (p) { if (!grid.querySelector('[data-pid="' + p.id + '"]')) { var d = document.createElement('div'); d.className = 'card'; d.dataset.title = p.name; d.dataset.platform = d.textContent; d.setAttribute('data-pid', p.id);
      d.innerHTML = '<h2 style="margin:0;font-size:20px">' + PLS.esc(p.name) + '</h2><div class="sys">' + PLS.sys(p.systems) + '</div><p style="margin:6px 0 12px">' + PLS.esc(p.purpose) + (p.bundle && p.bundle.length ? '<br><span class="save">Bundle: ' + p.bundle.length + ' apps</span>' : '') + '</p><div class="buy"></div>'; d.dataset.platform = d.querySelector('.sys').textContent; grid.appendChild(d); } });
    Array.prototype.forEach.call(grid.querySelectorAll('[data-pid]'), function (card) {
      var p = byId[card.getAttribute('data-pid')], buy = card.querySelector('.buy');
      if (card.getAttribute('data-free')) { buy.innerHTML = '<a class="btn" href="' + card.getAttribute('data-free') + '">Free · Open it</a>'; return; }
      if (!p) { buy.innerHTML = '<span class="badge">Coming soon</span>'; return; }
      var save = p.play_cents && p.play_cents > p.price_cents ? '<span class="play">' + PLS.money(p.play_cents) + ' on Play</span> <span class="save">save ' + PLS.money(p.play_cents - p.price_cents) + '</span>' : '';
      buy.innerHTML = '<div><span class="price">' + PLS.money(p.price_cents) + '</span> ' + save + '</div><button class="btn" style="margin-top:10px" data-add="' + PLS.esc(p.id) + '">Add to cart</button>';
    });
    grid.addEventListener('click', function (e) { var b = e.target.closest('[data-add]'); if (!b) return; PLS.add(b.getAttribute('data-add')).then(function () { PLS.toast('Added to your cart'); }); });
  }).catch(function () { document.getElementById('soon').style.display = ''; document.getElementById('soon').textContent = 'Prices could not load right now. Try again in a moment.'; });
})();
