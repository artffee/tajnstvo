(()=>{
'use strict';
const deck=[
  [
    "I have no time.",
    "I choose what gets my time.",
    "Нямам време.",
    "Аз решавам на какво да отделя време."
  ],
  [
    "I owe them an answer now.",
    "I can say, “Let me think.”",
    "Дължа им отговор веднага.",
    "Мога да кажа „Нека помисля“."
  ],
  [
    "I’m too late.",
    "I can still make the call.",
    "Вече е късно.",
    "Все още мога да се обадя."
  ],
  [
    "I wasted the morning.",
    "The afternoon is still mine.",
    "Пропилях сутринта.",
    "Следобедът още е мой."
  ],
  [
    "They’ll think I’m selfish.",
    "I can say no and still care.",
    "Ще ме помислят за егоист.",
    "Мога да откажа и пак да ми пука."
  ],
  [
    "I need a perfect plan.",
    "I need a pencil and ten minutes.",
    "Трябва ми идеален план.",
    "Трябват ми молив и десет минути."
  ],
  [
    "I have to win this argument.",
    "What would I like us to understand?",
    "Трябва да спечеля спора.",
    "Какво искам да разберем и двамата?"
  ],
  [
    "I should be further along.",
    "What can I do now that I couldn’t last year?",
    "Трябваше да съм по-напред.",
    "Какво мога днес, което не можех преди година?"
  ],
  [
    "I must keep up with the news.",
    "Which decision depends on this update?",
    "Трябва да следя новините.",
    "Кое мое решение зависи от тази новина?"
  ],
  [
    "Silence means they’re angry.",
    "I can ask before I invent an answer.",
    "Мълчат. Сигурно се сърдят.",
    "Мога да попитам, преди да си измисля отговор."
  ],
  [
    "It has to be worth sharing.",
    "I can keep this moment for myself.",
    "Трябва да го споделя.",
    "Мога да запазя този миг за себе си."
  ],
  [
    "I can’t change my mind.",
    "I know something today I didn’t know then.",
    "Не мога да си променя мнението.",
    "Днес знам нещо, което тогава не знаех."
  ],
  [
    "I have to do it all myself.",
    "I can ask for one specific favour.",
    "Всичко е на моите рамене.",
    "Мога да помоля за една конкретна услуга."
  ],
  [
    "Rest has to be earned.",
    "I can stop while I still have energy.",
    "Трябва да заслужа почивката си.",
    "Мога да спра, докато още имам сили."
  ],
  [
    "I’ve put too much into this.",
    "Would I choose it again today?",
    "Вложих твърде много в това.",
    "Днес пак ли бих го избрал?"
  ],
  [
    "I’ll start when I feel ready.",
    "I can begin with a rough draft.",
    "Ще започна, когато съм готов.",
    "Мога да започна с чернова."
  ],
  [
    "I know what they’ll say.",
    "I’ll let them finish the sentence.",
    "Знам какво ще кажат.",
    "Ще ги оставя да се доизкажат."
  ],
  [
    "That mistake defines me.",
    "I can own it and make amends.",
    "Тази грешка ме определя.",
    "Мога да я призная и да поправя каквото мога."
  ],
  [
    "I need to be available.",
    "I can give one person my full attention.",
    "Трябва да съм на линия.",
    "Мога да посветя цялото си внимание на един човек."
  ],
  [
    "We’ll find time someday.",
    "How about Sunday at four?",
    "Все някога ще намерим време.",
    "Какво ще кажеш за неделя в четири?"
  ],
  [
    "Where did my day go?",
    "Who gets my first ten minutes tomorrow?",
    "Къде отиде денят ми?",
    "На кого ще дам първите десет минути утре?"
  ]
];
const $=s=>document.querySelector(s),dial=$('#dial'),draw=$('#draw'),sound=$('#sound');
let revealed=false,bg=document.documentElement.lang==='bg',on=true,bag=[],index=0,ctx,busy=false;
try{on=localStorage.getItem('tajnstvo:shiftSound')!=='off'}catch{}
const t=(a,b)=>bg?b:a;
function label(){
 sound.textContent=on?t('Sound on','Със звук'):t('Sound off','Без звук');
 sound.setAttribute('aria-pressed',String(on));
 draw.textContent=revealed?t('Next thought','Следваща мисъл'):t('Flip the thought','Обърни мисълта');
 $('#count').textContent=String(index+1).padStart(2,'0')+' / 21';
}
function card(i,open=revealed){
 const [a,b]=deck[i].slice(bg?2:0),el=document.createElement('div');el.className='card';el.setAttribute('aria-hidden',true);
 el.innerHTML='<div class="tag">'+t('OLD THOUGHT','СТАРА МИСЪЛ')+'</div><div class="upper">'+a+'</div><div class="sig">'+t('NEW PERSPECTIVE','НОВ ПОГЛЕД')+'</div><div class="lower">'+b+'</div>';
 if(!open){el.querySelector('.sig').textContent='';el.querySelector('.lower').textContent=t('What if…','Ами ако…');el.querySelector('.lower').style.color='#ccb892'}
 dial.append(el);for(const n of el.querySelectorAll('.upper,.lower')){let z=8.5;do{n.style.fontSize=z+'cqw';z-=.25}while((n.scrollHeight>n.clientHeight+1||n.scrollWidth>n.clientWidth+1)&&z>3)}
 return el
}
function show(){dial.replaceChildren();card(index);$('#spoken').textContent=(deck[index].slice(bg?2:0,(bg?2:0)+(revealed?2:1)).join(' '));label()}
function clack(){if(!on)return;try{ctx??=new AudioContext();ctx.resume();let o=ctx.createOscillator(),g=ctx.createGain(),s=ctx.currentTime;o.type='triangle';o.frequency.setValueAtTime(900,s);o.frequency.exponentialRampToValueAtTime(90,s+.04);g.gain.setValueAtTime(.14,s);g.gain.exponentialRampToValueAtTime(.001,s+.065);o.connect(g).connect(ctx.destination);o.start();o.stop(s+.07)}catch{}}
async function flip(){
 if(busy)return;busy=true;draw.setAttribute("aria-disabled","true");
 if(!bag.length){
  bag=deck.map((_,i)=>i).filter(i=>i!==index);
  for(let i=bag.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1));
   [bag[i],bag[j]]=[bag[j],bag[i]];
  }
  bag.push(index);
 }
 const target=!revealed?index:bag.shift();
 try{if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
 for(let k=0;k<(revealed?4:1);k++){
 let old=dial.firstChild,next=card(!revealed||k===3?target:(index+k+1)%21,!revealed),leaf=old.cloneNode(true),back=next.cloneNode(true);
 old.style.zIndex=1;old.style.clipPath='inset(50% 0 0 0)';leaf.style.clipPath='inset(0 0 50% 0)';back.style.clipPath='inset(50% 0 0 0)';leaf.style.zIndex=back.style.zIndex=2;back.style.transform='rotateX(90deg)';dial.append(leaf,back);clack();
 const opt={duration:revealed?[120,90,120,225][k]:275,fill:'forwards',easing:'ease-in'};
 await leaf.animate([{transform:'rotateX(0deg)'},{transform:'rotateX(-90deg)'}],opt).finished;
 await back.animate([{transform:'rotateX(90deg)'},{transform:'rotateX(0deg)'}],{...opt,easing:'ease-out'}).finished;
 dial.replaceChildren(next)
 }}clack()}finally{revealed=!revealed;index=target;show();busy=false;draw.removeAttribute("aria-disabled")}
}

sound.onclick=()=>{on=!on;try{localStorage.setItem('tajnstvo:shiftSound',on?'on':'off')}catch{}label();clack()};
document.addEventListener('tajnstvo:language',()=>{bg=document.documentElement.lang==='bg';if(!busy)show()});
dial.onclick=draw.onclick=flip;
show();
new ResizeObserver(()=>{if(!busy)show()}).observe(dial);
})();
