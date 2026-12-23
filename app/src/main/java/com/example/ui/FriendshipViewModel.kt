package com.example.ui

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.example.data.model.AppNotification
import com.example.data.model.ChatMessage
import com.example.data.model.FeedPost
import com.example.data.model.FriendRelationship
import com.example.data.model.NotificationKind
import com.example.data.model.PostComment
import com.example.data.model.UserProfile
import com.example.data.repository.AuthRepository
import com.example.data.repository.DEMO_CURRENT_USER_ID
import com.example.data.repository.DemoAuthRepository
import com.example.data.repository.DemoSocialRepository
import com.example.data.repository.PreferencesRepository
import com.example.data.repository.SocialRepository
import com.example.i18n.AppLanguage
import com.example.i18n.stringsFor
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.UUID

enum class AuthScreen { WELCOME, LOGIN, SIGNUP }

enum class MainTab { FEED, FRIENDS, CHAT, ALERTS, PROFILE }

data class FriendshipUiState(
  val isAuthenticated: Boolean = false,
  val authScreen: AuthScreen = AuthScreen.WELCOME,
  val currentUser: UserProfile? = null,
  val currentTab: MainTab = MainTab.FEED,
  val showSettings: Boolean = false,
  val activeChatUserId: String? = null,
  val activeCommentPostId: String? = null,
  val showCreatePostSheet: Boolean = false,
  val darkMode: Boolean = false,
  val language: AppLanguage = AppLanguage.EN,
  val users: List<UserProfile> = emptyList(),
  val posts: List<FeedPost> = emptyList(),
  val relationships: Map<String, FriendRelationship> = emptyMap(),
  val messages: List<ChatMessage> = emptyList(),
  val notifications: List<AppNotification> = emptyList(),
  val friendSearchQuery: String = "",
  val friendsTabIndex: Int = 0, // 0 = Friends, 1 = Requests, 2 = Discover
  val snackbarMessage: String? = null,
) {
  val unreadNotificationsCount: Int
    get() = notifications.count { !it.isRead }

  val pendingRequestsCount: Int
    get() = relationships.count { it.value == FriendRelationship.REQUEST_RECEIVED }

  val friendUsers: List<UserProfile>
    get() = users.filter { relationships[it.id] == FriendRelationship.FRIEND }

  val receivedRequestUsers: List<UserProfile>
    get() = users.filter { relationships[it.id] == FriendRelationship.REQUEST_RECEIVED }

  val discoverUsers: List<UserProfile>
    get() = users.filter {
      val rel = relationships[it.id] ?: FriendRelationship.NONE
      rel == FriendRelationship.NONE || rel == FriendRelationship.REQUEST_SENT
    }
}

class FriendshipViewModel(application: Application) : AndroidViewModel(application) {
  private val authRepository: AuthRepository = DemoAuthRepository()
  private val socialRepository: SocialRepository = DemoSocialRepository()
  private val preferencesRepository = PreferencesRepository(application.applicationContext)

  private val _uiState = MutableStateFlow(
    FriendshipUiState(
      users = socialRepository.initialUsers(),
      posts = socialRepository.initialPosts(),
      relationships = socialRepository.initialRelationships(),
      messages = socialRepository.initialMessages(DEMO_CURRENT_USER_ID),
      notifications = socialRepository.initialNotifications(),
    )
  )
  val uiState: StateFlow<FriendshipUiState> = _uiState.asStateFlow()

  init {
    viewModelScope.launch {
      preferencesRepository.darkModeFlow.collect { enabled ->
        _uiState.update { it.copy(darkMode = enabled) }
      }
    }
    viewModelScope.launch {
      preferencesRepository.languageFlow.collect { lang ->
        _uiState.update { it.copy(language = lang) }
      }
    }
  }

  private fun s() = stringsFor(_uiState.value.language)

  // Auth navigation & demo login/signup
  fun navigateAuth(screen: AuthScreen) {
    _uiState.update { it.copy(authScreen = screen) }
  }

  fun login(email: String, password: String) {
    val user = authRepository.signInDemo(email, password)
    _uiState.update {
      it.copy(
        isAuthenticated = true,
        currentUser = user,
        currentTab = MainTab.FEED,
        showSettings = false,
        activeChatUserId = null,
      )
    }
  }

  fun signUp(name: String, username: String, email: String, bio: String) {
    val user = authRepository.signUpDemo(name, username, email, bio)
    _uiState.update {
      it.copy(
        isAuthenticated = true,
        currentUser = user,
        currentTab = MainTab.FEED,
        showSettings = false,
        activeChatUserId = null,
      )
    }
  }

  fun enterQuickDemo() {
    val user = authRepository.signInQuickDemo()
    _uiState.update {
      it.copy(
        isAuthenticated = true,
        currentUser = user,
        currentTab = MainTab.FEED,
        showSettings = false,
        activeChatUserId = null,
      )
    }
  }

