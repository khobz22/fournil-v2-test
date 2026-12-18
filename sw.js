const CACHE='fournil-v2-alpha25-public';
const ASSETS=['./','./index.html','./manifest.json','./icons/khobz-v23-192.png','./icons/khobz-v23-512.png','./icons/khobz-v23-maskable-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS.map(a=>new Request(a,{cache:'reload'}))))));
self.addEventListener('message',e=>{if(e.data?.type==='SKIP_WAITING')e.waitUntil(self.skipWaiting())});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('fournil-v2-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url),scope=new URL(self.registration.scope);
 if(e.request.method!=='GET'||url.origin!==scope.origin||!e.request.url.startsWith(scope.href))return;
 const root=url.pathname===scope.pathname||url.pathname===new URL('index.html',scope).pathname;
 if(e.request.mode==='navigate'&&root){
  e.respondWith(caches.open(CACHE).then(c=>c.match('./index.html')).then(r=>r||fetch(e.request)));return;
 }
 if(url.pathname===new URL('manifest.json',scope).pathname){
  e.respondWith((async()=>{
   try{const response=await fetch(e.request,{cache:'no-cache'});if(response.ok)return response;}catch{}
   const cached=await (await caches.open(CACHE)).match('./manifest.json');
   return cached||fetch(e.request);
  })());return;
 }
 e.respondWith(caches.open(CACHE).then(c=>c.match(e.request)).then(r=>r||fetch(e.request)));
});
