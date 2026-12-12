import {validateBackup,previewRestore} from './backup.mjs';
export function createCloudBackup({projectId,uid,write,read}){
 if(projectId!=='grensganger-bier-dev'||typeof uid!=='string'||!uid.trim()||typeof write!=='function'||typeof read!=='function')throw new Error('DEV cloudback-up geblokkeerd');
 const path='private/dev-backup-'+uid;
 return {
 async save(json){validateBackup(json);if(new TextEncoder().encode(json).length>750000)throw new Error('Back-up te groot voor enkel document');await write(path,{json,environment:'DEV',simulated:true});const saved=await read(path);if(!saved||saved.json!==json)throw new Error('Back-up verificatie mislukt');return previewRestore(saved.json)},
 async preview(){const saved=await read(path);if(!saved||saved.environment!=='DEV'||saved.simulated!==true)throw new Error('Geen geldige DEV-back-up');return previewRestore(saved.json)}
 };
}
