import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager } from 'firebase/firestore';

// Mesmo projeto Firebase do Matoba Finanças: mesma conta e mesmo login.
const env = import.meta.env;
const config = {
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.VITE_FIREBASE_APP_ID,
};

// Sem configuração, ou em "npm run dev:demo", o app guarda tudo só no navegador.
export const usaNuvem = env.MODE !== 'demo' && Object.values(config).every(Boolean);

const app = usaNuvem ? initializeApp(config) : null;
export const auth = app && getAuth(app);
// Cache local persistente: dá para registrar o treino sem sinal e sincronizar depois.
export const db = app && initializeFirestore(app, {
  localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
});
