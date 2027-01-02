const PREFIX = 'ztech-desktop-';
const CACHE = PREFIX + '3';
const SCOPE = self.registration.scope;
const assets = ['./desktop.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png', './store-media/builtin-calc.jpg', './store-media/builtin-code.jpg', './store-media/builtin-convert.jpg', './store-media/builtin-editor.jpg', './store-media/builtin-notes.jpg', './store-media/builtin-tasks.jpg', './store-media/builtin-timer.jpg'].map(path=>new URL(path,SCOPE).href);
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
  if(url.origin!==new URL(SCOPE).origin) return;
  // File downloads go straight to the browser/phone, never through Cache Storage:
  // cloning a big ZIP/APK into the cache stalls mobile downloads, and Range resume must pass through untouched.
  if(request.headers.has('range')) return;
  if(/\.(zip|apk|aab)$/i.test(url.pathname)) return;
  if(request.mode==='navigate'){
    event.respondWith((async()=>{
      const cache=await caches.open(CACHE);
      try{
        const live=await fetch(request);
        if(live.ok){try{await cache.put('./desktop.html',live.clone());}catch{}}
        return live;
      }catch{
        return (await cache.match(new URL('./desktop.html',SCOPE).href)) || Response.error();
      }
    })());
    return;
  }
  if(!assets.includes(url.href)) return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    const saved=await cache.match(request);
    if(saved) return saved;
    const live=await fetch(request);
    if(live.ok){try{await cache.put(request,live.clone());}catch{}}
    return live;
  })());
});
