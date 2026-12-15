(() => {
  if (navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;
  window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
  window.va('beforeSend', event => {
    const url = new URL(event.url);
    return { ...event, url: url.origin + url.pathname };
  });
  const script = document.createElement('script');
  script.src = '/_vercel/insights/script.js';
  document.head.append(script);
})();

(async () => {
  const box=document.querySelector('[data-count]');
  const day=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Sofia'}).format(new Date());
  let token;
  if(!navigator.globalPrivacyControl && navigator.doNotTrack!=='1'){
    try {
      const key='tajnstvo:visit';
      let [date,id]=(localStorage.getItem(key)||'').split('/');
      if(date!==day || !/^[a-f0-9]{32}$/.test(id)){
        id=crypto.randomUUID().replaceAll('-','');
        localStorage.setItem(key,day+'/'+id);
      }
      token=id;
    } catch {}
  }
  if(!token && !box)return;
  try {
    const response=await fetch('/api/visitors',token?{method:'POST',headers:{'X-Visit':token}}:{});
    const result=await response.json();
    if(box && response.ok && Number.isSafeInteger(result.count)){
      box.querySelector('strong').textContent=result.count;
      box.hidden=false;
    }
  } catch {}
})();
