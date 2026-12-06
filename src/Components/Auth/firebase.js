// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyB0tKl8op8b3FrrOLhN8To8DXGcUbGooDk",
  authDomain: "orvantisgroup-183a4.firebaseapp.com",
  projectId: "orvantisgroup-183a4",
  storageBucket: "orvantisgroup-183a4.firebasestorage.app",
  messagingSenderId: "45741478893",
  appId: "1:45741478893:web:aee279e58f1ad7763b8de4",
  measurementId: "G-0HTHHD4R8K"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
