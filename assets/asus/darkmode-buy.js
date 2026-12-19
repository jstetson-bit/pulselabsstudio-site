(function () {
  var box = document.getElementById('pdBuy');
  if (!PLS.ready) { box.innerHTML = '<span class="badge">Pro opens soon</span>'; return; }
  PLS.catalog().then(function (list) {
    var p = (list || []).filter(function (x) { return x.id === 'pulse-dark-pro'; })[0];
    if (!p) { box.innerHTML = '<span class="badge">Pro opens soon</span>'; return; }
    box.innerHTML = '<button class="btn" data-add="pulse-dark-pro">Add Pulse Darkmode Pro to cart</button>';
    box.querySelector('button').onclick = function () { PLS.add('pulse-dark-pro'); location.href = '/cart.html'; };
  }).catch(function () { box.innerHTML = '<span class="badge">Pro opens soon</span>'; });
})();
