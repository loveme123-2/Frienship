import { AppLanguage } from '../types';

export interface FriendshipStrings {
  appName: string;
  tagline: string;
  welcomeSubtitle: string;
  getStarted: string;
  iHaveAccount: string;
  tryDemoAccount: string;
  demoBadge: string;
  demoBannerShort: string;
  demoAuthNote: string;
  demoChatNotice: string;
  loginTitle: string;
  loginSubtitle: string;
  signUpTitle: string;
  signUpSubtitle: string;
  fullName: string;
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
  bioOptional: string;
  loginButton: string;
  signUpButton: string;
  switchToSignUp: string;
  switchToLogin: string;
  invalidEmailError: string;
  shortPasswordError: string;
  passwordMismatchError: string;
  nameRequiredError: string;
  navFeed: string;
  navFriends: string;
  navChat: string;
  navAlerts: string;
  navProfile: string;
  activeFriends: string;
  sharePrompt: string;
  createPost: string;
  postPlaceholder: string;
  addPhoto: string;
  changePhoto: string;
  removePhoto: string;
  publishPost: string;
  postCreated: string;
  like: string;
  liked: string;
  comment: string;
  comments: string;
  writeComment: string;
  send: string;
  noCommentsYet: string;
  deletePost: string;
  emptyFeedTitle: string;
  emptyFeedBody: string;
  localDemoTag: string;
  friendsTitle: string;
  searchPeople: string;
  tabMyFriends: string;
  tabRequests: string;
  tabDiscover: string;
  addFriend: string;
  requested: string;
  accept: string;
  decline: string;
  cancelRequest: string;
  message: string;
  removeFriend: string;
  friendsCount: string;
  noFriendsYet: string;
  noRequestsYet: string;
  noSearchResults: string;
  friendRequestSent: string;
  friendAdded: string;
  chatTitle: string;
  startConversation: string;
  typeMessage: string;
  noChatsYet: string;
  onlineDemo: string;
  localOnlyLabel: string;
  sentLocally: string;
  notificationsTitle: string;
  markAllRead: string;
  noNotifications: string;
  unreadCount: string;
  profileTitle: string;
  editProfile: string;
  saveChanges: string;
  cancel: string;
  changeAvatar: string;
  locationLabel: string;
  joinedLabel: string;
  postsLabel: string;
  friendsLabel: string;
  myPosts: string;
  noOwnPosts: string;
  profileUpdated: string;
  settingsTitle: string;
  appearanceSection: string;
  darkMode: string;
  darkModeDesc: string;
  languageLabel: string;
  languageDesc: string;
  installTitle: string;
  installDesc: string;
  installButton: string;
  installManualHint: string;
  installedBadge: string;
  prototypeSection: string;
  prototypeModeTitle: string;
  prototypeModeDesc: string;
  firebaseReadyTitle: string;
  firebaseReadyDesc: string;
  resetDemoData: string;
  resetDemoDesc: string;
  demoResetDone: string;
  accountSection: string;
  signOut: string;
  signOutDesc: string;
  versionLabel: string;
  back: string;
  close: string;
  justNow: string;
  // Live Firebase Auth & Firestore
  liveBadge: string;
  liveAuthNote: string;
  liveChatSubtitle: string;
  liveModeTitle: string;
  liveModeDesc: string;
  liveSyncSubtitle: string;
  livePhotoDisabledNote: string;
  signingIn: string;
  creatingAccount: string;
  loadingData: string;
  switchToDemoNote: string;
  firestoreError: string;
  sentCloud: string;
  emptyLiveFeedBody: string;
}

