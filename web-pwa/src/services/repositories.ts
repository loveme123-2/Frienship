import {
  createDemoUserProfile,
  DEMO_CURRENT_USER_ID,
  initialMessages,
  initialNotifications,
  initialPosts,
  initialRelationships,
  initialUsers,
} from '../data/demoData';
import { PersistedState, UserProfile } from '../types';

const STORAGE_KEY = 'friendship_pwa_state_v1';

/**
 * Interfaces designed so Firebase Authentication and Cloud Firestore
 * can later replace local storage implementations without rewriting UI views.
 */
export interface AuthRepository {
  signInDemo(email: string): UserProfile;
  signUpDemo(name: string, username: string, email: string, bio: string): UserProfile;
  signInQuickDemo(): UserProfile;
}

export const demoAuthRepository: AuthRepository = {
  signInDemo(email: string): UserProfile {
    const cleanEmail = email.trim();
    const prefix = cleanEmail.split('@')[0] || 'aarav';
    const guessedName =
      prefix
        .replace(/[._-]+/g, ' ')
        .split(' ')
        .filter(Boolean)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ') || 'Aarav Rahman';
    const handle = prefix.toLowerCase().replace(/[^a-z0-9_]/g, '') || 'friend';
    return createDemoUserProfile({
      name: guessedName,
      username: handle,
      email: cleanEmail,
    });
  },
  signUpDemo(name: string, username: string, email: string, bio: string): UserProfile {
    const cleanHandle =
      username
        .trim()
        .toLowerCase()
        .replace(/^@/, '')
        .replace(/[^a-z0-9_]/g, '') ||
      name.trim().toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 12) ||
      'friend';
    const cleanBio = bio.trim() || 'New on FRIENDSHIP — excited to connect!';
    return createDemoUserProfile({
      name: name.trim(),
      username: cleanHandle,
      email: email.trim(),
      bioEn: cleanBio,
      bioBn: cleanBio,
      joinedEn: 'Joined Today',
      joinedBn: 'আজ যোগ দিয়েছেন',
      avatarColorIndex: 4,
    });
  },
  signInQuickDemo(): UserProfile {
    return createDemoUserProfile();
  },
};

export function createDefaultState(): PersistedState {
  return {
    currentUser: null,
    isAuthenticated: false,
    darkMode: false,
    language: 'en',
    users: initialUsers(),
    posts: initialPosts(),
    relationships: initialRelationships(),
    messages: initialMessages(DEMO_CURRENT_USER_ID),
    notifications: initialNotifications(),
  };
}

export function loadPersistedState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const fallback = createDefaultState();
    return {
      ...fallback,
      ...parsed,
      users: Array.isArray(parsed.users) ? parsed.users : fallback.users,
      posts: Array.isArray(parsed.posts) ? parsed.posts : fallback.posts,
      relationships: parsed.relationships ?? fallback.relationships,
      messages: Array.isArray(parsed.messages) ? parsed.messages : fallback.messages,
      notifications: Array.isArray(parsed.notifications)
        ? parsed.notifications
        : fallback.notifications,
    };
  } catch {
    return createDefaultState();
  }
}

export function savePersistedState(state: PersistedState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors (e.g., if user uploads a very large photo locally)
  }
}
