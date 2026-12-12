export function automationPlan({environment,backupVerified=false,testsPassed=false,approved=false}={}){
 if(environment!=='DEV')throw new Error('Automatisering uitsluitend in DEV');
 return {backup:'dev-only',update:backupVerified&&testsPassed&&approved?'eligible-for-dev-review':'blocked',push:'simulation-only',productionDeployment:false};
}
export function pushPreview(entry){
 if(!entry||entry.simulated!==true||typeof entry.message!=='string')throw new TypeError('Uitsluitend fictieve meldingen');
 return {title:'Grensganger Bier DEV',body:entry.message,urgent:entry.severity==='alarm',simulated:true};
}
