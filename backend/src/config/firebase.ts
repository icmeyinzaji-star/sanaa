import { initializeApp, App, cert, ServiceAccount } from 'firebase-admin/app';
import { getStorage } from 'firebase-admin/storage';

export interface FirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  // clientEmail: string;
  // privateKey: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
  measurementId: string;
}

let firebaseApp: App | null = null;

export const initializeFirebase = (): App => {
  if (firebaseApp) {
    return firebaseApp;
  }

  const config: FirebaseConfig = {
    apiKey: "AIzaSyDc-IyKh6o5SoLqunS6bz5hcyWD1wwqWSw",
    authDomain: "sanaa-b049f.firebaseapp.com",
    projectId: "sanaa-b049f",
    storageBucket: "sanaa-b049f.firebasestorage.app",
    messagingSenderId: "351291881271",
    appId: "1:351291881271:web:075664529537fdfe5f8cb2",
    measurementId: "G-FQQHH84GFK"
  };

  if (!config.projectId || !config.storageBucket) {
    throw new Error('Firebase configuration is incomplete. Please check your environment variables.');
  }

  const serviceAccount: ServiceAccount = {
    projectId: config.projectId,
    // clientEmail: config.clientEmail,
    // privateKey: config.privateKey,
  };

  firebaseApp = initializeApp({
    credential: cert(serviceAccount),
    storageBucket: config.storageBucket,
  });

  return firebaseApp;
};

export const getFirebaseBucket = () => {
  if (!firebaseApp) {
    initializeFirebase();
  }
  return getStorage(firebaseApp!).bucket();
};

export const getFirebaseApp = (): App => {
  if (!firebaseApp) {
    initializeFirebase();
  }
  return firebaseApp!;
};

export default { initializeFirebase, getFirebaseBucket, getFirebaseApp };