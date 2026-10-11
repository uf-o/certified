import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore, doc, setDoc, getDoc, onSnapshot, collection, updateDoc } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

export const firebaseConfig = {
  projectId: "complete-sanctuary-h8gvj",
  appId: "1:23227917345:web:473cdda142b2f8f497ef60",
  apiKey: "AIzaSyBqbBUQk7B_kdtZGefd0zXhaAagUXhcQPc",
  authDomain: "complete-sanctuary-h8gvj.firebaseapp.com",
  firestoreDatabaseId: "ai-studio-certified-ff7721a3-3c13-4bb1-ad57-8f8e1d980e86",
  storageBucket: "complete-sanctuary-h8gvj.firebasestorage.app",
  messagingSenderId: "23227917345",
  measurementId: "",
  oAuthClientId: "23227917345-s68ecta2780o3g8bfbp52cglellpralu.apps.googleusercontent.com",
  recaptchaSiteKey: ""
};

// Initialize Firebase App
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

// Initialize Firebase Authentication and Firestore
export const auth = getAuth(app);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId || undefined);

// Shared Global Sync Room / State document ID
export const SHARED_APP_STATE_DOC_ID = 'certified_cross_env_state';
export const SHARED_PAY_STATE_DOC_ID = 'certified_cross_env_pay';
export const SHARED_BRIEF_COLLECTION = 'certified_shared_briefs';
export const SHARED_COMPANIES_COLLECTION = 'certified_shared_companies';

export { getStorage };

export {
  doc,
  setDoc,
  getDoc,
  onSnapshot,
  collection,
  updateDoc
};
