// Server-side DEV transport. Never expose OAuth credentials to browsers.
export function createDevPushSender({getAccessToken,fetchImpl=globalThis.fetch}){
 if(typeof getAccessToken!=='function'||typeof fetchImpl!=='function')throw new TypeError('Transport ontbreekt');
 return async function send({environment,entry,token}){
  if(environment!=='DEV'||entry?.simulated!==true||typeof entry.message!=='string'||!entry.message.trim()||typeof token!=='string'||token.length<30)throw new TypeError('Uitsluitend DEV-testmeldingen');
  const access=await getAccessToken();
  if(typeof access!=='string'||!access)throw new Error('DEV-autorisatie ontbreekt');
  const response=await fetchImpl('https://fcm.googleapis.com/v1/projects/grensganger-bier-dev/messages:send',{method:'POST',headers:{Authorization:'Bearer '+access,'Content-Type':'application/json'},body:JSON.stringify({message:{token,notification:{title:entry.severity==='alarm'?'DEV TESTALARM':'Grensganger Bier DEV TEST',body:entry.message.slice(0,500)}}})});
  if(!response.ok)throw new Error('DEV FCM HTTP '+response.status);
  return {accepted:true};
 };
}
