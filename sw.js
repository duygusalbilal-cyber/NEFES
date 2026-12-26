const key='nefes-9'
const files=['./','./index.html','./studio.js','./neon.css','./neon.js','./medya.js','./icon.png','./192.png','./512.png','./app.webmanifest']
files.push('./field.js','./dashboard.js','./sounds/animals-cat.js','./sounds/animals-frogs.js','./sounds/animals-owl.js','./sounds/birds.js','./sounds/boat.js','./sounds/cavern.js','./sounds/city.js','./sounds/coffee-shop.js','./sounds/credits.txt','./sounds/dawn.js','./sounds/fire-camp.js','./sounds/fireplace.js','./sounds/home-air-conditioner.js','./sounds/home-ceiling-fan.js','./sounds/moon.js','./sounds/nature-cicadas.js','./sounds/nature-forest-day.js','./sounds/piano.js','./sounds/rain.js','./sounds/space-library.js','./sounds/storm.js','./sounds/stream.js','./sounds/summer-night.js','./sounds/texture-clock.js','./sounds/texture-keyboard.js','./sounds/texture-paper.js','./sounds/texture-pencil.js','./sounds/train.js','./sounds/travel-airplane.js','./sounds/waves.js','./sounds/wind-breeze.js','./sounds/wind-pines.js','./sounds/wind.js')
files.push(...'araba baykus cadir cam cati damla deniz_gece dere firtina gol halka hero_ana hero_ton hero_uyku kalp kedi klavye kulaklik kulaklik_gol kulaklik_tas kulube kus magara nehir okyanus orman pinar saganak sahil samanyolu selale semsiye simsek somine su yagmur yaprak yatak'.split(' ').map(ad=>'./covers/'+ad+'.webp'))
const scope=self.registration.scope
self.oninstall=event=>event.waitUntil((async()=>{
 const cache=await caches.open(key)
 // Sesler değişmedi: önceki sürümün önbelleğindekiler yeniden indirilmeden taşınır.
 const old=await caches.has('nefes-8')?await caches.open('nefes-8'):null
 await Promise.all(files.map(async path=>{
  const url=new URL(path,scope).href
  const kept=old&&path.startsWith('./sounds/')?await old.match(url):null
  const response=kept||await fetch(new Request(url,{cache:'reload'}))
  if(!response.ok)throw Error(path)
  await cache.put(url,response)
 }))
 await self.skipWaiting()
})())
self.onactivate=event=>event.waitUntil((async()=>{
 await self.clients.claim()
 // Only retire NEFES application files. Never touch user recordings or preferences.
 for(const old of ['nefes-1','nefes-2','nefes-3','nefes-4','nefes-5','nefes-6','nefes-7','nefes-8']){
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
