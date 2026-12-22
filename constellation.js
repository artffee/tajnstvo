(()=>{
'use strict';
const q=id=>document.getElementById(id),key='tajnstvo:stars:v1',ritual='tajnstvo:daily:v1';
const date=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const slot=day=>((Date.parse(day+'T00:00:00Z')/86400000*137)%365+365)%365;
const tr=(en,bg)=>document.documentElement.lang==='bg'?bg:en;
let state={seed:Math.floor(Math.random()*2147483645)+1,days:{}},volatile=false;
function refresh(){
 try{
 const s=JSON.parse(localStorage.getItem(key)||'null');
 if(s?.seed&&s.days&&!volatile)state=s;
 const prior=JSON.parse(localStorage.getItem(ritual)||'{}');
 for(const day of Object.keys(prior||{}))if(prior[day]===true&&/^\d{4}-\d\d-\d\d$/.test(day))state.days[day]=(state.days[day]||0)|2;
 }catch{volatile=true}
}
function record(day,bit,on){
 refresh();
 const value=state.days[day]||0;
 state.days[day]=on?value|bit:value&~bit;
 if(!state.days[day])delete state.days[day];
 try{localStorage.setItem(key,JSON.stringify(state));volatile=false}catch{volatile=true}
}
if(q('completeRitual')){
 q('completeRitual').addEventListener('click',e=>{
 const button=e.currentTarget,day=date();
 setTimeout(()=>record(day,2,button.getAttribute('aria-pressed')==='true'),0)
 });return
}
const canvas=q('art'),c=canvas.getContext('2d');
const plate=new Image();plate.onload=()=>paint();plate.src='/starlit.jpg';
function draw(days){
 let seed=state.seed;
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
 const g=c.createRadialGradient(690,690,0,720,720,1040);
 g.addColorStop(0,'#13304a');g.addColorStop(.7,'#061322');g.addColorStop(1,'#020713');
 c.fillStyle=g;c.fillRect(0,0,1440,1440);
 const illustrated=plate.complete&&plate.naturalWidth;
 if(illustrated)c.drawImage(plate,0,0,1440,1440);
 for(let i=0;i<3200;i++){
 const x=rnd()*1440,y=rnd()*1440;
 c.fillStyle='rgba(190,219,252,'+(.08+rnd()*.54)+')';c.beginPath();c.arc(x,y,.4+rnd()**5*2.1,0,Math.PI*2);c.fill()
 }
 if(!illustrated){const circle=(r)=>{c.beginPath();c.arc(720,700,r,0,Math.PI*2);c.stroke()};
 c.lineWidth=2;c.strokeStyle='#e2c99a45';circle(594);circle(584);
 for(let i=0;i<120;i++){let a=Math.PI*i/60;c.beginPath();for(const r of [584,i%5?575:558])c.lineTo(720+r*Math.cos(a),700+r*Math.sin(a));c.stroke()}
  }
 const dots=[],edges=[];
 for(let i=0;i<30;i++){
 let x,y;
 for(let j=0;j<90;j++){
 const a=rnd()*Math.PI*2,r=i===0?0:Math.sqrt(rnd())*510;x=720+r*Math.cos(a);y=700+r*Math.sin(a);
 if(dots.every(p=>Math.hypot(p.x-x,p.y-y)>105))break
 }
 dots.push({x,y})
 }
 const n=Math.min(30,days.length);
 c.lineWidth=3;c.strokeStyle='#f8d7a8a0';
 for(let i=1;i<n;i++){
 let p=dots[i],dist=a=>Math.hypot(a.x-p.x,a.y-p.y);
 const b=dots.slice(0,i).reduce((a,b)=>dist(a)<dist(b)?a:b);
 edges.push([b,p]);c.beginPath();c.moveTo(b.x,b.y);c.lineTo(p.x,p.y);c.stroke()
 }
 dots.forEach(({x,y},i)=>{
 if(i>=n){c.strokeStyle='#b9daef58';c.lineWidth=2;c.beginPath();c.arc(x,y,5,0,Math.PI*2);c.stroke();return}
 const radius=i===0?90:56,halo=c.createRadialGradient(x,y,1,x,y,radius);
 halo.addColorStop(0,'#fffce2');halo.addColorStop(.12,'#ffe7aadc');halo.addColorStop(.4,'#e7aa5045');halo.addColorStop(1,'#f8c67900');
 c.fillStyle=halo;c.fillRect(x-radius,y-radius,radius*2,radius*2);
 c.fillStyle='#fffae4';c.beginPath();for(let j=0;j<8;j++){const a=j*Math.PI/4,r=j%2?5:radius*.54;c.lineTo(x+r*Math.cos(a),y+r*Math.sin(a))}c.fill()
 });
 canvas.dispatchEvent(new CustomEvent('mapready',{detail:{n,dots,edges}}));
 c.save();c.shadowColor='#030916';c.shadowBlur=8;
 c.fillStyle='#fff0c8';c.textAlign='center';c.font='30px Georgia';c.fillText('T A J N S T V O',720,73);
 c.font='32px Georgia';c.fillText(n?days[0]+'    ✧    '+days[n-1]:tr('Your first star awaits','Първата звезда те очаква'),720,1374);c.restore()
}
canvas.addEventListener('requestmap',()=>paint());let shown='';
function paint(){
 refresh();const day=date();shown=day;
 const days=Object.keys(state.days).filter(k=>state.days[k]).sort(),n=days.length,done=!!state.days[day];
 q('today').textContent=new Date().toLocaleDateString(tr('en-GB','bg-BG'),{dateStyle:'long'});
 const prompt=window.oracleYear[slot(day)][tr(1,0)],thought=q('thought');
 if(thought.textContent!==prompt){
 thought.replaceChildren(...prompt.split(' ').map((word,i)=>{const span=document.createElement('span');span.textContent=(i?' ':'')+word;span.style.animationDelay=(i*55)+'ms';return span}))
 }
 q('light').disabled=done;q('light').textContent=done?tr('Today’s star is lit','Днешната звезда вече свети'):tr('Add my star','Добави моята звезда');
 q('result').textContent=volatile?tr('Storage unavailable. Progress may disappear when you leave.','Няма достъп до паметта. Напредъкът може да се загуби при излизане.'):done?tr('A new question arrives tomorrow.','Утре те очаква нов въпрос.'):'';
 q('score').textContent=Math.min(n,30)+' / 30 '+tr('stars','звезди');
 canvas.setAttribute('aria-label',q('score').textContent);
 q('download').disabled=n<30;
 q('hint').textContent=n>=30?tr('Your first 30 stars are complete. Days of reflection: ','Първите 30 звезди са готови. Дни за размисъл: ')+n:tr('Collect 30 stars to download your artwork.','Събери 30 звезди, за да изтеглиш съзвездието си.');
 draw(days);
}
q('light').onclick=()=>{if(shown===date())record(shown,1,true);paint();if(matchMedia('(max-width:800px)').matches)canvas.scrollIntoView({block:'center'})};
q('download').onclick=()=>{const a=document.createElement('a');a.download='Tajnstvo-30.png';a.href=canvas.toDataURL('image/png');a.click()};
document.addEventListener('tajnstvo:language',paint);
window.addEventListener('pageshow',paint);
window.addEventListener('storage',e=>{if(e.key===key&&!e.newValue)state.days={};if([key,ritual].includes(e.key))paint()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)paint()});
setInterval(()=>{if(date()!==shown)paint()},15000);paint();
})();
