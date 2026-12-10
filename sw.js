const CACHE='ledger-v6';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>Promise.all(['./','manifest.json','icon-192.png','icon-512.png','HindSiliguri-Regular.woff2','HindSiliguri-Medium.woff2','HindSiliguri-SemiBold.woff2','HindSiliguri-Bold.woff2'].map(u=>c.add(u).catch(()=>{})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
/* newest copy from the internet first; the saved copy only when offline. Server data is never cached. */
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  const lib=u.host==='cdnjs.cloudflare.com'||(u.host==='www.gstatic.com'&&u.pathname.startsWith('/firebasejs/'));
  if(r.method!=='GET'||!(lib||u.origin===location.origin))return;
  e.respondWith(fetch(r).then(res=>{
    if(res.ok||res.type==='opaque'){const copy=res.clone();caches.open(CACHE).then(c=>c.put(r,copy))}
    /* a direct link like /history is not a real file: open the app instead of the 404 page */
    else if(r.mode==='navigate')return caches.match('./').then(hit=>hit||res);
    return res;
  }).catch(()=>caches.match(r).then(hit=>hit||(r.mode==='navigate'?caches.match('./'):Response.error()))));
});
