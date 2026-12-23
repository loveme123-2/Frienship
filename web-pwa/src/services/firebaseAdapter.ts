import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import {
  Auth,
  browserLocalPersistence,
  getAuth,
  setPersistence,
} from 'firebase/auth';
import { Firestore, getFirestore } from 'firebase/firestore';

/**
 * Firebase Web SDK Configuration (Spark FREE Plan Only)
 * Target project: friendships-22285
 *
 * Uses ONLY Firebase Authentication (Email/Password) and Cloud Firestore.
 * Intentionally does NOT initialize Firebase Storage, Cloud Functions,
 * Analytics, or any paid/billing-required service.
 */

export interface FirebaseWebConfig {
  apiKey?: string;
  authDomain?: string;
  projectId?: string;
  storageBucket?: string;
  messagingSenderId?: string;
  appId?: string;
}

export const FIRESTORE_COLLECTIONS = {
  users: 'users',
  posts: 'posts',
  comments: 'comments',
  friendRequests: 'friendRequests',
  conversations: 'conversations',
  messages: 'messages',
  notifications: 'notifications',
} as const;

export function readFirebaseConfigFromEnv(): FirebaseWebConfig {
  return {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY?.trim(),
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN?.trim(),
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID?.trim(),
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET?.trim(),
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID?.trim(),
    appId: import.meta.env.VITE_FIREBASE_APP_ID?.trim(),
  };
}

export function isFirebaseConfigured(): boolean {
  const cfg = readFirebaseConfigFromEnv();
  return Boolean(cfg.apiKey && cfg.authDomain && cfg.projectId && cfg.appId);
}

interface FirebaseServices {
  app: FirebaseApp;
  auth: Auth;
  db: Firestore;
}

let cachedServices: FirebaseServices | null = null;

export function getFirebaseServices(): FirebaseServices | null {
  if (!isFirebaseConfigured()) return null;
  if (cachedServices) return cachedServices;

  const cfg = readFirebaseConfigFromEnv();
  const app = getApps().length > 0 ? getApp() : initializeApp({
    apiKey: cfg.apiKey,
    authDomain: cfg.authDomain,
    projectId: cfg.projectId,
    storageBucket: cfg.storageBucket,
    messagingSenderId: cfg.messagingSenderId,
    appId: cfg.appId,
  });

  const auth = getAuth(app);
  setPersistence(auth, browserLocalPersistence).catch(() => {
    // Browser may restrict storage in private mode; Firebase falls back automatically
  });

  const db = getFirestore(app);
  cachedServices = { app, auth, db };
  return cachedServices;
}

export function getConfiguredProjectId(): string {
  return readFirebaseConfigFromEnv().projectId || 'friendships-22285';
}
