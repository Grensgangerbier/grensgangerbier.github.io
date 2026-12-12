// In-memory DEV queue; server persistence and authorization are required before deployment.
export function createPushQueue({send,allowedToken}){
 if(typeof send!=='function'||typeof allowedToken!=='string'||allowedToken.length<30)throw new TypeError('DEV configuration required');
 const states=new Map();
 return {async dispatch(entry){
  if(entry?.simulated!==true||typeof entry.id!=='string'||!entry.id.trim()||typeof entry.message!=='string'||!entry.message.trim())throw new TypeError('DEV event required');
  if(states.has(entry.id))return {status:states.get(entry.id)};
  states.set(entry.id,'pending');
  try{const result=await send({environment:'DEV',entry,token:allowedToken});if(result?.accepted!==true)throw new Error('Not accepted');states.set(entry.id,'accepted');return {status:'accepted'};}
  catch{states.set(entry.id,'uncertain');return {status:'uncertain'};}
 }};
}
