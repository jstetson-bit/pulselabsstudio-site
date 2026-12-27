/* The newest page from the network when there is one, the kept copy when there isn't (or when it takes longer than four seconds). Only for pages under /free-tools/. */
var STORE='free-tools';
self.addEventListener('install',function(){self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim())});
self.addEventListener('message',function(e){
 var list=(e.data&&e.data.keep)||[];
 e.waitUntil(caches.open(STORE).then(function(c){return Promise.all(list.map(function(u){return c.match(u).then(function(had){return had||c.add(u).catch(function(){})})}))}));
});
self.addEventListener('fetch',function(e){
 var q=e.request;if(q.method!=='GET'||q.headers.has('range')||new URL(q.url).origin!==location.origin)return;
 e.respondWith(caches.open(STORE).then(function(c){
  var net=fetch(q).then(function(r){if(r.status===200)c.put(q,r.clone());return r});
  return c.match(q).then(function(had){
   if(!had)return net;
   return Promise.race([net,new Promise(function(ok){setTimeout(function(){ok(had)},4000)})]).catch(function(){return had});
  });
 }));
});
