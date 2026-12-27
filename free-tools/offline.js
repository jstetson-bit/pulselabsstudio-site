/* Free tools keep working without a signal: the page and its parts are kept in this browser after the first visit. Nothing is sent. */
(function(){
'use strict';
if(!('serviceWorker' in navigator)||!window.isSecureContext)return;
addEventListener('load',function(){
 navigator.serviceWorker.register('/free-tools/sw.js').then(function(){return navigator.serviceWorker.ready}).then(function(r){
  var mine=performance.getEntriesByType('resource').map(function(e){return e.name}).concat(location.href.split('#')[0]).filter(function(u){return u.indexOf(location.origin+'/')===0});
  r.active.postMessage({keep:mine});
 }).catch(function(){});
});
})();
