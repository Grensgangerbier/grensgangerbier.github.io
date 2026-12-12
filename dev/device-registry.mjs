// DEV only: in-memory simulated device registry. No external I/O.
import {simulateInkbird} from './mock-inkbird.mjs';
export function createRegistry(){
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
