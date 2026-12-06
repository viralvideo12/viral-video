// =========================================================================
// Vial Video — User Website Firebase Configuration
// আপনার Firebase Console (Project Settings -> Your Apps -> Web App) থেকে
// পাওয়া কনফিগারেশন এখানে বসান।
// =========================================================================

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

export const firebaseConfig = {
  apiKey: "AIzaSyDA2sJLfHGgSDPud3J4G7gOV3a_dabmhHw",
  authDomain: "takarjhor-513e6.firebaseapp.com",
  databaseURL: "https://takarjhor-513e6-default-rtdb.firebaseio.com",
  projectId: "takarjhor-513e6",
  storageBucket: "takarjhor-513e6.firebasestorage.app",
  messagingSenderId: "896280156717",
  appId: "1:896280156717:web:6f05e7d3a6d0a50290b6a4",
  measurementId: "G-LZNJJC5C21"
};

// আপনার Admin Panel-এর লাইভ URL এখানে দিন (যাতে অ্যাডমিন বাটনে ক্লিক করলে ওপেন হয়)
export const ADMIN_PANEL_URL = "https://your-username.github.io/Vial-Video-Admin-Panel/";

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
