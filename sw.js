var CACHE='clock-v24';
var SHELL=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable-512.png'];
self.addEventListener('install',function(e){
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(SHELL);}).catch(function(){}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){return k!==CACHE;}).map(function(k){return caches.delete(k);}));
  }).then(function(){return self.clients.claim();}));
});
self.addEventListener('message',function(e){ if(e.data==='skipWaiting'){ self.skipWaiting(); } });
self.addEventListener('fetch',function(e){
  var req=e.request;
  if(req.method!=='GET') return;
  if(req.mode==='navigate'){
    /* the document is always fetched fresh; the cache is only an offline fallback */
    e.respondWith(fetch(req,{cache:'no-store'}).then(function(r){
      var cp=r.clone();
      caches.open(CACHE).then(function(c){c.put('./index.html',cp);});
      return r;
    }).catch(function(){ return caches.match('./index.html'); }));
    return;
  }
  /* static assets: serve from cache, refresh in the background */
  e.respondWith(caches.match(req).then(function(hit){
    var net=fetch(req).then(function(r){
      if(r && r.ok){ var cp=r.clone(); caches.open(CACHE).then(function(c){c.put(req,cp);}); }
      return r;
    }).catch(function(){ return hit; });
    return hit || net;
  }));
});
