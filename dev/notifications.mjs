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
export function createNotifications(){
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
