const fieldNames={0:'rain',1:'waves',2:'fireplace',3:'wind',4:'stream',5:'summer-night',9:'rain',10:'storm',11:'birds',13:'train',21:'rain',24:'boat',25:'coffee-shop'}
const loadingFields=new Map()
function loadField(name){
 if(cache.has(name))return Promise.resolve(cache.get(name))
 if(loadingFields.has(name))return loadingFields.get(name).promise
 const script=document.createElement('script')
 let resolve,reject
 const promise=new Promise((a,b)=>{resolve=a;reject=b}).finally(()=>{
  loadingFields.delete(name)
  script.remove()
 })
 loadingFields.set(name,{promise,resolve,reject})
 script.src='sounds/'+name+'.js'
 script.onerror=()=>reject(Error(name))
 document.head.appendChild(script)
 return promise
}
async function fieldAudio(name,encoded){
 const slot=loadingFields.get(name)
 if(!slot)return
 try{
  const bytes=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0))
  const buffer=await ctx.decodeAudioData(bytes.buffer)
  if(cache.size>=6)cache.delete(cache.keys().next().value)
  cache.set(name,buffer)
  slot.resolve(buffer)
 }catch(e){slot.reject(e)}
}
function fieldList(){
 return Object.keys(sounds).map(Number)
 .filter(i=>(!dry||!water.includes(i))&&(kind==='Tümü'||sourceLabel(i)===kind))
 .sort((a,b)=>Number(sourceLabel(b)==='Gerçek kayıt')-Number(sourceLabel(a)==='Gerçek kayıt'))
 .map(i=>sound(String(i),i,sourceLabel(i))).join('')
}
