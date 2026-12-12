importScripts('https://www.gstatic.com/firebasejs/11.10.0/firebase-app-compat.js','https://www.gstatic.com/firebasejs/11.10.0/firebase-messaging-compat.js');
if(self.location.origin==='https://grensganger-bier-dev.pages.dev'){
 firebase.initializeApp({apiKey:"AIzaSyCL1ZHQbwMzb_1zGaWjZrOmGdLmuQXj3gY",authDomain:"grensganger-bier-dev.firebaseapp.com",projectId:"grensganger-bier-dev",storageBucket:"grensganger-bier-dev.firebasestorage.app",messagingSenderId:"949372933889",appId:"1:949372933889:web:fbf7ee45adb99b09bd2d00"});
 firebase.messaging().onBackgroundMessage(payload=>{
 if(payload.notification)return;
 if(payload.data?.environment!=='DEV')return;
 return self.registration.showNotification('Grensganger Bier DEV',{body:String(payload.data.body||'DEV-testmelding').slice(0,200)});
 });
}
