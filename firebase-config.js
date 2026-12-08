// firebase-config.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// TODO: Replace with your actual Firebase project configuration
// To get these, go to Firebase Console -> Project Settings -> General -> Web Apps
const firebaseConfig = {
  apiKey: "AIzaSyB7jGTS9BzYplEafeKiV57avHzKDQ2A5RA",
  authDomain: "employee-attendance-398b0.firebaseapp.com",
  projectId: "employee-attendance-398b0",
  storageBucket: "employee-attendance-398b0.firebasestorage.app",
  messagingSenderId: "755411886943",
  appId: "1:755411886943:web:8c2d17759f587aeee58cea",
  measurementId: "G-DQF0B11YR8"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
