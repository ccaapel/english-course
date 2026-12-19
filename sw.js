// abre sem internet: a casca vem da rede quando dá e do aparelho quando não dá; áudio já ouvido fica guardado
const V='ec-1ece82b123',AUDIO='ec-audio-83339dad02',CASCA=["./","index.html","estilo.css","porta.css","porta.js","base.js","icones.js","anel.js","formas.js","voz.js","guia.js","trilho.js","app.js","missao.js","inicio.js","cofre.json","dados.json.bin","manifest.webmanifest","icone-180.png"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(CASCA)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('ec-')&&k!==V&&k!==AUDIO).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET')return;
  const fonte=/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname),audio=u.origin===location.origin&&u.pathname.includes('/a/');
  if(audio||fonte)return e.respondWith(caches.open(AUDIO).then(async c=>{const g=await c.match(e.request);if(g)return g;const r=await fetch(e.request);if(r.ok)c.put(e.request,r.clone());return r}));
  if(u.origin!==location.origin)return;
  e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok){const k=r.clone();caches.open(V).then(c=>c.put(e.request,k))}return r}).catch(async()=>await caches.match(e.request,{ignoreSearch:true})||(e.request.mode==='navigate'?caches.match('./'):Response.error())))});
