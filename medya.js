// NEFES — kilit ekranı kontrolü. iOS, Web Audio'yu yalnızca bir <audio> öğesi çalarken arka planda tutar.
(()=>{
 let ses=null,durum=null,son=''
 function wav(){ // 1 sn sessizlik
  const n=8000,b=new ArrayBuffer(44+n*2),v=new DataView(b),w=(o,s)=>[...s].forEach((c,i)=>v.setUint8(o+i,c.charCodeAt(0)))
  w(0,'RIFF');v.setUint32(4,36+n*2,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,n,true);v.setUint32(28,n*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*2,true)
  return URL.createObjectURL(new Blob([b],{type:'audio/wav'}))
 }
 function karisim(y){ // önceki / sonraki hazır karışım
  const i=presets.findIndex(p=>JSON.stringify(Object.keys(p[1]).sort())===JSON.stringify(Object.keys(layers).sort()))
  choose(((i<0?(y>0?-1:0):i)+y+presets.length)%presets.length)
 }
 function guncelle(){
  if(!('mediaSession' in navigator)||!ses)return
  const ad=Object.keys(layers).map(title).join(' + ')||'NEFES',m=navigator.mediaSession
  const i=presets.findIndex(p=>JSON.stringify(Object.keys(p[1]).sort())===JSON.stringify(Object.keys(layers).sort()))
  const alt=deadline?Math.max(1,Math.ceil((deadline-Date.now())/6e4))+' dk sonra susacak':ad
  if(son!==ad+alt){son=ad+alt;m.metadata=new MediaMetadata({title:i<0?ad:presets[i][0],artist:alt,album:'NEFES',artwork:[...(i>=0||Object.keys(layers).length?[{src:'covers/'+(i<0?baskin(layers):KAPAK.m[i])+'.webp',sizes:'640x640',type:'image/webp'}]:[]),{src:'192.png',sizes:'192x192',type:'image/png'},{src:'512.png',sizes:'512x512',type:'image/png'}]})}
  if(durum!==playing){durum=playing;m.playbackState=playing?'playing':'paused'}
 }
 const basla=start,dur=pause,cubuk=bar
 start=function(){
  basla();if(!playing)return
  try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
  if(!ses){
   ses=new Audio(wav());ses.loop=true;ses.volume=.01;ses.setAttribute('playsinline','')
   if('mediaSession' in navigator)for(const [k,f] of Object.entries({play:()=>start(),pause:()=>pause(),stop:()=>pause(),nexttrack:()=>karisim(1),previoustrack:()=>karisim(-1)}))try{navigator.mediaSession.setActionHandler(k,f)}catch{}
  }
  ses.play().catch(()=>{});guncelle()
 }
 pause=function(){dur();if(ses)ses.pause();guncelle()}
 bar=function(){cubuk();guncelle()}
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&playing&&ctx&&ctx.state!=='running')ctx.resume()})
})()
