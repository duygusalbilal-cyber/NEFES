let fade=read('fade',15),searchText=''
function extras(){
 if(current===3)return '<h2>Stereo sahne</h2><p>Her sesi soldan sağa taşı veya geçici olarak sustur.</p>'+Object.keys(layers).map(k=>`<div class="glass row"><span class="grow">${esc(title(k))}</span>Sol <input aria-label="Denge" type="range" min="-1" max="1" step=".01" value="${balance[k]||0}" oninput="balance['${k}']=+this.value;adjust()"> Sağ <button onclick="muteLayer('${k}',this)">${muted.has(k)?'Sesi aç':'Sustur'}</button></div>`).join('')+'<div class="row"><button onclick="balance={};muted.clear();adjust();render()">Dengeyi sıfırla</button><button onclick="layers={};balance={};muted.clear();pause();render()">Tümünü çıkar</button></div>'
 if(current===5)return `<h2>Kendi uyku süren</h2><div class="glass"><div class="row"><input type="number" id="minutes" value="40" min="1" required aria-label="Dakika"> dakika <button onclick="scheduleSleep()">Başlat</button></div><div class="row">Sesi kademeli azalt <select onchange="fade=+this.value;save('fade',fade);tick()">${[5,15,30,60,120,300].map(t=>'<option '+(fade===t?'selected':'')+' value="'+t+'">'+t+' sn</option>').join('')}</select></div><button onclick="night()">☾ Karanlık ekran</button></div>`
 if(current===7)return `<div class="row"><input id="target" aria-label="Günlük dakika" type="number" required min="1" max="1440" value="${goal}"> dk <button onclick="setGoal()">Hedefi güncelle</button></div>
 <h2>Dinleme günlüğü</h2><div class="glass"><p>Bu notlar yalnızca bu tarayıcıda saklanır.</p><textarea id="note" placeholder="Bu dinlemeden sonra nasıl hissediyorsun?" rows="3"></textarea><div class="row"><button class="primary" onclick="writeNote()">Notu kaydet</button><button onclick="downloadNotes()">Günlüğü indir</button></div></div>`+journal.map(([d,n,m],i)=>`<div class="glass"><small>${esc(d)} · ${esc(m)}</small><p style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(n)}</p><button onclick="deleteNote(${i})">Sil</button></div>`).join('')
 if(current===2)return '<h2>İki kulakta farklı tonlar</h2><p>Stereo kulaklık kullan. Sol kulakta 200 Hz, sağda seçtiğin fark kadar daha yüksek bir ton çalar. Yeni çift, mevcut saf tonların yerini alır. Düşük sesle başla.</p><div class="row">'+[2,6,10,16,40].map(n=>'<button onclick="pair('+n+')">'+n+' Hz fark</button>').join('')+'</div>'
 return ''
}
function pair(n){
 for(const key of Object.keys(layers)){
  if(key.startsWith('h')){delete layers[key];delete balance[key];muted.delete(key)}
 }
 for(const [k,v] of [['h200',-1],['h'+(200+n),1]]){
  layers[k]=12;balance[k]=v;muted.delete(k)
 }
 start();go(3)
}
function restoreSearch(){
 if(current===0||current===1||current===2){
 const group=page.querySelectorAll('.grid'),grid=group[group.length-1]
 grid.insertAdjacentHTML('beforebegin','<div class="row tools"><input class="grow" type="search" id="find" aria-label="Ara" placeholder="Ad veya tema ara…"><button onclick="randomSound()">✧ Sürpriz</button></div><small id="empty"></small>')
 const input=$('#find')
 input.value=searchText
 input.oninput=()=>{
 searchText=input.value
 const clean=t=>t.toLocaleLowerCase('tr').replaceAll('ı','i').normalize('NFD').replace(/[\u0300-\u036f]/g,'')
 let count=0
 for(let card of grid.querySelectorAll('.tile')){
 card.hidden=!clean(card.textContent).includes(clean(searchText.trim()))
 if(!card.hidden)count++
 }
 $('#empty').textContent=count?'':'Eşleşme bulunamadı.'
 }
 input.oninput()
 }
 if(current===6)page.querySelectorAll('.glass.row').forEach((el,i)=>{
 let b=document.createElement('button');b.textContent='Adı değiştir'
 b.onclick=()=>{let name=prompt('Yeni ad',favorites[i][0])?.trim();if(name){favorites[i][0]=name;save('fav',favorites);render()}}
 el.append(b)
 })
}
function randomSound(){
 let choices=[...$('#find').parentElement.nextElementSibling.nextElementSibling.querySelectorAll('.tile:not([hidden])')]
 if(choices.length)choices[Math.floor(Math.random()*choices.length)].click()
}
function muteLayer(k,b){
 if(muted.has(k))muted.delete(k);else muted.add(k)
 b.textContent=muted.has(k)?'Sesi aç':'Sustur';adjust()
}
function scheduleSleep(){
 const input=$('#minutes'),m=+input.value,sel=$('#timer')
 if(!input.reportValidity())return
 if(!Object.keys(layers).length)return notify('Önce bir ses seç.')
 if(![...sel.options].some(o=>+o.value===m))sel.add(new Option(m+' dk',m))
 sel.value=m;sel.dispatchEvent(new Event('change'));start()
}
function night(){
 const d=document.createElement('dialog')
 d.innerHTML='<small>NEFES</small><span id="nightTime"></span><button onclick="this.closest(\'dialog\').close()">Ekrana dön</button>'
 document.body.append(d);d.onclose=()=>d.remove();d.showModal();bar()
}
function setGoal(){
 if(!$('#target').reportValidity())return
 goal=+$('#target').value;save('goal',goal);journey()
}
function goalCard(){
 const mins=(stats[dateKey()]||0)/60
 return `<div class="glass"><em>GÜNLÜK HEDEF</em><div class="row"><progress class="grow" max="${goal}" value="${mins}"></progress>${Math.floor(mins)} / ${goal} dk</div>${mins>=goal?'Bugünkü hedefine ulaştın.':''}</div>`
}
function writeNote(){
 const text=$('#note').value.trim()
 if(!text)return notify('Önce bir not yaz.')
 journal.unshift([new Date().toLocaleString('tr-TR'),text,Object.keys(layers).map(title).join(' + ')])
 try{save('journal',journal);render()}catch{journal.shift();notify('Yerel alan dolu. Not kaydedilemedi.')}
}
function deleteNote(i){
 if(confirm('Bu not silinsin mi?')){journal.splice(i,1);save('journal',journal);render()}
}
function downloadNotes(){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([journal.map(([date,n,m])=>[date,m,n].join('\n')).join('\n\n')],{type:'text/plain;charset=utf-8'}))
 a.download='NEFES-gunluk.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
render()

