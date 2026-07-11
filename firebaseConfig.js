import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyC1aXbJ9cKv23JPkneSe-aR5dGIr4yaLeI",
  authDomain: "ood-drivers-app.firebaseapp.com",
  projectId: "ood-drivers-app",
  storageBucket: "ood-drivers-app.firebasestorage.app",
  messagingSenderId: "465454922226",
  appId: "1:465454922226:web:eda6cecfedc3fc6a97136b",
  measurementId: "G-BNCFJBDRT5"
};

// Simplified initialization to break the cache loop
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

export { app, auth, db, storage };