  fun signOut() {
    authRepository.signOut()
    _uiState.update {
      it.copy(
        isAuthenticated = false,
        authScreen = AuthScreen.WELCOME,
        currentUser = null,
        showSettings = false,
        activeChatUserId = null,
        activeCommentPostId = null,
        showCreatePostSheet = false,
      )
    }
  }

  // Main navigation
  fun selectTab(tab: MainTab) {
    _uiState.update {
      it.copy(
        currentTab = tab,
        showSettings = false,
        activeChatUserId = null,
      )
    }
  }

  fun openSettings() {
    _uiState.update { it.copy(showSettings = true) }
  }

  fun closeSettings() {
    _uiState.update { it.copy(showSettings = false) }
  }

  fun openChat(userId: String) {
    _uiState.update {
      it.copy(
        currentTab = MainTab.CHAT,
        showSettings = false,
        activeChatUserId = userId,
      )
    }
  }

  fun closeChat() {
    _uiState.update { it.copy(activeChatUserId = null) }
  }

  fun openCreatePost() {
    _uiState.update { it.copy(showCreatePostSheet = true) }
  }

  fun closeCreatePost() {
    _uiState.update { it.copy(showCreatePostSheet = false) }
  }

  fun openComments(postId: String) {
    _uiState.update { it.copy(activeCommentPostId = postId) }
  }

  fun closeComments() {
    _uiState.update { it.copy(activeCommentPostId = null) }
  }

  fun clearSnackbar() {
    _uiState.update { it.copy(snackbarMessage = null) }
  }

  // Feed actions
  fun createPost(text: String, imageUri: String?) {
    val me = _uiState.value.currentUser ?: return
    val clean = text.trim()
    if (clean.isEmpty() && imageUri == null) return
    val post = FeedPost(
      id = "p_${UUID.randomUUID().toString().take(8)}",
      authorId = me.id,
      authorName = me.name,
      authorUsername = me.username,
      authorColorIndex = me.avatarColorIndex,
      authorAvatarUri = me.avatarUri,
      textEn = clean,
      textBn = null,
      imageUri = imageUri,
      likedByMe = false,
      likeCount = 0,
      comments = emptyList(),
      timeEn = "Just now",
      timeBn = "এইমাত্র",
    )
    _uiState.update {
      it.copy(
        posts = listOf(post) + it.posts,
        showCreatePostSheet = false,
        currentTab = MainTab.FEED,
        snackbarMessage = s().postCreated,
      )
    }
  }

  fun toggleLike(postId: String) {
    _uiState.update { state ->
      val updated = state.posts.map { post ->
        if (post.id == postId) {
          val nowLiked = !post.likedByMe
          post.copy(
            likedByMe = nowLiked,
            likeCount = (post.likeCount + if (nowLiked) 1 else -1).coerceAtLeast(0),
          )
        } else {
          post
        }
      }
      state.copy(posts = updated)
    }
  }

  fun addComment(postId: String, text: String) {
    val me = _uiState.value.currentUser ?: return
    val clean = text.trim()
    if (clean.isEmpty()) return
    val comment = PostComment(
      id = "c_${UUID.randomUUID().toString().take(8)}",
      authorId = me.id,
      authorName = me.name,
      authorColorIndex = me.avatarColorIndex,
      authorAvatarUri = me.avatarUri,
      text = clean,
      timeEn = "Just now",
      timeBn = "এইমাত্র",
    )
    _uiState.update { state ->
      state.copy(
        posts = state.posts.map { post ->
          if (post.id == postId) post.copy(comments = post.comments + comment) else post
        }
      )
    }
  }

  fun deletePost(postId: String) {
    _uiState.update { state ->
      state.copy(posts = state.posts.filterNot { it.id == postId })
    }
  }

  // Friends actions
  fun updateFriendSearch(query: String) {
    _uiState.update { it.copy(friendSearchQuery = query) }
  }

  fun selectFriendsTab(index: Int) {
    _uiState.update { it.copy(friendsTabIndex = index) }
  }

  fun sendFriendRequest(userId: String) {
    _uiState.update { state ->
      state.copy(
        relationships = state.relationships + (userId to FriendRelationship.REQUEST_SENT),
        snackbarMessage = s().friendRequestSent,
      )
    }
  }

  fun cancelFriendRequest(userId: String) {
    _uiState.update { state ->
      state.copy(relationships = state.relationships + (userId to FriendRelationship.NONE))
    }
  }

