import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, signInAnonymously, onAuthStateChanged, User } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

function getFirebaseConfig() {
  const missing = Object.entries(firebaseConfig)
    .filter(([, value]) => !value)
    .map(([key]) => key);

  if (missing.length === 0) {
    return firebaseConfig;
  }

  if (process.env.NODE_ENV === "production") {
    console.warn(`Firebase client config is incomplete: ${missing.join(", ")}. Using build-safe placeholders until runtime env is configured.`);
  }

  return {
    apiKey: firebaseConfig.apiKey ?? "demo-api-key",
    authDomain: firebaseConfig.authDomain ?? "demo.firebaseapp.com",
    projectId: firebaseConfig.projectId ?? "sweetspot-demo",
    storageBucket: firebaseConfig.storageBucket ?? "sweetspot-demo.appspot.com",
    messagingSenderId: firebaseConfig.messagingSenderId ?? "000000000000",
    appId: firebaseConfig.appId ?? "1:000000000000:web:demo"
  };
}

export const firebaseApp = getApps().length ? getApp() : initializeApp(getFirebaseConfig());
export const firebaseAuth = getAuth(firebaseApp);
export const firestoreDb = getFirestore(firebaseApp);

export async function getOrCreateAnonymousUser(): Promise<User> {
  const existingUser = firebaseAuth.currentUser;

  if (existingUser) {
    return existingUser;
  }

  return new Promise((resolve, reject) => {
    const unsubscribe = onAuthStateChanged(
      firebaseAuth,
      async (user) => {
        unsubscribe();

        if (user) {
          resolve(user);
          return;
        }

        try {
          const credential = await signInAnonymously(firebaseAuth);
          resolve(credential.user);
        } catch (error) {
          reject(error);
        }
      },
      reject
    );
  });
}