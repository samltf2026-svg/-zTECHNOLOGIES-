const PREFIX = 'ztech-workspace-';
// Bump this revision whenever an asset in this shell changes.
const CACHE = PREFIX + '17';
const SCOPE = self.registration.scope;
const assets = ['./', './manifest.webmanifest', './app.js', './style.css', './icon-180.png', './icon-192.png', './icon-512.png', './apps/tools.css', './apps/common.js', './apps/browser.html', './apps/browser.js', './apps/gallery.html', './apps/gallery.js', './apps/utilities.html', './apps/utilities.js', './apps/files.html', './apps/files.js', './apps/planner.html', './apps/planner.js', './apps/budget.html', './apps/budget.js', './apps/media.html', './apps/media.js', './apps/settings.html', './apps/settings.js', './apps/assistant.html', './apps/assistant.js', './ai/index.html', './ai/ai.css', './ai/ai.js', './apps/publish.html', './apps/publish.js', './apps/store.html', './apps/store.js', './apps/email.html', './apps/builder.html', './apps/builder.js', './apps/games.html', './apps/games.js', './apps/icons/notes.svg', './apps/icons/tasks.svg', './apps/icons/calc.svg', './apps/icons/timer.svg', './apps/icons/convert.svg', './apps/icons/words.svg', './apps/icons/sketch.svg', './apps/icons/flash.svg', './apps/icons/clock.svg', './apps/icons/browser.svg', './apps/icons/gallery.svg', './apps/icons/utilities.svg', './apps/icons/files.svg', './apps/icons/planner.svg', './apps/icons/budget.svg', './apps/icons/media.svg', './apps/icons/assistant.svg', './apps/icons/settings.svg', './apps/icons/publish.svg', './apps/icons/store.svg', './apps/icons/email.svg', './apps/icons/builder.svg', './apps/icons/games.svg', './apps/icons/studio.svg', './apps/icons/software.svg', './apps/icons/desktop.svg', './apps/icons/console.svg', './apps/store-media/visual-studio-code/icon.png', './apps/store-media/visual-studio-code/shot-editor.jpg', './apps/store-media/visual-studio-code/shot-og.jpg', './apps/store-media/roblox-studio/icon.png', './apps/store-media/roblox-studio/shot-editor.jpg', './apps/store-media/roblox-studio/shot-og.jpg', './apps/store-media/roblox-studio/shot-select.jpg', './apps/store-media/steam/icon.svg', './apps/store-media/steam/shot-about.jpg', './apps/store-media/steam/shot-community.jpg', './apps/store-media/steam/shot-og.jpg', './apps/store-media/z/games/shot.jpg', './apps/store-media/z/settings/shot.jpg', './apps/store-media/z/assistant/shot.jpg', './apps/store-media/z/publish/shot.jpg', './apps/store-media/z/gallery/shot.jpg', './apps/store-media/z/builder/shot.jpg', './apps/store-media/z/email/shot.jpg', './apps/store-media/z/browser/shot.jpg', './apps/store-media/z/budget/shot.jpg', './apps/store-media/z/os-downloads/shot.jpg', './apps/store-media/z/ai-page/shot.jpg', './apps/store-media/z/files/shot.jpg', './apps/store-media/z/planner/shot.jpg', './apps/store-media/z/workspace-home/shot.jpg', './apps/store-media/z/desktop/shot.jpg', './apps/store-media/z/media/shot.jpg', './apps/store-media/z/creators/shot.jpg', './apps/store-media/z/code/shot.jpg', './apps/store-media/microsoft-store/icon.png', './apps/store-media/microsoft-store/shot-store.jpg', './apps/store-media/microsoft-store/shot-wallpaper.jpg'].map(path=>new URL(path,SCOPE).href);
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
  // File downloads must never go through the cache: cloning a big ZIP/APK into Cache Storage stalls mobile downloads and breaks resume.
  if(request.headers.has('range')) return;
  if(/\.(zip|apk|aab)$/i.test(url.pathname)) return;
  const shell=request.mode==='navigate' && url.origin===new URL(SCOPE).origin && [new URL(SCOPE).pathname,new URL('index.html',SCOPE).pathname].includes(url.pathname);
  let key=shell?assets[0]:url.href;
  if(request.mode==='navigate' && key.endsWith('/ai/')) key+='index.html';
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
