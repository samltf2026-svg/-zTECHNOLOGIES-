const PREFIX = 'ztech-workspace-';
const CACHE = PREFIX + '3';
const SCOPE = self.registration.scope;
const assets = ['./', './manifest.webmanifest', './app.js', './style.css', './icon-180.png', './icon-192.png', './icon-512.png', './apps/tools.css', './apps/common.js', './apps/browser.html', './apps/browser.js', './apps/gallery.html', './apps/gallery.js', './apps/utilities.html', './apps/utilities.js'].map(path=>new URL(path,SCOPE).href);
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
    try{
      const live=await fetch(request,{cache:'no-cache'});
      if(live.ok && !live.redirected) {try{await cache.put(key,live.clone());}catch{}}
      if(live.ok) return live;
      return (await cache.match(key)) || live;
    }catch{ return (await cache.match(key)) || Response.error(); }
  })());
});
