import {json} from '../server/payments.js';
export default function handler(req,res){
  if(req.method!=='POST')return json(res,405,{error:'Method not allowed'});
  return json(res,410,{error:'FREE_REPORTS',download:'/#offers'});
}
