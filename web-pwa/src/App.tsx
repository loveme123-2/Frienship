import React, { useEffect, useState } from 'react';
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
  AppNotification,
  AuthScreen,
  MainTab,
  PersistedState,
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
  const [state, setState] = useState<PersistedState>(() => loadPersistedState());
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

  const strings = stringsFor(state.language);

  useEffect(() => {
    savePersistedState(state);
  }, [state]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.darkMode ? 'dark' : 'light');
    document.documentElement.setAttribute('data-lang', state.language);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', state.darkMode ? '#0B1320' : '#1565C0');
    }
  }, [state.darkMode, state.language]);

  useEffect(() => {
    setIsStandalone(window.matchMedia('(display-mode: standalone)').matches);
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(t);
  }, [toast]);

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
    setState((s) => ({ ...s, language: s.language === 'en' ? 'bn' : 'en' }));

  const handleLogin = (email: string) => {
    const user = demoAuthRepository.signInDemo(email);
    setState((s) => ({ ...s, isAuthenticated: true, currentUser: user }));
    setTab('feed');
  };

  const handleSignUp = (name: string, username: string, email: string, bio: string) => {
    const user = demoAuthRepository.signUpDemo(name, username, email, bio);
    setState((s) => ({ ...s, isAuthenticated: true, currentUser: user }));
    setTab('feed');
  };

  const handleQuickDemo = () => {
    const user = demoAuthRepository.signInQuickDemo();
    setState((s) => ({ ...s, isAuthenticated: true, currentUser: user }));
    setTab('feed');
  };

  const handleSignOut = () => {
    setState((s) => ({ ...s, isAuthenticated: false, currentUser: null }));
    setAuthScreen('welcome');
    setShowSettings(false);
    setActiveChatUserId(null);
  };

  if (!state.isAuthenticated || !state.currentUser) {
    return (
      <AuthViews
        screen={authScreen}
        language={state.language}
        strings={strings}
        onToggleLanguage={toggleLanguage}
        onNavigate={setAuthScreen}
        onLogin={handleLogin}
        onSignUp={handleSignUp}
        onQuickDemo={handleQuickDemo}
      />
    );
  }

  const me = state.currentUser;
  const friends = state.users.filter((u) => state.relationships[u.id] === 'friend');
  const pendingRequests = Object.values(state.relationships).filter(
    (r) => r === 'request_received'
  ).length;
  const unreadAlerts = state.notifications.filter((n) => !n.isRead).length;
  const activePeer = activeChatUserId
    ? state.users.find((u) => u.id === activeChatUserId) ?? null
    : null;
  const commentPost = activeCommentPostId
    ? state.posts.find((p) => p.id === activeCommentPostId) ?? null
    : null;

  const createPost = (text: string, imageUrl?: string) => {
    const clean = text.trim();
    if (!clean && !imageUrl) return;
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
    setState((s) => ({ ...s, posts: [newPost, ...s.posts] }));
    setShowCreatePost(false);
    setTab('feed');
    showToast(strings.postCreated);
  };

  const toggleLike = (postId: string) => {
    setState((s) => ({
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

  const addComment = (postId: string, text: string) => {
    const clean = text.trim();
    if (!clean) return;
    setState((s) => ({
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

  const deletePost = (postId: string) => {
    setState((s) => ({ ...s, posts: s.posts.filter((p) => p.id !== postId) }));
  };

  const setRel = (userId: string, rel: PersistedState['relationships'][string]) => {
    setState((s) => ({
      ...s,
      relationships: { ...s.relationships, [userId]: rel },
    }));
  };

  const acceptFriend = (userId: string) => {
    const peer = state.users.find((u) => u.id === userId);
    setState((s) => ({
      ...s,
      relationships: { ...s.relationships, [userId]: 'friend' },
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

  const sendMessage = (peerUserId: string, text: string) => {
    const clean = text.trim();
    if (!clean) return;
    const now = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    setState((s) => ({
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

  const handleNotificationTap = (item: AppNotification) => {
    setState((s) => ({
      ...s,
      notifications: s.notifications.map((n) =>
        n.id === item.id ? { ...n, isRead: true } : n
      ),
    }));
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

  const updateProfile = (name: string, bio: string, location: string, avatarUrl?: string) => {
    const cleanName = name.trim() || me.name;
    const updatedUser = {
      ...me,
      name: cleanName,
      bioEn: bio.trim(),
      bioBn: bio.trim(),
      locationEn: location.trim() || me.locationEn,
      locationBn: location.trim() || me.locationBn,
      avatarUrl: avatarUrl ?? me.avatarUrl,
    };
    setState((s) => ({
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
    setState((s) => ({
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
          darkMode={state.darkMode}
          language={state.language}
          strings={strings}
          canInstallPwa={Boolean(installPrompt)}
          isStandalone={isStandalone}
          onInstallPwa={handleInstallPwa}
          onBack={() => setShowSettings(false)}
          onToggleDarkMode={() => setState((s) => ({ ...s, darkMode: !s.darkMode }))}
          onSelectLanguage={(lang) => setState((s) => ({ ...s, language: lang }))}
          onResetDemo={resetDemo}
          onSignOut={handleSignOut}
        />
      ) : activePeer ? (
        <ChatConversationView
          peer={activePeer}
          currentUserId={me.id}
          messages={state.messages.filter((m) => m.peerUserId === activePeer.id)}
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
              posts={state.posts}
              language={state.language}
              strings={strings}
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
              users={state.users}
              relationships={state.relationships}
              searchQuery={friendSearch}
              selectedTab={friendsTab}
              pendingCount={pendingRequests}
              language={state.language}
              strings={strings}
              onSearchChange={setFriendSearch}
              onSelectTab={setFriendsTab}
              onAddFriend={(uid) => {
                setRel(uid, 'request_sent');
                showToast(strings.friendRequestSent);
              }}
              onCancelRequest={(uid) => setRel(uid, 'none')}
              onAcceptRequest={acceptFriend}
              onDeclineRequest={(uid) => setRel(uid, 'none')}
              onRemoveFriend={(uid) => setRel(uid, 'none')}
              onMessageFriend={(uid) => {
                setTab('chat');
                setActiveChatUserId(uid);
              }}
            />
          )}
          {tab === 'chat' && (
            <ChatListView
              friends={friends}
              messages={state.messages}
              strings={strings}
              onOpenChat={setActiveChatUserId}
            />
          )}
          {tab === 'alerts' && (
            <NotificationsView
              notifications={state.notifications}
              language={state.language}
              strings={strings}
              onMarkAllRead={() =>
                setState((s) => ({
                  ...s,
                  notifications: s.notifications.map((n) => ({ ...n, isRead: true })),
                }))
              }
              onTapNotification={handleNotificationTap}
            />
          )}
          {tab === 'profile' && (
            <ProfileView
              user={me}
              myPosts={state.posts.filter((p) => p.authorId === me.id)}
              friendCount={friends.length}
              language={state.language}
              strings={strings}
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
          onClose={() => setShowCreatePost(false)}
          onPublish={createPost}
        />
      )}

      {commentPost && (
        <CommentsModal
          post={commentPost}
          language={state.language}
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
