/* Tajnstvo Celestial Time — time is the third axis, not physical distance. */
(()=>{'use strict';
const E=window.TajnstvoEngine,B=window.TajnstvoBirth,U=window.TajnstvoUI;
const $=id=>document.getElementById('ct-'+id),canvas=$('canvas'),ctx=canvas.getContext('2d');
const DAY=86400000,MIN=Date.UTC(1900,0,1,12),MAX=Date.UTC(2100,11,31,12);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),rad=Math.PI/180;
const toDay=ms=>{const d=new Date(ms);return Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate(),12)};
const iso=ms=>new Date(ms).toISOString().slice(0,10),L=(en,bg)=>U.choose(en,bg);
const keys=E.PLANET_KEYS;
const BG={sun:'Слънце',moon:'Луна',mercury:'Меркурий',venus:'Венера',mars:'Марс',jupiter:'Юпитер',saturn:'Сатурн',uranus:'Уран',neptune:'Нептун'};
const COLORS={sun:'#f6d69b',moon:'#e1e6f4',mercury:'#c9b9f1',venus:'#efa2bd',mars:'#e88e79',jupiter:'#8fd6e4',saturn:'#d8ba83',uranus:'#85d9bd',neptune:'#819ce7'};
const SIGNS=['♈','♉','♊','♋','♌','♍','♎','♏','♐','♑','♒','♓'];
const ASPECT={CONJ:['Conjunction','Съвпад'],SEXTILE:['Sextile','Секстил'],SQUARE:['Square','Квадрат'],TRINE:['Trine','Тригон'],OPP:['Opposition','Опозиция']};
const names=k=>L(E.BODY_NAME[k],BG[k]);
const now=()=>clamp(toDay(Date.now()),MIN,MAX);
let selected=now(),period=90,start=0,end=0,mode='3d',focus=null,compare=false,natal=null,playing=false,timer=null,yaw=.78,pitch=.20,zoom=1,frames=[],W=0,H=0,dpr=1,cameraDrag=null,raf=0;
const cache=new Map();
const get=ms=>{if(!cache.has(ms)){if(cache.size>2400)cache.clear();cache.set(ms,E.computeChart(new Date(ms)))}return cache.get(ms)};
const current=()=>get(selected);
function dateLabel(ms,short=false){return new Intl.DateTimeFormat(U.lang==='bg'?'bg-BG':'en-GB',{timeZone:'UTC',day:'numeric',month:short?'short':'long',...(short?{}:{year:'numeric'})}).format(new Date(ms))}
function longitude(k,chart){return chart[k].lon}
function position(k,chart){const l=E.lonToSign(longitude(k,chart));return U.signName(l.sign)+' '+l.deg.toFixed(1)+'°'+(chart[k].retro?' ℞':'')}
function bounds(center){start=clamp(center-Math.floor(period/2)*DAY,MIN,MAX-period*DAY);end=start+period*DAY}
function rebuild(){frames=[];for(let i=0;i<=period;i++){const ms=start+i*DAY;frames.push({ms,chart:get(ms)})}}
function setDate(ms,{recenter=false}={}){if(!Number.isFinite(ms))return;selected=clamp(toDay(ms),MIN,MAX);if(recenter||selected<start||selected>end){bounds(selected);rebuild()}update()}
function setPeriod(days){period=days;bounds(selected);rebuild();update()}
function pause(){playing=false;clearInterval(timer);timer=null;paintPlay()}
function paintPlay(){const b=$('play');b.textContent=playing?L('Ⅱ Pause','Ⅱ Пауза'):L('▶ Play','▶ Пусни');b.setAttribute('aria-pressed',String(playing))}
function tick(){if(selected>=MAX){pause();return}setDate(selected+DAY*Number($('speed').value))}
function togglePlay(){if(playing){pause();return}playing=true;paintPlay();timer=setInterval(tick,280)}
function resetCamera(){yaw=.78;pitch=.20;zoom=1;schedule()}
function selectMode(value){mode=value;$('view3d').setAttribute('aria-pressed',String(value==='3d'));$('view2d').setAttribute('aria-pressed',String(value==='2d'));$('rotate').disabled=mode==='2d';$('tip').textContent=mode==='3d'?L('Drag to rotate · use controls to travel','Завърти с плъзгане · пътувай с контролите'):L('The selected date, viewed face on','Избраната дата, поглед отпред');schedule()}
function skyAspects(chart){let list=[];for(let i=0;i<keys.length;i++)for(let j=i+1;j<keys.length;j++){let a=keys[i],b=keys[j],diff=Math.abs(chart[a].lon-chart[b].lon);diff=Math.min(diff,360-diff);for(const asp of E.ASPECTS_DEFS){const exactness=Math.abs(diff-asp.angle);if(exactness<=asp.orb)list.push({transit:a,natal:b,aspect:asp,exactness})}}return list.sort((a,b)=>a.exactness-b.exactness)}
function getNatal(){
try{const p=JSON.parse(sessionStorage.getItem('tajnstvo:profile')||'null');if(!p||!p.birthDate||!p.birthTime||!p.timeZone||p.timeUnknown)return null;const t=B.toUTC(p.birthDate,p.birthTime,p.timeZone,p.occurrence);return E.computeChart(t)}catch{return null}}
function aspects(){const chart=current();let all=compare&&natal?E.findAspects(chart,natal):skyAspects(chart);if(focus)all=all.filter(a=>a.transit===focus||(!(compare&&natal)&&a.natal===focus));return all}
function selectCompare(value){compare=value;natal=value?getNatal():null;update()}
function paintPlanetButtons(){
const grid=$('planets');if(!grid.children.length){for(const k of keys){const button=document.createElement('button');button.type='button';button.className='ct-planet';button.dataset.planet=k;button.style.setProperty('--planet',COLORS[k]);const glyph=document.createElement('span');glyph.className='ct-glyph';glyph.setAttribute('aria-hidden','true');glyph.textContent=E.PLANET_GLYPH[k];const strong=document.createElement('strong'),small=document.createElement('small');button.append(glyph,strong,small);button.addEventListener('click',()=>{focus=focus===k?null:k;update()});grid.append(button)}}
const chart=current();for(const b of grid.children){const k=b.dataset.planet;b.children[1].textContent=names(k);b.children[2].textContent=position(k,chart);b.setAttribute('aria-pressed',String(focus===k))}
}
function renderAspects(){
const rows=$('aspect-list'),chart=current();rows.replaceChildren();$('sky').setAttribute('aria-pressed',String(!compare));$('natal').setAttribute('aria-pressed',String(compare));
$('birth-link').hidden=!(compare&&!natal);
$('natal-note').textContent=compare?(natal?L('Transiting planets compared with your stored birth sky.','Движението на планетите спрямо твоята натална карта.'):L('Create a birth chart with a known birth time in this browser session. Showing sky aspects for now.','Създай натална карта с известен час в тази сесия. Засега се виждат аспектите на небето.')):L('Angular relationships between the planets at the chosen date.','Ъглови отношения между планетите към избраната дата.');
$('detail').textContent=focus?names(focus)+' · '+position(focus,chart):L('All nine paths are visible.','Виждат се всичките девет пътя.');
for(const a of aspects().slice(0,6)){const row=document.createElement('div');row.className='ct-aspect-row';const name=document.createElement('span'),small=document.createElement('small');name.textContent=names(a.transit)+' · '+L(...ASPECT[a.aspect.name])+' · '+names(a.natal)+(compare&&natal?L(' (birth)',' (рожд.)'):'');small.textContent=a.exactness.toFixed(1)+'°';row.append(name,small);rows.append(row)}
if(!rows.children.length){const p=document.createElement('p');p.textContent=L('No major aspects within the selected orb.','Няма основни аспекти в избрания орбис.');rows.append(p)}
}
function update(){ $('date-text').textContent=dateLabel(selected);$('date').value=iso(selected);$('range').max=String(period);$('range').value=String(Math.round((selected-start)/DAY));$('range').setAttribute('aria-valuetext',dateLabel(selected));$('start').textContent=dateLabel(start);$('end').textContent=dateLabel(end);$('prev').disabled=selected<=MIN;$('next').disabled=selected>=MAX;document.querySelectorAll('[data-period]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.period)===period)));paintPlanetButtons();renderAspects();paintPlay();schedule()}
function resize(){if(!ctx)return;const rect=canvas.getBoundingClientRect();W=rect.width;H=rect.height;dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);schedule()}
function schedule(){if(!raf)raf=requestAnimationFrame(()=>{raf=0;draw()})}
function point(lon,r,t){const a=(lon-90)*rad;return {x:r*Math.cos(a),y:r*Math.sin(a),z:t*3.1}}
function projection(p){if(mode==='2d'){const s=Math.min(W,H)*.34*zoom;return {x:W*.5+p.x*s,y:H*.47+p.y*s,depth:0,s:1}}const c=Math.cos(yaw),s=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);const tz=p.z*(W<650?.54:.86);const x=p.x*c+tz*s,z=-p.x*s+tz*c;const y=p.y*cp-z*sp,depth=p.y*sp+z*cp;const f=8.5/(8.5-depth);const scale=Math.min(W/(W<650?3.9:5.7),H/3.15)*zoom;return {x:W*.5+x*scale*f,y:H*.47+y*scale*f,depth,s:f}}
function project(lon,r,t){return projection(point(lon,r,t))}
function line(points,color,width=1,dash=[]){if(points.length<2)return;ctx.beginPath();ctx.setLineDash(dash);ctx.moveTo(points[0].x,points[0].y);for(let i=1;i<points.length;i++)ctx.lineTo(points[i].x,points[i].y);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();ctx.setLineDash([])}
function ring(r,t,color,width=1){let pts=[];for(let n=0;n<=96;n++)pts.push(project(n*360/96,r,t));line(pts,color,width)}
function label(str,p,color='#cbd7e0',size=12){ctx.font=size+'px '+(/[♈-♓☉☾☿♀♂♃♄♅♆]/.test(str)?'"DejaVu Sans", "Noto Sans Symbols 2", "Segoe UI Symbol", serif':'system-ui, sans-serif');ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=color;ctx.fillText(str,p.x,p.y)}
function glow(p,col,r=3.5){ctx.beginPath();ctx.fillStyle=col;ctx.shadowColor=col;ctx.shadowBlur=12;ctx.arc(p.x,p.y,r,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0}
const stars=Array.from({length:220},(_,i)=>{const a=Math.sin((i+1)*127.1)*43758.5453,b=Math.sin((i+1)*269.5)*43758.5453;return {x:a-Math.floor(a),y:b-Math.floor(b),r:i%31===0?1.25:.55,alpha:.12+(i%7)*.055}});
function draw(){
if(!ctx||!W||!H)return;ctx.clearRect(0,0,W,H);const light=ctx.createRadialGradient(W*.5,H*.40,0,W*.5,H*.40,Math.max(W,H)*.66);light.addColorStop(0,'#1c344b60');light.addColorStop(.7,'#06101a08');light.addColorStop(1,'#04091000');ctx.fillStyle=light;ctx.fillRect(0,0,W,H);
for(const s of stars){ctx.fillStyle='rgba(194,220,239,'+s.alpha+')';ctx.beginPath();ctx.arc(s.x*W,s.y*H,s.r,0,Math.PI*2);ctx.fill()}
const t=mode==='2d'?0:2*(selected-start)/(end-start)-1,chart=current();
if(mode==='3d'){
for(let n=0;n<=12;n++){const q=-1+n/6;ring(1,q,n%3===0?'#99b6d02d':'#99b6d015',n%3===0?1:.6)}
for(let n=0;n<12;n++){line([project(n*30,1,-1),project(n*30,1,1)],'#9fb6cc21',.65)}
line([projection({x:0,y:0,z:-3.1}),projection({x:0,y:0,z:3.1})],'#8399ad55',1,[4,6]);
for(let n=0;n<=4;n++){const q=-1+n/2,p=project(135,1.22,q);label(dateLabel(start+(end-start)*n/4,true),{x:p.x,y:p.y+13},'#b1bbcc',W<500?10:12)}
for(const k of keys){const pts=frames.map(f=>project(longitude(k,f.chart),.91,2*(f.ms-start)/(end-start)-1));const dim=focus&&focus!==k;line(pts,COLORS[k]+(dim?'19':focus?'ee':'80'),dim?.65:focus?2.2:1.35)}
}
ring(1.09,t,'#c7ab8455',1);ring(1,t,'#e5c998cc',1.7);ring(.80,t,'#b9d1df48',1);ring(.18,t,'#c2d5e22a',.7);
for(let n=0;n<72;n++){const a=n*5;line([project(a,n%6===0?1.09:1.045,t),project(a,1,t)],n%6===0?'#f4dbafbc':'#d8cbb958',n%6===0?1:.75)}
for(let n=0;n<12;n++){line([project(n*30,.18,t),project(n*30,.8,t)],'#b2cbdb24',.65);label(SIGNS[n]+'\uFE0E',project(n*30+15,1.18,t),'#f4dbae',W<470?15:19)}
const natalActive=compare&&natal;
for(const a of aspects().slice(0,9)){line([project(chart[a.transit].lon,.91,t),project((natalActive?natal:chart)[a.natal].lon,natalActive?1.045:.91,t)],a.aspect.tone+'77',.95,natalActive?[4,4]:[])}
if(natalActive){for(const k of keys){const p=project(natal[k].lon,1.045,t);ctx.beginPath();ctx.strokeStyle=COLORS[k];ctx.lineWidth=1.25;ctx.arc(p.x,p.y,3,0,2*Math.PI);ctx.stroke()}}
const used=[];const ordered=keys.filter(k=>k!==focus).concat(focus?[focus]:[]);
for(const k of ordered){const angle=chart[k].lon,p=project(angle,.91,t),dim=focus&&focus!==k;if(dim){glow(p,COLORS[k]+'66',2);continue}glow(p,COLORS[k],focus===k?4.7:3.4);let lp=project(angle,.67,t);for(let i=0;i<5&&used.some(u=>Math.hypot(u.x-lp.x,u.y-lp.y)<18);i++)lp=project(angle+(i%2===0?1:-1)*10*(i+1),.64-(i%2)*.12,t);used.push(lp);label(E.PLANET_GLYPH[k],lp,COLORS[k],focus===k?23:18)}
if(mode==='2d'){label(L('TROPICAL ZODIAC','ТРОПИЧЕСКИ ЗОДИАК'),{x:W*.5,y:H*.47},'#aebbc9',10)}
}
$('date').addEventListener('change',()=>{pause();if(!$('date').checkValidity()){$('notice').textContent=L('Choose a valid date between 1900 and 2100.','Избери валидна дата между 1900 и 2100 г.');return}$('notice').textContent='';setDate(Date.parse($('date').value+'T12:00:00Z'),{recenter:true})});
$('range').addEventListener('input',()=>{pause();setDate(start+Number($('range').value)*DAY)});
$('today').addEventListener('click',()=>{pause();setDate(now(),{recenter:true})});
$('prev').addEventListener('click',()=>{pause();setDate(selected-DAY)});$('next').addEventListener('click',()=>{pause();setDate(selected+DAY)});
$('play').addEventListener('click',togglePlay);document.querySelectorAll('[data-period]').forEach(b=>b.addEventListener('click',()=>{pause();setPeriod(Number(b.dataset.period))}));
$('view3d').addEventListener('click',()=>selectMode('3d'));$('view2d').addEventListener('click',()=>selectMode('2d'));
$('rotate').addEventListener('click',()=>{yaw+=Math.PI/8;schedule()});$('zoom-in').addEventListener('click',()=>{zoom=clamp(zoom+.15,.65,1.6);schedule()});$('zoom-out').addEventListener('click',()=>{zoom=clamp(zoom-.15,.65,1.6);schedule()});$('reset').addEventListener('click',resetCamera);
$('all').addEventListener('click',()=>{focus=null;update()});$('sky').addEventListener('click',()=>selectCompare(false));$('natal').addEventListener('click',()=>selectCompare(true));
canvas.addEventListener('pointerdown',e=>{if(mode!=='3d'||!e.isPrimary)return;cameraDrag={x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);canvas.classList.add('dragging')});
canvas.addEventListener('pointermove',e=>{if(!cameraDrag)return;yaw+=(e.clientX-cameraDrag.x)*.007;pitch=clamp(pitch+(e.clientY-cameraDrag.y)*.005,-.7,.7);cameraDrag={x:e.clientX,y:e.clientY};schedule()});for(const evt of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(evt,()=>{cameraDrag=null;canvas.classList.remove('dragging')});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
document.addEventListener('tajnstvo:language',()=>{document.title=L('Celestial Time — Tajnstvo','Небесно време — Тайнството');selectMode(mode);update()});
bounds(selected);rebuild();resize();new ResizeObserver(resize).observe(canvas);selectMode(mode);update();
})();
