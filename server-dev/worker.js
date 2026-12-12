const PROJECT='grensganger-bier-dev';
const enc=new TextEncoder();
const b64=x=>btoa(String.fromCharCode(...new Uint8Array(x))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
async function access(env){
 const s=JSON.parse(env.DEV_SERVICE_ACCOUNT);
 if(s.project_id!==PROJECT||!s.client_email.endsWith('@'+PROJECT+'.iam.gserviceaccount.com'))throw Error('Wrong project');
 const now=Math.floor(Date.now()/1000);
 const jwt=b64(enc.encode(JSON.stringify({alg:'RS256',typ:'JWT'})))+'.'+b64(enc.encode(JSON.stringify({iss:s.client_email,scope:'https://www.googleapis.com/auth/firebase.messaging https://www.googleapis.com/auth/datastore',aud:'https://oauth2.googleapis.com/token',iat:now,exp:now+600})));
 const key=await crypto.subtle.importKey('pkcs8',Uint8Array.from(atob(s.private_key.replace(/-----[^-]+-----|\s/g,'')),c=>c.charCodeAt(0)),{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['sign']);
 const assertion=jwt+'.'+b64(await crypto.subtle.sign('RSASSA-PKCS1-v1_5',key,enc.encode(jwt)));
 const r=await fetch('https://oauth2.googleapis.com/token',{method:'POST',body:new URLSearchParams({grant_type:'urn:ietf:params:oauth:grant-type:jwt-bearer',assertion})});
 if(!r.ok)throw Error('OAuth failed');return (await r.json()).access_token;
}
export default {
 fetch(){return new Response('DEV push worker: no public send endpoint',{status:403});},
 async scheduled(event,env){
 if(env.DEV_ENABLED!=='true'||!env.DEV_TEST_TOKEN||env.DEV_TEST_TOKEN.length<30)return;
 const token=await access(env);
 const headers={Authorization:'Bearer '+token,'Content-Type':'application/json'};
 const base='https://firestore.googleapis.com/v1/projects/'+PROJECT+'/databases/(default)/documents';
 const id='v56-automatic-test-1';
 const claim=await fetch(base+'/dev_push_dispatch?documentId='+id,{method:'POST',headers,body:JSON.stringify({fields:{status:{stringValue:'pending'},simulated:{booleanValue:true}}})});
 if(claim.status===409)return;
 if(!claim.ok)throw Error('Claim failed');
 let status='uncertain';
 try{const r=await fetch('https://fcm.googleapis.com/v1/projects/'+PROJECT+'/messages:send',{method:'POST',headers,body:JSON.stringify({message:{token:env.DEV_TEST_TOKEN,notification:{title:'Grensganger Bier DEV TEST',body:'HOPPA! Automatische V5.6-pushtest 🍻'}}})});if(r.ok)status='accepted';}catch{}
 const result=await fetch(base+'/dev_push_dispatch/'+id+'?updateMask.fieldPaths=status',{method:'PATCH',headers,body:JSON.stringify({fields:{status:{stringValue:status}}})});
 if(!result.ok)throw Error('Status write failed');
 }
};
