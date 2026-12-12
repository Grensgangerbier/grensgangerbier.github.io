import {createRegistry} from './device-registry.mjs';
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
