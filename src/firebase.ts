import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager } from 'firebase/firestore'

// This is the public, client-side Firebase config — not a secret. Firebase
// documents it as safe to ship in source; access is controlled entirely by
// the Firestore and Auth security rules, not by hiding this object. Never
// put a service account key or password here (see CLAUDE.md).
const firebaseConfig = {
  projectId: 'scrollie-app',
  appId: '1:1016593192825:web:2aaf640ec174a41530c1a8',
  storageBucket: 'scrollie-app.firebasestorage.app',
  apiKey: 'AIzaSyBN-xy5NaNyk3ypdAITKF6xEqb1wxTZY98',
  authDomain: 'scrollie-app.firebaseapp.com',
  messagingSenderId: '1016593192825',
}

export const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)

// Persistent local cache keeps Firestore usable offline, and lets more
// than one tab of the app stay in sync (see docs/plan.md's note on
// Firestore's free-tier read/write limits — caching also helps there).
export const db = initializeFirestore(app, {
  localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
})
