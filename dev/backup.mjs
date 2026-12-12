export function createBackup({devices,readings,notifications},time=Date.now()){
 const payload={schemaVersion:1,environment:'DEV',simulated:true,time,devices,readings,notifications};
 return JSON.stringify(validateBackup(JSON.stringify(payload)),null,2);
}
export function validateBackup(json){
 const p=JSON.parse(json);
 if(!p||p.schemaVersion!==1||p.environment!=='DEV'||p.simulated!==true||!Number.isFinite(p.time))throw new TypeError('Ongeldige DEV-back-up');
 for(const key of ['devices','readings','notifications']){
 if(!Array.isArray(p[key])||p[key].some(x=>!x||x.simulated!==true||typeof x.id!=='string'||!x.id.trim()))throw new TypeError('Ongeldige collectie: '+key);
 }
 if(new Set(p.devices.map(x=>x.id)).size!==p.devices.length)throw new TypeError('Dubbele apparaten');
 return p;
}
export function previewRestore(json){
 const p=validateBackup(json);
 return {simulated:true,devices:p.devices.length,readings:p.readings.length,notifications:p.notifications.length,time:p.time};
}
