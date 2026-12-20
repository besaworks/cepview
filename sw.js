const cacheName='cepview-v14'
const assets=['./','index.html','style.css?v=14','app.js?v=14','github.js?v=14','apk.js?v=14','manifest.webmanifest','180.png','192.png','512.png']
const urls=assets.map(path=>new URL(path,self.registration.scope).href)
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(urls))))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!urls.includes(e.request.url))return
 e.respondWith(fetch(e.request).catch(()=>caches.open(cacheName).then(c=>c.match(e.request))))
})
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()))