  fun acceptFriendRequest(userId: String) {
    val user = _uiState.value.users.find { it.id == userId }
    val newNotification = user?.let {
      AppNotification(
        id = "n_${UUID.randomUUID().toString().take(8)}",
        kind = NotificationKind.FRIEND_ACCEPTED,
        actorId = it.id,
        actorName = it.name,
        actorColorIndex = it.avatarColorIndex,
        textEn = "and you are now friends (demo).",
        textBn = "এবং আপনি এখন বন্ধু (ডেমো)।",
        timeEn = "Just now",
        timeBn = "এইমাত্র",
        isRead = false,
        relatedUserId = it.id,
      )
    }
    _uiState.update { state ->
      state.copy(
        relationships = state.relationships + (userId to FriendRelationship.FRIEND),
        notifications = if (newNotification != null) listOf(newNotification) + state.notifications else state.notifications,
        snackbarMessage = s().friendAdded,
      )
    }
  }

  fun declineFriendRequest(userId: String) {
    _uiState.update { state ->
      state.copy(relationships = state.relationships + (userId to FriendRelationship.NONE))
    }
  }

  fun removeFriend(userId: String) {
    _uiState.update { state ->
      state.copy(relationships = state.relationships + (userId to FriendRelationship.NONE))
    }
  }

  // Chat actions (local prototype only — explicitly labeled in UI)
  fun sendMessage(peerUserId: String, text: String) {
    val me = _uiState.value.currentUser ?: return
    val clean = text.trim()
    if (clean.isEmpty()) return
    val timeLabel = SimpleDateFormat("h:mm a", Locale.getDefault()).format(Date())
    val msg = ChatMessage(
      id = "m_${UUID.randomUUID().toString().take(8)}",
      peerUserId = peerUserId,
      senderId = me.id,
      text = clean,
      timeLabel = timeLabel,
      isLocalOnly = true,
    )
    _uiState.update { state ->
      state.copy(messages = state.messages + msg)
    }
  }

  // Notifications actions
  fun markNotificationRead(notificationId: String) {
    _uiState.update { state ->
      state.copy(
        notifications = state.notifications.map {
          if (it.id == notificationId) it.copy(isRead = true) else it
        }
      )
    }
  }

  fun markAllNotificationsRead() {
    _uiState.update { state ->
      state.copy(notifications = state.notifications.map { it.copy(isRead = true) })
    }
  }

  fun handleNotificationTap(notification: AppNotification) {
    markNotificationRead(notification.id)
    when (notification.kind) {
      NotificationKind.FRIEND_REQUEST -> {
        _uiState.update {
          it.copy(currentTab = MainTab.FRIENDS, friendsTabIndex = 1)
        }
      }
      NotificationKind.FRIEND_ACCEPTED, NotificationKind.MESSAGE -> {
        notification.relatedUserId?.let { openChat(it) }
      }
      NotificationKind.LIKE, NotificationKind.COMMENT -> {
        _uiState.update {
          it.copy(
            currentTab = MainTab.FEED,
            activeCommentPostId = notification.relatedPostId,
          )
        }
      }
    }
  }

  // Profile actions
  fun updateProfile(name: String, bio: String, location: String, avatarUri: String?) {
    val me = _uiState.value.currentUser ?: return
    val cleanName = name.trim().ifBlank { me.name }
    val cleanBio = bio.trim()
    val cleanLocation = location.trim().ifBlank { me.locationEn }
    val updatedUser = me.copy(
      name = cleanName,
      bioEn = cleanBio,
      bioBn = cleanBio,
      locationEn = cleanLocation,
      locationBn = cleanLocation,
      avatarUri = avatarUri ?: me.avatarUri,
    )
    _uiState.update { state ->
      state.copy(
        currentUser = updatedUser,
        posts = state.posts.map { post ->
          if (post.authorId == me.id) {
            post.copy(authorName = cleanName, authorAvatarUri = updatedUser.avatarUri)
          } else {
            post
          }
        },
        snackbarMessage = s().profileUpdated,
      )
    }
  }

  // Preferences
  fun toggleDarkMode(enabled: Boolean) {
    _uiState.update { it.copy(darkMode = enabled) }
    viewModelScope.launch { preferencesRepository.setDarkMode(enabled) }
  }

  fun setLanguage(language: AppLanguage) {
    _uiState.update { it.copy(language = language) }
    viewModelScope.launch { preferencesRepository.setLanguage(language) }
  }

  fun resetDemoData() {
    val meId = _uiState.value.currentUser?.id ?: DEMO_CURRENT_USER_ID
    _uiState.update {
      it.copy(
        users = socialRepository.initialUsers(),
        posts = socialRepository.initialPosts(),
        relationships = socialRepository.initialRelationships(),
        messages = socialRepository.initialMessages(meId),
        notifications = socialRepository.initialNotifications(),
        activeChatUserId = null,
        activeCommentPostId = null,
        snackbarMessage = s().demoResetDone,
      )
    }
  }
}
