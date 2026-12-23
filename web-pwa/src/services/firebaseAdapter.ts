/**
 * Future Firebase Authentication & Cloud Firestore Adapter
 * ---------------------------------------------------------
 * Demo Mode works out of the box with ZERO Firebase setup.
 *
 * When you are ready to go online with real accounts & messages:
 * 1. In Firebase Console (free Spark plan), create/select your project
 *    and register a Web App to get your config values.
 * 2. Copy `.env.example` to `.env` (or add the env vars in Vercel/Netlify)
 *    with your VITE_FIREBASE_* keys.
 * 3. Install Firebase SDK:
 *      npm install firebase
 * 4. Uncomment and wire the helpers below in place of `demoAuthRepository`
 *    and `localStorage` state in `App.tsx`.
 */

export interface FirebaseWebConfig {
  apiKey?: string;
  authDomain?: string;
  projectId?: string;
  storageBucket?: string;
  messagingSenderId?: string;
  appId?: string;
}

export function readFirebaseConfigFromEnv(): FirebaseWebConfig {
  return {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
  };
}

export function isFirebaseConfigured(): boolean {
  const cfg = readFirebaseConfigFromEnv();
  return Boolean(cfg.apiKey && cfg.projectId && cfg.appId);
}

/**
 * Planned Firestore Collections (matches Android app design):
 * - users/{uid}
 * - posts/{postId}
 * - posts/{postId}/comments/{commentId}
 * - friendRequests/{requestId}
 * - conversations/{conversationId}/messages/{messageId}
 * - users/{uid}/notifications/{notificationId}
 */
export const FIRESTORE_COLLECTIONS = {
  users: 'users',
  posts: 'posts',
  friendRequests: 'friendRequests',
  conversations: 'conversations',
  notifications: 'notifications',
} as const;
