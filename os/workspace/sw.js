const PREFIX = 'ztech-workspace-';
// Bump this revision whenever an asset in this shell changes.
const CACHE = PREFIX + '7';
const SCOPE = self.registration.scope;
const assets = ['./', './manifest.webmanifest', './app.js', './style.css', './icon-180.png', './icon-192.png', './icon-512.png', './apps/tools.css', './apps/common.js', './apps/browser.html', './apps/browser.js', './apps/gallery.html', './apps/gallery.js', './apps/utilities.html', './apps/utilities.js', './apps/files.html', './apps/files.js', './apps/planner.html', './apps/planner.js', './apps/budget.html', './apps/budget.js', './apps/media.html', './apps/media.js', './apps/settings.html', './apps/settings.js', './apps/assistant.html', './apps/assistant.js', './apps/publish.html', './apps/publish.js', './apps/store.html', './apps/store.js'].map(path=>new URL(path,SCOPE).href);
self.addEventListener('install', event=>event.waitUntil((async()=>{
  await (await caches.open(CACHE)).addAll(assets.map(url=>new Request(url,{cache:'reload'})));
  await self.skipWaiting();
})()));
self.addEventListener('activate', event=>event.waitUntil((async()=>{
  for(const key of await caches.keys()) if(key.startsWith(PREFIX) && key!==CACHE) await caches.delete(key);
  await self.clients.claim();
})()));
self.addEventListener('fetch', event=>{
  const {request}=event;
  if(request.method!=='GET') return;
  const url=new URL(request.url);
  const shell=request.mode==='navigate' && url.origin===new URL(SCOPE).origin && [new URL(SCOPE).pathname,new URL('index.html',SCOPE).pathname].includes(url.pathname);
  const key=shell?assets[0]:url.href;
  if(!assets.includes(key)) return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    const saved=await cache.match(key);
    if(saved) return saved;
    try {
      const live=await fetch(request);
      if(live.ok && !live.redirected) {try{await cache.put(key,live.clone());}catch{}}
      return live;
    } catch { return Response.error(); }
  })());
});
