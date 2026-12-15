(() => {
  'use strict';
  const E=window.TajnstvoEngine,B=window.TajnstvoBirth,U=window.TajnstvoUI;
  const form=document.querySelector('#birthForm'),cityInput=document.querySelector('#birthCity'),list=document.querySelector('#cityResults');
  const status=document.querySelector('#formStatus'),result=document.querySelector('#previewResult'),button=document.querySelector('#previewButton');
  let selected=null,options=[],active=-1,searchAbort=null,timer=null,chart=null,busy=false;
  const message=(en,bg,error=false)=>{status.textContent=U.choose(en,bg);status.classList.toggle('error',error);};
  function closeCities(){list.hidden=true;cityInput.setAttribute('aria-expanded','false');cityInput.removeAttribute('aria-activedescendant');active=-1;}
  function confirmCity(loc){
    selected=loc;cityInput.value=loc.name;closeCities();
    const p=document.querySelector('#locationConfirmation');p.hidden=false;p.textContent=U.choose('Birthplace confirmed: ','Мястото е потвърдено: ')+loc.name+' · '+loc.timeZone;
  }
  function showCities(items){
    options=items;active=-1;list.replaceChildren();
    for(const [i,loc] of items.entries()){
      const li=document.createElement('li');li.role='option';li.id='city-option-'+i;li.setAttribute('aria-selected','false');
      const b=document.createElement('button');b.type='button';b.tabIndex=-1;b.textContent=loc.name+' · '+loc.timeZone;b.addEventListener('mousedown',e=>e.preventDefault());b.addEventListener('click',()=>confirmCity(loc));li.append(b);list.append(li);
    }
    list.hidden=!items.length;cityInput.setAttribute('aria-expanded',String(!!items.length));
  }
  async function search(){
    clearTimeout(timer);searchAbort?.abort();selected=null;document.querySelector('#locationConfirmation').hidden=true;
    const q=cityInput.value.trim();if(q.length<2){closeCities();return;}
    const local=B.matches(q);if(local.length){showCities(local);return;}
    closeCities();timer=setTimeout(async()=>{
      searchAbort=new AbortController();const signal=searchAbort.signal;
      try{const items=await B.searchCities(q,signal);if(cityInput.value.trim()!==q)return;showCities(items);if(!items.length)message('No city found. Try the city and country together.','Няма намерен град. Опитай с град и държава.',true);}
      catch(err){if(err.name!=='AbortError')message('City search is unavailable. Try again, or choose one of the listed cities.','Търсенето е временно недостъпно. Опитай отново или избери град от списъка.',true);}
    },450);
  }
  cityInput.addEventListener('input',search);
  cityInput.addEventListener('focus',()=>{const items=B.matches(cityInput.value);if(items.length)showCities(items);});
  cityInput.addEventListener('keydown',e=>{
    if(e.key==='Escape'){closeCities();return;}
    if(list.hidden)return;
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){
      e.preventDefault();active=(active+(e.key==='ArrowDown'?1:options.length-1)+options.length)%options.length;
      [...list.children].forEach((li,i)=>li.setAttribute('aria-selected',String(i===active)));
      cityInput.setAttribute('aria-activedescendant','city-option-'+active);list.children[active].scrollIntoView({block:'nearest'});
    }else if(e.key==='Enter'&&active>=0){e.preventDefault();confirmCity(options[active]);}
  });
  document.addEventListener('click',e=>{if(!e.target.closest('.city-field'))closeCities();});
  document.querySelector('#timeUnknown').addEventListener('change',()=>{
    const unknown=form.elements.timeUnknown.checked;form.elements.birthTime.disabled=unknown;form.elements.birthTime.required=!unknown;document.querySelector('#unknownTimeNote').hidden=!unknown;
  });
  form.addEventListener('input',()=>{chart=null;result.hidden=true;try{sessionStorage.removeItem('tajnstvo:profile');}catch{}});
  form.elements.birthDate.max=new Date().toLocaleDateString('en-CA');
  function errorFor(error){
    const code=error.message;
    if(code==='AMBIGUOUS_TIME'){document.querySelector('#clockChoice').hidden=false;form.elements.occurrence.focus();return message('This local time happened twice during a clock change. Choose first or second occurrence.','Този местен час се е повторил при смяна на часовника. Избери първия или втория път.',true);}
    if(code==='NONEXISTENT_TIME')return message('This time did not exist because the clocks moved forward. Check the recorded birth time.','Този час не е съществувал заради преместване на часовника напред. Провери записания час.',true);
    if(code==='CITY_REQUIRED')return message('Choose your city from the suggestions to confirm its location.','Избери града от предложенията, за да потвърдиш мястото.',true);
    if(code==='INVALID_DATE')return message('Enter a valid past birth date and local time (1900 onward).','Въведи валидна минала дата и местен час на раждане (след 1900 г.).',true);
    message('Something went wrong. Your details remain in the form; please try again.','Възникна грешка. Данните остават във формуляра; опитай отново.',true);
  }
  function createChart(){
    const d=Object.fromEntries(new FormData(form));
    const unknown=form.elements.timeUnknown.checked;
    if(!d.birthDate||d.birthDate>new Date().toLocaleDateString('en-CA')||(!unknown&&!d.birthTime))throw new Error('INVALID_DATE');
    if(!selected)selected=B.exactCity(d.cityName);
    if(!selected)throw new Error('CITY_REQUIRED');
    confirmCity(selected);
    const localTime=unknown?'12:00':d.birthTime;
    const utc=B.toUTC(d.birthDate,localTime,selected.timeZone,d.occurrence);
    const p={name:d.name.trim().slice(0,80),birthDate:d.birthDate,birthTime:localTime,timeUnknown:unknown,cityName:selected.name,lat:selected.lat,lon:selected.lon,timeZone:selected.timeZone,occurrence:d.occurrence,tz:B.offsetAt(+utc,selected.timeZone)};
    E.writeProfile(p);chart=E.getNatalChart();
    try{sessionStorage.setItem('tajnstvo:profile',JSON.stringify(p));}catch{message('The preview works, but this browser cannot save your details after refreshing.','Прегледът работи, но браузърът не може да запази данните след презареждане.',true);}
    return chart;
  }
  function paintPreview(){
    if(!chart)return;
    const p=chart.profile,container=document.querySelector('#previewCards');container.replaceChildren();
    document.querySelector('#previewTitle').textContent=p.name?U.choose(p.name+', meet your sky.',p.name+', открий своето небе.'):U.choose('A first look at your sky.','Първи поглед към твоето небе.');
    document.querySelector('#previewMeta').textContent=p.birthDate+' · '+(p.timeUnknown?U.choose('Birth time unknown','Неизвестен час'):p.birthTime)+' · '+p.cityName+' · '+p.timeZone;
    const paras=U.readingParagraphs(chart);
    const keys=['sun','moon',...(p.timeUnknown?[]:['rising'])];
    keys.forEach((key,i)=>{
      const card=document.createElement('article'),label=document.createElement('p'),heading=document.createElement('h3'),body=document.createElement('p');
      label.className='eyebrow';label.textContent=[U.choose('☉ SUN','☉ СЛЪНЦЕ'),U.choose('☾ MOON','☾ ЛУНА'),U.choose('↑ RISING','↑ АСЦЕНДЕНТ')][i];
      const sign=E.lonToSign(key==='rising'?chart.ascendant:chart[key].lon);heading.textContent=U.signName(sign.sign);body.textContent=paras[i].split('. ').slice(1).join('. ');card.append(label,heading,body);container.append(card);
    });
    const life=document.createElement('article'),label=document.createElement('p'),h=document.createElement('h3'),body=document.createElement('p');
    label.className='eyebrow';label.textContent=U.choose('✧ LIFE PATH','✧ ЖИЗНЕН ПЪТ');h.textContent=String(chart.lifePath);
    const lp=window.tajnstvoSoulData.LIFE_PATH[chart.lifePath];
    body.textContent=U.choose(lp?.line||'A symbolic numerology number drawn from your birth date.','Символно нумерологично число, получено от цифрите в датата ти на раждане. Използвай го като отправна точка за размисъл, а не като предписание.');life.append(label,h,body);container.append(life);
    document.querySelector('#previewCaveat').textContent=p.timeUnknown?U.choose('Noon-based preview. The Moon may vary. Rising, houses and location-dependent products are omitted until a birth time is known.','Преглед за обяд. Луната може да варира. Асцендентът, домовете и зависимите от часа продукти са пропуснати до уточняване на часа.'):U.choose('A symbolic reading based on approximate astronomical calculations. Take what is useful; your choices remain yours.','Символен прочит на основата на приблизителни астрономически изчисления. Вземи полезното; изборите остават твои.');
    result.hidden=false;
    document.dispatchEvent(new CustomEvent('tajnstvo:chart',{detail:chart}));
  }
  form.addEventListener('submit',e=>{
    e.preventDefault();if(busy)return;button.disabled=true;
    try{createChart();paintPreview();message('Your free reading is ready.','Безплатното ти четене е готово.');result.focus({preventScroll:true});result.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});}catch(err){errorFor(err);}finally{button.disabled=false;}
  });
  const notice=document.querySelector('#downloadStatus');
  const reportLanguage=document.querySelector('#reportLanguage');
  reportLanguage.value=U.lang;
  function paintOffers(){
    document.querySelectorAll('[data-product]').forEach(b=>b.disabled=busy);
    reportLanguage.disabled=busy;
  }
  const loaded=new Map();
  function loadScript(src){if(loaded.has(src))return loaded.get(src);const p=new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=src;s.onload=resolve;s.onerror=()=>reject(new Error('PDF_LOAD_FAILED'));document.head.append(s);});loaded.set(src,p);p.catch(()=>loaded.delete(src));return p;}
  async function download(product){

    await loadScript('/vendor/jspdf.js');await loadScript('/report.js');await loadScript('/starmap.js');
    if(product==='report'){if(reportLanguage.value==='bg'){await loadScript('/report-bg.js');await window.TajnstvoBulgarianReport.generate(chart);}else await window.TajnstvoReport.generatePdfReport(chart,null);}
    if(product==='starmap')await window.tajnstvoStarMap(chart);
    notice.textContent=U.choose('Your PDF is ready. Check your downloads.','Файлът е готов. Провери изтеглените файлове.');
  }
  document.querySelectorAll('[data-product]').forEach(b=>b.addEventListener('click',async()=>{
    if(busy)return;
    notice.textContent='';
    try{
      createChart();paintPreview();
      if(chart.profile.timeUnknown){
        const hint=U.choose('The full PDFs need a birth time. You can print your limited reading above.','За пълните PDF файлове е нужен час на раждане. Можеш да разпечаташ краткия прочит по-горе.');
        notice.textContent=hint;
        return;
      }
      busy=true;paintOffers();
      notice.textContent=U.choose('Creating your PDF…','Създаваме твоя PDF файл…');
      await download(b.dataset.product);
      if(typeof window.va==='function')window.va('event',{name:'pdf_generated',data:{edition:b.dataset.product==='report'?reportLanguage.value:'map'}});
    }catch(err){
      if(['CITY_REQUIRED','INVALID_DATE','AMBIGUOUS_TIME','NONEXISTENT_TIME'].includes(err.message)){
        errorFor(err);notice.textContent=status.textContent;form.scrollIntoView({block:'center'});
      }else notice.textContent=U.choose('Could not create the file. Try again or contact support.','Не успяхме да създадем файла. Опитай пак или се свържи с нас.');
    }finally{busy=false;paintOffers();}
  }));
  document.querySelector('#printPreview').addEventListener('click',()=>window.print());
  document.addEventListener('tajnstvo:language',()=>{
    if(!busy)reportLanguage.value=U.lang;
    notice.textContent='';paintPreview();if(selected)confirmCity(selected);
    if(chart)message('Your free reading is ready.','Безплатният прочит е готов.');
  });
    try{
      const p=JSON.parse(sessionStorage.getItem('tajnstvo:profile')||'null');
      if(p){for(const key of ['name','birthDate','birthTime','cityName','occurrence'])if(form.elements[key])form.elements[key].value=p[key]||'';form.elements.timeUnknown.checked=!!p.timeUnknown;form.elements.birthTime.disabled=!!p.timeUnknown;document.querySelector('#unknownTimeNote').hidden=!p.timeUnknown;selected={name:p.cityName,lat:p.lat,lon:p.lon,timeZone:p.timeZone};createChart();paintPreview();}
    }catch{}
  fetch('/api/status',{cache:'no-store'}).then(r=>r.json()).then(({supportEmail})=>{
    if(!supportEmail || !/^[a-z0-9._%+-]+@[a-z0-9.-]+$/i.test(supportEmail))return;
    function invitation(){
      const subject=U.choose('Tajnstvo daily letter · English','Писмо от Тайнството · Български');
      const body=U.choose('Please add this email address to the waiting list for the daily Tajnstvo reflection in English.','Моля, запишете този имейл в списъка на чакащите за ежедневното послание от Тайнството на български.');
      document.getElementById('join-mail').href='mailto:'+supportEmail+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
      document.getElementById('mail-list').hidden=false;
    }
    invitation();document.addEventListener('tajnstvo:language',invitation);
  }).catch(()=>{});
  const params=new URLSearchParams(location.search);
  if(['session_id','unlock','checkout'].some(k=>params.has(k))){
    for(const k of ['session_id','unlock','checkout'])params.delete(k);
    history.replaceState({},'',location.pathname+(params.size?'?'+params:'')+location.hash);
  }
})();
