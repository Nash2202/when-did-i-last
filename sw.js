// Opens instantly from the saved copy, with or without signal, then fetches the
// latest in the background. A new version shows the next time it's opened.
// The whole app is one page, so an update can't leave it half old and half new.
const APP="when-did-i-last",FILES=["./","manifest.webmanifest","fonts/special-gothic.woff2","fonts/special-gothic-condensed.woff2",
  "icons/icon-192.png","icons/icon-512.png","icons/icon-maskable-512.png","icons/apple-touch-icon.png"];
async function refresh(){
  const c=await caches.open(APP);
  await Promise.all(FILES.map(async f=>{const r=await fetch(f,{cache:"no-cache"});if(!r.ok)throw Error(f);await c.put(f,r)}));
}
addEventListener("install",e=>{skipWaiting();e.waitUntil(refresh())});
addEventListener("activate",e=>e.waitUntil(clients.claim()));
addEventListener("fetch",e=>{
  if(e.request.method!="GET"||new URL(e.request.url).origin!=location.origin)return;
  const page=e.request.mode=="navigate",a=caches.open(APP).then(c=>c.match(page?"./":e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request));
  e.respondWith(a);
  if(page)e.waitUntil(a.then(refresh).catch(()=>{}));
});
