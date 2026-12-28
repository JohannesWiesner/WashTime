const cacheName='washtime-1.0.0'
const files=['./','index.html','manifest.webmanifest','icons/icon.svg','icons/192.png',
  'icons/512.png','css/style.css','js/app.js','js/timer.js','js/settings.js','js/translations.js']
self.addEventListener('install', event=>{
  event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(files)))
})
self.addEventListener('fetch',event=>{
  const request=event.request
  if(request.method!=='GET'||!request.url.startsWith(self.registration.scope))return
  event.respondWith(fetch(request).catch(async()=>{
    const cache=await caches.open(cacheName)
    return await cache.match(request.mode==='navigate'?'./':request) || Response.error()
  }))
})
