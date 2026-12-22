(()=>{
const art=document.querySelector('#art'),layer=document.querySelector('#shimmer'),pen=layer.getContext('2d'),control=document.querySelector('#sky-control'),quiet=matchMedia('(prefers-reduced-motion: reduce)');
let dots=[],edges=[],count=0,start=-9999,elapsed=0,last=0,frame=0,visible=true,paused=false,trail=null,burst=null,mode=0;
function sync(){
 const label=control?.getAttribute('aria-label')||'';
 paused=quiet.matches||/^(Play|Пусни)/.test(label);
 document.body.classList.toggle('calm',paused);
 cancelAnimationFrame(frame);last=0;
 if(paused){pen.clearRect(0,0,720,720);art.style.opacity='1';burst=null;trail=null;return}
 if(visible&&!document.hidden)frame=requestAnimationFrame(loop)
}
function gleam(x,y,r,alpha,shade='#ffe1a0'){
 pen.save();pen.globalAlpha=alpha;pen.translate(x,y);
 const f=pen.createRadialGradient(0,0,0,0,0,r*2);
 f.addColorStop(0,shade);f.addColorStop(.24,shade+'65');f.addColorStop(1,shade+'00');
 pen.fillStyle=f;pen.fillRect(-2*r,-2*r,4*r,4*r);
 pen.fillStyle='#fffae5';pen.beginPath();
 for(let k=0;k<8;k++){let a=k*Math.PI/4,b=k%2?r*.13:r;pen.lineTo(Math.cos(a)*b,Math.sin(a)*b*1.35)}
 pen.fill();pen.restore()
}
function thread(a,b,f){
 pen.beginPath();pen.moveTo(a.x,a.y);
 let x,y;
 for(let j=0;j<=40;j++){
 const u=f*j/40,bow=Math.sin(u*Math.PI)*(mode===1?52:mode===2?-46:0);
 x=a.x+(b.x-a.x)*u+bow*.42;y=a.y+(b.y-a.y)*u+bow;
 pen.lineTo(x,y)
 }pen.strokeStyle='#ffdda5';pen.lineWidth=1.5;pen.stroke();gleam(x,y,6,1)
}
function loop(ms){
 frame=requestAnimationFrame(loop);
 if(ms-last<40)return;
 if(last)elapsed+=Math.min(80,ms-last);last=ms;
 const t=elapsed/1000;pen.clearRect(0,0,720,720);
 for(let i=0;i<16;i++){
 const a=i*2.4+.04*t,r=226+30*Math.cos(.43*t+i*3);
 gleam(360+Math.cos(a)*r,355+Math.sin(a)*r,2+i%4,.28+.26*Math.sin(t*1.4+i*8),i%3?'#ffe9b7':'#9fe1ed')
 }
 for(let i=0;i<count;i++){const p=dots[i];gleam(p.x,p.y,12,.43+.39*Math.sin(1.7*t+i*3.1))}
 if(!count&&dots.length)gleam(360,350,13,.4+.28*Math.sin(2*t));
 const phase=(t+2)%13;
 if(phase<1.6){
 const f=phase/1.6,x=502-303*f,y=182+132*f;
 const g=pen.createLinearGradient(x,y,x+72,y-31);g.addColorStop(0,'#fff6d6');g.addColorStop(1,'#e1f3ff00');
 pen.globalAlpha=Math.sin(f*Math.PI);pen.strokeStyle=g;pen.lineWidth=1.5;pen.beginPath();pen.moveTo(x,y);pen.lineTo(x+72,y-31);pen.stroke();pen.globalAlpha=1;gleam(x,y,3,Math.sin(f*Math.PI))
 }
 if(trail){const f=Math.min(1,(elapsed-start)/950);thread(trail.a,trail.b,1-(1-f)**2);if(f===1){burst={...trail.b,time:elapsed};trail=null}}
 if(burst){
 const f=(elapsed-burst.time)/1550,r=1-(1-f)**3;
 if(f>=1){burst=null;return}
 gleam(burst.x,burst.y,35*(1-f)+3,1-f);
 for(let i=0;i<25;i++){
 const a=i*2.4+(mode===1?r*2:0),d=(36+(i*37)%95)*r;
 gleam(burst.x+d*Math.cos(a),burst.y+d*Math.sin(a)*(mode===2?.55:1)+24*f*f,1+i%4,1-f,i%3?'#efc67d':'#bdeefb')
 }
 }
}
art.addEventListener('mapready',e=>{
 const half=({x,y})=>({x:x/2,y:y/2});dots=e.detail.dots.map(half);count=e.detail.n;edges=e.detail.edges.map(([a,b])=>({a:half(a),b:half(b)}))
});
art.dispatchEvent(new Event('requestmap'));
function play(){
 if(paused||!dots.length)return;
 start=elapsed;mode=(mode+1)%3;burst=null;
 const p=dots[Math.max(0,count-1)];
 trail=edges.at(-1)||{a:[{x:141,y:180},{x:529,y:150},{x:174,y:488}][mode],b:p}
}
document.querySelector('#light').addEventListener('click',()=>{if(!paused)setTimeout(play,180)});
document.querySelector('#replay').addEventListener('click',play);
if(control)new MutationObserver(sync).observe(control,{attributes:true,attributeFilter:['aria-label']});
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(art);
quiet.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);
sync()
})();
