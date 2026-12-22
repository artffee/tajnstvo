(()=>{
function legacy(){if(/^#(reading|offers|inside|previewResult|faq|more-wonder|personal-tools|mail-list|birthForm)$/.test(location.hash))location.replace('/reading'+location.search+location.hash);else if(location.hash==='#paths')location.replace('/paths')}
legacy();window.addEventListener('hashchange',legacy)

const all=s=>[...document.querySelectorAll(s)],nodes=all('nav span,nav div a,#lang,h1,article p,article strong,section h2,.mood button,#more a,#letter,footer span,footer a'),bg=nodes.map(n=>n.innerHTML),en=['Tajnstvo','My sky','Journal','Explore','БГ','When did you last<br>look up at<br><i>the stars?</i>','What did the sky look like the moment you were born? Discover it in your free birth chart.','Show me my sky','How do you feel today?','Calm','Curious','Anxious','Tired','Time for yourself','A letter from the universe','Daily ritual','Private journal','Bulgarian traditions','All tools','Tajnstvo','Privacy'],prompts=[['Кой малък миг от днес би искал да запазиш?','Ако имаше един свободен час, какво би опитал за първи път?','Кое може да почака до утре?','Какво можеш да си спестиш днес?'],['Which little moment from today would you keep?','With an hour to spare, what would you try for the first time?','What can wait until tomorrow?','What could you take off your list today?']]
let l=0,m=-1;const moods=all('.mood button'),d=document.querySelector('dialog')
function choose(i){m=i;moods.forEach((b,j)=>b.setAttribute('aria-pressed',j===i));document.querySelector('output').textContent=prompts[l][i]||''}
moods.forEach((b,i)=>b.onclick=()=>choose(i));choose(-1)
document.querySelector('#lang').onclick=()=>{l=1-l;nodes.forEach((n,i)=>n.innerHTML=[bg,en][l][i]);document.documentElement.lang=l?'en':'bg';choose(m);document.querySelector('[data-count] em').textContent=l?'Visitors today':'Посетители днес';try{localStorage.setItem('tajnstvo:lang',l?'en':'bg')}catch{}}
const lines=[['Спомни си с кого последно гледа звездите. Ако ти се иска, напиши на този човек едно изречение. Може да започнеш с „Помниш ли…“','Помниш ли как като дете търсеше фигури в облаците? Днес си подари пет минути край прозореца. Какво виждаш?','Коя песен те връща на място, което ти липсва? Пусни я тази вечер. Остави я да прозвучи докрай.'],['Who last watched the stars with you? If you feel like it, send them a line. You could start with “Do you remember…”','Remember finding shapes in clouds as a child? Give yourself five minutes by a window. What can you see?','Which song takes you back to a place you miss? Play it tonight. Let it play to the end.']]
document.querySelector('#letter').onclick=e=>{d.querySelector('h2').textContent=e.target.textContent;d.querySelector('p').textContent=lines[l][Math.floor((Date.now()-new Date().getTimezoneOffset()*60000)/86400000)%3];d.showModal()};d.querySelector('button').onclick=()=>d.close()
const cv=document.querySelector('canvas'),ctx=cv.getContext('2d'),motion=document.querySelector('#motion'),pins=all('.pin')
let w,h,t=0,last=0,stop=matchMedia('(prefers-reduced-motion: reduce)').matches,raf
const names=[['Нептун','Марс'],['Neptune','Mars']]
const words=[['Светлината от Слънцето пътува повече от четири часа до Нептун.\n\nЧии думи стигнаха до теб много след като ги чу?','На Марс залезът е син около Слънцето.\n\nКое познато място би искал да видиш през чужди очи?'],['Sunlight takes over four hours to reach Neptune.\n\nWhose words reached you long after you heard them?','On Mars, the sky near the setting Sun turns blue.\n\nWhat familiar place would you like to see through someone else’s eyes?']]
pins.forEach((p,i)=>p.onclick=()=>{d.querySelector('h2').textContent=names[l][i];d.querySelector('p').textContent=words[l][i];d.showModal()})
function labels(){pins.forEach((p,i)=>p.textContent=names[l][i]);motion.textContent=stop?'▶':'Ⅱ';motion.title=motion.ariaLabel=(l?['Pause motion','Resume motion']:['Спри движението','Пусни движението'])[+stop];document.querySelector('#down').textContent=l?'Time for yourself':'Време за себе си';document.body.classList.toggle('still',stop)}
document.querySelector('#lang').addEventListener('click',labels)
const stars=Array.from({length:390},()=>[Math.random(),Math.random(),Math.random()**3,Math.random()*6])
function world(blue){
 const a=document.createElement('canvas');a.width=a.height=200;let c=a.getContext('2d'),im=c.createImageData(200,200)
 for(let x=0;x<200;x++)for(let y=0;y<200;y++){
 let X=(x-100)/100,Y=(y-100)/100,R=X*X+Y*Y;if(R>1)continue
 let Z=Math.sqrt(1-R),u=Math.atan2(X,Z),v=Math.asin(Y),sun=Math.max(0,(blue?X:-X)*.81-Y*.42+.16*Z),p=4*Math.sin(u*6+v*5)+Math.sin(30*v+u*7),noise=blue?.87+.08*Math.sin(40*v+p*.4)+.04*Math.sin(92*v):.82+.13*Math.cos(p+v*16)+.07*Math.sin(p*4+u*15),i=4*(200*y+x)
 ;(blue?[104,176,224]:[242,148,91]).forEach((col,j)=>im.data[i+j]=[4,10,19][j]+col*((noise+Math.random()*.09)*sun**.73+.48*(1-Z)**4*sun));im.data[i+3]=255}
 c.putImageData(im,0,0);return a
}
const planets=[world(true),world(false)]
const dust=document.createElement('canvas')
function galaxy(){
 dust.width=Math.round(w);dust.height=Math.round(h)
 const g=dust.getContext('2d'),mobile=w<=760
 let seed=501;const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 g.globalCompositeOperation="lighter"
 for(let j=0;j<12500;j++){
 const u=rand(),x=w*(mobile?u:.32+.72*u),spread=(rand()+rand()+rand()-1.5)
 const y=h*(.98-.95*u+.08*Math.sin(u*6)+spread*.235)
 if(j<280){
 const radius=(.025+rand()*.1)*h,halo=g.createRadialGradient(x,y,0,x,y,radius)
 halo.addColorStop(0,j%4?'rgba(75,148,204,.041)':'rgba(248,193,142,.04)')
 halo.addColorStop(1,'transparent');g.fillStyle=halo;g.fillRect(x-radius,y-radius,2*radius,2*radius)
 }else{
 g.globalAlpha=rand()*.62;g.fillStyle=j%3?'#afdbff':'#ffe6c1'
 const size=.25+rand()**7*1.1;g.fillRect(x,y,size,size)
 }
 }
}
function draw(){
 ctx.clearRect(0,0,w,h);ctx.drawImage(dust,0,0,w,h)
 const mobile=w<=760
 for(const [a,b,r,k] of stars){
 let x=((a+.0009*t*(1+r))%1)*w,y=b*h

 ctx.globalAlpha=(.46+.37*Math.sin(k+t*(.4+r)))*(mobile||a>.46?1:.54)
 ctx.fillStyle=k>3?'#fff1c8':'#d2edff';ctx.beginPath();ctx.arc(x,y,.37+r*1.1,0,7);ctx.fill()
 if(r>.93){ctx.fillRect(x-4,y-.3,8,.6);ctx.fillRect(x-.3,y-4,.6,8)}
 }
 ctx.globalAlpha=1
 const points=[[0,0],[.15,.095],[.33,.11],[.49,.28],[.51,.49],[.91,.54],[1,.26],[.49,.28]];const size=mobile?w*.21:Math.min(w*.115,155);ctx.beginPath();ctx.strokeStyle="#c7ddff";ctx.lineWidth=.75;ctx.globalAlpha=.38+.25*Math.sin(t*.64);ctx.fillStyle="#f6e8cd";for(const [u,v] of points){const x=(mobile?.075:.411)*w+size*u,y=h*(mobile?.14:.24)+size*v+4*Math.sin(t*.36);ctx.lineTo(x,y);ctx.fillRect(x-1.6,y-1.6,3.2,3.2)}ctx.stroke();ctx.globalAlpha=1
 let f=((t+2)%8)/1.35
 if(f<1){let x=w*(.59-.31*f),y=h*(.04+.27*f),g=ctx.createLinearGradient(x,y,x+90,y-39);g.addColorStop(0,'#fffae4');g.addColorStop(1,'#ffffff00');ctx.globalAlpha=Math.sin(f*Math.PI);ctx.strokeStyle=g;ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+90,y-39);ctx.stroke();ctx.globalAlpha=1}
 planets.forEach((planet,i)=>{let r=mobile?(i?17:19):Math.min(w*.034,i?31:50),x=pins[i].offsetLeft+Math.sin(.19*t+i)*r*.35,y=pins[i].offsetTop-r-14+Math.cos(.28*t+i)*r*.15;ctx.drawImage(planet,x-r,y-r,2*r,2*r)})
}
function tick(now){if(stop||document.hidden)return;if(now-last>=33){t+=Math.min(.08,(now-last)/1000);last=now;draw()}raf=requestAnimationFrame(tick)}
function start(){cancelAnimationFrame(raf);labels();draw();if(!stop&&!document.hidden)raf=requestAnimationFrame(tick)}
motion.onclick=()=>{stop=!stop;try{localStorage.setItem('tajnstvo:sky',stop?'off':'on')}catch{}start()}
document.addEventListener('visibilitychange',start)
new ResizeObserver(()=>{w=cv.clientWidth;h=cv.clientHeight;let scale=Math.min(devicePixelRatio,1.6);cv.width=w*scale;cv.height=h*scale;ctx.setTransform(scale,0,0,scale,0,0);galaxy();start()}).observe(cv)

try{
if(localStorage.getItem('tajnstvo:sky')==='off')stop=true
if((localStorage.getItem('tajnstvo:lang')||(navigator.language.startsWith('bg')?'bg':'en'))==='en')document.querySelector('#lang').click()
else localStorage.setItem('tajnstvo:lang','bg')
}catch{}
})()
