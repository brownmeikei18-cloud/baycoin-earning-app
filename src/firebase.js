import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getAnalytics } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyCjQ8U9-pot_5-EWDzR34vD7hS4g3Kthrg",
  authDomain: "baycoins-ae9c0.firebaseapp.com",
  projectId: "baycoins-ae9c0",
  storageBucket: "baycoins-ae9c0.firebasestorage.app",
  messagingSenderId: "813884889774",
  appId: "1:813884889774:web:6f0dd1d87ee9453674eb3f",
  measurementId: "G-N82TQX1WDD"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const analytics = getAnalytics(app);

export { app, auth, db, analytics };
