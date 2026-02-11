// firebase-init.js (compat / CDN)
// Må lastes etter firebase-app-compat + firebase-firestore-compat

const firebaseConfig = {
  apiKey: "AIzaSyCtjIw0sXNM5pkRv5YYe0nkZj9h95nC4i0",
  authDomain: "rizzchat-a635d.firebaseapp.com",
  projectId: "rizzchat-a635d",
  storageBucket: "rizzchat-a635d.firebasestorage.app",
  messagingSenderId: "877570871236",
  appId: "1:877570871236:web:7aff6af50531dd18b61e91"
};

firebase.initializeApp(firebaseConfig);
window.db = firebase.firestore();
