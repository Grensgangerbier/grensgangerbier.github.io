
importScripts(
  'https://www.gstatic.com/firebasejs/11.10.0/firebase-app-compat.js',
  'https://www.gstatic.com/firebasejs/11.10.0/firebase-messaging-compat.js'
);

firebase.initializeApp({
  apiKey: 'AIzaSyDnpejZhRHwL79j0S-dnk-2A8lPgYgRF8g',
  authDomain: 'grensganger-bier.firebaseapp.com',
  projectId: 'grensganger-bier',
  messagingSenderId: '1080404570580',
  appId: '1:1080404570580:web:586b1311c6cf792b9ba641'
});

firebase.messaging();
