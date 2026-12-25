import { initializeApp, getApps } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

const STORAGE_CONFIG_KEY = 'opiklink_firebase_config';
const STORAGE_DISABLED_KEY = 'opiklink_firebase_disabled';

// Default static config resmi dari Firebase Console
export const HARDCODED_FIREBASE_CONFIG = {
  apiKey: "AIzaSyCkNTZpA11YwycQptgwOhRK5VaBWA4HX8g",
  authDomain: "opik-link-in-bio.firebaseapp.com",
  projectId: "opik-link-in-bio",
  storageBucket: "opik-link-in-bio.firebasestorage.app",
  messagingSenderId: "866506510391",
  appId: "1:866506510391:web:d0da3387ea151e406cefb2",
  measurementId: "G-2EWXCLRK1H"
};

export const isFirebaseExplicitlyDisabled = () => {
  return localStorage.getItem(STORAGE_DISABLED_KEY) === 'true';
};

export const setFirebaseDisconnected = (disabled) => {
  if (disabled) {
    localStorage.setItem(STORAGE_DISABLED_KEY, 'true');
  } else {
    localStorage.removeItem(STORAGE_DISABLED_KEY);
  }
  resetFirebaseCache();
};

export const saveStoredFirebaseConfig = (config) => {
  localStorage.setItem(STORAGE_CONFIG_KEY, JSON.stringify(config));
  localStorage.removeItem(STORAGE_DISABLED_KEY);
  resetFirebaseCache();
};

export const clearStoredFirebaseConfig = () => {
  localStorage.removeItem(STORAGE_CONFIG_KEY);
  localStorage.setItem(STORAGE_DISABLED_KEY, 'true');
  resetFirebaseCache();
};

export const hasDefaultFirebaseConfig = () => {
  return Boolean(
    (import.meta.env.VITE_FIREBASE_API_KEY && import.meta.env.VITE_FIREBASE_PROJECT_ID) ||
    (HARDCODED_FIREBASE_CONFIG.apiKey && HARDCODED_FIREBASE_CONFIG.projectId)
  );
};

export const getStoredFirebaseConfig = () => {
  // Hormati pilihan "Putuskan" dari pengguna
  if (isFirebaseExplicitlyDisabled()) {
    return null;
  }
  // 1. Cek localStorage (override kustom dari FirebaseModal)
  const saved = localStorage.getItem(STORAGE_CONFIG_KEY);
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (parsed.apiKey && parsed.projectId) return parsed;
    } catch (e) {
      console.error('Error parsing stored firebase config', e);
    }
  }
  // 2. Cek Vite environment variables jika ada
  if (import.meta.env.VITE_FIREBASE_API_KEY && import.meta.env.VITE_FIREBASE_PROJECT_ID) {
    return {
      apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
      authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
      projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
      storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
      messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
      appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
    };
  }
  // 3. Fallback ke config bawaan resmi
  if (HARDCODED_FIREBASE_CONFIG.apiKey && HARDCODED_FIREBASE_CONFIG.projectId) {
    return HARDCODED_FIREBASE_CONFIG;
  }
  return null;
};

export const isFirebaseConfigured = () => {
  return getStoredFirebaseConfig() !== null;
};

let activeConfigSignature = null;
let appInstance = null;
let dbInstance = null;
let authInstance = null;

export const resetFirebaseCache = () => {
  activeConfigSignature = null;
  appInstance = null;
  dbInstance = null;
  authInstance = null;
};

export const getFirebaseApp = () => {
  const config = getStoredFirebaseConfig();
  if (!config) return null;

  const signature = `${config.projectId}|${config.apiKey}|${config.appId || ''}`;
  if (appInstance && activeConfigSignature === signature) {
    return appInstance;
  }

  const existingApps = getApps();
  const matched = existingApps.find(
    (a) =>
      a.options.projectId === config.projectId &&
      a.options.apiKey === config.apiKey &&
      (a.options.appId || '') === (config.appId || '')
  );

  if (matched) {
    appInstance = matched;
  } else {
    const appName = existingApps.length === 0 ? '[DEFAULT]' : `opiklink-${config.projectId}-${Date.now()}`;
    appInstance = appName === '[DEFAULT]' ? initializeApp(config) : initializeApp(config, appName);
  }

  activeConfigSignature = signature;
  dbInstance = null;
  authInstance = null;
  return appInstance;
};

export const getFirebaseDb = () => {
  const app = getFirebaseApp();
  if (!app) return null;
  if (!dbInstance) {
    dbInstance = getFirestore(app);
  }
  return dbInstance;
};

export const getFirebaseAuth = () => {
  const app = getFirebaseApp();
  if (!app) return null;
  if (!authInstance) {
    authInstance = getAuth(app);
  }
  return authInstance;
};
