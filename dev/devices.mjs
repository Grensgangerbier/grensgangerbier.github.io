import {createRegistry} from './device-registry.mjs';
const root=document.getElementById('devices');
if(root){
 const registry=createRegistry();
 let step=0, serial=0;
 const el=id=>document.getElementById(id);
 function render(){
  const list=el('device-list'); list.replaceChildren();
  for(const d of registry.list()){
   const card=document.createElement('article');
   const title=document.createElement('h3'); title.textContent=d.name+' · '+d.type;
   const label=document.createElement('label'); label.textContent='Fictieve brouwselnaam';
   const batch=document.createElement('input'); batch.value=d.batch??''; batch.maxLength=80;
   label.append(batch);
   batch.addEventListener('change',()=>registry.assign(d.id,batch.value.trim()||null));
   const reading=registry.read(d.id,{step,scenario:el('device-scenario').value});
   const status=document.createElement('p');
   status.textContent=reading.online?reading.temperature.toFixed(1)+' °C'+(reading.sg===null?'':' · SG '+reading.sg.toFixed(3)):'Geen verbinding · geen meting';
   card.append(title,label,status); list.append(card);
  }
 }
 el('add-device').addEventListener('click',()=>{
  try{
   registry.add({id:'sim-'+(++serial),type:el('device-type').value,name:el('device-name').value.trim()});
   el('device-name').value=''; el('device-message').textContent='Virtueel apparaat toegevoegd.'; render();
  }catch(e){el('device-message').textContent=e.message;}
 });
 el('device-next').addEventListener('click',()=>{step++;render();});
 el('device-scenario').addEventListener('change',render);
 render();
}
