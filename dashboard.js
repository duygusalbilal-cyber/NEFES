Object.assign(fieldNames,{
 12:'home-ceiling-fan',14:'travel-airplane',22:'piano',
 26:'animals-cat',27:'nature-forest-day',28:'wind-breeze',29:'home-air-conditioner',30:'city',
 31:'texture-clock',32:'texture-keyboard',33:'texture-paper',34:'texture-pencil',35:'space-library',
 36:'animals-owl',37:'animals-frogs',38:'nature-cicadas',39:'fire-camp',40:'wind-pines',
 41:'moon',42:'dawn',43:'cavern'
})
sounds.push('Kedi mırıltısı','Gündüz ormanı','Hafif esinti','Klima','Şehir uğultusu','Duvar saati','Klavye','Sayfa hışırtısı','Kurşun kalem','Kütüphane','Baykuş','Kurbağalar','Ağustos böcekleri','Kamp ateşi','Çamlıkta rüzgâr','Yumuşak piyano','Sabah piyanosu','Mağara yankısı')
function sourceLabel(i){
 if([9,21,43].includes(i))return 'İşlenmiş kayıt'
 if([22,41,42].includes(i))return 'Piyano bestesi'
 if([12,14,31,32,33,34,35,36,37,38,39,40].includes(i))return 'Ses tasarımı'
 return fieldNames[i]?'Gerçek kayıt':'Sentez'
}
const newMixes=[
 ['Kedi ve şömine',{26:60,2:26}],['Sayfalar ve saat',{35:34,33:21,31:12}],
 ['Orman esintisi',{27:58,28:18}],['Şehir ve piyano',{30:16,42:46}],
 ['Kalem ve kâğıt',{34:26,33:14,29:17}],['Trende kitap okuma',{13:33,33:15}],
 ['Kamp ateşi ve baykuş',{39:35,36:16,5:19}],['Kedi mırıltısı ve piyano',{26:45,41:32}],
 ['Ağustos böcekleri ve kuşlar',{38:23,28:32,11:26}],['Çam ormanı',{40:31,27:36}],
 ['Kitap okuma müziği',{41:35,33:10}],['Klavye ve ofis',{32:21,29:22,30:11}],
 ['Ateş başında yazı',{39:34,34:22,28:20}],['Kurbağalar ve baykuş',{37:19,36:13,5:24}],
 ['Piyano ve kuşlar',{42:48,11:19}],['Şehirde tren sesleri',{30:25,13:16}],
 ['Kafe ve piyano',{25:31,22:35}],['Esinti ve piyano',{28:38,22:18}]
]
presets.push(...newMixes)
const categories=[
 ['☾','Uyku',[27,12,4,37,20]],['✧','Rahatlama',[14,37,20,12,1]],['◌','Gerginliği bırak',[29,22,27,13]],
 ['◎','Odaklanma',[10,31,21,36]],['✎','Ders çalışma',[24,10,30,31]],['◉','Meditasyon',[37,3,22,16]],
 ['☀','Enerji',[34,28,8,23]],['✴','Zihinsel mola',[27,20,32,11]],['♧','Doğa',[22,26,28,29,33,17]],
 ['♫','Piyano',[14,12,23,27,34,36]],['♨','Ev ve kafe',[20,21,24,36,19]],['➤','Yolculuk',[6,7,25,35,18]]
]
const water=[0,1,4,9,10,21,23,24,43]
let dry=read('dry',false),mode=read('soloMode',false),category=-1,kind='Tümü',recent=read('recent',[])
if(dry)layers={...presets[14][1]}
function allowed(m){return !dry||!Object.keys(m).some(k=>water.includes(+k))}
function playlist(){
 return (categories[category]?.[2]||presets.map((_,i)=>i)).filter(i=>allowed(presets[i][1]))
}
function selectCategory(i){
 category=category===i?-1:i;searchText='';render()
 $('#listTitle').scrollIntoView({block:'center'})
}
function drySwitch(){
 dry=!dry;save('dry',dry);render()
}
function waterControl(){
 return `<button class="${dry?'on':''}" aria-pressed="${dry}" onclick="drySwitch()">${dry?'✓ Su sesleri gizli':'Su seslerini gizle'}</button>`
}
function trackMix(i){
 recent=[i,...recent.filter(v=>v!==i)].slice(0,5)
 save('recent',recent)
}
function playOnly(k){
 layers={};muted.clear();balance={};toggle(String(k))
}
function libraryTap(k){
 if(mode&&current===1){if(playing&&k in layers)pause();else playOnly(k)}
 else toggle(k)
}
function libraryTools(){
 return `<div class="row">${waterControl()}<button onclick="mode=!mode;save('soloMode',mode);render()">${mode?'Tek ses':'Katman ekle'} ⇄</button><select aria-label="Ses kaynağı" onchange="kind=this.value;render()">${['Tümü','Gerçek kayıt','Piyano bestesi','Ses tasarımı','İşlenmiş kayıt','Sentez'].map(v=>'<option '+(v===kind?'selected':'')+'>'+v+'</option>').join('')}</select></div>`
}
function home(){
 const time=new Date(),hour=time.getHours(),day=Math.floor(Date.UTC(time.getFullYear(),time.getMonth(),time.getDate())/86400000)
 const list=playlist(),pick=list[day%list.length],tone=hz[day%hz.length]
 const greet=hour<6?'İyi geceler':hour<12?'Günaydın':hour<18?'İyi günler':'İyi akşamlar'
 const previous=recent.filter(i=>allowed(presets[i][1]))
 return `<section class="welcome">${foto('hero_ana')}<em>${greet.toLocaleUpperCase('tr-TR')} · NEFES</em><h1>Bugün nasıl <span>hissetmek</span> istersin?</h1>
 <div class="row"><button class="primary" onclick="go(1)">♫ Ses arşivi</button><button onclick="go(3)">Karışım oluştur</button></div></section>
 <button class="daily" onclick="go(7)"><b>Dinleme günlüğü</b><progress max="${goal*60}" value="${stats[dateKey()]||0}"></progress><span id="todayTime"></span> ›</button>
 <div class="purposes">${categories.map(([icon,text],i)=>`<button class="${i===category?'picked':''}" style="--h:${[235,268,187,218,31,282,338,200,162,253,18,213][i]}" onclick="selectCategory(${i})">${foto(KAPAK.c[i])}<b>${icon}</b>${text}</button>`).join('')}</div>
 <div class="row choices"><button onclick="playOnly('h${tone}')">Günün frekansı · ${tone} Hz</button>${[6,7,8].map(i=>`<button onclick="playOnly(${i})">${sounds[i]}</button>`).join('')}</div>
 <div class="row"><h2 id="listTitle" class="grow">${categories[category]?.[1]||'Tüm atmosferler'} · ${list.length}</h2>${category>=0?'<button onclick="selectCategory(-1)">Tümünü gör</button>':''}${waterControl()}</div>
 ${pick===undefined?'':`<button class="suggest" onclick="choose(${pick})">▶　Günün karışımı · ${presets[pick][0]}<small>${Object.keys(presets[pick][1]).map(title).join(' · ')}</small></button>`}
 ${previous.length?'<div class="row"><small>Son dinlenenler</small>'+previous.map(i=>'<button onclick="choose('+i+')">'+presets[i][0]+'</button>').join('')+'</div>':''}
 <div class="grid">${list.map(tile).join('')}</div>`
}
function updateDaily(){
 if(!$('#todayTime'))return
 let secs=Math.floor(stats[dateKey()]||0)
 $('.daily progress').value=secs
 $('#todayTime').textContent=Math.floor(secs/60)+' dk '+secs%60+' sn / '+goal+' dk'
}

