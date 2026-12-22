import {mkdir,rm,copyFile,readdir,readFile,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
const root=new URL('../',import.meta.url).pathname;
const mark='<img class="tajnstvo-mark" src="/tajnstvo-mark.svg" width="28" height="28" alt="" aria-hidden="true">';
function brand(html){
  return html
    .replace('</head>', '<link rel="icon" href="/tajnstvo-mark.svg" type="image/svg+xml"></head>')
    .replace(/(<a [^>]*class="site-brand"[^>]*>)(?:<span aria-hidden="true">✳<\/span>|✳)/g, '$1'+mark)
    .replace(/<span aria-hidden="true" class="brand__glyph">[\s\S]*?<\/span>/g,mark)
    .replace(/(<div class="brand brand--small">)\s*(?=<span class="brand__name">)/g,'$1'+mark);
}
await rm(join(root,'public'),{recursive:true,force:true});await mkdir(join(root,'public'));
for(const file of await readdir(root)){
  if(file.endsWith('.html')){
    let html=await readFile(join(root,file),'utf8');
    if(/<body[^>]*class=["']market\b/.test(html) && !html.includes('/sky.js')){
      html=html.replace('</head>','<link rel="stylesheet" href="/sky.css"><script defer src="/sky.js"></script></head>');
    }
    if(html.includes("/sky.js"))html=html.replace("</head>",'<link rel="stylesheet" href="/edition.css"></head>');
    if(file!=='index.html'){
      html=html.replace('</head>','<link rel="stylesheet" href="/universe.css"></head>')
        .replaceAll('href="/#paths"','href="/paths"')
        .replace(/href="\/#(reading|inside|offers|faq)"/g,'href="/reading#$1"')
        .replace(/<nav[^>]*id="mainNav"[^>]*>[\s\S]*?<\/nav>/g,nav=>nav.replace('href="/explore"','href="/paths"').replaceAll('Free tools','Explore').replaceAll('Безплатни инструменти','Разгледай'))
        .replace(/<\/main>/i,tag=>tag+'<div class="orbit-nav" role="navigation" aria-label="Tajnstvo">'+
          [['/','Home','Начало'],['/reading','Birth chart','Натална карта'],['/paths','All experiences','Всички занимания'],['/journal','Journal','Дневник'],['/daily','Daily ritual','Дневен ритуал']].filter(([url])=>url!=='/'+file.slice(0,-5)).map(([url,en,bg])=>'<a href="'+url+'"><span lang="en">'+en+'</span><span lang="bg">'+bg+'</span></a>').join('')+'</div>');
    }
    await writeFile(join(root,'public',file),brand(html));
    continue;
  }
  if(/\.(html|css|js|png|jpg|pdf|ttf|txt|xml|svg)$/.test(file))await copyFile(join(root,file),join(root,'public',file));
}
await mkdir(join(root,'public/vendor'));
for(const file of await readdir(join(root,'vendor')))await copyFile(join(root,'vendor',file),join(root,'public/vendor',file));
console.log('Built public/ with static pages, fonts, original tools and reports. Server files excluded.');
