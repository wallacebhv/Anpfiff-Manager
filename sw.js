// Bei jeder neuen Spielversion VERSION hochzählen, dann holt sich die App das Update.
const VERSION='406';
const C='anpfiff-'+VERSION;
const FILES=['./','index.html','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','icons/maskable-192.png','icons/maskable-512.png','icons/apple-touch-icon.png','icons/icon-180.png','icons/icon-32.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&k!=='anpfiff-privat').map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;
 if(r.mode==='navigate'){if(/[?&]reset(=|&|$)/.test(r.url)){e.respondWith(caches.open('anpfiff-privat').then(c=>Promise.all([c.delete('privat-an'),c.delete('privat.html')])).catch(()=>0).then(()=>new Response('<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width"><body style="font:18px system-ui;background:#173a28;color:#fff;padding:24px"><h2>Zurückgesetzt</h2><p>Die gespeicherte private Datei ist gelöscht. Dein Spielstand bleibt.</p><p><a href="./" onclick="try{localStorage.setItem(&#39;fwm-names&#39;,&#39;c&#39;);localStorage.removeItem(&#39;fwm-pack&#39;);localStorage.removeItem(&#39;fwm-packver&#39;)}catch(e){}" style="display:inline-block;background:#FFD84D;color:#1d2b22;padding:14px 22px;border-radius:12px;font-weight:700;text-decoration:none">Zum Spiel</a></p><p style="font-size:13px;opacity:.7">App-Stand '+VERSION+'.'+STAND+'</p>',HT)));return}
  e.respondWith(priv().then(p=>p||net(r)));return}
 e.respondWith(net(r))});
