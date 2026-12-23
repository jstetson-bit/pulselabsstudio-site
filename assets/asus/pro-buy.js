/* Buy boxes for Pro products: <div data-pro-buy="pulse-focus-pro" data-name="Pulse Focus Pro"></div>.
   The store's own catalog decides: price and button show only while the product is on sale, so a page never sells
   something the store can't deliver yet. (Pulse Darkmode has its own older copy, darkmode-buy.js.) */
(function () {
  var boxes = document.querySelectorAll('[data-pro-buy]');
  if (!boxes.length || !window.PLS) return;
  function each(fn) { Array.prototype.forEach.call(boxes, fn); }
  function soon(b) { b.innerHTML = '<span class="badge">Pro goes on sale soon</span>'; }
  if (!PLS.ready) { each(soon); return; }
  PLS.catalog().then(function (list) {
    each(function (b) {
      var id = b.getAttribute('data-pro-buy'), p = (list || []).filter(function (x) { return x.id === id && x.paddle_price; })[0];
      if (!p) { soon(b); return; }
      b.innerHTML = '<button class="button">Buy ' + PLS.esc(b.getAttribute('data-name') || p.name) + ' · ' + PLS.money(p.price_cents) + '</button><p class="count">One payment, tax included. 30-day refund.</p>';
      b.querySelector('button').onclick = function () { PLS.add(id).then(function () { location.href = '/cart.html'; }); };
    });
  }).catch(function () { each(soon); });
})();
