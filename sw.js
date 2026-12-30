const cacheName='cepview-v25'
const assets=['./','index.html','style.css?v=25','desktop.js?v=25','iphone.js?v=25','keyboard.js?v=25','app.js?v=25','manifest.webmanifest','180.png','192.png','512.png']
const urls=assets.map(path=>new URL(path,self.registration.scope).href)
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(urls))))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!urls.includes(e.request.url))return
 e.respondWith(fetch(e.request).catch(()=>caches.open(cacheName).then(c=>c.match(e.request))))
})
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const keys=await caches.keys()
 await Promise.all(keys.filter(k=>/^cepview-v\d+$/.test(k)&&k!==cacheName).map(k=>caches.delete(k)))
 await self.clients.claim()
})()))
