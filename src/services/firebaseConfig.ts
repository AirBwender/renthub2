import { initializeApp, FirebaseApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

// TODO: Replace with your Firebase project configuration.
// You can find this in your Firebase console under Project Settings.
const firebaseConfig = {
  apiKey: 'YOUR_API_KEY',
  authDomain: 'YOUR_AUTH_DOMAIN',
  projectId: 'YOUR_PROJECT_ID',
  storageBucket: 'YOUR_STORAGE_BUCKET',
  messagingSenderId: 'YOUR_MESSAGING_SENDER_ID',
  appId: 'YOUR_APP_ID',
};

export const isFirebaseConfigured = (): boolean => {
  const values = Object.values(firebaseConfig);
  // Any placeholder indicates Firebase hasn't been set up.
  if (values.some((v) => typeof v === 'string' && v.startsWith('YOUR_'))) return false;
  // Minimal sanity: projectId must be present.
  if (!firebaseConfig.projectId) return false;
  return true;
};

let app: FirebaseApp | undefined;

export const getFirebaseApp = () => {
  if (!app) {
    app = initializeApp(firebaseConfig);
  }
  return app;
};

export const auth = getAuth(getFirebaseApp());
export const db = getFirestore(getFirebaseApp());
export const storage = getStorage(getFirebaseApp());

