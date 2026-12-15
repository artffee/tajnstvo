import {get,put} from '@vercel/blob';
import {createHash} from 'node:crypto';

const key='stats/today.json';
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Sofia'}).format(new Date());
export default async function handler(req,res) {
  res.setHeader('Cache-Control','no-store');
  const write=req.method==='POST';
  if(!write && req.method!=='GET')return res.status(405).end();
  if(write && (req.headers.origin!=='https://tajnstvoto.com' ||
     !/^[a-f0-9]{32}$/.test(String(req.headers['x-visit']||''))))return res.status(403).end();
  const record=write && process.env.VERCEL_ENV==='production' &&
    req.headers.dnt!=='1' && req.headers['sec-gpc']!=='1' &&
    !/bot|crawler|spider|preview|headless/i.test(req.headers['user-agent']||'');
  for(let attempt=0;attempt<4;attempt++) {
    try {
      const file=await get(key,{access:'private',useCache:false});
      if(file && file.statusCode!==200)throw Error('Read failed');
      const prev=file?await new Response(file.stream).json():null;
      const day=today();
      const ids=prev?.day===day?prev.ids:[];
      if(!Array.isArray(ids))throw Error('Invalid data');
      if(record){
        const id=createHash('sha256').update(day+req.headers['x-visit']).digest('hex').slice(0,24);
        if(!ids.includes(id)){
          ids.push(id);
          await put(key,JSON.stringify({day,ids}),{access:'private',addRandomSuffix:false,
            ...(file?{allowOverwrite:true,ifMatch:file.blob.etag}:{allowOverwrite:false})});
        }
      }
      return res.status(200).json({day,count:ids.length});
    } catch(e) {
      if(attempt===3 || !/conflict|match|precondition|already exists/i.test(e.name+' '+e.message)){
        console.error('Visitor count unavailable',e.name);
        return res.status(503).json({count:null});
      }
    }
  }
}
