const V="pursuit-7";
const FD=["omelette-l", "1f32d", "1f32e-l", "1f32f-l", "1f330", "1f334", "1f33b", "1f33d", "1f33e", "1f344", "1f345", "1f347", "1f34a", "1f34c", "1f34e", "1f350", "1f353", "1f354", "1f354-l", "1f355", "1f355-l", "1f357", "1f357-l", "1f35a", "1f35a-l", "1f35b", "1f35b-l", "1f35c", "1f35c-l", "1f35d", "1f35d-l", "1f35e", "1f35e-l", "1f35f", "1f360", "1f36a-l", "1f36b", "1f36f", "1f370-l", "1f372-l", "1f376", "1f377", "1f37a", "1f37d", "1f41f", "1f41f-l", "1f950", "1f951", "1f952", "1f953", "1f954", "1f955", "1f956", "1f957-l", "1f958", "1f958-l", "1f959", "1f95a", "1f95b", "1f95c", "1f95d", "1f95e-l", "1f95f", "1f95f-l", "1f963", "1f963-l", "1f964", "1f964-l", "1f965", "1f966", "1f969", "1f969-l", "1f96a", "1f96a-l", "1f96b", "1f96c", "1f990", "1f9c0", "1f9c1-l", "1f9c2", "1f9c3", "1f9c5", "1f9c6-l", "1f9c7-l", "1f9c8", "1fad0", "1fad1", "1fad2", "1fad3", "1fad8", "1fadb"];
const FILES=["./","index.html","style.css","icons.js","body.js","data.js","app.js","manifest.webmanifest","vendor/zxing.js","vendor/zxing_reader.wasm","vendor/archivo.woff2","icons/pursuit-192.png","icons/pursuit-512.png","icons/pursuit-180.png",...FD.map(x=>`food/${x}.webp`)];
self.addEventListener("install",e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:"reload"})))).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("pursuit-")&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=="GET"||u.origin!==location.origin)return;
  e.respondWith(caches.open(V).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)));
});
