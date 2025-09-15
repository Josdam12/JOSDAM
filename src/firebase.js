// src/firebase.js

import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage"; // ✅ added this

const firebaseConfig = {
  apiKey: "AIzaSyD362j4AT630A-7tPlkX5lig5VRGPlLdY0",
  authDomain: "schoolapp-c224a.firebaseapp.com",
  projectId: "schoolapp-c224a",
  storageBucket: "schoolapp-c224a.appspot.com", // ✅ FIXED (was incorrect: ".firebasestorage.app")
  messagingSenderId: "306785106617",
  appId: "1:306785106617:web:1fd4f82537c6af6cff3968",
  measurementId: "G-K0SGE82VHW"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Services
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app); // ✅ Added this line

// Exports
export { auth, db, storage, app };
