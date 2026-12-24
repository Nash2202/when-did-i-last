// Opens instantly from the saved copy, with or without signal, then checks for a newer one in the
// background and tells the page if it finds one. The whole app is one page, so an update can't
// leave it half old and half new.
const APP="when-did-i-last",FILES=["./","manifest.webmanifest","fonts/special-gothic.woff2","fonts/special-gothic-condensed.woff2",
  "icons/icon-192.png","icons/icon-512.png","icons/icon-maskable-512.png","icons/apple-touch-icon.png"];
const when=r=>Date.parse(r.headers.get("last-modified"))||0;
async function refresh(everything){
  const c=await caches.open(APP),old=await c.match("./"),was=old&&await old.clone().text();
  const page=await fetch("./",{cache:"no-cache"});if(!page.ok)throw Error("page");
  const now=await page.clone().text();
  if(old&&when(page)<when(old))return; // GitHub's servers don't all update at once, so never go backwards
  if(was==now&&!everything)return;
  const rest=await Promise.all(FILES.slice(1).map(async f=>{const r=await fetch(f,{cache:"no-cache"});if(!r.ok)throw Error(f);return[f,r]}));
  for(const[f,r]of[...rest,["./",page]])await c.put(f,r);
  if(was&&was!=now)for(const w of await clients.matchAll())w.postMessage("new version");
}
let busy=null;const check=()=>busy=busy||refresh().catch(()=>{}).finally(()=>{busy=null});
addEventListener("install",e=>{skipWaiting();e.waitUntil(refresh(true))});
addEventListener("activate",e=>e.waitUntil(clients.claim()));
addEventListener("message",e=>{if(e.data=="check")e.waitUntil(check())});
addEventListener("fetch",e=>{
  if(e.request.method!="GET"||new URL(e.request.url).origin!=location.origin)return;
  const page=e.request.mode=="navigate",a=caches.open(APP).then(c=>c.match(page?"./":e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request));
  e.respondWith(a);
  if(page)e.waitUntil(a.then(check,()=>{}));
});
