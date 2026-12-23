import {
  User as FirebaseUser,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile as updateAuthProfile,
} from 'firebase/auth';
import {
  Firestore,
  Timestamp,
  Unsubscribe,
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  AppLanguage,
  AppNotification,
  ChatMessage,
  FeedPost,
  FriendRelationship,
  NotificationKind,
  PostComment,
  UserProfile,
} from '../types';
import { FIRESTORE_COLLECTIONS, getFirebaseServices } from './firebaseAdapter';

export function buildPairId(uidA: string, uidB: string): string {
  return [uidA, uidB].sort().join('_');
}

function hashColorIndex(uid: string): number {
  let hash = 0;
  for (let i = 0; i < uid.length; i += 1) {
    hash = (hash * 31 + uid.charCodeAt(i)) >>> 0;
  }
  return hash % 8;
}

function formatRelativeTime(ts: Timestamp | null | undefined, lang: AppLanguage): string {
  if (!ts) return lang === 'bn' ? 'এইমাত্র' : 'Just now';
  const diffSec = Math.max(0, Math.floor((Date.now() - ts.toMillis()) / 1000));
  if (diffSec < 60) return lang === 'bn' ? 'এইমাত্র' : 'Just now';
  const min = Math.floor(diffSec / 60);
  if (min < 60) return lang === 'bn' ? `${min} মি. আগে` : `${min}m ago`;
  const hrs = Math.floor(min / 60);
  if (hrs < 24) return lang === 'bn' ? `${hrs} ঘণ্টা আগে` : `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return lang === 'bn' ? `${days} দিন আগে` : `${days}d ago`;
}

function formatClockTime(ts: Timestamp | null | undefined): string {
  if (!ts) return new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  const date = ts.toDate();
  const isToday = new Date().toDateString() === date.toDateString();
  return isToday
    ? date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
    : date.toLocaleDateString([], { month: 'short', day: 'numeric' });
}

export function mapFirebaseAuthError(error: unknown, language: AppLanguage): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code: unknown }).code)
      : '';
  const bn = language === 'bn';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return bn
        ? 'ইমেইল বা পাসওয়ার্ড সঠিক নয়।'
        : 'Incorrect email or password.';
    case 'auth/email-already-in-use':
      return bn
        ? 'এই ইমেইল দিয়ে আগেই অ্যাকাউন্ট খোলা হয়েছে।'
        : 'An account with this email already exists.';
    case 'auth/weak-password':
      return bn
        ? 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।'
        : 'Password must be at least 6 characters.';
    case 'auth/invalid-email':
      return bn ? 'সঠিক ইমেইল ঠিকানা লিখুন।' : 'Please enter a valid email address.';
    case 'auth/network-request-failed':
      return bn
        ? 'ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।'
        : 'Network error. Please check your internet connection.';
    case 'auth/too-many-requests':
      return bn
        ? 'অনেকবার চেষ্টা হয়েছে। কিছুক্ষণ পরে আবার চেষ্টা করুন।'
        : 'Too many attempts. Please wait a moment and try again.';
    default:
      return bn
        ? 'অথেনটিকেশন সম্পন্ন করা যায়নি। আবার চেষ্টা করুন।'
        : 'Authentication failed. Please try again.';
  }
}

export interface FirestoreUserDoc {
  uid: string;
  name: string;
  username: string;
  bioEn: string;
  bioBn: string;
  locationEn: string;
  locationBn: string;
  joinedEn: string;
  joinedBn: string;
  avatarColorIndex: number;
  isOnline?: boolean;
}

function docToUserProfile(data: FirestoreUserDoc, email?: string): UserProfile {
  return {
    id: data.uid,
    name: data.name,
    username: data.username,
    email,
    bioEn: data.bioEn ?? '',
    bioBn: data.bioBn ?? '',
    locationEn: data.locationEn ?? '',
    locationBn: data.locationBn ?? '',
    joinedEn: data.joinedEn ?? '',
    joinedBn: data.joinedBn ?? '',
    avatarColorIndex: typeof data.avatarColorIndex === 'number' ? data.avatarColorIndex : 0,
    isOnline: Boolean(data.isOnline),
  };
}

export async function ensureUserProfile(
  fbUser: FirebaseUser,
  overrides?: { name?: string; username?: string; bio?: string }
): Promise<UserProfile> {
  const services = getFirebaseServices();
  if (!services) throw new Error('Firebase is not configured.');
  const { db } = services;
  const userRef = doc(db, FIRESTORE_COLLECTIONS.users, fbUser.uid);
  const existing = await getDoc(userRef);

  if (existing.exists()) {
    const data = existing.data() as FirestoreUserDoc;
    return docToUserProfile(data, fbUser.email ?? undefined);
  }

  const emailPrefix = (fbUser.email ?? 'friend').split('@')[0];
  const cleanName =
    overrides?.name?.trim() ||
    fbUser.displayName?.trim() ||
    emailPrefix.replace(/[._-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) ||
    'Friend';
  const cleanUsername =
    overrides?.username
      ?.trim()
      .toLowerCase()
      .replace(/^@/, '')
      .replace(/[^a-z0-9_]/g, '') ||
    emailPrefix.toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 20) ||
    fbUser.uid.slice(0, 8);
  const cleanBio = overrides?.bio?.trim() || 'Connected on FRIENDSHIP.';
  const joinedMonth = new Date().toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
  });

  // Note: email & Base64 avatarUrl are intentionally NOT written to public Firestore user docs.
  const payload = {
    uid: fbUser.uid,
    name: cleanName.slice(0, 80),
    username: cleanUsername.slice(0, 40),
    bioEn: cleanBio.slice(0, 300),
    bioBn: cleanBio.slice(0, 300),
    locationEn: '',
    locationBn: '',
    joinedEn: `Joined ${joinedMonth}`,
    joinedBn: `যোগদান ${joinedMonth}`,
    avatarColorIndex: hashColorIndex(fbUser.uid),
    isOnline: true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  await setDoc(userRef, payload);
  return docToUserProfile(payload, fbUser.email ?? undefined);
}

export async function firebaseSignIn(email: string, password: string): Promise<UserProfile> {
  const services = getFirebaseServices();
  if (!services) throw new Error('Firebase is not configured.');
  const cred = await signInWithEmailAndPassword(services.auth, email.trim(), password);
  return ensureUserProfile(cred.user);
}

export async function firebaseSignUp(
  name: string,
  username: string,
  email: string,
  password: string,
  bio: string
): Promise<UserProfile> {
  const services = getFirebaseServices();
  if (!services) throw new Error('Firebase is not configured.');
  const cred = await createUserWithEmailAndPassword(services.auth, email.trim(), password);
  await updateAuthProfile(cred.user, { displayName: name.trim().slice(0, 80) });
  return ensureUserProfile(cred.user, { name, username, bio });
}

export async function firebaseSignOut(): Promise<void> {
  const services = getFirebaseServices();
  if (!services) return;
  await signOut(services.auth);
}

export async function updateFirestoreUserProfile(
  uid: string,
  name: string,
  username: string,
  bio: string,
  location: string,
  colorIndex: number
): Promise<void> {
  const services = getFirebaseServices();
  if (!services) throw new Error('Firebase is not configured.');
  const cleanName = name.trim().slice(0, 80);
  const cleanBio = bio.trim().slice(0, 300);
  const cleanLocation = location.trim().slice(0, 80);
  const userRef = doc(services.db, FIRESTORE_COLLECTIONS.users, uid);

  await updateDoc(userRef, {
    uid,
    name: cleanName,
    username: username.slice(0, 40),
    bioEn: cleanBio,
    bioBn: cleanBio,
    locationEn: cleanLocation,
    locationBn: cleanLocation,
    avatarColorIndex: colorIndex,
    updatedAt: serverTimestamp(),
  });
}

export function subscribeUsers(
  db: Firestore,
  currentUid: string,
  onChange: (users: UserProfile[], me: UserProfile | null) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  return onSnapshot(
    query(collection(db, FIRESTORE_COLLECTIONS.users), limit(100)),
    (snap) => {
      const others: UserProfile[] = [];
      let me: UserProfile | null = null;
      snap.forEach((docSnap) => {
        const profile = docToUserProfile(docSnap.data() as FirestoreUserDoc);
        if (profile.id === currentUid) me = profile;
        else others.push(profile);
      });
      onChange(others, me);
    },
    (err) => onError?.(err)
  );
}

export interface RawPost {
  id: string;
  authorId: string;
  authorName: string;
  authorUsername: string;
  authorColorIndex: number;
  textEn: string;
  likedBy: string[];
  likeCount: number;
  createdAt: Timestamp | null;
}

export function mapRawPostToFeedPost(
  raw: RawPost,
  currentUid: string,
  comments: PostComment[]
): FeedPost {
  return {
    id: raw.id,
    authorId: raw.authorId,
    authorName: raw.authorName,
    authorUsername: raw.authorUsername,
    authorColorIndex: raw.authorColorIndex,
    textEn: raw.textEn,
    likedByMe: raw.likedBy.includes(currentUid),
    likeCount: raw.likedBy.length,
    comments,
    timeEn: formatRelativeTime(raw.createdAt, 'en'),
    timeBn: formatRelativeTime(raw.createdAt, 'bn'),
  };
}

export function subscribePosts(
  db: Firestore,
  onChange: (posts: RawPost[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = query(
    collection(db, FIRESTORE_COLLECTIONS.posts),
    orderBy('createdAt', 'desc'),
    limit(50)
  );
  return onSnapshot(
    q,
    (snap) => {
      const items: RawPost[] = snap.docs.map((d) => {
        const data = d.data();
        const likedBy = Array.isArray(data.likedBy) ? (data.likedBy as string[]) : [];
        return {
          id: d.id,
          authorId: String(data.authorId ?? ''),
          authorName: String(data.authorName ?? 'Friend'),
          authorUsername: String(data.authorUsername ?? 'friend'),
          authorColorIndex: Number(data.authorColorIndex ?? 0),
          textEn: String(data.textEn ?? ''),
          likedBy,
          likeCount: likedBy.length,
          createdAt: (data.createdAt as Timestamp | null) ?? null,
        };
      });
      onChange(items);
    },
    (err) => onError?.(err)
  );
}

export async function createFirestorePost(
  author: UserProfile,
  text: string
): Promise<string> {
  const services = getFirebaseServices();
  if (!services) throw new Error('Firebase is not configured.');
  const ref = await addDoc(collection(services.db, FIRESTORE_COLLECTIONS.posts), {
    authorId: author.id,
    authorName: author.name.slice(0, 80),
    authorUsername: author.username.slice(0, 40),
    authorColorIndex: author.avatarColorIndex,
    textEn: text.trim().slice(0, 2000),
    likedBy: [],
    likeCount: 0,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function deleteFirestorePost(postId: string): Promise<void> {
  const services = getFirebaseServices();
  if (!services) throw new Error('Firebase is not configured.');
  await deleteDoc(doc(services.db, FIRESTORE_COLLECTIONS.posts, postId));
}

export async function toggleFirestoreLike(
  postId: string,
  actor: UserProfile,
  postAuthorId: string
): Promise<void> {
  const services = getFirebaseServices();
  if (!services) throw new Error('Firebase is not configured.');
  const postRef = doc(services.db, FIRESTORE_COLLECTIONS.posts, postId);

  let didLike = false;
  await runTransaction(services.db, async (tx) => {
    const snap = await tx.get(postRef);
    if (!snap.exists()) return;
    const data = snap.data();
    const currentLikes = Array.isArray(data.likedBy) ? (data.likedBy as string[]) : [];
    const alreadyLiked = currentLikes.includes(actor.id);
    const nextLikes = alreadyLiked
      ? currentLikes.filter((uid) => uid !== actor.id)
      : [...currentLikes, actor.id];
    didLike = !alreadyLiked;
    tx.update(postRef, {
      likedBy: nextLikes,
      likeCount: nextLikes.length,
    });
  });

  if (didLike && postAuthorId !== actor.id) {
    await createFirestoreNotification(postAuthorId, {
      kind: 'like',
      actor,
      textEn: 'liked your post.',
      textBn: 'আপনার পোস্টে লাইক দিয়েছেন।',
      relatedPostId: postId,
    });
  }
}

export function subscribePostComments(
  db: Firestore,
  postId: string,
  onChange: (comments: PostComment[]) => void
): Unsubscribe {
  const q = query(
    collection(db, FIRESTORE_COLLECTIONS.posts, postId, FIRESTORE_COLLECTIONS.comments),
    orderBy('createdAt', 'asc'),
    limit(100)
  );
  return onSnapshot(q, (snap) => {
    const comments: PostComment[] = snap.docs.map((d) => {
      const data = d.data();
      const ts = (data.createdAt as Timestamp | null) ?? null;
      return {
        id: d.id,
        authorId: String(data.authorId ?? ''),
        authorName: String(data.authorName ?? 'Friend'),
        authorColorIndex: Number(data.authorColorIndex ?? 0),
        text: String(data.text ?? ''),
        timeEn: formatRelativeTime(ts, 'en'),
        timeBn: formatRelativeTime(ts, 'bn'),
      };
    });
    onChange(comments);
  });
}

export async function addFirestoreComment(
  postId: string,
  postAuthorId: string,
  author: UserProfile,
  text: string
): Promise<void> {
  const services = getFirebaseServices();
  if (!services) throw new Error('Firebase is not configured.');
  await addDoc(
    collection(services.db, FIRESTORE_COLLECTIONS.posts, postId, FIRESTORE_COLLECTIONS.comments),
    {
      authorId: author.id,
      authorName: author.name.slice(0, 80),
      authorColorIndex: author.avatarColorIndex,
      text: text.trim().slice(0, 600),
      createdAt: serverTimestamp(),
    }
  );
  if (postAuthorId !== author.id) {
    await createFirestoreNotification(postAuthorId, {
      kind: 'comment',
      actor: author,
      textEn: 'commented on your post.',
      textBn: 'আপনার পোস্টে মন্তব্য করেছেন।',
      relatedPostId: postId,
    });
  }
}

export function subscribeFriendRelationships(
  db: Firestore,
  currentUid: string,
  onChange: (relationships: Record<string, FriendRelationship>) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = query(
    collection(db, FIRESTORE_COLLECTIONS.friendRequests),
    where('participants', 'array-contains', currentUid)
  );
  return onSnapshot(
    q,
    (snap) => {
      const map: Record<string, FriendRelationship> = {};
      snap.forEach((docSnap) => {
        const data = docSnap.data();
        const fromUid = String(data.fromUid ?? '');
        const toUid = String(data.toUid ?? '');
        const status = String(data.status ?? '');
        const otherUid = fromUid === currentUid ? toUid : fromUid;
        if (!otherUid) return;
        if (status === 'accepted') map[otherUid] = 'friend';
        else if (fromUid === currentUid) map[otherUid] = 'request_sent';
        else map[otherUid] = 'request_received';
      });
      onChange(map);
    },
    (err) => onError?.(err)
  );
}

export async function sendFirestoreFriendRequest(
  actor: UserProfile,
  targetUid: string
): Promise<void> {
  const services = getFirebaseServices();
  if (!services) throw new Error('Firebase is not configured.');
  const pairId = buildPairId(actor.id, targetUid);
  await setDoc(doc(services.db, FIRESTORE_COLLECTIONS.friendRequests, pairId), {
    fromUid: actor.id,
    toUid: targetUid,
    participants: [actor.id, targetUid].sort(),
    status: 'pending',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  await createFirestoreNotification(targetUid, {
    kind: 'friend_request',
    actor,
    textEn: 'sent you a friend request.',
    textBn: 'আপনাকে বন্ধুত্বের অনুরোধ পাঠিয়েছেন।',
    relatedUserId: actor.id,
  });
}

export async function acceptFirestoreFriendRequest(
  actor: UserProfile,
  senderUid: string
): Promise<void> {
  const services = getFirebaseServices();
  if (!services) throw new Error('Firebase is not configured.');
  const pairId = buildPairId(actor.id, senderUid);
  await updateDoc(doc(services.db, FIRESTORE_COLLECTIONS.friendRequests, pairId), {
    status: 'accepted',
    updatedAt: serverTimestamp(),
  });
  await createFirestoreNotification(senderUid, {
    kind: 'friend_accepted',
    actor,
    textEn: 'accepted your friend request.',
    textBn: 'আপনার বন্ধুত্বের অনুরোধ গ্রহণ করেছেন।',
    relatedUserId: actor.id,
  });
}

export async function removeFirestoreRelationship(
  uidA: string,
  uidB: string
): Promise<void> {
  const services = getFirebaseServices();
  if (!services) throw new Error('Firebase is not configured.');
  const pairId = buildPairId(uidA, uidB);
  await deleteDoc(doc(services.db, FIRESTORE_COLLECTIONS.friendRequests, pairId));
}

export interface ConversationSummary {
  id: string;
  peerUserId: string;
  lastMessage: string;
  updatedAt: Timestamp | null;
}

export function subscribeConversations(
  db: Firestore,
  currentUid: string,
  onChange: (summaries: ConversationSummary[]) => void
): Unsubscribe {
  // Query without orderBy to avoid blocking before composite index finishes building;
  // sort client-side instead (composite index is still included in firestore.indexes.json).
  const q = query(
    collection(db, FIRESTORE_COLLECTIONS.conversations),
    where('participants', 'array-contains', currentUid)
  );
  return onSnapshot(q, (snap) => {
    const items: ConversationSummary[] = [];
    snap.forEach((docSnap) => {
      const data = docSnap.data();
      const participants = Array.isArray(data.participants) ? (data.participants as string[]) : [];
      const peer = participants.find((id) => id !== currentUid);
      if (!peer) return;
      items.push({
        id: docSnap.id,
        peerUserId: peer,
        lastMessage: String(data.lastMessage ?? ''),
        updatedAt: (data.updatedAt as Timestamp | null) ?? null,
      });
    });
    items.sort((a, b) => (b.updatedAt?.toMillis() ?? 0) - (a.updatedAt?.toMillis() ?? 0));
    onChange(items);
  });
}

export function subscribeConversationMessages(
  db: Firestore,
  currentUid: string,
  peerUserId: string,
  onChange: (messages: ChatMessage[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const convId = buildPairId(currentUid, peerUserId);
  const q = query(
    collection(db, FIRESTORE_COLLECTIONS.conversations, convId, FIRESTORE_COLLECTIONS.messages),
    orderBy('createdAt', 'asc'),
    limit(150)
  );
  return onSnapshot(
    q,
    (snap) => {
      const list: ChatMessage[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          peerUserId,
          senderId: String(data.senderId ?? ''),
          text: String(data.text ?? ''),
          timeLabel: formatClockTime((data.createdAt as Timestamp | null) ?? null),
          isLocalOnly: false,
        };
      });
      onChange(list);
    },
    (err) => onError?.(err)
  );
}

export async function sendFirestoreMessage(
  sender: UserProfile,
  recipientUid: string,
  text: string
): Promise<void> {
  const services = getFirebaseServices();
  if (!services) throw new Error('Firebase is not configured.');
  const clean = text.trim().slice(0, 2000);
  if (!clean) return;
  const participants = [sender.id, recipientUid].sort();
  const convId = buildPairId(sender.id, recipientUid);
  const convRef = doc(services.db, FIRESTORE_COLLECTIONS.conversations, convId);

  // Create or update conversation doc FIRST so message security rule's get() succeeds.
  await setDoc(
    convRef,
    {
      participants,
      lastMessage: clean.slice(0, 140),
      lastSenderId: sender.id,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );

  await addDoc(
    collection(services.db, FIRESTORE_COLLECTIONS.conversations, convId, FIRESTORE_COLLECTIONS.messages),
    {
      senderId: sender.id,
      recipientId: recipientUid,
      text: clean,
      createdAt: serverTimestamp(),
    }
  );

  await createFirestoreNotification(recipientUid, {
    kind: 'message',
    actor: sender,
    textEn: `sent a message: "${clean.slice(0, 50)}"`,
    textBn: `একটি মেসেজ পাঠিয়েছেন: "${clean.slice(0, 50)}"`,
    relatedUserId: sender.id,
  });
}

export async function createFirestoreNotification(
  recipientUid: string,
  payload: {
    kind: NotificationKind;
    actor: UserProfile;
    textEn: string;
    textBn: string;
    relatedPostId?: string;
    relatedUserId?: string;
  }
): Promise<void> {
  const services = getFirebaseServices();
  if (!services || recipientUid === payload.actor.id) return;
  await addDoc(
    collection(services.db, FIRESTORE_COLLECTIONS.users, recipientUid, FIRESTORE_COLLECTIONS.notifications),
    {
      kind: payload.kind,
      actorId: payload.actor.id,
      actorName: payload.actor.name.slice(0, 80),
      actorColorIndex: payload.actor.avatarColorIndex,
      textEn: payload.textEn.slice(0, 240),
      textBn: payload.textBn.slice(0, 240),
      isRead: false,
      ...(payload.relatedPostId ? { relatedPostId: payload.relatedPostId } : {}),
      ...(payload.relatedUserId ? { relatedUserId: payload.relatedUserId } : {}),
      createdAt: serverTimestamp(),
    }
  );
}

export function subscribeNotifications(
  db: Firestore,
  currentUid: string,
  onChange: (items: AppNotification[]) => void
): Unsubscribe {
  const q = query(
    collection(db, FIRESTORE_COLLECTIONS.users, currentUid, FIRESTORE_COLLECTIONS.notifications),
    orderBy('createdAt', 'desc'),
    limit(50)
  );
  return onSnapshot(q, (snap) => {
    const items: AppNotification[] = snap.docs.map((d) => {
      const data = d.data();
      const ts = (data.createdAt as Timestamp | null) ?? null;
      return {
        id: d.id,
        kind: (data.kind as NotificationKind) ?? 'like',
        actorId: String(data.actorId ?? ''),
        actorName: String(data.actorName ?? 'Friend'),
        actorColorIndex: Number(data.actorColorIndex ?? 0),
        textEn: String(data.textEn ?? ''),
        textBn: String(data.textBn ?? ''),
        timeEn: formatRelativeTime(ts, 'en'),
        timeBn: formatRelativeTime(ts, 'bn'),
        isRead: Boolean(data.isRead),
        relatedPostId: data.relatedPostId ? String(data.relatedPostId) : undefined,
        relatedUserId: data.relatedUserId ? String(data.relatedUserId) : undefined,
      };
    });
    onChange(items);
  });
}

export async function markFirestoreNotificationRead(
  uid: string,
  notificationId: string
): Promise<void> {
  const services = getFirebaseServices();
  if (!services) return;
  await updateDoc(
    doc(services.db, FIRESTORE_COLLECTIONS.users, uid, FIRESTORE_COLLECTIONS.notifications, notificationId),
    { isRead: true }
  );
}

export async function markAllFirestoreNotificationsRead(
  uid: string,
  unreadIds: string[]
): Promise<void> {
  const services = getFirebaseServices();
  if (!services || unreadIds.length === 0) return;
  const batch = writeBatch(services.db);
  unreadIds.forEach((id) => {
    batch.update(
      doc(services.db, FIRESTORE_COLLECTIONS.users, uid, FIRESTORE_COLLECTIONS.notifications, id),
      { isRead: true }
    );
  });
  await batch.commit();
}
