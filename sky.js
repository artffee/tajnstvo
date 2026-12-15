(() => {
  const sky=document.createElement('canvas'), flower=document.getElementById('bloom');
  sky.id='night';sky.setAttribute('aria-hidden','true');document.body.prepend(sky);
  const c=sky.getContext('2d'),f=flower?.getContext('2d');
  if(!c)return;
  const control=document.createElement('button');
  control.type='button';control.id='sky-control';(document.querySelector('.site-header')||document.body).append(control);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let paused=reduced.matches;
  try {if(!paused)paused=localStorage.getItem('tajnstvo:sky')==='off';} catch {}
  const {sin,cos,PI}=Math,T=2*PI;
  let seed=8127;
  function rand(){seed=seed*16807%2147483647;return seed/2147483647;}
  const stars=Array.from({length:850},()=>[rand(),rand(),rand()**3,rand()*T]);
  let w,h,visible=true,time=0,last=0,frame;
  function fit(el,ctx,width,height,units){
    const d=Math.min(devicePixelRatio||1,1.65);
    el.width=Math.round(width*d);el.height=Math.round(height*d);
    const scale=el.width/units;ctx.setTransform(scale,0,0,scale,0,0);
  }
  function resize(){
    w=sky.clientWidth;h=sky.clientHeight;
    fit(sky,c,w,h,w);
    if(f)fit(flower,f,flower.clientWidth,flower.clientWidth,640);
    paint();
  }
  function halo(ctx,x,y,r,color){
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,'transparent');
    ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
  }
  function star(ctx,x,y,r){
    ctx.beginPath();ctx.moveTo(x-r,y);ctx.quadraticCurveTo(x,y,x,y-r*1.6);
    ctx.quadraticCurveTo(x,y,x+r,y);ctx.quadraticCurveTo(x,y,x,y+r*1.6);
    ctx.quadraticCurveTo(x,y,x-r,y);ctx.fill();
  }
  function night(t){
    c.clearRect(0,0,w,h);
    const n=Math.min(stars.length,Math.max(120,w*h/1800));
    halo(c,w*(.72+.1*sin(t*.09)),h*(.34+.1*cos(t*.12)),Math.min(600,w*.65),'#44337642');
    halo(c,w*(.55+.18*cos(t*.07)),h*.68,Math.min(w*.7,440),'#0c555435');
    for(let i=0;i<n;i++){
      const [a,b,z,p]=stars[i],x=(w*a+t*(.8+z*2))%w,y=(h*b+6*sin(t*.12+p)+6)%h;
      const r=.42+z*.98;
      c.globalAlpha=(.28+.58*z)*(.72+.28*sin(p+t*(.48+z)));
      c.fillStyle=i%5?'#e1edff':'#83f9eb';
      if(i%37===0){star(c,x,y,3.8);halo(c,x,y,10,'#b1ceff52');}
      else {c.beginPath();c.arc(x,y,r,0,T);c.fill();}
    }
    const u=(t%17)/2.3;
    if(u<1){
      const x=w*(.95-.64*u),y=h*(.04+.48*u);
      const g=c.createLinearGradient(x,y,x+94,y-54);
      g.addColorStop(0,'#e1fbff');g.addColorStop(1,'transparent');
      c.globalAlpha=sin(PI*u)*.8;c.strokeStyle=g;c.beginPath();c.moveTo(x,y);c.lineTo(x+94,y-54);c.stroke();
    }
    c.globalAlpha=1;
  }
  function arc(x,y,rx,ry,angle,color){
    f.strokeStyle=color;f.beginPath();f.ellipse(x,y,rx,ry,angle,0,T);f.stroke();
  }
  function bloom(t){
    f.clearRect(0,0,640,640);f.save();f.translate(0,4*sin(t*.6));
    f.lineWidth=1;
    arc(320,312,236,236,0,'#adc7ff24');
    f.setLineDash([1,7]);arc(320,312,245,245,0,'#a5eaff75');f.setLineDash([]);
    arc(320,312,278,86,-.38,'#a2dbec47');
    for(let i=0;i<3;i++){
      const a=i*2.1+t*.085,x=320+258*cos(a)+32*sin(a),y=312-103*cos(a)+80*sin(a);
      halo(f,x,y,20,'#9bfff99c');f.fillStyle='#edfffb';star(f,x,y,7);
    }
    f.globalCompositeOperation='lighter';
    halo(f,320,272,192,'#53308450');
    // Stem and leaves, swept along cubic curves.
    for(let j=0;j<52;j++){
      const v=j/51;
      f.strokeStyle='rgba(116,224,193,'+(.05+v*.046)+')';
      f.beginPath();f.moveTo(315+10*v,292);f.bezierCurveTo(340+8*v,390,288+12*v,452,316+6*v,577);f.stroke();
      for(const s of [-1,1]){
        const y=s===1?476:427;
        f.beginPath();f.moveTo(s===1?312:319,y);
        f.bezierCurveTo(315+s*47,y-110*v,310+s*105,y-100+47*v,320+s*165,y-80+8*sin(t*.5+s));f.stroke();
      }
    }
    // Projected curved petal surfaces. Each filament shares a base and flares toward the rim.
    const breath=sin(t*.49),spin=.24+.13*sin(t*.25);
    for(const layer of [0,1]){
      const count=layer?5:7;
      for(let j=0;j<count;j++){
        const a=T*j/count+spin+layer*.47;
        const shade=f.createLinearGradient(320,320,320+185*cos(a),155+78*sin(a));
        shade.addColorStop(0,'#ffc471');shade.addColorStop(.28,layer?'#ff8e86':'#b777ed');
        shade.addColorStop(.62,j%2?'#9b9eff':'#71ceee');shade.addColorStop(1,'#aaffec');
        f.strokeStyle=shade;
        const length=(layer?114:185)+breath*9+12*sin(j*12.7);
        const rise=(layer?172:128)+18*cos(j*3.3)-7*breath;
        for(let k=0;k<=54;k++){
          const v=k/27-1;
          f.globalAlpha=k===0||k===54?.35:.115+.044*cos(k*2.4);
          f.beginPath();
          for(let l=0;l<=32;l++){
            const u=l/32,r=length*u*(1-.14*v*v);
            const theta=a+v*(.55-.24*u+.19*sin(u*PI))+.18*sin(u*PI);
            const x=320+r*cos(theta);
            const y=315-rise*sin(u*1.94)+r*.53*sin(theta)+u*u*(24*v*v+10*sin(5*v+j+t*.34))+18*sin(u*T)*v;
            if(l===0)f.moveTo(x,y);else f.lineTo(x,y);
          }
          f.stroke();
        }
      }
    }
    f.globalAlpha=1;
    for(let k=0;k<11;k++){
      const a=k*2.4+t*.08,x=320+cos(a)*49,y=154+sin(a)*39+14*cos(k*8);
      f.strokeStyle='#ffcb8390';f.beginPath();f.moveTo(320,301);f.quadraticCurveTo(320,197,x,y);f.stroke();
      halo(f,x,y,13,'#ffb96cb0');f.fillStyle='#ffe0a2';star(f,x,y,4);
    }
    halo(f,320,281,56,'#ffa7539f');f.restore();
  }
  function paint(){night(time);if(f&&visible)bloom(time);}
  function loop(now){
    if(!last||now-last>=1000/(visible&&f?24:16)){
      if(last)time+=Math.min(.1,(now-last)/1000);
      last=now;paint();
    }
    frame=requestAnimationFrame(loop);
  }
  function label(){
    const bg=document.documentElement.lang==='bg';
    control.title=paused?(bg?'Пусни движението на небето':'Play sky animation'):(bg?'Спри движението на небето':'Pause sky animation');
    control.setAttribute('aria-label',control.title);
    control.innerHTML='<svg aria-hidden="true" viewBox="0 0 16 16"><path d="'+(paused?'M4 1L15 8L4 15Z':'M3 2H6V14H3ZM10 2H13V14H10Z')+'"/></svg>';
  }
  function sync(){
    cancelAnimationFrame(frame);last=0;label();
    if(!paused&&!document.hidden)frame=requestAnimationFrame(loop);
  }
  control.onclick=()=>{paused=!paused;try{localStorage.setItem('tajnstvo:sky',paused?'off':'on');}catch{}sync();};
  document.addEventListener('tajnstvo:language',label);
  document.addEventListener('visibilitychange',sync);
  reduced.addEventListener('change',e=>{if(e.matches){paused=true;sync();}});
  if(f)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)bloom(time);}).observe(flower);
  window.addEventListener('resize',resize);
  resize();sync();
})();
