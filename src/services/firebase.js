
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyABFT1fBQz_ezl5IFNzmcfSI-J8HvPvzyw",
  authDomain: "anomaly-archive-d0bce.firebaseapp.com",
  projectId: "anomaly-archive-d0bce",
  storageBucket: "anomaly-archive-d0bce.firebasestorage.app",
  messagingSenderId: "564600658587",
  appId: "1:564600658587:web:80561a56df296bf122043e"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;
