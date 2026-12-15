(() => {
  const all=s=>[...document.querySelectorAll(s)],one=s=>document.querySelector(s);
  const t=(a,b)=>document.documentElement.lang==='bg'?b:a;
  const key='tajnstvo:practice:v1';
  let state={};
  try{const x=JSON.parse(localStorage.getItem(key));if(x && typeof x==='object' && !Array.isArray(x))state=x;}
  catch{one('#offline').hidden=false;}
  const save=()=>{try{localStorage.setItem(key,JSON.stringify(state));}catch{one('#offline').hidden=false;}};
  function progress(){
    if(!one('progress'))return;
    const n=all('.task input:checked').length;
    one('progress').value=n;
    one('.meter output').textContent=n+' / 21'+(n===21?t(' · Completed',' · Готово'):'');
  }
  for(const field of all('[data-key]')){
    field.checked=!!state[field.dataset.key];
    field.onchange=()=>{state[field.dataset.key]=field.checked;save();progress();};
  }
  function draw(){
    const bg=document.documentElement.lang==='bg';
    document.title=one('h1').textContent+(bg?' | Тайнството':' | Tajnstvo');
    one('meta[property="og:title"]').content=document.title;
    one('meta[name=description]').content=one('meta[property="og:description"]').content=one('.opening p').textContent;
    const idx=Number.isInteger(state.focus)&&state.focus>=0&&state.focus<6?state.focus:0;
    all('[data-idx]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.idx===idx)));
    all('[data-plan]').forEach(s=>s.hidden=+s.dataset.plan!==idx);
    const now=new Date(),day=Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000;
    all('time').forEach(el=>el.textContent=now.toLocaleDateString(bg?'bg-BG':'en-US',{dateStyle:'full'}));
    all('[data-today]').forEach(el=>el.hidden=+el.dataset.today!==(day+idx)%7);
    progress();
  }
  for(const b of all('[data-idx]'))b.onclick=()=>{state.focus=+b.dataset.idx;save();draw();};
  draw();
  document.addEventListener('tajnstvo:language',draw);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)draw();});
  if(one('time'))setInterval(draw,60000);
  for(const b of all('.export'))b.onclick=()=>{
    const panel=b.closest('details,section,article');
    const text=[one('h1').textContent,...[...panel.querySelectorAll('summary,h2,h3,p:not([hidden]),blockquote,label')].map(el=>{
      const cb=el.querySelector('input');
      return (cb?(cb.checked?'[✓] ':'[ ] '):'')+el.textContent.trim();
    }).filter(Boolean)];
    const field=panel.querySelector('textarea');
    if(field)text.push(field.value||'________________________________________');
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([text.join('\n\n')],{type:'text/plain;charset=utf-8'}));
    a.download='tajnstvo-'+location.pathname.slice(1)+'-'+document.documentElement.lang+'.txt';
    a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  };
  for(const b of all('.print'))b.onclick=()=>{
    const panel=b.closest('details');
    panel.querySelector('.written').textContent=panel.querySelector('textarea').value;
    panel.classList.add('printing');window.print();panel.classList.remove('printing');
  };
  let active;
  function stop(){
    if(!active)return;
    const {ctx,b,timer}=active;
    clearInterval(timer);ctx?.close();b.nextElementSibling.textContent='';
    b.querySelector('span').textContent=t('Listen for one minute','Слушай една минута');active=null;
  }
  for(const [i,b] of all('.listen').entries()){
    b.closest('details').ontoggle=e=>{if(!e.target.open && active?.b===b)stop();};
    b.onclick=()=>{
      const same=active?.b===b;stop();if(same)return;
      let ctx;
      try{
        ctx=new AudioContext();ctx.resume();
        const base=[196,220,246.94,261.63,293.66][i%5];
        for(let j=0;j<12;j++){
          const osc=ctx.createOscillator(),gain=ctx.createGain(),start=ctx.currentTime+j*5;
          osc.frequency.value=base*[1,1.5,2,1.25][(j+i)%4];
          gain.gain.setValueAtTime(0,start);gain.gain.linearRampToValueAtTime(.055,start+.4);
          gain.gain.exponentialRampToValueAtTime(.0001,start+4.9);
          osc.connect(gain).connect(ctx.destination);osc.start(start);osc.stop(start+5);
        }
      }catch{ctx?.close();ctx=null;}
      const until=Date.now()+60000;
      function tick(){
        const left=Math.ceil((until-Date.now())/1000);
        if(left<=0)return stop();
        b.querySelector('span').textContent=t('Stop','Спри');
        b.nextElementSibling.textContent=(ctx?'':t('Silent timer · ','Без звук · '))+left+' s';
      }
      active={b,ctx,timer:setInterval(tick,500)};tick();
    };
  }
  window.addEventListener('pagehide',stop);
  document.addEventListener('tajnstvo:language',stop);
})();
