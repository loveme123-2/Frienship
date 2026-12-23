import React, { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import {
  Bell,
  Home,
  MessageCircle,
  Plus,
  User,
  Users,
} from 'lucide-react';
import { stringsFor } from './i18n/strings';
import {
  createDefaultState,
  demoAuthRepository,
  loadPersistedState,
  savePersistedState,
} from './services/repositories';
import {
  getConfiguredProjectId,
  getFirebaseServices,
  isFirebaseConfigured,
} from './services/firebaseAdapter';
import {
  ConversationSummary,
  RawPost,
  acceptFirestoreFriendRequest,
  addFirestoreComment,
  createFirestorePost,
  deleteFirestorePost,
  ensureUserProfile,
  firebaseSignIn,
  firebaseSignOut,
  firebaseSignUp,
  mapFirebaseAuthError,
  mapRawPostToFeedPost,
  markAllFirestoreNotificationsRead,
  markFirestoreNotificationRead,
  removeFirestoreRelationship,
  sendFirestoreFriendRequest,
  sendFirestoreMessage,
  subscribeConversationMessages,
  subscribeConversations,
  subscribeFriendRelationships,
  subscribeNotifications,
  subscribePostComments,
  subscribePosts,
  subscribeUsers,
  toggleFirestoreLike,
  updateFirestoreUserProfile,
} from './services/firebaseSocialService';
import {
  AppNotification,
  AuthScreen,
  ChatMessage,
  FriendRelationship,
  MainTab,
  PersistedState,
  PostComment,
  UserProfile,
} from './types';
import { AuthViews } from './components/AuthViews';
import { CommentsModal, CreatePostModal, FeedView } from './components/FeedView';
import { FriendsView } from './components/FriendsView';
import { ChatConversationView, ChatListView } from './components/ChatView';
import { NotificationsView } from './components/NotificationsView';
import { ProfileView } from './components/ProfileView';
import { SettingsView } from './components/SettingsView';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function App() {
  const firebaseReady = useMemo(() => isFirebaseConfigured(), []);
  const projectId = useMemo(() => getConfiguredProjectId(), []);

  // Local Demo state (also stores darkMode & language preferences across reloads)
  const [demoState, setDemoState] = useState<PersistedState>(() => loadPersistedState());
  const [authMode, setAuthMode] = useState<'none' | 'demo' | 'firebase'>(() => {
    const initial = loadPersistedState();
    return initial.isAuthenticated && initial.currentUser && !isFirebaseConfigured()
      ? 'demo'
      : 'none';
  });
  const [authInitializing, setAuthInitializing] = useState<boolean>(firebaseReady);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Live Firebase state (never mixed with demo data)
  const [fbUser, setFbUser] = useState<UserProfile | null>(null);
  const [fbUsers, setFbUsers] = useState<UserProfile[]>([]);
  const [fbRawPosts, setFbRawPosts] = useState<RawPost[]>([]);
  const [fbCommentsByPost, setFbCommentsByPost] = useState<Record<string, PostComment[]>>({});
  const [fbRelationships, setFbRelationships] = useState<Record<string, FriendRelationship>>({});
  const [fbConversations, setFbConversations] = useState<ConversationSummary[]>([]);
  const [fbChatMessages, setFbChatMessages] = useState<ChatMessage[]>([]);
  const [fbNotifications, setFbNotifications] = useState<AppNotification[]>([]);

  // Shared UI navigation state
  const [authScreen, setAuthScreen] = useState<AuthScreen>('welcome');
  const [tab, setTab] = useState<MainTab>('feed');
  const [showSettings, setShowSettings] = useState(false);
  const [activeChatUserId, setActiveChatUserId] = useState<string | null>(null);
  const [activeCommentPostId, setActiveCommentPostId] = useState<string | null>(null);
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [friendSearch, setFriendSearch] = useState('');
  const [friendsTab, setFriendsTab] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isStandalone, setIsStandalone] = useState(false);

  const isLiveMode = authMode === 'firebase';
  const strings = stringsFor(demoState.language);

  // Persist local demo state & UI prefs (never stores live Firebase data in localStorage)
  useEffect(() => {
    savePersistedState(demoState);
  }, [demoState]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', demoState.darkMode ? 'dark' : 'light');
    document.documentElement.setAttribute('data-lang', demoState.language);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', demoState.darkMode ? '#0B1320' : '#1565C0');
    }
  }, [demoState.darkMode, demoState.language]);

  // PWA install prompt listener
  useEffect(() => {
    setIsStandalone(window.matchMedia('(display-mode: standalone)').matches);
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  // Toast auto-dismiss
  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Persistent Firebase Authentication listener
  useEffect(() => {
    if (!firebaseReady) {
      setAuthInitializing(false);
      return;
    }
    const services = getFirebaseServices();
    if (!services) {
      setAuthInitializing(false);
      return;
    }
    const unsubscribe = onAuthStateChanged(services.auth, async (user) => {
      if (!user) {
        setFbUser(null);
        setAuthMode((prev) => (prev === 'firebase' ? 'none' : prev));
        setAuthInitializing(false);
        return;
      }
      try {
        const profile = await ensureUserProfile(user);
        setFbUser(profile);
        setAuthMode('firebase');
      } catch {
        setFbUser(null);
        setAuthError(stringsFor(demoState.language).firestoreError);
      } finally {
        setAuthInitializing(false);
      }
    });
    return () => unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [firebaseReady]);

  // Live Firestore subscriptions when signed into Firebase
  useEffect(() => {
    if (authMode !== 'firebase' || !fbUser) return;
    const services = getFirebaseServices();
    if (!services) return;
    const { db } = services;
    const uid = fbUser.id;
    const reportErr = () => setToast(stringsFor(demoState.language).firestoreError);

    const unsubUsers = subscribeUsers(
      db,
      uid,
      (others, meDoc) => {
        setFbUsers(others);
        if (meDoc) setFbUser((prev) => (prev ? { ...meDoc, email: prev.email } : meDoc));
      },
      reportErr
    );
    const unsubPosts = subscribePosts(db, setFbRawPosts, reportErr);
    const unsubRels = subscribeFriendRelationships(db, uid, setFbRelationships, reportErr);
    const unsubConvs = subscribeConversations(db, uid, setFbConversations);
    const unsubNotifs = subscribeNotifications(db, uid, setFbNotifications);

    return () => {
      unsubUsers();
      unsubPosts();
      unsubRels();
      unsubConvs();
      unsubNotifs();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authMode, fbUser?.id]);

  // Live comments subscription for open comments modal
  useEffect(() => {
    if (!isLiveMode || !activeCommentPostId) return;
    const services = getFirebaseServices();
    if (!services) return;
    const unsub = subscribePostComments(services.db, activeCommentPostId, (comments) => {
      setFbCommentsByPost((prev) => ({ ...prev, [activeCommentPostId]: comments }));
    });
    return () => unsub();
  }, [isLiveMode, activeCommentPostId]);

  const activeConversationExists = Boolean(
    activeChatUserId && fbConversations.some((c) => c.peerUserId === activeChatUserId)
  );

  // Live messages subscription for active private conversation.
  // Only subscribe once the conversation document exists so brand-new chats
  // do not hit PERMISSION_DENIED before the first message creates the doc.
  useEffect(() => {
    if (!isLiveMode || !fbUser || !activeChatUserId || !activeConversationExists) {
      if (isLiveMode) setFbChatMessages([]);
      return;
    }
    const services = getFirebaseServices();
    if (!services) return;
    const unsub = subscribeConversationMessages(
      services.db,
      fbUser.id,
      activeChatUserId,
      setFbChatMessages,
      () => setToast(stringsFor(demoState.language).firestoreError)
    );
    return () => unsub();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLiveMode, fbUser?.id, activeChatUserId, activeConversationExists]);

  const showToast = (message: string) => setToast(message);

  const handleInstallPwa = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const res = await installPrompt.userChoice;
    if (res.outcome === 'accepted') {
      setInstallPrompt(null);
      setIsStandalone(true);
    }
  };

  const toggleLanguage = () =>
    setDemoState((s) => ({ ...s, language: s.language === 'en' ? 'bn' : 'en' }));

  const handleLogin = async (email: string, password: string) => {
    if (firebaseReady) {
      setAuthBusy(true);
      setAuthError(null);
      try {
        const profile = await firebaseSignIn(email, password);
        setFbUser(profile);
        setAuthMode('firebase');
        setTab('feed');
      } catch (err) {
        setAuthError(mapFirebaseAuthError(err, demoState.language));
      } finally {
        setAuthBusy(false);
      }
      return;
    }
    const user = demoAuthRepository.signInDemo(email);
    setDemoState((s) => ({ ...s, isAuthenticated: true, currentUser: user }));
    setAuthMode('demo');
    setTab('feed');
  };

  const handleSignUp = async (
    name: string,
    username: string,
    email: string,
    password: string,
    bio: string
  ) => {
    if (firebaseReady) {
      setAuthBusy(true);
      setAuthError(null);
      try {
        const profile = await firebaseSignUp(name, username, email, password, bio);
        setFbUser(profile);
        setAuthMode('firebase');
        setTab('feed');
      } catch (err) {
        setAuthError(mapFirebaseAuthError(err, demoState.language));
      } finally {
        setAuthBusy(false);
      }
      return;
    }
    const user = demoAuthRepository.signUpDemo(name, username, email, bio);
    setDemoState((s) => ({ ...s, isAuthenticated: true, currentUser: user }));
    setAuthMode('demo');
    setTab('feed');
  };

  const handleQuickDemo = () => {
    const user = demoAuthRepository.signInQuickDemo();
    setDemoState((s) => ({ ...s, isAuthenticated: true, currentUser: user }));
    setAuthMode('demo');
    setAuthError(null);
    setTab('feed');
  };

  const handleSignOut = async () => {
    if (isLiveMode) {
      await firebaseSignOut().catch(() => undefined);
      setFbUser(null);
      setFbUsers([]);
      setFbRawPosts([]);
      setFbCommentsByPost({});
      setFbRelationships({});
      setFbConversations([]);
      setFbChatMessages([]);
      setFbNotifications([]);
    }
    setDemoState((s) => ({ ...s, isAuthenticated: false, currentUser: null }));
    setAuthMode('none');
    setAuthScreen('welcome');
    setShowSettings(false);
    setActiveChatUserId(null);
    setActiveCommentPostId(null);
  };

  if (authInitializing) {
    return (
      <div className="auth-shell" style={{ justifyContent: 'center', alignItems: 'center' }}>
        <p className="muted" style={{ fontWeight: 600 }}>
          {strings.loadingData}
        </p>
      </div>
    );
  }

  const me = isLiveMode ? fbUser : demoState.currentUser;

  if (authMode === 'none' || !me) {
    return (
      <AuthViews
        screen={authScreen}
        language={demoState.language}
        strings={strings}
        firebaseReady={firebaseReady}
        isBusy={authBusy}
        externalError={authError}
        onClearError={() => setAuthError(null)}
        onToggleLanguage={toggleLanguage}
        onNavigate={setAuthScreen}
        onLogin={handleLogin}
        onSignUp={handleSignUp}
        onQuickDemo={handleQuickDemo}
      />
    );
  }

  // Unified read models (Live Firestore vs Local Demo)
  const users = isLiveMode ? fbUsers : demoState.users;
  const relationships = isLiveMode ? fbRelationships : demoState.relationships;
  const notifications = isLiveMode ? fbNotifications : demoState.notifications;
  const posts = isLiveMode
    ? fbRawPosts.map((raw) =>
        mapRawPostToFeedPost(raw, me.id, fbCommentsByPost[raw.id] ?? [])
      )
    : demoState.posts;
  const messages = isLiveMode ? fbChatMessages : demoState.messages;

  const lastMessageByPeer: Record<string, { text: string; timeLabel: string }> = {};
  if (isLiveMode) {
    fbConversations.forEach((c) => {
      const timeLabel = c.updatedAt
        ? c.updatedAt.toDate().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
        : '';
      lastMessageByPeer[c.peerUserId] = { text: c.lastMessage, timeLabel };
    });
  }

  const friends = users.filter((u) => relationships[u.id] === 'friend');
  const pendingRequests = Object.values(relationships).filter(
    (r) => r === 'request_received'
  ).length;
  const unreadAlerts = notifications.filter((n) => !n.isRead).length;
  const activePeer = activeChatUserId
    ? users.find((u) => u.id === activeChatUserId) ?? null
    : null;
  const commentPost = activeCommentPostId
    ? posts.find((p) => p.id === activeCommentPostId) ?? null
    : null;

  // Actions
  const createPost = async (text: string, imageUrl?: string) => {
    const clean = text.trim();
    if (!clean && (isLiveMode || !imageUrl)) return;
    if (isLiveMode) {
      try {
        await createFirestorePost(me, clean);
        setShowCreatePost(false);
        setTab('feed');
        showToast(strings.postCreated.replace('local demo ', ''));
      } catch {
        showToast(strings.firestoreError);
      }
      return;
    }
    const newPost = {
      id: `p_${Date.now()}`,
      authorId: me.id,
      authorName: me.name,
      authorUsername: me.username,
      authorColorIndex: me.avatarColorIndex,
      authorAvatarUrl: me.avatarUrl,
      textEn: clean,
      imageUrl,
      likedByMe: false,
      likeCount: 0,
      comments: [],
      timeEn: 'Just now',
      timeBn: 'এইমাত্র',
    };
    setDemoState((s) => ({ ...s, posts: [newPost, ...s.posts] }));
    setShowCreatePost(false);
    setTab('feed');
    showToast(strings.postCreated);
  };

  const toggleLike = async (postId: string) => {
    if (isLiveMode) {
      const target = posts.find((p) => p.id === postId);
      if (!target) return;
      try {
        await toggleFirestoreLike(postId, me, target.authorId);
      } catch {
        showToast(strings.firestoreError);
      }
      return;
    }
    setDemoState((s) => ({
      ...s,
      posts: s.posts.map((p) => {
        if (p.id !== postId) return p;
        const liked = !p.likedByMe;
        return {
          ...p,
          likedByMe: liked,
          likeCount: Math.max(0, p.likeCount + (liked ? 1 : -1)),
        };
      }),
    }));
  };

  const addComment = async (postId: string, text: string) => {
    const clean = text.trim();
    if (!clean) return;
    if (isLiveMode) {
      const target = posts.find((p) => p.id === postId);
      if (!target) return;
      try {
        await addFirestoreComment(postId, target.authorId, me, clean);
      } catch {
        showToast(strings.firestoreError);
      }
      return;
    }
    setDemoState((s) => ({
      ...s,
      posts: s.posts.map((p) =>
        p.id === postId
          ? {
              ...p,
              comments: [
                ...p.comments,
                {
                  id: `c_${Date.now()}`,
                  authorId: me.id,
                  authorName: me.name,
                  authorColorIndex: me.avatarColorIndex,
                  authorAvatarUrl: me.avatarUrl,
                  text: clean,
                  timeEn: 'Just now',
                  timeBn: 'এইমাত্র',
                },
              ],
            }
          : p
      ),
    }));
  };

  const deletePost = async (postId: string) => {
    if (isLiveMode) {
      try {
        await deleteFirestorePost(postId);
      } catch {
        showToast(strings.firestoreError);
      }
      return;
    }
    setDemoState((s) => ({ ...s, posts: s.posts.filter((p) => p.id !== postId) }));
  };

  const handleAddFriend = async (uid: string) => {
    if (isLiveMode) {
      try {
        await sendFirestoreFriendRequest(me, uid);
        showToast(strings.friendRequestSent.replace(' (demo)', '').replace(' (ডেমো)', ''));
      } catch {
        showToast(strings.firestoreError);
      }
      return;
    }
    setDemoState((s) => ({
      ...s,
      relationships: { ...s.relationships, [uid]: 'request_sent' },
    }));
    showToast(strings.friendRequestSent);
  };

  const handleRemoveRel = async (uid: string) => {
    if (isLiveMode) {
      try {
        await removeFirestoreRelationship(me.id, uid);
      } catch {
        showToast(strings.firestoreError);
      }
      return;
    }
    setDemoState((s) => ({
      ...s,
      relationships: { ...s.relationships, [uid]: 'none' },
    }));
  };

  const handleAcceptFriend = async (uid: string) => {
    if (isLiveMode) {
      try {
        await acceptFirestoreFriendRequest(me, uid);
        showToast(strings.friendAdded.replace(' (demo)', '').replace(' (ডেমো)', ''));
      } catch {
        showToast(strings.firestoreError);
      }
      return;
    }
    const peer = demoState.users.find((u) => u.id === uid);
    setDemoState((s) => ({
      ...s,
      relationships: { ...s.relationships, [uid]: 'friend' },
      notifications: peer
        ? [
            {
              id: `n_${Date.now()}`,
              kind: 'friend_accepted',
              actorId: peer.id,
              actorName: peer.name,
              actorColorIndex: peer.avatarColorIndex,
              textEn: 'and you are now friends (demo).',
              textBn: 'এবং আপনি এখন বন্ধু (ডেমো)।',
              timeEn: 'Just now',
              timeBn: 'এইমাত্র',
              isRead: false,
              relatedUserId: peer.id,
            },
            ...s.notifications,
          ]
        : s.notifications,
    }));
    showToast(strings.friendAdded);
  };

  const sendMessage = async (peerUserId: string, text: string) => {
    const clean = text.trim();
    if (!clean) return;
    if (isLiveMode) {
      try {
        await sendFirestoreMessage(me, peerUserId, clean);
      } catch {
        showToast(strings.firestoreError);
      }
      return;
    }
    const now = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    setDemoState((s) => ({
      ...s,
      messages: [
        ...s.messages,
        {
          id: `m_${Date.now()}`,
          peerUserId,
          senderId: me.id,
          text: clean,
          timeLabel: now,
          isLocalOnly: true,
        },
      ],
    }));
  };

  const handleMarkAllRead = async () => {
    if (isLiveMode) {
      const unreadIds = notifications.filter((n) => !n.isRead).map((n) => n.id);
      try {
        await markAllFirestoreNotificationsRead(me.id, unreadIds);
      } catch {
        showToast(strings.firestoreError);
      }
      return;
    }
    setDemoState((s) => ({
      ...s,
      notifications: s.notifications.map((n) => ({ ...n, isRead: true })),
    }));
  };

  const handleNotificationTap = async (item: AppNotification) => {
    if (isLiveMode) {
      if (!item.isRead) {
        markFirestoreNotificationRead(me.id, item.id).catch(() => undefined);
      }
    } else {
      setDemoState((s) => ({
        ...s,
        notifications: s.notifications.map((n) =>
          n.id === item.id ? { ...n, isRead: true } : n
        ),
      }));
    }
    if (item.kind === 'friend_request') {
      setTab('friends');
      setFriendsTab(1);
    } else if ((item.kind === 'friend_accepted' || item.kind === 'message') && item.relatedUserId) {
      setTab('chat');
      setActiveChatUserId(item.relatedUserId);
    } else if (item.relatedPostId) {
      setTab('feed');
      setActiveCommentPostId(item.relatedPostId);
    }
  };

  const updateProfile = async (
    name: string,
    bio: string,
    location: string,
    avatarUrl?: string
  ) => {
    const cleanName = name.trim() || me.name;
    if (isLiveMode) {
      try {
        await updateFirestoreUserProfile(
          me.id,
          cleanName,
          me.username,
          bio,
          location,
          me.avatarColorIndex
        );
        setFbUser((prev) =>
          prev
            ? {
                ...prev,
                name: cleanName,
                bioEn: bio.trim(),
                bioBn: bio.trim(),
                locationEn: location.trim(),
                locationBn: location.trim(),
              }
            : prev
        );
        showToast(strings.profileUpdated.replace(' locally', '').replace(' লোকালি', ''));
      } catch {
        showToast(strings.firestoreError);
      }
      return;
    }
    const updatedUser = {
      ...me,
      name: cleanName,
      bioEn: bio.trim(),
      bioBn: bio.trim(),
      locationEn: location.trim() || me.locationEn,
      locationBn: location.trim() || me.locationBn,
      avatarUrl: avatarUrl ?? me.avatarUrl,
    };
    setDemoState((s) => ({
      ...s,
      currentUser: updatedUser,
      posts: s.posts.map((p) =>
        p.authorId === me.id
          ? { ...p, authorName: cleanName, authorAvatarUrl: updatedUser.avatarUrl }
          : p
      ),
    }));
    showToast(strings.profileUpdated);
  };

  const resetDemo = () => {
    const fresh = createDefaultState();
    setDemoState((s) => ({
      ...fresh,
      isAuthenticated: true,
      currentUser: s.currentUser,
      darkMode: s.darkMode,
      language: s.language,
    }));
    setActiveChatUserId(null);
    setActiveCommentPostId(null);
    showToast(strings.demoResetDone);
  };

  const navItems: {
    id: MainTab;
    label: string;
    icon: React.ReactNode;
    badge?: number;
  }[] = [
    { id: 'feed', label: strings.navFeed, icon: <Home size={20} /> },
    {
      id: 'friends',
      label: strings.navFriends,
      icon: <Users size={20} />,
      badge: pendingRequests,
    },
    { id: 'chat', label: strings.navChat, icon: <MessageCircle size={20} /> },
    {
      id: 'alerts',
      label: strings.navAlerts,
      icon: <Bell size={20} />,
      badge: unreadAlerts,
    },
    { id: 'profile', label: strings.navProfile, icon: <User size={20} /> },
  ];

  const hideChrome = showSettings || activePeer !== null;

  return (
    <div className="app-shell">
      {showSettings ? (
        <SettingsView
          darkMode={demoState.darkMode}
          language={demoState.language}
          strings={strings}
          isLiveMode={isLiveMode}
          projectId={projectId}
          canInstallPwa={Boolean(installPrompt)}
          isStandalone={isStandalone}
          onInstallPwa={handleInstallPwa}
          onBack={() => setShowSettings(false)}
          onToggleDarkMode={() => setDemoState((s) => ({ ...s, darkMode: !s.darkMode }))}
          onSelectLanguage={(lang) => setDemoState((s) => ({ ...s, language: lang }))}
          onResetDemo={resetDemo}
          onSignOut={handleSignOut}
        />
      ) : activePeer ? (
        <ChatConversationView
          peer={activePeer}
          currentUserId={me.id}
          messages={messages.filter((m) => m.peerUserId === activePeer.id)}
          isLiveMode={isLiveMode}
          strings={strings}
          onBack={() => setActiveChatUserId(null)}
          onSend={(text) => sendMessage(activePeer.id, text)}
        />
      ) : (
        <>
          {tab === 'feed' && (
            <FeedView
              currentUser={me}
              friends={friends}
              posts={posts}
              language={demoState.language}
              strings={strings}
              isLiveMode={isLiveMode}
              canInstallPwa={Boolean(installPrompt) && !isStandalone}
              onInstallPwa={handleInstallPwa}
              onToggleLanguage={toggleLanguage}
              onOpenSettings={() => setShowSettings(true)}
              onOpenCreatePost={() => setShowCreatePost(true)}
              onToggleLike={toggleLike}
              onOpenComments={setActiveCommentPostId}
              onDeletePost={deletePost}
              onTapFriend={(uid) => {
                setTab('chat');
                setActiveChatUserId(uid);
              }}
            />
          )}
          {tab === 'friends' && (
            <FriendsView
              users={users}
              relationships={relationships}
              searchQuery={friendSearch}
              selectedTab={friendsTab}
              pendingCount={pendingRequests}
              language={demoState.language}
              strings={strings}
              onSearchChange={setFriendSearch}
              onSelectTab={setFriendsTab}
              onAddFriend={handleAddFriend}
              onCancelRequest={handleRemoveRel}
              onAcceptRequest={handleAcceptFriend}
              onDeclineRequest={handleRemoveRel}
              onRemoveFriend={handleRemoveRel}
              onMessageFriend={(uid) => {
                setTab('chat');
                setActiveChatUserId(uid);
              }}
            />
          )}
          {tab === 'chat' && (
            <ChatListView
              friends={friends}
              messages={messages}
              lastMessageByPeer={isLiveMode ? lastMessageByPeer : undefined}
              isLiveMode={isLiveMode}
              strings={strings}
              onOpenChat={setActiveChatUserId}
            />
          )}
          {tab === 'alerts' && (
            <NotificationsView
              notifications={notifications}
              language={demoState.language}
              strings={strings}
              onMarkAllRead={handleMarkAllRead}
              onTapNotification={handleNotificationTap}
            />
          )}
          {tab === 'profile' && (
            <ProfileView
              user={me}
              myPosts={posts.filter((p) => p.authorId === me.id)}
              friendCount={friends.length}
              language={demoState.language}
              strings={strings}
              isLiveMode={isLiveMode}
              onOpenSettings={() => setShowSettings(true)}
              onUpdateProfile={updateProfile}
              onToggleLike={toggleLike}
              onOpenComments={setActiveCommentPostId}
              onDeletePost={deletePost}
              onOpenCreatePost={() => setShowCreatePost(true)}
            />
          )}
        </>
      )}

      {!hideChrome && tab === 'feed' && (
        <button
          type="button"
          className="fab"
          onClick={() => setShowCreatePost(true)}
          aria-label={strings.createPost}
        >
          <Plus size={26} />
        </button>
      )}

      {!hideChrome && (
        <nav className="bottom-nav" aria-label="Main navigation">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`nav-item ${tab === item.id ? 'active' : ''}`}
              onClick={() => {
                setTab(item.id);
                setActiveChatUserId(null);
              }}
            >
              <span className="nav-item-pill">
                {item.icon}
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="nav-badge">{item.badge}</span>
                )}
              </span>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
      )}

      {showCreatePost && (
        <CreatePostModal
          currentUser={me}
          strings={strings}
          isLiveMode={isLiveMode}
          onClose={() => setShowCreatePost(false)}
          onPublish={createPost}
        />
      )}

      {commentPost && (
        <CommentsModal
          post={commentPost}
          language={demoState.language}
          strings={strings}
          onClose={() => setActiveCommentPostId(null)}
          onAddComment={(text) => addComment(commentPost.id, text)}
        />
      )}

      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </div>
  );
}

export default App;
