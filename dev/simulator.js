'use strict';
(()=>{
// Pure simulation: no network, credentials, timers or hardware access.
function simulateInkbird({ step = 0, target = 20, scenario = 'normal' } = {}) {
  if (!Number.isSafeInteger(step) || step < 0 || !Number.isFinite(target)) throw new TypeError('Invalid simulation input');
  if (!['normal', 'high', 'low', 'offline'].includes(scenario)) throw new TypeError('Unknown scenario');
  const temperature = scenario === 'offline' ? null : Math.round((target + (scenario === 'high' ? 5 : scenario === 'low' ? -5 : Math.sin(step / 3) * 0.4)) * 10) / 10;
  return { simulated: true, online: scenario !== 'offline', temperature, target, step };
}

// DEV only: in-memory simulated device registry. No external I/O.
function createRegistry(){
 const devices=new Map();
 return {
  add({id,type,name,batch=null}){
   if(typeof id!=='string'||!id.trim()||devices.has(id)||!['inkbird','rapt-pill'].includes(type)||typeof name!=='string'||!name.trim()) throw new TypeError('Ongeldig of dubbel apparaat');
   const d={id,type,name,batch,simulated:true}; devices.set(id,d); return {...d};
  },
  list(){return [...devices.values()].map(d=>({...d}));},
  assign(id,batch){if(!devices.has(id)||!(batch===null||typeof batch==='string')) throw new TypeError('Ongeldige koppeling'); devices.get(id).batch=batch;},
  read(id,{step=0,scenario='normal'}={}){
   const d=devices.get(id); if(!d) throw new TypeError('Onbekend apparaat');
   const r=simulateInkbird({step,scenario});
   return {...d,...r,sg:d.type==='rapt-pill'&&r.online?Math.max(1.012,Math.round((1.060-step*0.002)*1000)/1000):null};
  }
 };
}

{
let step = 0;
const scenario = document.getElementById('scenario');
function render() {
  const reading = simulateInkbird({step, scenario:scenario.value});
  document.getElementById('temperature').textContent = reading.online ? reading.temperature.toFixed(1) + ' °C' : 'Geen meting';
  document.getElementById('status').textContent = 'SIMULATIE · ' + ({normal:'Normaal',high:'Testalarm: te warm',low:'Testalarm: te koud',offline:'Testalarm: verbinding weg'})[scenario.value];
}
scenario.addEventListener('change', render);
document.getElementById('next').addEventListener('click', () => {step++;render();});
render();

}
{
const root=document.getElementById('devices');
if(root){
 const registry=createRegistry();
 let step=0, serial=0;
 const el=id=>document.getElementById(id);
 function record(){
  for(const d of registry.list()){
   const reading=registry.read(d.id,{step,scenario:el('device-scenario').value});
   document.dispatchEvent(new CustomEvent('dev-reading',{detail:{...reading,time:Date.now()}}));
  }
 }
 function render(){
  const list=el('device-list'); while(list.firstChild) list.removeChild(list.firstChild);
  el('device-count').textContent=registry.list().length+' virtuele apparaten';
  for(const d of registry.list()){
   const card=document.createElement('article');
   const title=document.createElement('h3'); title.textContent=d.name+' · '+d.type;
   const label=document.createElement('label'); label.textContent='Fictieve brouwselnaam';
   const batch=document.createElement('input'); batch.value=d.batch??''; batch.maxLength=80;
   label.appendChild(batch);
   batch.addEventListener('change',()=>registry.assign(d.id,batch.value.trim()||null));
   const reading=registry.read(d.id,{step,scenario:el('device-scenario').value});
   const status=document.createElement('p');
   status.textContent=reading.online?reading.temperature.toFixed(1)+' °C'+(reading.sg===null?'':' · SG '+reading.sg.toFixed(3)):'Geen verbinding · geen meting';
   card.appendChild(title); card.appendChild(label); card.appendChild(status); list.appendChild(card);
  }
 }
 el('add-device').addEventListener('click',()=>{
  try{
   registry.add({id:'sim-'+(++serial),type:el('device-type').value,name:el('device-name').value.trim()});
   render(); record(); el('device-name').value=''; el('device-message').textContent='Virtueel apparaat toegevoegd.';
  }catch(e){el('device-message').textContent='Toevoegen mislukt: '+e.message;}
 });
 el('device-next').addEventListener('click',()=>{step++;render();record();});
 el('device-scenario').addEventListener('change',render);
 render();
 el('device-message').textContent='Apparaatbeheer gereed. Vul een naam in.';
}

}
document.getElementById('load-status').textContent='Simulator actief';
})();
