// Bei jeder neuen Spielversion VERSION hochzählen, dann holt sich die App das Update.
const VERSION='374';
const C='anpfiff-'+VERSION;
const FILES=['./','index.html','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','icons/maskable-192.png','icons/maskable-512.png','icons/apple-touch-icon.png','icons/icon-180.png','icons/icon-32.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&k!=='anpfiff-privat').map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;
 if(r.mode==='navigate'){e.respondWith(caches.open('anpfiff-privat').then(c=>c.match('privat-an').then(on=>on?c.match('privat.html'):null)).catch(()=>null).then(p=>p||net(r)));return}
 e.respondWith(net(r))});
function net(r){return fetch(r).then(res=>{if((res.ok&&(res.type==='basic'||res.type==='cors'))||res.type==='opaque'){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res})
 .catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||(r.mode==='navigate'?caches.match('index.html'):Response.error())))}
