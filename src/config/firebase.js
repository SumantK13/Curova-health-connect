import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { getAnalytics, isSupported as analyticsIsSupported } from 'firebase/analytics';

// Your Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAzMEHs35mHIx-5epOMWmWCrQkwk9tmsLE",
  authDomain: "sih-prototype-2df7d.firebaseapp.com",
  projectId: "sih-prototype-2df7d",
  storageBucket: "sih-prototype-2df7d.firebasestorage.app",
  messagingSenderId: "529476877964",
  appId: "1:529476877964:web:55322a0da7146beb9885a9",
  measurementId: "G-75WPS1YJ9M"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);

// Initialize Firestore with error handling
let db;
try {
  db = initializeFirestore(app, {
    localCache: persistentLocalCache({ 
      tabManager: persistentMultipleTabManager() 
    })
  });
  console.log('Firestore initialized successfully');
} catch (error) {
  console.error('Error initializing Firestore:', error);
  // Fallback to regular Firestore if persistent cache fails
  db = initializeFirestore(app);
}

export { db };
export const storage = getStorage(app);
let analyticsInstance = null;
try {
  if (typeof window !== 'undefined' && analyticsIsSupported && firebaseConfig.measurementId) {
    // getAnalytics can throw in unsupported environments (e.g., http or Node)
    analyticsIsSupported().then((supported) => {
      if (supported) {
        analyticsInstance = getAnalytics(app);
      }
    }).catch(() => {
      analyticsInstance = null;
    });
  }
} catch (_) {
  analyticsInstance = null;
}
export const analytics = analyticsInstance;

export default app;