const HT={headers:{'Content-Type':'text/html; charset=utf-8'}};
const STAND='7';
const BAR="<script>/* Wird vom Service Worker in alte private Dateien (ohne APPVER) eingebaut. Arbeitet selbstständig,\n   damit es auch mit ganz alten Dateien (z. B. 373 mit Admin-Bereich) klappt. 406 = aktuelle Version. */\n(function(init){if(document.body)init();else addEventListener('load',init)})(function(){if(document.getElementById('fwmbar'))return;var V=406;\n var d=document.createElement('div');d.id='fwmbar';d.setAttribute('role','status');\n d.style.cssText='position:fixed;left:8px;right:8px;top:calc(env(safe-area-inset-top,0px) + 8px);z-index:99999;max-width:560px;margin:0 auto;background:#1d2b22;color:#fff;border:2px solid #FFD84D;border-radius:12px;padding:10px 12px;font:14px/1.35 system-ui,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.5)';\n var bs='flex:1;min-width:120px;min-height:44px;border-radius:10px;font:700 14px system-ui,sans-serif;cursor:pointer;';\n d.innerHTML='<b>Neue Version '+V+' ist da.<\\/b> Du spielst noch mit einer alten privaten Datei. Wähle einmal deine Namens-Datei <b>anpfiff-namen.txt<\\/b>, dann kommen echte Namen bei jedem Update von selbst. Oder spiel ohne echte Namen weiter.'+\n  '<div style=\"display:flex;gap:8px;margin-top:8px;flex-wrap:wrap\"><button type=\"button\" id=\"fwmpick\" style=\"'+bs+'background:#FFD84D;color:#1d2b22;border:0\">Datei wählen<\\/button><button type=\"button\" id=\"fwmoff\" style=\"'+bs+'background:transparent;color:#fff;border:2px solid #fff\">Ohne echte Namen<\\/button><\\/div>'+\n  '<p id=\"fwmmsg\" style=\"margin:8px 0 0;font-weight:700;color:#FFD84D\"><\\/p><p style=\"margin:6px 0 0;font-size:11px;opacity:.6\">App-Stand '+V+'.7<\\/p><input id=\"fwmfile\" type=\"file\" style=\"display:none\">';\n document.body.appendChild(d);\n var msg=function(t){document.getElementById('fwmmsg').textContent=t};\n var priv=function(on,txt){return caches.open('anpfiff-privat').then(function(c){var ps=[on?c.put('privat-an',new Response('1')):c.delete('privat-an')];if(txt)ps.push(c.put('privat.html',new Response(txt,{headers:{'Content-Type':'text/html; charset=utf-8'}})));return Promise.all(ps)})};\n var go=function(){try{sessionStorage.setItem('fwm-skip-title','1')}catch(e){}location.reload()};\n document.getElementById('fwmpick').onclick=function(){document.getElementById('fwmfile').click()};\n document.getElementById('fwmoff').onclick=function(){msg('Einen Moment …');\n  /* Dateien ab 374 haben den Haken \"Echte Namen\": der speichert, tauscht zurück und lädt die öffentliche Seite */\n  var hb=document.createElement('button');hb.type='button';hb.setAttribute('data-act','nmchk');hb.style.display='none';d.appendChild(hb);hb.click();\n  /* ganz alte Dateien (373): selbst umschalten, die öffentliche Seite tauscht die Namen im Spielstand */\n  setTimeout(function(){try{localStorage.setItem('fwm-names','c')}catch(e){}priv(false).then(go,go)},1500)};\n document.getElementById('fwmfile').addEventListener('change',function(ev){var f=ev.target.files&&ev.target.files[0];ev.target.value='';if(!f)return;msg('Datei wird gelesen …');\n  var rd=new FileReader();rd.onerror=function(){msg('Die Datei ließ sich nicht lesen. Bitte noch einmal wählen.')};\n  rd.onload=function(){var t=String(rd.result||'');var kt=t.trim();\n   if(kt.indexOf('ANPFIFF-NAMEN:{')===0){var P=null;try{P=JSON.parse(kt.slice(14))}catch(e){}\n    if(!P||!P.inv||!P.blk){msg('Die Namens-Datei ist beschädigt. Bitte noch einmal herunterladen.');return}\n    caches.open('anpfiff-privat').then(function(c){return Promise.all([c.put('privat-namen',new Response(kt)),c.delete('privat-ver'),c.delete('privat.html'),c.put('privat-an',new Response('1'))])})\n    .then(function(){try{localStorage.setItem('fwm-pack','1');localStorage.setItem('fwm-key','1');localStorage.setItem('fwm-packver','999999');localStorage.setItem('fwm-names','o')}catch(e){}msg('Namen gespeichert, Spiel startet neu …');go()},\n     function(){msg('Speichern hat nicht geklappt (Speicher voll?).')});return}\n   var m=/var APPVER=\"(\\d+)\"/.exec(t);\n   if(t.length<500000||t.indexOf('var NMIG=')<0){msg('Das ist nicht die private Datei ('+f.name+', '+Math.round(t.length/1024)+' KB). Bitte anpfiff-namen.txt wählen.');return}\n   if(!m||+m[1]<V){msg('Diese Datei ist zu alt'+(m?' (Version '+m[1]+')':'')+'. Bitte die Namens-Datei anpfiff-namen.txt wählen.');return}\n   msg('Gespeichert, Spiel startet neu …');\n   try{localStorage.setItem('fwm-pack','1');localStorage.setItem('fwm-packver',m[1]);localStorage.setItem('fwm-names','o')}catch(e){}\n   priv(true,t).then(go,function(){msg('Speichern hat nicht geklappt (Speicher voll?).')})};\n  rd.readAsText(f)})});\n</script>";
/* Ab 382: Mit gespeicherter Namens-Datei ("privat-namen", einmal von Marcel geladen) setzt die App
   in jeder neuen öffentlichen Version die echten Namen selbst ein (nmApply) und merkt sich das Ergebnis je VERSION. */
/* Setzt mit der Namens-Datei (anpfiff-namen.txt) die echten Namen in die öffentliche Spielseite ein.
   Gleiche Logik wie namepack.py apply(); wird von sw.js benutzt. Kein DOM nötig. */