const en: FriendshipStrings = {
  appName: 'FRIENDSHIP',
  tagline: 'Real moments with your circle',
  welcomeSubtitle:
    'Share stories, connect with friends, and stay close — built for everyday conversations in English & বাংলা.',
  getStarted: 'Create account',
  iHaveAccount: 'I already have an account',
  tryDemoAccount: 'Explore with Demo Account',
  demoBadge: 'LOCAL DEMO',
  demoBannerShort: 'Prototype mode • Data stays on this phone (not online)',
  demoAuthNote: 'Local demo login only — ready for Firebase Auth later.',
  demoChatNotice:
    'Demo preview: Messages stay locally on this device and are not sent over the internet.',
  loginTitle: 'Welcome back',
  loginSubtitle: 'Sign in to your local FRIENDSHIP prototype profile.',
  signUpTitle: 'Join FRIENDSHIP',
  signUpSubtitle: 'Create a local prototype profile to explore every feature.',
  fullName: 'Full name',
  username: 'Username',
  email: 'Email address',
  password: 'Password',
  confirmPassword: 'Confirm password',
  bioOptional: 'Short bio (optional)',
  loginButton: 'Log in',
  signUpButton: 'Sign up',
  switchToSignUp: 'New here? Sign up',
  switchToLogin: 'Already have an account? Log in',
  invalidEmailError: 'Please enter a valid email address.',
  shortPasswordError: 'Password must be at least 6 characters.',
  passwordMismatchError: 'Passwords do not match.',
  nameRequiredError: 'Please enter your name.',
  navFeed: 'Feed',
  navFriends: 'Friends',
  navChat: 'Chat',
  navAlerts: 'Alerts',
  navProfile: 'Profile',
  activeFriends: 'Friends',
  sharePrompt: "What's on your mind today?",
  createPost: 'New Post',
  postPlaceholder: 'Share a thought, update, or memory with friends…',
  addPhoto: 'Add photo',
  changePhoto: 'Change photo',
  removePhoto: 'Remove',
  publishPost: 'Post',
  postCreated: 'Post shared to local demo feed',
  like: 'Like',
  liked: 'Liked',
  comment: 'Comment',
  comments: 'Comments',
  writeComment: 'Write a friendly comment…',
  send: 'Send',
  noCommentsYet: 'No comments yet. Start the conversation!',
  deletePost: 'Delete post',
  emptyFeedTitle: 'No posts yet',
  emptyFeedBody: 'Create your first text or photo post to brighten up the feed.',
  localDemoTag: 'Demo',
  friendsTitle: 'Friends',
  searchPeople: 'Search by name or @username…',
  tabMyFriends: 'Friends',
  tabRequests: 'Requests',
  tabDiscover: 'Discover',
  addFriend: 'Add',
  requested: 'Requested',
  accept: 'Accept',
  decline: 'Decline',
  cancelRequest: 'Cancel',
  message: 'Message',
  removeFriend: 'Remove',
  friendsCount: 'friends',
  noFriendsYet: 'Your friends list is empty. Try discovering people!',
  noRequestsYet: 'No pending friend requests right now.',
  noSearchResults: 'No people matched your search.',
  friendRequestSent: 'Friend request sent (demo)',
  friendAdded: 'You are now friends (demo)',
  chatTitle: 'Messages',
  startConversation: 'Start a demo chat with a friend',
  typeMessage: 'Write a local demo message…',
  noChatsYet: 'Accept a friend request or tap a friend to start chatting.',
  onlineDemo: 'Demo profile',
  localOnlyLabel: 'Local only',
  sentLocally: 'Saved locally',
  notificationsTitle: 'Notifications',
  markAllRead: 'Mark all read',
  noNotifications: "You're all caught up! No new notifications.",
  unreadCount: 'unread',
  profileTitle: 'Profile',
  editProfile: 'Edit profile',
  saveChanges: 'Save',
  cancel: 'Cancel',
  changeAvatar: 'Photo',
  locationLabel: 'Location',
  joinedLabel: 'Joined',
  postsLabel: 'Posts',
  friendsLabel: 'Friends',
  myPosts: 'Your posts',
  noOwnPosts: "You haven't posted yet. Share your first update from the Feed!",
  profileUpdated: 'Profile updated locally',
  settingsTitle: 'Settings',
  appearanceSection: 'Appearance & Language',
  darkMode: 'Dark mode',
  darkModeDesc: 'Deep midnight-blue palette for comfortable night reading',
  languageLabel: 'App language',
  languageDesc: 'Switch instantly between English and বাংলা',
  installTitle: 'Install on Home Screen',
  installDesc: 'Add FRIENDSHIP to your Samsung home screen like a real app.',
  installButton: 'Install App',
  installManualHint: 'In Chrome tap ⋮ menu → "Install app" or "Add to Home screen".',
  installedBadge: 'Installed',
  prototypeSection: 'Prototype & Backend Readiness',
  prototypeModeTitle: 'Local Demo Data Active',
  prototypeModeDesc:
    'All posts, friend requests, and messages are stored locally in this browser. No real online messages are sent.',
  firebaseReadyTitle: 'Ready for Firebase Integration',
  firebaseReadyDesc:
    'Repository interfaces and src/services/firebaseAdapter.ts are ready to plug in Firebase Authentication and Cloud Firestore later.',
  resetDemoData: 'Reset demo data',
  resetDemoDesc: 'Restore initial sample posts, friends, and messages',
  demoResetDone: 'Demo data restored',
  accountSection: 'Account',
  signOut: 'Log out',
  signOutDesc: 'Return to the Welcome screen',
  versionLabel: 'FRIENDSHIP Web PWA v1.0',
  back: 'Back',
  close: 'Close',
  justNow: 'Just now',
  liveBadge: 'LIVE',
  liveAuthNote: 'Connected to Firebase Authentication (project: friendships-22285).',
  liveChatSubtitle: 'Private chat • Cloud Firestore',
  liveModeTitle: 'Live Firebase Mode Active',
  liveModeDesc:
    'Signed in with Firebase Auth and syncing real data with Cloud Firestore (Spark FREE plan).',
  liveSyncSubtitle: 'Cloud synced',
  livePhotoDisabledNote:
    'Photo uploads are disabled in cloud mode (Spark FREE plan — no Storage or Base64 saved in Firestore).',
  signingIn: 'Signing in…',
  creatingAccount: 'Creating account…',
  loadingData: 'Syncing with Firestore…',
  switchToDemoNote: 'Local demo mode stays available anytime.',
  firestoreError: 'Could not sync with Firestore. Check rules or connection.',
  sentCloud: 'Sent',
  emptyLiveFeedBody: 'No posts yet. Publish the very first post for your circle!',
};

