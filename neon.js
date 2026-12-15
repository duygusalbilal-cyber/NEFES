const sky=$('#space'),brush=sky.getContext('2d'),intro=$('#intro')
const less=matchMedia('(prefers-reduced-motion: reduce)')
let spectrum,bins,closeIntro,frameId,previous=-100,width,height
function listen(output){
 spectrum=output.context.createAnalyser()
 spectrum.fftSize=512
 bins=new Uint8Array(spectrum.frequencyBinCount)
 output.connect(spectrum)
}
function hideIntro(){
 clearTimeout(closeIntro)
 intro.hidden=true
 
}
function showIntro(){
 clearTimeout(closeIntro)
 intro.hidden=false
 closeIntro=setTimeout(hideIntro,3600)
}
$('#skip').onclick=hideIntro
$('#replay').onclick=showIntro
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!intro.hidden)hideIntro()})
const dust=Array.from({length:180},()=>[Math.random(),Math.random(),Math.random()])
function fit(){
 const d=Math.min(devicePixelRatio,1.5)
 width=innerWidth;height=innerHeight
 sky.width=width*d;sky.height=height*d;brush.setTransform(d,0,0,d,0,0)
 previous=-100
 cancelAnimationFrame(frameId);draw(0)
}
function draw(ms){
 if(!less.matches)frameId=requestAnimationFrame(draw)
 if(ms-previous<32)return
 previous=ms
 const g=brush,t=ms/1000,pi=Math.PI
 g.fillStyle='#030416';g.fillRect(0,0,width,height)
 for(let j=0;j<2;j++){
 const x=width*(.5+.37*Math.sin(.16*t+j*pi)),y=height*(.45+.32*Math.cos(.23*t+j*pi))
 const light=g.createRadialGradient(x,y,0,x,y,Math.max(width,height)*.67)
 light.addColorStop(0,j?'#52118088':'#004b9999');light.addColorStop(1,'transparent')
 g.fillStyle=light;g.fillRect(0,0,width,height)
 }
 for(const [u,v,z] of dust){
 g.fillStyle='rgba(175,223,255,'+(.5+.43*Math.sin(z*64+t))+')'
 g.fillRect(u*width,((v+1-t*.006*(z+.3))%1+1)%1*height,1+z,1+z)
 }
 if(spectrum&&playing)spectrum.getByteFrequencyData(bins)
 const grad=g.createLinearGradient(0,0,width,0)
 ;['#ec48ff','#3684ff','#77ffff','#4867ff','#fa43ff'].forEach((c,i)=>grad.addColorStop(i/4,c))
 g.strokeStyle=grad
 g.globalCompositeOperation='lighter'
 const mid=height*(intro.hidden?.62:.44)
 for(let j=0;j<9;j++){
 g.beginPath()
 for(let x=0;x<=width+6;x+=6){
 let a=x/width,b=playing&&bins?bins[Math.floor(Math.abs(a-.5)*120)]/255:0
 let y=mid+height*(.06*Math.sin(6*a+t*.6)+(.04+.008*j+.08*b)*Math.sin(11*a+j*.23-t*.53))
 g.lineTo(x,y)
 }
 g.globalAlpha=.12+j*.027;g.lineWidth=1.3;g.stroke()
 }
 g.globalAlpha=.58;g.beginPath()
 for(let x=0;x<width;x+=5){
 const a=x/width,p=playing&&bins?bins[Math.floor(Math.abs(a-.5)*128)]/255:0
 const r=1+(7+55*p)*Math.pow(Math.sin(27*a-t),4)*(.6+.4*Math.cos(230*a+t*2))
 g.moveTo(x,mid-r);g.lineTo(x,mid+r)
 }
 g.stroke();g.globalAlpha=1;g.globalCompositeOperation='source-over'
}
addEventListener('resize',fit)
less.addEventListener('change',fit)
fit()
if(!less.matches)showIntro()