function nmApply(pub,P){
 var isW=function(c){if(!c)return false;var x=c.charCodeAt(0);return (x>=48&&x<=57)||(x>=65&&x<=90)||(x>=97&&x<=122)||(x>=0xC0&&x<=0xFF)};
 P.rep.forEach(function(r){pub=pub.split(r[0]).join(r[1])});
 var s=pub,gi=s.indexOf('var NMIG='),lib=s.lastIndexOf('</script>',gi);
 var blocks=function(s){var o=[],i,m,a,b;
  i=s.indexOf('var NMIG=');o.push(['nmig',i,s.indexOf('};',i)+2]);
  i=s.indexOf('var DEFC={');o.push(['defc',i,s.indexOf('};',i)+2]);
  m=/var SNO=\{[^{}]*\};/.exec(s);o.push(['sno',m.index,m.index+m[0].length]);
  a=s.indexOf('{return {n:x[0],g:x[1],a:x[2]}})}\n',s.indexOf('var REALY={};'));a=s.indexOf('\n',a)+1;o.push(['realy',a,s.indexOf('})();\nvar EXTNOW',a)]);
  a=s.indexOf('var NMODE="c";');b=a+14;if(s.substr(b,4)==='try{')b=s.indexOf('catch(e){}',b)+10;o.push(['nmode',a,b]);return o};
 var ex=[[0,lib]];blocks(s).forEach(function(x){ex.push([x[1],x[2]])});
 [['var CRB={','};'],['var PLREN={','};']].forEach(function(k){var a=s.indexOf(k[0]);if(a>=0)ex.push([a,s.indexOf(k[1],a)+k[1].length])});
 var re=/data:[a-z\/+.-]+;base64,[A-Za-z0-9+\/=]+/g,m;re.lastIndex=lib;while((m=re.exec(s)))ex.push([m.index,m.index+m[0].length]);
 re=/"SNO":\{[^{}]*\}/g;while((m=re.exec(s)))ex.push([m.index,m.index+m[0].length]);
 ex.sort(function(a,b){return a[0]-b[0]});
 var F=new Map(),names=Object.keys(P.inv).concat(Object.keys(P.amb));
 names.sort(function(a,b){return b.length-a.length}).forEach(function(n){var c=n[0];if(!F.has(c))F.set(c,[]);F.get(c).push(n)});
 var out=[],last=0,xi=0,i=lib,L=s.length;
 while(i<L){
  while(xi<ex.length&&ex[xi][1]<=i)xi++;
  if(xi<ex.length&&ex[xi][0]<=i){i=ex[xi][1];continue}
  var lst=F.get(s[i]);
  if(lst&&!isW(s[i-1])){var lim=xi<ex.length?ex[xi][0]:L,hit=null;
   for(var k=0;k<lst.length;k++){var n=lst[k];if(i+n.length<=lim&&s.startsWith(n,i)&&!isW(s[i+n.length])){hit=n;break}}
   if(hit){out.push(s.slice(last,i));var ctx=s.slice(Math.max(0,i-24),i);
    out.push(P.inv.hasOwnProperty(hit)?P.inv[hit]:(P.ctx[hit+'|'+ctx]||P.amb[hit]));i+=hit.length;last=i;continue}}
  i++}
 out.push(s.slice(last));s=out.join('');
 blocks(s).sort(function(a,b){return b[1]-a[1]}).forEach(function(x){s=s.slice(0,x[1])+P.blk[x[0]]+s.slice(x[2])});
 var k2=0;s=s.replace(/"SNO":\{\}/g,function(){return P.sno2[k2++]});
 return s}


async function namGet(c,nm){const vr=await c.match('privat-ver');if(vr&&(await vr.text())===VERSION){const h=await c.match('privat.html');if(h)return await h.text()}
 const r=await fetch('index.html',{cache:'no-store'}).catch(()=>caches.match('index.html',{ignoreSearch:true}));if(!r||!r.ok)throw new Error('index');
 const pub=await r.text();if(pub.indexOf('var APPVER="'+VERSION+'"')<0)throw new Error('ver');
 const t=nmApply(pub,JSON.parse((await nm.text()).replace(/^ANPFIFF-NAMEN:/,'')));
 await c.put('privat.html',new Response(t,HT));await c.put('privat-ver',new Response(VERSION));return t}
async function priv(){try{const c=await caches.open('anpfiff-privat');if(!await c.match('privat-an'))return null;
 const nm=await c.match('privat-namen');if(nm){try{return new Response(await namGet(c,nm),HT)}catch(e){const h=await c.match('privat.html');if(h)return new Response(await h.text(),HT)}}
 const res=await c.match('privat.html');if(!res)return null;const t=await res.text();
 const av=/var APPVER="(\d+)"/.exec(t);if(av&&+av[1]>=+VERSION)return new Response(t,HT);const i=t.lastIndexOf('</body>');return new Response(i>=0?t.slice(0,i)+BAR+t.slice(i):t+BAR,HT)}catch(e){return null}}
function net(r){return fetch(r).then(res=>{if((res.ok&&(res.type==='basic'||res.type==='cors'))||res.type==='opaque'){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res})
 .catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||(r.mode==='navigate'?caches.match('index.html'):Response.error())))}
