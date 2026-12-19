(() => {
 const $ = id => document.getElementById(id);
  var who = ''; try { if (localStorage.getItem('pls.vk')) who = localStorage.getItem('pls.who') || 'Downloads'; } catch (e) {}
  if (who) $('logTxt').textContent = who; else if (PLS.user()) $('logTxt').textContent = 'Account';
  $('logBtn').onclick = function (event) { event.preventDefault(); if (who) { location.href = '/downloads.html'; return; } if (PLS.user()) { location.href = '/account.html'; return; } $('popLog').showModal(); $('lEmail').focus(); };
  $('logForm').onsubmit = function (e) {
    e.preventDefault(); var m = $('logMsg');
    var nm = $('lEmail').value.trim();
    if (nm.indexOf('@') < 0) { // a name: hand it to the private downloads sign-in, which checks it and unlocks
      try { sessionStorage.setItem('pls.handoff', JSON.stringify({ n: nm, p: $('lPass').value })); } catch (x) {}
      $('lPass').value = ''; location.href = '/downloads.html'; return;
    }
    if (!PLS.ready) { m.className = 'msg'; m.textContent = 'Accounts open with the store. Coming soon.'; return; }
    m.className = 'msg'; m.textContent = 'Logging in…';
    PLS.signIn($('lEmail').value.trim(), $('lPass').value).then(function () { location.href = '/account.html'; })
      .catch(function (err) { m.className = 'msg err'; m.textContent = /invalid/i.test(err.message) ? 'That email and password don\'t match.' : (/confirm/i.test(err.message) ? 'Check your email and tap the link we sent first.' : 'Could not log in right now. Try again.'); });
  };
})();
