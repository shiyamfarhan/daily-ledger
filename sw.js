const CACHE='ledger-v9';
const FILES=['./','manifest.json','icon-192.png','icon-512.png','HindSiliguri-Regular.woff2','HindSiliguri-Medium.woff2','HindSiliguri-SemiBold.woff2','HindSiliguri-Bold.woff2','BalooDa2-Digits.woff2'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>Promise.all(FILES.map(u=>c.add(new Request(u,{cache:'reload'})).catch(()=>{})))))});
/* delete only this app's old caches: other apps on the same github.io address keep theirs */
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('ledger-')&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
/* always ask the server for the newest copy; the saved copy only when offline. Server data is never cached. */
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  const own=u.origin===location.origin;
  const lib=u.host==='cdnjs.cloudflare.com'||(u.host==='www.gstatic.com'&&u.pathname.startsWith('/firebasejs/'));
  if(r.method!=='GET'||!(own||lib))return;
  const save=(key,res)=>{if(res.ok||res.type==='opaque'){const copy=res.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put(key,copy)))}return res};
  /* fonts never change: use the saved file, otherwise the browser's own normal request */
  if(own&&u.pathname.endsWith('.woff2')){
    e.respondWith(caches.open(CACHE).then(c=>c.match(r.url).then(hit=>hit||fetch(r).then(res=>{if(res.ok)c.put(r.url,res.clone());return res}))));
    return;
  }
  /* 'no-cache' stops the browser handing back its own 10-minute-old copy */
  const net=own?fetch(r.url,{cache:'no-cache',credentials:'same-origin'}):fetch(r);
  e.respondWith(net.then(res=>{
    if(r.mode==='navigate'){
      if(res.redirected)return Response.redirect(res.url);
      /* a direct link like /history is not a real file: open the newest app instead */
      if(!res.ok)return fetch('./',{cache:'no-cache'}).then(x=>save('./',x)).catch(()=>caches.match('./').then(hit=>hit||res));
    }
    return save(r,res);
  }).catch(()=>caches.match(r).then(hit=>hit||(r.mode==='navigate'?caches.match('./'):Response.error()))));
});
