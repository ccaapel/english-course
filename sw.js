// endereço antigo: este só se retira. Os áudios guardados ficam, porque o endereço novo usa os dele
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.registration.unregister().then(()=>self.clients.matchAll({type:'window'})).then(l=>Promise.all(l.map(c=>c.navigate(c.url).catch(()=>{}))))));
