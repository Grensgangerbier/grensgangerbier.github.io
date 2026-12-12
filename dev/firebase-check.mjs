import {initializeApp} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js';
import {initializeAuth,inMemoryPersistence,signInWithEmailAndPassword,signOut} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';
import {getFirestore,doc,getDocFromServer} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js';
const status=document.getElementById('status');
const form=document.getElementById('login');
const submit=document.getElementById('submit');
if(location.origin!=='https://grensganger-bier-dev.pages.dev') {
 status.textContent='Geblokkeerd: uitsluitend het afzonderlijke DEV-testadres is toegestaan.';
} else {
 const app=initializeApp({apiKey:"AIzaSyCL1ZHQbwMzb_1zGaWjZrOmGdLmuQXj3gY",authDomain:"grensganger-bier-dev.firebaseapp.com",projectId:"grensganger-bier-dev",storageBucket:"grensganger-bier-dev.firebasestorage.app",messagingSenderId:"949372933889",appId:"1:949372933889:web:fbf7ee45adb99b09bd2d00"},'dev-smoke-test');
 const auth=initializeAuth(app,{persistence:inMemoryPersistence});
 submit.disabled=false;status.textContent='Gereed voor DEV-login.';
 form.addEventListener('submit',async e=>{
  e.preventDefault();submit.disabled=true;
  const data=new FormData(form);form.reset();
  try {
   await signInWithEmailAndPassword(auth,String(data.get('email')),String(data.get('password')));
   await getDocFromServer(doc(getFirestore(app),'private','dev-smoke-test'));
   status.textContent='Geslaagd: DEV-login en geautoriseerde Firestore-leesactie.';
  } catch(err){status.textContent='Test mislukt: '+(err.code||'onbekend');}
  finally {await signOut(auth).catch(()=>{});submit.disabled=false;}
 });
}
