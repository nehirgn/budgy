/* ==========================================================
   budgy — Firebase Configuration
   Replace these placeholder values with your Firebase Web App
   config from: Firebase Console -> Project Settings -> Your apps
   ========================================================== */

window.BUDGY_FIREBASE_CONFIG = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID",
};

window.isBudgyFirebaseConfigured = function () {
  const cfg = window.BUDGY_FIREBASE_CONFIG;
  return Boolean(
    cfg &&
      cfg.apiKey &&
      cfg.projectId &&
      !String(cfg.apiKey).startsWith("YOUR_") &&
      !String(cfg.projectId).startsWith("YOUR_")
  );
};
