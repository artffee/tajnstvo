(()=>{
'use strict';
const $=id=>document.getElementById(id),bg=()=>document.documentElement.lang==='bg',tr=(a,b)=>bg()?b:a;
const cast=[
['Aurel','Аурел','Courage','Смелост','Aurel climbed the pass in the dark. His torch lit only the next stone. By dawn, a trail of footprints crossed the ridge.','Аурел изкачи прохода по тъмно. Факлата му осветяваше само следващия камък. На разсъмване по билото се виждаше пътека от стъпки.','Which small step would you take even with trembling hands?','Каква малка крачка би направил дори с треперещи ръце?'],
['Lumia','Лумия','Hope','Надежда','For seven nights Lumia left a lamp by the window. On the eighth, a light answered from the far shore.','Седем нощи Лумия оставяше лампа до прозореца. На осмата отсрещният бряг ѝ отвърна със светлинка.','What small sign of change have you almost missed?','Кой малък знак за промяна едва не пропусна?'],
['Seraphiel','Серафиел','Transformation','Промяна','Seraphiel gathered fallen leaves and pressed them between empty pages. By winter the book was full of maps.','Серафиел събра опадалите листа и ги притисна между бели страници. До зимата книгата се изпълни с карти.','What could take a different shape if you let it?','Какво би променило формата си, ако му позволиш?'],
['Neria','Нерия','Inner peace','Вътрешен мир','Neria waited beside the water until the ripples settled. One moon appeared where a thousand fragments had danced.','Нерия изчака вълничките да утихнат. На мястото на хиляди танцуващи късчета се появи една луна.','What becomes clearer when you give it a little quiet?','Кое се изяснява, когато му подариш малко тишина?'],
['Elian','Елиан','Wisdom','Мъдрост','Elian kept a blank page at the end of every book. Years later, that was where he wrote what he had changed his mind about.','Елиан оставяше празна страница в края на всяка книга. След години там записваше за какво е променил мнението си.','What would you like to understand before deciding?','Какво искаш да разбереш, преди да решиш?'],
['Amara','Амара','Love','Любов','Amara brought two cups to the garden each morning. One day a quiet neighbor sat down and poured the tea.','Всяка сутрин Амара носеше две чаши в градината. Един ден мълчаливата съседка седна до нея и наля чая.','Who might welcome a simple invitation today?','Кой би се зарадвал на една обикновена покана днес?'],
['Velion','Велион','Protection','Закрила','Velion built a shelter at the edge of the forest. The door had a latch on the inside, so each guest could choose when to open it.','Велион построи подслон в края на гората. Резето беше отвътре, за да може всеки гост сам да реши кога да отвори.','What boundary would give you room to breathe?','Каква граница ще ти даде повече въздух?']
];
const key='tajnstvo:guardian:v1',date=()=>{const d=new Date();return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000};
let day=date(),idx=day%7,mode='today',answer=null,images=[],pressed=false;
const name=i=>cast[i][+bg()],trait=i=>cast[i][2+(+bg())],line=()=>window.oracleYear[(day*47+idx*31+17)%365][bg()?0:1];
const art=$('angel'),overlay=$('glints'),pen=overlay.getContext('2d'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
function stamp(c,i,x,y,w){
 const img=images[i>>2],s=img.naturalWidth/2;
 c.drawImage(img,(i%2)*s+7,((i%4)>>1)*s+7,s-14,s-14,x,y,w,w)
}
function ready(i){return !!images[i>>2]?.naturalWidth}
let t=0,last=0,raf,visible=true;
const still=()=>reduce.matches||/^(Play|Пусни)/.test($('sky-control')?.title||'');
function motion(now){
 raf=requestAnimationFrame(motion);if(now-last<40)return;
 t+=Math.min(.07,(now-last)/1000);last=now;pen.clearRect(0,0,720,720);
 for(let j=0;j<39;j++){
 let a=j*2.399+t*.16,u=(j*.618+t*(.035+j%4*.009))%1,x=(j*173)%720,y=720*(1-u),v=j%5+1;
 switch(idx){
 case 0:x=510+Math.sin(j*3)*38+Math.sin(7*u)*30;y=253-u*254;break;
 case 1:x=360+Math.cos(a)*(80+j*6);y=250+Math.sin(a)*(60+j*4);break;
 case 2:x+=65*Math.sin(u*6+j);y=720*u;break;
 case 3:y=510+j*5+Math.sin(t*1.7+x*.03)*8;x+=25*Math.sin(t*.6+j);break;
 case 4:x=420+Math.sin(a*3)*u*200;y=411-u*380;break;
 case 5:x=360+235*Math.sin(a)**3;y=300-14*(13*Math.cos(a)-5*Math.cos(a*2)-2*Math.cos(a*3)-Math.cos(a*4));break;
 case 6:x=360+Math.cos(Math.PI*u)*(258+v*15);y=472-Math.sin(Math.PI*u)*(240+v*20)
 }
 pen.globalAlpha=Math.sin(u*Math.PI)*(.6+.35*Math.sin(j+t*2));pen.fillStyle=idx===3?'#a0efff':'#ffdf9a';pen.shadowBlur=9;pen.shadowColor=pen.fillStyle;
 pen.beginPath();pen.ellipse(x,y,idx===3?4*v:v*.52,idx===2?5:1.55,idx===2?a:0,0,Math.PI*2);pen.fill()
 }
}
function sync(){cancelAnimationFrame(raf);pen.clearRect(0,0,720,720);if(!still()&&visible&&!document.hidden)raf=requestAnimationFrame(motion)}
new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(art);
document.addEventListener('visibilitychange',sync);reduce.addEventListener('change',sync);
function focusTop(){document.querySelector('.wingHero').scrollIntoView({block:'start',behavior:still()?'instant':'smooth'})}
const choices=cast.map((g,i)=>{
 let b=document.createElement('button'),pic=document.createElement('canvas'),s=document.createElement('span');pic.width=pic.height=110;pic.setAttribute('aria-hidden','true');b.append(pic,s);$('seven').append(b);
 b.onclick=()=>{select(i,'browse');focusTop()};return {b,pic,s}
});
function select(i,m){idx=i;mode=m;answer=null;t=0;render();if(!still())art.animate([{opacity:.3},{opacity:1}],{duration:760})}
function render(){
 const g=cast[idx];$('who').textContent=name(idx);$('quality').textContent=trait(idx);$('tale').textContent=g[4+(+bg())];$('line').textContent=line();
 $('edition').textContent=(mode==='today'?tr('Angel of the day','Ангел на деня'):mode==='birth'?tr('Your symbolic guardian','Твоят символичен пазител'):tr('The seven guardians','Седемте пазители'))+' · '+new Date().toLocaleDateString(bg()?'bg-BG':'en-GB',{month:'long',day:'numeric'});
 $('birthday').max=new Date(day*86400000).toISOString().slice(0,10);
 $('askBtn').textContent=tr('Ask ','Попитай ')+name(idx);
 $('dear').textContent=tr('To ','До ')+name(idx);
 $('reply').textContent=answer?answer[+bg()]:'';
 $('gift').hidden=location.hash!=='#feather';
 $('cardStatus').textContent='';
 art.setAttribute('aria-label',name(idx)+' · '+trait(idx));
 choices.forEach(({b,pic,s},i)=>{s.textContent=name(i);b.setAttribute('aria-pressed',String(i===idx));if(ready(i))stamp(pic.getContext('2d'),i,0,0,110)});
 art.getContext('2d').clearRect(0,0,1000,1000);
 if(ready(idx))stamp(art.getContext('2d'),idx,0,0,1000);
 $('saveCard').disabled=!ready(idx);$('shareCard').hidden=!navigator.share||!ready(idx);
 archive()
}
$('resetDay').onclick=()=>{select(day%7,'today');focusTop()};
$('birth').onsubmit=e=>{e.preventDefault();const digits=$('birthday').value.replaceAll('-','');if(digits.length!==8)return;select([...digits].reduce((n,d,i)=>n+(i+1)*Number(d),0)%7,'birth');$('birthday').value='';focusTop()};
$('ask').onsubmit=e=>{
 e.preventDefault();const v=$('query').value.trim();if(!v)return;
 const i=/love|friend|любов|обич|приятел/i.test(v)?5:/fear|afraid|страх|смея/i.test(v)?0:/safe|boundar|границ|сигур/i.test(v)?6:/change|промя|промен/i.test(v)?2:/peace|calm|покой|спокой/i.test(v)?3:idx;
 answer=[cast[i][6],cast[i][7]];
 $('reply').textContent=answer[+bg()];$('query').value=''
};
function read(){const a=JSON.parse(localStorage.getItem(key)||'[]');if(!Array.isArray(a))throw Error();return a}
function fail(){$('notice').textContent=tr('Browser storage is unavailable. Copy your text before leaving.','Паметта на браузъра е недостъпна. Копирай текста преди да излезеш.')}
function archive(){
 const list=$('archive');list.replaceChildren();
 try{for(const r of read()){
 const d=document.createElement('details'),head=document.createElement('summary'),p=document.createElement('p'),del=document.createElement('button');
 head.textContent=name(r.i)+' · '+new Date(r.at).toLocaleString(bg()?'bg-BG':'en-GB');p.textContent=r.text;del.textContent=tr('Delete letter','Изтрий писмото');
 del.onclick=()=>{if(confirm(tr('Delete this letter from this browser?','Да изтрия ли писмото от този браузър?')))try{localStorage.setItem(key,JSON.stringify(read().filter(a=>a.at!==r.at)));archive();$('notice').textContent=''}catch{fail()}};
 d.append(head,p,del);list.append(d)
 }}catch{fail()}
}
$('letters').onsubmit=e=>{e.preventDefault();const text=$('letterBody').value.trim();if(!text)return;
 try{localStorage.setItem(key,JSON.stringify([{at:Date.now(),i:idx,text},...read()]));$('letterBody').value='';$('notice').textContent=tr('Saved on this device.','Запазено на устройството.');archive()}catch{fail()}
};
function card(){
 const cv=document.createElement('canvas');cv.width=1080;cv.height=1350;const c=cv.getContext('2d');
 c.fillStyle='#061426';c.fillRect(0,0,1080,1350);stamp(c,idx,0,-68,1080);
 const fade=c.createLinearGradient(0,700,0,1015);fade.addColorStop(0,'#06142600');fade.addColorStop(1,'#061426');c.fillStyle=fade;c.fillRect(0,700,1080,320);
 c.textAlign='center';c.fillStyle='#ffdfa8';c.font='italic 64px Georgia';c.fillText(name(idx)+' · '+trait(idx),540,990,970);
 c.fillStyle='#fff7e7';c.font='43px Georgia';let lines=[''];for(let w of line().split(' ')){let a=(lines.at(-1)+' '+w).trim();if(c.measureText(a).width>932)lines.push(w);else lines[lines.length-1]=a}
 lines.forEach((s,j)=>c.fillText(s,540,1142+(j-(lines.length-1)/2)*54,936));c.font='26px Georgia';c.fillStyle='#ebcc96';c.fillText('T A J N S T V O   ·   tajnstvoto.com',540,1296);
 return cv
}
function download(cv){const a=document.createElement('a');a.download='Tajnstvo-'+cast[idx][0]+'.png';a.href=cv.toDataURL('image/png');a.click()}
$('saveCard').onclick=()=>download(card());
$('shareCard').onclick=()=>{const cv=card();cv.toBlob(async blob=>{try{
 const file=new File([blob],'Tajnstvo.png',{type:'image/png'});
 if(navigator.canShare?.({files:[file]}))await navigator.share({files:[file]});
 else await navigator.share({title:name(idx),text:line(),url:location.origin+'/guardian?angel='+idx})
 }catch(e){if(e.name!=='AbortError')$('cardStatus').textContent=tr('Download the PNG and share it from your photos.','Изтегли PNG и сподели от галерията.')}
 })};
const requested=new URLSearchParams(location.search).get('angel');if(/^[0-6]$/.test(requested)){idx=Number(requested);mode='browse'}
for(const suffix of ['a','b']){const img=new Image();images.push(img);img.onload=render;img.src='/wings-'+suffix+'.jpg'}
function rollover(){const now=date();if(now!==day){day=now;select(mode==='today'?day%7:idx,mode)}}
document.addEventListener('tajnstvo:language',render);window.addEventListener('storage',archive);window.addEventListener('pageshow',()=>{rollover();render()});setInterval(rollover,30000);
window.addEventListener('load',()=>{const ctl=$('sky-control');if(ctl)new MutationObserver(sync).observe(ctl,{attributes:true,attributeFilter:['aria-label']});sync()});
render()
})();
