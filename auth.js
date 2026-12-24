/* ==========================================================
   budgy — Firebase Auth & Firestore Cloud Sync Layer
   Gracefully falls back to localStorage when config is unset
   ========================================================== */

(function (global) {
  "use strict";

  let auth = null;
  let db = null;
  let currentUser = null;
  let ready = false;

  function initFirebase() {
    if (ready) return Boolean(auth && db);
    if (
      typeof global.isBudgyFirebaseConfigured !== "function" ||
      !global.isBudgyFirebaseConfigured()
    ) {
      return false;
    }
    if (!global.firebase || typeof global.firebase.initializeApp !== "function") {
      return false;
    }

    try {
      if (!global.firebase.apps || global.firebase.apps.length === 0) {
        global.firebase.initializeApp(global.BUDGY_FIREBASE_CONFIG);
      }
      auth = global.firebase.auth();
      db = global.firebase.firestore();
      ready = true;
      return true;
    } catch (_err) {
      return false;
    }
  }

  function isEnabled() {
    return initFirebase();
  }

  function getUser() {
    return currentUser;
  }

  function onAuthChange(cb) {
    if (!initFirebase() || !auth) {
      cb(null);
      return;
    }
    auth.onAuthStateChanged((user) => {
      currentUser = user || null;
      cb(currentUser);
    });
  }

  async function signUp(email, password) {
    if (!initFirebase() || !auth) {
      throw new Error("firebase is not configured yet. add your keys in firebase-config.js.");
    }
    const cred = await auth.createUserWithEmailAndPassword(email, password);
    currentUser = cred.user;
    return currentUser;
  }

  async function signIn(email, password) {
    if (!initFirebase() || !auth) {
      throw new Error("firebase is not configured yet. add your keys in firebase-config.js.");
    }
    const cred = await auth.signInWithEmailAndPassword(email, password);
    currentUser = cred.user;
    return currentUser;
  }

  async function signOut() {
    if (!auth) return;
    await auth.signOut();
    currentUser = null;
  }

  async function loadUserData(uid) {
    if (!initFirebase() || !db || !uid) return null;
    const snap = await db.collection("users").doc(uid).get();
    return snap.exists ? snap.data() : null;
  }

  async function saveUserData(uid, data) {
    if (!initFirebase() || !db || !uid) return false;
    await db
      .collection("users")
      .doc(uid)
      .set(
        Object.assign({}, data, {
          updatedAt: global.firebase.firestore.FieldValue.serverTimestamp(),
        }),
        { merge: true }
      );
    return true;
  }

  global.BudgyCloud = {
    isEnabled,
    getUser,
    onAuthChange,
    signUp,
    signIn,
    signOut,
    loadUserData,
    saveUserData,
  };
})(window);
