// Server-only contract: store.claim must atomically insert an ID if absent.
export function createPersistentDispatch({store,authorize,send,allowedToken}){
 if(typeof store?.claim!=='function'||typeof store?.finish!=='function'||typeof authorize!=='function'||typeof send!=='function'||typeof allowedToken!=='string'||allowedToken.length<30)throw new TypeError('DEV server configuration required');
 return async function dispatch({principal,entry}){
  if(await authorize(principal)!==true)throw new Error('Unauthorized');
  if(entry?.simulated!==true||typeof entry.id!=='string'||!entry.id.trim()||entry.id.length>200||typeof entry.message!=='string'||!entry.message.trim())throw new TypeError('DEV event required');
  const id='DEV:'+entry.id;
  if(await store.claim(id)!==true)return {status:'already-claimed'};
  let status='uncertain';
  try{if((await send({environment:'DEV',entry,token:allowedToken}))?.accepted===true)status='accepted';}catch{}
  // Never automatically retry a claimed event: delivery may have occurred.
  await store.finish(id,status);
  return {status};
 };
}
