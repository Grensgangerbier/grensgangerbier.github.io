import {initializeApp} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js';
import {getMessaging,isSupported,getToken,deleteToken,onMessage} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-messaging.js';
const $=id=>document.getElementById(id);
async function start(){
 if(location.origin!=='https://grensganger-bier-dev.pages.dev'||!await isSupported()){ $('status').textContent='DEV-push niet beschikbaar op dit adres of apparaat.';return; }
 const app=initializeApp({apiKey:"AIzaSyCL1ZHQbwMzb_1zGaWjZrOmGdLmuQXj3gY",authDomain:"grensganger-bier-dev.firebaseapp.com",projectId:"grensganger-bier-dev",storageBucket:"grensganger-bier-dev.firebasestorage.app",messagingSenderId:"949372933889",appId:"1:949372933889:web:fbf7ee45adb99b09bd2d00"});
 const messaging=getMessaging(app);
 $('enable').disabled=false;$('disable').disabled=false;$('status').textContent='Gereed voor toestemming.';
 onMessage(messaging,p=>{$('status').textContent='DEV-push ontvangen: '+String(p.notification?.body||p.data?.body||'Testmelding').slice(0,200)});
 $('enable').onclick=async()=>{try{
 const key=$('key').value.trim();if(!/^[A-Za-z0-9_-]{80,100}$/.test(key))throw new Error('Vul de publieke DEV VAPID-sleutel in.');
 if(await Notification.requestPermission()!=='granted')throw new Error('Geen toestemming.');
 const registration=await navigator.serviceWorker.register('./push-sw.js',{scope:'./push-test/'});
 if(!registration.active){const w=registration.installing||registration.waiting;if(w)await new Promise((resolve,reject)=>{const check=()=>{if(w.state==='activated')resolve();if(w.state==='redundant')reject(new Error('Service worker mislukt'))};w.addEventListener('statechange',check);check()});}
 $('token').value=await getToken(messaging,{vapidKey:key,serviceWorkerRegistration:registration});$('status').textContent='Geregistreerd. Verstuur een test vanuit Firebase DEV.';
 }catch(e){$('status').textContent=e.code||e.message}};
 $('disable').onclick=async()=>{try{await deleteToken(messaging);const reg=await navigator.serviceWorker.getRegistration('./push-test/');if(reg)await reg.unregister();$('token').value='';$('status').textContent='Testregistratie verwijderd.'}catch(e){$('status').textContent=e.code||e.message}};
}
start().catch(e=>{$('status').textContent=e.code||e.message});
