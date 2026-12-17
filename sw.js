// Bei jeder neuen Spielversion VERSION hochzählen, dann holt sich die App das Update.
const VERSION='380';
const C='anpfiff-'+VERSION;
const FILES=['./','index.html','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','icons/maskable-192.png','icons/maskable-512.png','icons/apple-touch-icon.png','icons/icon-180.png','icons/icon-32.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&k!=='anpfiff-privat').map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;
 if(r.mode==='navigate'){e.respondWith(priv().then(p=>p||net(r)));return}
 e.respondWith(net(r))});
const HT={headers:{'Content-Type':'text/html; charset=utf-8'}};
const BAR="<script>addEventListener('load',function(){if(document.getElementById('fwmbar'))return;var V='"+VERSION+"',d=document.createElement('div');d.id='fwmbar';d.setAttribute('role','status');"+
 "d.style.cssText='position:fixed;left:8px;right:8px;top:calc(env(safe-area-inset-top,0px) + 8px);z-index:99999;max-width:560px;margin:0 auto;background:#1d2b22;color:#fff;border:2px solid #FFD84D;border-radius:12px;padding:10px 12px;font:14px/1.35 system-ui,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.5)';"+
 "var bs='flex:1;min-width:120px;min-height:44px;border-radius:10px;font:700 14px system-ui,sans-serif;cursor:pointer';"+
 "d.innerHTML='<b>Neue Version '+V+' ist da.</b> Du spielst noch mit einer alten privaten Datei. Wähle die neue Datei <b>anpfiff-privat-'+V+'.html</b> oder spiel ohne echte Namen weiter.<div style=\"display:flex;gap:8px;margin-top:8px;flex-wrap:wrap\"><button id=\"fwmpick\" style=\"'+bs+';background:#FFD84D;color:#1d2b22;border:0\">Datei wählen</button><button data-act=\"nmchk\" style=\"'+bs+';background:transparent;color:#fff;border:2px solid #fff\">Ohne echte Namen</button></div><input id=\"nmpack\" type=\"file\" accept=\".html,text/html\" style=\"display:none\">';"+
 "document.body.appendChild(d);document.getElementById('fwmpick').onclick=function(){d.querySelector('input').click()}})<\/script>";
function priv(){return caches.open('anpfiff-privat').then(c=>c.match('privat-an').then(on=>on?c.match('privat.html'):null)).then(res=>{if(!res)return null;
 return res.text().then(t=>{if(/var APPVER="\d+"/.test(t))return new Response(t,HT);const i=t.lastIndexOf('</body>');return new Response(i>=0?t.slice(0,i)+BAR+t.slice(i):t+BAR,HT)})}).catch(()=>null)}
function net(r){return fetch(r).then(res=>{if((res.ok&&(res.type==='basic'||res.type==='cors'))||res.type==='opaque'){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res})
 .catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||(r.mode==='navigate'?caches.match('index.html'):Response.error())))}
