// Mon carnet émotionnel : fonctionnement hors connexion.
// Tes données ne passent jamais par ici : elles restent dans le stockage de l'appareil.
const CACHE="carnet-v1";
const SHELL=["./","./index.html","./manifest.webmanifest","./icon-192.png","./icon-512.png","./apple-touch-icon.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  const r=e.request;if(r.method!=="GET")return;
  const u=new URL(r.url);
  if(u.origin===location.origin){
    // l'application : ce qui est en cache d'abord, mise à jour en arrière-plan
    e.respondWith(caches.open(CACHE).then(async c=>{
      const hit=await c.match(r,{ignoreSearch:true})||(r.mode==="navigate"?await c.match("./index.html"):null);
      const net=fetch(r).then(res=>{if(res&&res.ok)c.put(r,res.clone());return res}).catch(()=>null);
      return hit||(await net)||new Response("Hors connexion",{status:503});
    }));
  }else if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){
    // polices : gardées pour l'usage hors connexion
    e.respondWith(caches.open(CACHE).then(async c=>{const hit=await c.match(r);if(hit)return hit;try{const res=await fetch(r);c.put(r,res.clone());return res}catch(err){return new Response("",{status:503})}}));
  }
});
