const key='nefes-8'
const files=['./','./index.html','./studio.js','./neon.css','./neon.js','./medya.js','./icon.png','./192.png','./512.png','./app.webmanifest']
files.push('./field.js','./dashboard.js','./sounds/animals-cat.js','./sounds/animals-frogs.js','./sounds/animals-owl.js','./sounds/birds.js','./sounds/boat.js','./sounds/cavern.js','./sounds/city.js','./sounds/coffee-shop.js','./sounds/credits.txt','./sounds/dawn.js','./sounds/fire-camp.js','./sounds/fireplace.js','./sounds/home-air-conditioner.js','./sounds/home-ceiling-fan.js','./sounds/moon.js','./sounds/nature-cicadas.js','./sounds/nature-forest-day.js','./sounds/piano.js','./sounds/rain.js','./sounds/space-library.js','./sounds/storm.js','./sounds/stream.js','./sounds/summer-night.js','./sounds/texture-clock.js','./sounds/texture-keyboard.js','./sounds/texture-paper.js','./sounds/texture-pencil.js','./sounds/train.js','./sounds/travel-airplane.js','./sounds/waves.js','./sounds/wind-breeze.js','./sounds/wind-pines.js','./sounds/wind.js')
const scope=self.registration.scope
self.oninstall=event=>event.waitUntil((async()=>{
 const cache=await caches.open(key)
 await cache.addAll(files.map(path=>new Request(new URL(path,scope),{cache:'reload'})))
 await self.skipWaiting()
})())
self.onactivate=event=>event.waitUntil((async()=>{
 await self.clients.claim()
 // Only retire NEFES application files. Never touch user recordings or preferences.
 for(const old of ['nefes-1','nefes-2','nefes-3','nefes-4','nefes-5','nefes-6','nefes-7']){
  if(!await caches.has(old))continue
  const cache=await caches.open(old)
  for(const request of await cache.keys()){
   if(request.url.startsWith(scope))await cache.delete(request)
  }
 }
})())
self.onfetch=event=>{
 const request=event.request
 if(request.method!=='GET'||!request.url.startsWith(scope))return
 const url=new URL(request.url)
 url.search=''
 if(!files.some(path=>new URL(path,scope).href===url.href))return
 event.respondWith((async()=>{
  const cache=await caches.open(key)
  try{
   const response=await fetch(request,{cache:'no-cache'})
   if(response.ok){
    try{await cache.put(url.href,response.clone())}catch{}
    return response
   }
   return (await cache.match(url.href))||response
  }catch(error){
   const offline=await cache.match(url.href)
   if(offline)return offline
   throw error
  }
 })())
}
