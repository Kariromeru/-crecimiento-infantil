const PREFIX="karina-crecimiento-";
const CACHE=PREFIX+"0.2.0";
const FILES=["./","./index.html","./styles.css","./engine.js","./charts.js","./report.js","./app.js","./manifest.webmanifest","./assets/icon-192.png","./assets/icon-512.png","./assets/icon-maskable-512.png","./data/weianthro.txt","./data/lenanthro.txt","./data/hcanthro.txt","./data/wflanthro.txt","./data/wfhanthro.txt","./data/bmianthro.txt","./docs/REFERENCIAS.md"];
const urls=new Set(FILES.map(f=>new URL(f,self.registration.scope).href));
self.addEventListener("install",event=>event.waitUntil((async()=>{const cache=await caches.open(CACHE);await cache.addAll(FILES.map(f=>new Request(new URL(f,self.registration.scope),{cache:"reload"})));await self.skipWaiting();})()));
self.addEventListener("activate",event=>event.waitUntil((async()=>{for(const k of await caches.keys()){if(k!==CACHE&&(k.startsWith(PREFIX)||k==="crecimiento-infantil-etapa1-v1"))await caches.delete(k);}await self.clients.claim();})()));
self.addEventListener("fetch",event=>{
  if(event.request.method!=="GET")return;
  const u=new URL(event.request.url);
  if(u.origin!==self.location.origin||!u.href.startsWith(self.registration.scope)||u.search)return;
  if(event.request.mode==="navigate"&&(u.href===self.registration.scope||u.href===new URL("./index.html",self.registration.scope).href)){
    event.respondWith((async()=>{const c=await caches.open(CACHE);return await c.match(new URL("./index.html",self.registration.scope).href)||fetch(event.request);})());return;
  }
  if(urls.has(u.href))event.respondWith((async()=>{const c=await caches.open(CACHE);return await c.match(u.href)||fetch(event.request);})());
});
