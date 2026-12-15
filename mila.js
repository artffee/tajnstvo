(()=>{
 const fields=[...document.querySelectorAll('#story input')];
 const output=document.querySelector('#games output'),key='tajnstvo:mila:v1';
 let done=[];
 try{const saved=JSON.parse(localStorage.getItem(key));if(Array.isArray(saved))done=saved;}catch{}
 function sync(){
   document.title=document.querySelector('h1').textContent+' | Tajnstvo';
   output.textContent=fields.filter(f=>f.checked).length+' / 21';
 }
 fields.forEach(f=>{
   f.checked=done.includes(f.value);
   f.onchange=()=>{
     try{localStorage.setItem(key,JSON.stringify(fields.filter(x=>x.checked).map(x=>x.value)));}
     catch{document.querySelector('#games p').textContent=window.TajnstvoUI.choose('Progress lasts until you leave this page.','Отметките са само за тази страница.');}
     sync();
   };
 });
 document.addEventListener('tajnstvo:language',sync);sync();
})();
