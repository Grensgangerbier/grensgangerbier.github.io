(()=>{
const messages={
 beerReady:['positive','HOPPA JE BIER IS KLAAR !!!🍻 🥳'],
 taskDone:['positive','Hoppa! Weer een brouwtaak afgevinkt. 🍻'],
 agenda:['info','Er staat een brouwactiviteit gepland.'],
 backupDone:['positive','Back-up voltooid.'],
 updateReady:['info','Een software-update is beschikbaar.'],
 temperatureHigh:['alarm','Temperatuur te hoog. Controleer de klimaatkast.'],
 temperatureLow:['alarm','Temperatuur te laag. Controleer de klimaatkast.'],
 offline:['alarm','Geen verbinding. Controleer apparaat en netwerk.'],
 recovery:['info','Verbinding hersteld. Controleer de actuele meting.']
};
function createNotifications(){
 const history=[],seen=new Set(),disabled=new Set();
 return {
 setEnabled(type,enabled){if(!Object.hasOwn(messages,type))throw new TypeError('Onbekend type');if(enabled)disabled.delete(type);else disabled.add(type)},
 emit({id,type,confirmed=false,time=Date.now()}){
 if(typeof id!=='string'||!id.trim()||!Object.hasOwn(messages,type)||!Number.isFinite(time))throw new TypeError('Ongeldige melding');
 if(type==='beerReady'&&confirmed!==true)return null;
 if(seen.has(id)||disabled.has(type))return null;
 seen.add(id);const [severity,message]=messages[type];const entry={id,type,severity,message,time,simulated:true};history.push(entry);return {...entry};
 },
 list(){return history.map(x=>({...x}))}
 };
}

function createBackup({devices,readings,notifications},time=Date.now()){
 const payload={schemaVersion:1,environment:'DEV',simulated:true,time,devices,readings,notifications};
 return JSON.stringify(validateBackup(JSON.stringify(payload)),null,2);
}
function validateBackup(json){
 const p=JSON.parse(json);
 if(!p||p.schemaVersion!==1||p.environment!=='DEV'||p.simulated!==true||!Number.isFinite(p.time))throw new TypeError('Ongeldige DEV-back-up');
 for(const key of ['devices','readings','notifications']){
 if(!Array.isArray(p[key])||p[key].some(x=>!x||x.simulated!==true||typeof x.id!=='string'||!x.id.trim()))throw new TypeError('Ongeldige collectie: '+key);
 }
 if(new Set(p.devices.map(x=>x.id)).size!==p.devices.length)throw new TypeError('Dubbele apparaten');
 return p;
}
function previewRestore(json){
 const p=validateBackup(json);
 return {simulated:true,devices:p.devices.length,readings:p.readings.length,notifications:p.notifications.length,time:p.time};
}

function automationPlan({environment,backupVerified=false,testsPassed=false,approved=false}={}){
 if(environment!=='DEV')throw new Error('Automatisering uitsluitend in DEV');
 return {backup:'dev-only',update:backupVerified&&testsPassed&&approved?'eligible-for-dev-review':'blocked',push:'simulation-only',productionDeployment:false};
}
function pushPreview(entry){
 if(!entry||entry.simulated!==true||typeof entry.message!=='string')throw new TypeError('Uitsluitend fictieve meldingen');
 return {title:'Grensganger Bier DEV',body:entry.message,urgent:entry.severity==='alarm',simulated:true};
}
const $=id=>document.getElementById(id),n=createNotifications(),prefs=new Map();let serial=0,verified=false;
$('kind').addEventListener('change',()=>{$('enabled').checked=prefs.get($('kind').value)!==false});
$('enabled').addEventListener('change',()=>{prefs.set($('kind').value,$('enabled').checked);n.setEnabled($('kind').value,$('enabled').checked)});
function show(){const root=$('history');root.textContent='';for(const e of n.list().reverse()){const p=document.createElement('p');p.textContent=(e.severity==='alarm'?'ALARM · ':'')+e.message;root.appendChild(p)}}
$('emit').addEventListener('click',()=>{const e=n.emit({id:'demo-'+(++serial),type:$('kind').value,confirmed:$('confirmed').checked});$('notice').textContent=e?pushPreview(e).body:'Melding geblokkeerd';show()});
$('backup').addEventListener('click',()=>{try{$('json').value=createBackup({devices:[],readings:[],notifications:n.list()});previewRestore($('json').value);verified=true;$('result').textContent='Testback-up gecontroleerd';n.emit({id:'backup-'+(++serial),type:'backupDone'});show()}catch(e){verified=false;$('result').textContent=e.message}});
$('json').addEventListener('input',()=>{verified=false});
$('restore').addEventListener('click',()=>{try{const p=previewRestore($('json').value);verified=true;$('result').textContent=p.notifications+' meldingen · '+p.devices+' apparaten · '+p.readings+' metingen. Niets overschreven.'}catch(e){verified=false;$('result').textContent=e.message}});
$('download').addEventListener('click',()=>{try{previewRestore($('json').value);const url=URL.createObjectURL(new Blob([$('json').value],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='grensganger-dev-backup.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)}catch(e){$('result').textContent=e.message}});
$('update').addEventListener('click',()=>{const p=automationPlan({environment:'DEV',backupVerified:verified,testsPassed:false,approved:$('approved').checked});$('update-result').textContent=p.update==='blocked'?'Geblokkeerd: actuele CI-uitslag niet gekoppeld.':'DEV-beoordeling mogelijk'});

})();