const bn: FriendshipStrings = {
  appName: 'FRIENDSHIP',
  tagline: 'আপনার প্রিয়জনদের সাথে আসল মুহূর্ত',
  welcomeSubtitle:
    'গল্প শেয়ার করুন, বন্ধুদের সাথে যুক্ত থাকুন এবং প্রতিদিন সহজে কথা বলুন — ইংরেজি ও বাংলা ভাষায়।',
  getStarted: 'নতুন অ্যাকাউন্ট খুলুন',
  iHaveAccount: 'আমার অ্যাকাউন্ট আছে',
  tryDemoAccount: 'ডেমো অ্যাকাউন্টে ঘুরে দেখুন',
  demoBadge: 'লোকাল ডেমো',
  demoBannerShort: 'প্রোটোটাইপ মোড • সব ডেটা শুধু এই ফোনে থাকে (অনলাইন নয়)',
  demoAuthNote: 'এটি লোকাল ডেমো লগইন — ভবিষ্যতে Firebase Auth যুক্ত করা যাবে।',
  demoChatNotice:
    'ডেমো প্রিভিউ: মেসেজগুলো শুধু এই ফোনে সংরক্ষিত হয়, ইন্টারনেটে পাঠানো হয় না।',
  loginTitle: 'আবার স্বাগতম',
  loginSubtitle: 'আপনার লোকাল FRIENDSHIP প্রোটোটাইপ প্রোফাইলে লগ ইন করুন।',
  signUpTitle: 'FRIENDSHIP-এ যোগ দিন',
  signUpSubtitle: 'সব ফিচার ঘুরে দেখতে একটি লোকাল ডেমো প্রোফাইল তৈরি করুন।',
  fullName: 'পুরো নাম',
  username: 'ইউজারনেম',
  email: 'ইমেইল ঠিকানা',
  password: 'পাসওয়ার্ড',
  confirmPassword: 'পাসওয়ার্ড নিশ্চিত করুন',
  bioOptional: 'সংক্ষিপ্ত পরিচয় (ঐচ্ছিক)',
  loginButton: 'লগ ইন',
  signUpButton: 'সাইন আপ',
  switchToSignUp: 'নতুন এসেছেন? সাইন আপ করুন',
  switchToLogin: 'অ্যাকাউন্ট আছে? লগ ইন করুন',
  invalidEmailError: 'অনুগ্রহ করে সঠিক ইমেইল ঠিকানা দিন।',
  shortPasswordError: 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।',
  passwordMismatchError: 'দুটি পাসওয়ার্ড মিলছে না।',
  nameRequiredError: 'অনুগ্রহ করে আপনার নাম লিখুন।',
  navFeed: 'ফিড',
  navFriends: 'বন্ধুরা',
  navChat: 'চ্যাট',
  navAlerts: 'নোটিফিকেশন',
  navProfile: 'প্রোফাইল',
  activeFriends: 'বন্ধুরা',
  sharePrompt: 'আজ আপনার মনে কী চলছে?',
  createPost: 'নতুন পোস্ট',
  postPlaceholder: 'বন্ধুদের সাথে কোনো চিন্তা, ছবি বা মুহূর্ত শেয়ার করুন…',
  addPhoto: 'ছবি যোগ করুন',
  changePhoto: 'ছবি পরিবর্তন করুন',
  removePhoto: 'মুছুন',
  publishPost: 'পোস্ট করুন',
  postCreated: 'ডেমো ফিডে পোস্ট শেয়ার হয়েছে',
  like: 'লাইক',
  liked: 'লাইকড',
  comment: 'মন্তব্য',
  comments: 'মন্তব্যসমূহ',
  writeComment: 'একটি সুন্দর মন্তব্য লিখুন…',
  send: 'পাঠান',
  noCommentsYet: 'এখনো কোনো মন্তব্য নেই। প্রথম মন্তব্য করুন!',
  deletePost: 'পোস্ট মুছুন',
  emptyFeedTitle: 'এখনো কোনো পোস্ট নেই',
  emptyFeedBody: 'ফিড সাজাতে আপনার প্রথম লেখা বা ছবির পোস্ট তৈরি করুন।',
  localDemoTag: 'ডেমো',
  friendsTitle: 'বন্ধুরা',
  searchPeople: 'নাম বা @ইউজারনেম দিয়ে খুঁজুন…',
  tabMyFriends: 'বন্ধু তালিকা',
  tabRequests: 'অনুরোধ',
  tabDiscover: 'খুঁজুন',
  addFriend: 'যোগ করুন',
  requested: 'পাঠানো হয়েছে',
  accept: 'গ্রহণ করুন',
  decline: 'বাতিল',
  cancelRequest: 'প্রত্যাহার',
  message: 'মেসেজ',
  removeFriend: 'বাদ দিন',
  friendsCount: 'জন বন্ধু',
  noFriendsYet: 'এখনো কোনো বন্ধু নেই। নতুন বন্ধু খুঁজে দেখুন!',
  noRequestsYet: 'এই মুহূর্তে কোনো নতুন বন্ধুত্বের অনুরোধ নেই।',
  noSearchResults: 'আপনার খোঁজের সাথে মিল পাওয়া যায়নি।',
  friendRequestSent: 'বন্ধুত্বের অনুরোধ পাঠানো হয়েছে (ডেমো)',
  friendAdded: 'আপনারা এখন বন্ধু (ডেমো)',
  chatTitle: 'মেসেজসমূহ',
  startConversation: 'কোনো বন্ধুর সাথে ডেমো চ্যাট শুরু করুন',
  typeMessage: 'লোকাল ডেমো মেসেজ লিখুন…',
  noChatsYet: 'চ্যাট শুরু করতে বন্ধুত্বের অনুরোধ গ্রহণ করুন বা কোনো বন্ধুকে নির্বাচন করুন।',
  onlineDemo: 'ডেমো প্রোফাইল',
  localOnlyLabel: 'শুধু লোকাল',
  sentLocally: 'লোকালি সেভ হয়েছে',
  notificationsTitle: 'নোটিফিকেশন',
  markAllRead: 'সব পড়া হয়েছে',
  noNotifications: 'কোনো নতুন নোটিফিকেশন নেই।',
  unreadCount: 'টি অপঠিত',
  profileTitle: 'প্রোফাইল',
  editProfile: 'প্রোফাইল সম্পাদনা',
  saveChanges: 'সংরক্ষণ করুন',
  cancel: 'বাতিল',
  changeAvatar: 'ছবি',
  locationLabel: 'অবস্থান',
  joinedLabel: 'যোগদান',
  postsLabel: 'পোস্ট',
  friendsLabel: 'বন্ধু',
  myPosts: 'আপনার পোস্টসমূহ',
  noOwnPosts: 'আপনি এখনো কোনো পোস্ট করেননি। ফিড থেকে প্রথম পোস্ট করুন!',
  profileUpdated: 'প্রোফাইল লোকালি আপডেট হয়েছে',
  settingsTitle: 'সেটিংস',
  appearanceSection: 'থিম ও ভাষা',
  darkMode: 'ডার্ক মোড',
  darkModeDesc: 'রাতে আরামে পড়ার জন্য গভীর নীল ডার্ক থিম',
  languageLabel: 'অ্যাপের ভাষা',
  languageDesc: 'ইংরেজি ও বাংলার মধ্যে সাথে সাথে পরিবর্তন করুন',
  installTitle: 'হোম স্ক্রিনে ইনস্টল করুন',
  installDesc: 'আসল অ্যাপের মতো আপনার Samsung হোম স্ক্রিনে FRIENDSHIP যুক্ত করুন।',
  installButton: 'ইনস্টল করুন',
  installManualHint: 'Chrome-এ ⋮ মেনু → "Install app" বা "Add to Home screen" চাপুন।',
  installedBadge: 'ইনস্টলড',
  prototypeSection: 'প্রোটোটাইপ ও ব্যাকএন্ড প্রস্তুতি',
  prototypeModeTitle: 'লোকাল ডেমো ডেটা চালু আছে',
  prototypeModeDesc:
    'নিরাপদ পরীক্ষার জন্য সব পোস্ট, অনুরোধ ও মেসেজ শুধু এই ব্রাউজারে থাকে। কোনো আসল অনলাইন মেসেজ পাঠানো হয় না।',
  firebaseReadyTitle: 'Firebase যুক্ত করার জন্য প্রস্তুত',
  firebaseReadyDesc:
    'রিপোজিটরি ইন্টারফেস ও src/services/firebaseAdapter.ts দিয়ে ভবিষ্যতে সহজে Firebase Auth ও Cloud Firestore যুক্ত করা যাবে।',
  resetDemoData: 'ডেমো ডেটা রিসেট করুন',
  resetDemoDesc: 'শুরুর নমুনা পোস্ট, বন্ধু ও মেসেজ ফিরিয়ে আনুন',
  demoResetDone: 'ডেমো ডেটা রিসেট হয়েছে',
  accountSection: 'অ্যাকাউন্ট',
  signOut: 'লগ আউট',
  signOutDesc: 'ওয়েলকাম স্ক্রিনে ফিরে যান',
  versionLabel: 'FRIENDSHIP ওয়েব PWA v1.0',
  back: 'ফিরে যান',
  close: 'বন্ধ করুন',
  justNow: 'এইমাত্র',
  liveBadge: 'লাইভ',
  liveAuthNote: 'Firebase Authentication-এর সাথে যুক্ত (প্রজেক্ট: friendships-22285)।',
  liveChatSubtitle: 'প্রাইভেট চ্যাট • Cloud Firestore',
  liveModeTitle: 'লাইভ Firebase মোড চালু আছে',
  liveModeDesc:
    'Firebase Auth দিয়ে লগ ইন করা আছে এবং Cloud Firestore-এ আসল ডেটা সিঙ্ক হচ্ছে (Spark ফ্রি প্ল্যান)।',
  liveSyncSubtitle: 'ক্লাউড সিঙ্কড',
  livePhotoDisabledNote:
    'ফ্রি Spark প্ল্যানে ক্লাউড ছবি আপলোড বন্ধ আছে (Storage বা Base64 ব্যবহার করা হয় না)।',
  signingIn: 'লগ ইন হচ্ছে…',
  creatingAccount: 'অ্যাকাউন্ট তৈরি হচ্ছে…',
  loadingData: 'Firestore-এর সাথে সিঙ্ক হচ্ছে…',
  switchToDemoNote: 'যেকোনো সময় লোকাল ডেমো মোড ব্যবহার করা যাবে।',
  firestoreError: 'Firestore-এ সিঙ্ক করা যায়নি। রুলস বা ইন্টারনেট সংযোগ পরীক্ষা করুন।',
  sentCloud: 'পাঠানো হয়েছে',
  emptyLiveFeedBody: 'এখনো কোনো পোস্ট নেই। আপনার বন্ধুদের জন্য প্রথম পোস্টটি লিখুন!',
};

export function stringsFor(language: AppLanguage): FriendshipStrings {
  return language === 'bn' ? bn : en;
}
