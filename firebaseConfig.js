// Import the functions you need from the SDKs you need

import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyB_hFW66u7qfVNn5whB0THqBue9otkbm0U",
  authDomain: "the-1st-c9800.firebaseapp.com",
  projectId: "the-1st-c9800",
  storageBucket: "the-1st-c9800.firebasestorage.app",
  messagingSenderId: "283708782441",
  appId: "1:283708782441:web:8ce437b17b9190b8056ff8"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);