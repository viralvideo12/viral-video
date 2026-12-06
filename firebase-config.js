// =========================================================================
// Vial Video — User Website Firebase Configuration
// আপনার Firebase Console (Project Settings -> Your Apps -> Web App) থেকে
// পাওয়া কনফিগারেশন এখানে বসান।
// =========================================================================

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

export const firebaseConfig = {
  apiKey: "YOUR_FIREBASE_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};

// আপনার Admin Panel-এর লাইভ URL এখানে দিন (যাতে অ্যাডমিন বাটনে ক্লিক করলে ওপেন হয়)
export const ADMIN_PANEL_URL = "https://your-username.github.io/Vial-Video-Admin-Panel/";

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
