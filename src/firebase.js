import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDXksddQiBMlWH70oC4jL2GzEAzPuQL22c",
  authDomain: "rideledger-664d1.firebaseapp.com",
  projectId: "rideledger-664d1",
  storageBucket: "rideledger-664d1.firebasestorage.app",
  messagingSenderId: "732207414227",
  appId: "1:732207414227:web:36cf803f11bcf09bbd0d26",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);