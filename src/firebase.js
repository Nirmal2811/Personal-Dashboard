// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyASHLNJbuzmlbdKoFw0IjlJY0ga-7a4djE",
  authDomain: "personal-dashboard-54164.firebaseapp.com",
  projectId: "personal-dashboard-54164",
  storageBucket: "personal-dashboard-54164.appspot.com", // <-- fix here
  messagingSenderId: "611795920934",
  appId: "1:611795920934:web:f0a600d4143ba982f49ee7",
  measurementId: "G-54BH8N9RX2"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
const analytics = getAnalytics(app);