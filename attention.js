(() => {
  const q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
  const t=(en,bg)=>document.documentElement.lang==='bg'?bg:en;
  const cells=all('.entry input'),days=all('.day input'),key='tajnstvo:coins:v1';
  const notice=q('#coinNotice'), rows=all('.entry:not(.headings)');
  const names=()=>rows.map(r=>r.querySelector('span').textContent);
  const values=j=>rows.map((r,i)=>Number(cells[2*i+j].value));
  const sum=a=>a.reduce((x,y)=>x+y,0);
  const colors=['#f1bb64','#85c8ed','#e88d70','#d0a8e8','#93d7b4','#ea91b0','#eee2b5','#9dacf3'];
  rows.forEach((r,i)=>r.style.setProperty('--token',colors[i]));
  const piles=all('.pile').map(el=>Array.from({length:100},()=>el.appendChild(document.createElement('i'))));
  try{
    const saved=JSON.parse(localStorage.getItem(key));
    if(Array.isArray(saved)&&saved.length===16&&saved.every(x=>Number.isInteger(x)&&x>=0)&&
      [0,1].every(j=>sum(saved.filter((_,k)=>k%2===j))<=100))cells.forEach((c,i)=>c.value=saved[i]);
  }catch{q('#offline').hidden=false;}
  function save(){
    try{localStorage.setItem(key,JSON.stringify(cells.map(c=>Number(c.value))));}
    catch{q('#offline').hidden=false;}
  }
  function draw(){
    const a=values(0),b=values(1);
    [a,b].forEach((list,j)=>{
      const left=100-sum(list);
      const dots=list.flatMap((n,i)=>Array(n).fill(colors[i]));
      piles[j].forEach((el,k)=>el.style.backgroundColor=dots[k]||'transparent');
      all('.balance')[j].textContent=left?t(left+' left','Остават '+left):t('100 allocated','Разпределени 100');
    });
    const diff=q('#differences');diff.replaceChildren();
    if(sum(a)===100&&sum(b)===100){
      const changes=b.map((n,i)=>n-a[i]);
      const h=document.createElement('h3');
      h.textContent=changes.some(Boolean)?t('What changes tomorrow?','Какво се променя утре?'):t('Same plan both days','Планът за двата дни е еднакъв');
      diff.append(h);
      changes.forEach((n,i)=>{
        if(!n)return;
        const p=document.createElement('p');p.textContent=names()[i]+'  '+(n>0?'+':'')+n;diff.append(p);
      });
      const prompt=document.createElement('p');
      prompt.textContent=t('Choose one moment tomorrow when you’ll put this plan into practice.','Избери един момент утре, в който ще приложиш плана си.');diff.append(prompt);
    }
    const n=days.filter(d=>d.checked).length;
    q('#daysDone').textContent=n+' / 7'+(n===7?t(' · Completed',' · Готово'):'');
  }
  cells.forEach((el,i)=>{
    el.onfocus=()=>el.select();
    el.oninput=()=>{
      const limit=100-sum(cells.filter((c,k)=>k%2===i%2&&c!==el).map(c=>Number(c.value)));
      const n=Number(el.value);
      notice.textContent='';
      if(el.value!==''&&(!Number.isInteger(n)||n<0||n>limit)){
        el.value=Math.max(0,Math.min(limit,Math.floor(n)));
        notice.textContent=t('Whole coins only. Maximum here is ','Въведи цяло число. Максимум за това поле ')+limit+'.';
      }
      save();draw();
    };
    el.onblur=()=>el.value=Number(el.value);
  });
  q('#copyPlan').onclick=()=>{
    if(sum(values(1))&&!confirm(t('Replace tomorrow’s plan with today’s numbers?','Да заменим ли утрешния план с днешните числа?')))return;
    values(0).forEach((v,i)=>cells[i*2+1].value=v);notice.textContent='';save();draw();
  };
  q('#clearPlan').onclick=()=>{
    if(!confirm(t('Clear both columns? Your seven-day progress will stay.','Да изчистим ли двете колони? Отметките за седмицата ще останат.')))return;
    cells.forEach(c=>c.value=0);notice.textContent='';save();draw();
  };
  days.forEach(d=>d.addEventListener('change',draw));
  q('#keepPlan').onclick=()=>{
    const a=values(0),b=values(1);
    const lines=[q('#coins h2').textContent,t('Today / Tomorrow','Днес / Утре'),...names().map((n,i)=>n+' — '+a[i]+' / '+b[i]),t('Remaining','Остават')+' — '+(100-sum(a))+' / '+(100-sum(b)),'',q('#week h2').textContent,...days.map(d=>(d.checked?'[✓] ':'[ ] ')+d.nextElementSibling.innerText)];
    const link=document.createElement('a');
    link.href=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'}));
    link.download='tajnstvo-100-'+document.documentElement.lang+'.txt';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  };
  document.addEventListener('tajnstvo:language',()=>{notice.textContent='';draw();});
  draw();
})();
