export type AppLanguage = 'en' | 'bn';

export type AuthScreen = 'welcome' | 'login' | 'signup';

export type MainTab = 'feed' | 'friends' | 'chat' | 'alerts' | 'profile';

export type FriendRelationship =
  | 'none'
  | 'request_sent'
  | 'request_received'
  | 'friend';

export type NotificationKind =
  | 'like'
  | 'comment'
  | 'friend_request'
  | 'friend_accepted'
  | 'message';

export interface UserProfile {
  id: string;
  name: string;
  username: string;
  email?: string;
  bioEn: string;
  bioBn: string;
  locationEn: string;
  locationBn: string;
  joinedEn: string;
  joinedBn: string;
  avatarColorIndex: number;
  avatarUrl?: string;
  isOnline?: boolean;
}

export interface PostComment {
  id: string;
  authorId: string;
  authorName: string;
  authorColorIndex: number;
  authorAvatarUrl?: string;
  text: string;
  timeEn: string;
  timeBn: string;
}

export interface FeedPost {
  id: string;
  authorId: string;
  authorName: string;
  authorUsername: string;
  authorColorIndex: number;
  authorAvatarUrl?: string;
  textEn: string;
  textBn?: string;
  imageUrl?: string;
  likedByMe: boolean;
  likeCount: number;
  comments: PostComment[];
  timeEn: string;
  timeBn: string;
}

export interface ChatMessage {
  id: string;
  peerUserId: string;
  senderId: string;
  text: string;
  timeLabel: string;
  isLocalOnly: boolean;
}

export interface AppNotification {
  id: string;
  kind: NotificationKind;
  actorId: string;
  actorName: string;
  actorColorIndex: number;
  textEn: string;
  textBn: string;
  timeEn: string;
  timeBn: string;
  isRead: boolean;
  relatedPostId?: string;
  relatedUserId?: string;
}

export interface PersistedState {
  currentUser: UserProfile | null;
  isAuthenticated: boolean;
  darkMode: boolean;
  language: AppLanguage;
  users: UserProfile[];
  posts: FeedPost[];
  relationships: Record<string, FriendRelationship>;
  messages: ChatMessage[];
  notifications: AppNotification[];
}
