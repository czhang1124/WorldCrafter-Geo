'use strict'
const $=k=>document.getElementById(k),v=$('player'),light=$('light'),teaser=$('teaser'),tr=(zh,en)=>lang?en:zh,d=s=>s.split('|')[lang]
const order=[1,5,7,2,3,6,8,9,4,10,11,12,13,14,15,16,17,18]
let lang=Number(new URLSearchParams(location.search).get('lang')==='en'),filter=0,j=items[0],key=0,pending=null
const paused=matchMedia('(prefers-reduced-motion: reduce)').matches
function button(el,s,fn,active){const b=document.createElement('button');b.textContent=s;b.onclick=fn;if(active!==undefined)b.setAttribute('aria-pressed',String(active));el.appendChild(b);return b}
function time(t){return Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')}
function armName(a){return [tr('实拍 GT','Ground truth'),j.model.split(' ')[0]+tr(' 原生',' native'),j.model.split(' ')[0]+' + Gate 2'][a]}
function imagePanel(el,side){
 el.style.backgroundImage='url("frames/'+j.slug+'-'+key+'.jpg")'
 el.style.backgroundSize=(j.three?1850/610*100:1860/920*100)+'% 100%'
 el.style.backgroundPosition=(j.three?side*50:(side-1)*100)+'% center'
}
function slide(p){p=Math.min(100,Math.max(0,p));$('over').style.clipPath='inset(0 '+(100-p)+'% 0 0)';$('bar').style.left=p+'%';$('slider').value=p}
function zoom(left,right){
 v.pause();const split=right!==undefined
 $('label').textContent='F'+key+'   ·   '+armName(left)+(split?'   |   '+armName(right):'')
 imagePanel($("under"),split?right:left)
 for(let e of ['over','bar','slider'])$(e).hidden=!split
 if(split){imagePanel($("over"),left);slide(50)}
 const sw=$('sw');sw.replaceChildren()
 for(let n of j.three?[0,1,2]:[1,2])button(sw,armName(n),()=>zoom(n),!split&&left===n)
 for(let n of j.three?[0,1]:[1])button(sw,(n===0?'GT':tr('原生','Native'))+' ↔ Gate 2',()=>zoom(n,2),split&&n===left)
 if(!light.open)light.showModal()
}
$('slider').oninput=e=>slide(+e.target.value)
function drag(e){if($('bar').hidden)return;const box=$('wipe').getBoundingClientRect();slide((e.clientX-box.left)*100/box.width)}
$('wipe').onpointerdown=e=>{$('wipe').setPointerCapture(e.pointerId);drag(e)}
$('wipe').onpointermove=e=>{if($('wipe').hasPointerCapture(e.pointerId))drag(e)}
$('close').onclick=()=>light.close()
function go(t,play){
 if(!play)v.pause()
 if(v.readyState>0){v.currentTime=t;pending=null}else{pending=t;v.preload='auto'}
 if(play)v.play().catch(()=>{})
}
function stills(){
 $('stills').hidden=!j.proof.length
 if(!j.proof.length)return
 $('marks').replaceChildren();$('views').replaceChildren()
 for(const f of j.proof)button($('marks'),'F'+f,()=>{key=f;go(j.holds[f]??(f-1)/16,false);stills()},key===f)
 button($('marks'),tr('滑动比较','Compare'),()=>zoom(1,2))
 for(const a of j.three?[0,1,2]:[1,2]){
  const b=button($('views'),'',()=>zoom(a)),im=document.createElement('div'),s=document.createElement('span')
  imagePanel(im,a);im.className='view';s.textContent=armName(a)+'  ↗';b.append(im,s)
 }
 const p=j.pts?.[key]
 $('info').textContent=(!j.three?tr('同帧对比，无同步实拍。','Same frame, no matched footage.'):j.dense?tr('原序列第 100–132 帧，三路同步。','All three tracks cover source frames 100–132.'):j.proof.length===1?tr('仅末帧有实拍对照。','Only the endpoint has a reference.'):tr('各次回访对应同一张实拍照片。','Each visit uses the same photograph.'))+(p?tr('　源图 MAE　原生 ','　Source MAE　Native ')+p[0].toFixed(4)+'　·　Gate 2 '+p[1].toFixed(4):'')
}
function library(){
 $('filters').replaceChildren();$('tiles').replaceChildren()
 const groups=[tr('全部','All'),'SUScape',tr('AV2 实拍','AV2 paired'),tr('自由轨迹','Free paths'),tr('早期作品','Archive')]
 groups.forEach((s,n)=>button($('filters'),s,()=>{filter=n;library()},n===filter))
 for(let id of order){
  const q=items[id];if(filter&&q.group!==filter)continue
  const b=document.createElement('a');b.href='#'+q.slug;b.className='film';b.onclick=e=>{if(location.hash==='#'+q.slug){e.preventDefault();window.scrollTo(0,0)}}
  const cover=document.createElement('figure'),im=document.createElement('img'),dur=document.createElement('time'),title=document.createElement('b'),meta=document.createElement('div')
  im.alt='';im.loading='lazy';im.src='posters/'+q.slug+'-sm.jpg';dur.textContent='▶ '+time(q.length/32);cover.append(im,dur)
  title.textContent=d(q.title);meta.textContent=q.dataset+' · '+q.model+' · '+(q.group===4?tr('早期作品','Archive'):q.dense?tr('同步实拍','Synchronized'):q.three?tr('实拍对照','Matched view'):tr('自由轨迹','Free path'))
  b.append(cover,title,meta);$('tiles').appendChild(b)
 }
}
function draw(){
 document.documentElement.lang=lang?'en':'zh-CN'
 document.querySelectorAll('[data-t]').forEach(el=>el.textContent=d(el.dataset.t))
 $('lang').textContent=tr('English','中文')
 $('research').textContent=tr('训练、消融实验与参考文献 ↗','Training, ablations and references ↗')
 $('research').href='https://github.com/czhang1124/WorldCrafter-Geo/blob/main/EXPERIMENTS'+tr('','.en')+'.md'
 library()
 if($('detail').hidden){document.title='WorldCrafter-Geo · '+tr('历史观测引导的可控视频生成','Video generation with posed observations');return}
 const next=items[order[(order.indexOf(j.idx)+1)%order.length]]
 $('next').href='#'+next.slug;$('next').textContent=d(next.title)+' →'
 $('meta').textContent=(j.idx?j.dataset+'   /   '+j.short+'   ·   '+j.model:'SHOWREEL')+'  /  '+(j.length/32).toFixed(2)+' s'
 $('title').textContent=d(j.title);document.title=d(j.title)+' · WorldCrafter-Geo'
 $('desc').textContent=d(j.desc)
 $('duration').textContent=j.idx&&j.group!==4?tr('原始运动 ','Source motion ')+j.sec+' s · '+j.n+tr(' 帧',' frames')+(j.three&&!j.dense?tr(' · 实拍处增加定格，片内时钟按原片计时。',' · Photo holds extend the running time. The clock follows the source.'):j.dense?'':tr(' · 角度为输入指令，无同步实拍。',' · Angles are commands. No synchronized reference.')):j.idx?tr('早期作品 · 双屏对比，无同步实拍。','Archive · Paired outputs without a reference.'):tr('精选片段 · 原创配乐','Selected excerpts · Original score')
 $('loop').setAttribute('aria-pressed',String(v.loop))
 $('chapters').replaceChildren()
 for(let [t,label,f] of j.chap)button($('chapters'),d(label),()=>{if(f){key=f;stills()}go(t,true)})
 stills()
}
function route(){
 if(light.open)light.close()
 v.pause();pending=null
 const slug=location.hash.slice(1),q=items.find(x=>x.slug===slug)
 $('detail').hidden=!q;$('home').hidden=!!q;$('gallery').hidden=false
 if(q){
  teaser.pause();j=q;key=q.hero;$('err').textContent='';v.poster='posters/'+q.slug+'.jpg';v.src=q.video;v.loop=!!q.dense;v.style.aspectRatio=q.group===4?'1280/436':'1920/920';draw()
  window.scrollTo(0,0)
 }else{
  if(!paused&&!teaser.dataset.stop){if(!teaser.getAttribute('src'))teaser.src='intro.mp4';teaser.play().catch(()=>{})}
  draw()
  if(slug==='gallery'||slug==='method')$(slug).scrollIntoView();else window.scrollTo(0,0)
 }
}
$('lang').onclick=()=>{lang=1-lang;const u=new URL(location.href);if(lang)u.searchParams.set('lang','en');else u.searchParams.delete('lang');history.replaceState(null,'',u);draw()}
$('motion').onclick=()=>{if(teaser.paused){if(!teaser.getAttribute('src'))teaser.src='intro.mp4';delete teaser.dataset.stop;teaser.play().catch(()=>{})}else{teaser.dataset.stop='1';teaser.pause()}}
teaser.onplay=()=>$('motion').textContent='Ⅱ'
teaser.onpause=()=>$('motion').textContent='▶'
teaser.onpause()
$('loop').onclick=()=>{v.loop=!v.loop;$('loop').setAttribute('aria-pressed',String(v.loop))}
$('speed').onchange=v.onloadedmetadata=()=>{v.playbackRate=parseFloat($('speed').value);if(pending!=null){v.currentTime=pending;pending=null}}
$('wide').onclick=()=>{if(v.requestFullscreen)v.requestFullscreen().catch(()=>{});else if(v.webkitEnterFullscreen)v.webkitEnterFullscreen()}
v.onerror=()=>{$('err').textContent=tr('影片未载入，请刷新页面后重试。','Video unavailable. Please reload and try again.')}
window.addEventListener('hashchange',route)
window.addEventListener('keydown',e=>{if(!light.open&&!$('detail').hidden&&e.target===document.body&&e.key===' '){e.preventDefault();if(v.paused)v.play().catch(()=>{});else v.pause()}})
route()
