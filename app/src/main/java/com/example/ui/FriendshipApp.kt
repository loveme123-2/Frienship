package com.example.ui

import androidx.activity.compose.BackHandler
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.navigationBars
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.ChatBubbleOutline
import androidx.compose.material.icons.outlined.Group
import androidx.compose.material.icons.outlined.Home
import androidx.compose.material.icons.outlined.Notifications
import androidx.compose.material.icons.outlined.Person
import androidx.compose.material.icons.rounded.Add
import androidx.compose.material.icons.rounded.ChatBubble
import androidx.compose.material.icons.rounded.Group
import androidx.compose.material.icons.rounded.Home
import androidx.compose.material.icons.rounded.Notifications
import androidx.compose.material.icons.rounded.Person
import androidx.compose.material3.Badge
import androidx.compose.material3.BadgedBox
import androidx.compose.material3.FloatingActionButton
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.NavigationBarItemDefaults
import androidx.compose.material3.NavigationRail
import androidx.compose.material3.NavigationRailItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.example.i18n.AppLanguage
import com.example.i18n.stringsFor
import com.example.ui.screens.AuthFlowRoot
import com.example.ui.screens.ChatConversationScreen
import com.example.ui.screens.ChatListScreen
import com.example.ui.screens.CommentsSheet
import com.example.ui.screens.CreatePostSheet
import com.example.ui.screens.FeedScreen
import com.example.ui.screens.FriendsScreen
import com.example.ui.screens.NotificationsScreen
import com.example.ui.screens.ProfileScreen
import com.example.ui.screens.SettingsScreen

private data class NavItemSpec(
  val tab: MainTab,
  val label: String,
  val selectedIcon: ImageVector,
  val unselectedIcon: ImageVector,
  val badgeCount: Int = 0,
  val testTag: String,
)

@Composable
fun FriendshipApp(
  state: FriendshipUiState,
  viewModel: FriendshipViewModel,
) {
  val strings = stringsFor(state.language)
  val toggleLanguage = {
    val next = if (state.language == AppLanguage.EN) AppLanguage.BN else AppLanguage.EN
    viewModel.setLanguage(next)
  }

  if (!state.isAuthenticated || state.currentUser == null) {
    AuthFlowRoot(
      authScreen = state.authScreen,
      language = state.language,
      darkTheme = state.darkMode,
      strings = strings,
      onToggleLanguage = toggleLanguage,
      onNavigate = viewModel::navigateAuth,
      onLogin = viewModel::login,
      onSignUp = viewModel::signUp,
      onQuickDemo = viewModel::enterQuickDemo,
    )
    return
  }

  val currentUser = state.currentUser
  val snackbarHostState = remember { SnackbarHostState() }

  LaunchedEffect(state.snackbarMessage) {
    val msg = state.snackbarMessage
    if (msg != null) {
      snackbarHostState.showSnackbar(msg)
      viewModel.clearSnackbar()
    }
  }

  val navItems = listOf(
    NavItemSpec(
      tab = MainTab.FEED,
      label = strings.navFeed,
      selectedIcon = Icons.Rounded.Home,
      unselectedIcon = Icons.Outlined.Home,
      testTag = "nav_feed",
    ),
    NavItemSpec(
      tab = MainTab.FRIENDS,
      label = strings.navFriends,
      selectedIcon = Icons.Rounded.Group,
      unselectedIcon = Icons.Outlined.Group,
      badgeCount = state.pendingRequestsCount,
      testTag = "nav_friends",
    ),
    NavItemSpec(
      tab = MainTab.CHAT,
      label = strings.navChat,
      selectedIcon = Icons.Rounded.ChatBubble,
      unselectedIcon = Icons.Outlined.ChatBubbleOutline,
      testTag = "nav_chat",
    ),
    NavItemSpec(
      tab = MainTab.ALERTS,
      label = strings.navAlerts,
      selectedIcon = Icons.Rounded.Notifications,
      unselectedIcon = Icons.Outlined.Notifications,
      badgeCount = state.unreadNotificationsCount,
      testTag = "nav_alerts",
    ),
    NavItemSpec(
      tab = MainTab.PROFILE,
      label = strings.navProfile,
      selectedIcon = Icons.Rounded.Person,
      unselectedIcon = Icons.Outlined.Person,
      testTag = "nav_profile",
    ),
  )

  val activeChatPeer = state.activeChatUserId?.let { id -> state.users.find { it.id == id } }
  val hideBottomChrome = state.showSettings || activeChatPeer != null

  if (!hideBottomChrome && state.currentTab != MainTab.FEED) {
    BackHandler { viewModel.selectTab(MainTab.FEED) }
  }

  BoxWithConstraints(
    modifier = Modifier
      .fillMaxSize()
      .background(MaterialTheme.colorScheme.background),
  ) {
    val isExpanded = maxWidth >= 600.dp

    Scaffold(
      containerColor = MaterialTheme.colorScheme.background,
      contentWindowInsets = WindowInsets.safeDrawing,
      snackbarHost = { SnackbarHost(snackbarHostState) },
      floatingActionButton = {
        if (!hideBottomChrome && state.currentTab == MainTab.FEED) {
          FloatingActionButton(
            onClick = viewModel::openCreatePost,
            containerColor = MaterialTheme.colorScheme.primary,
            contentColor = MaterialTheme.colorScheme.onPrimary,
            modifier = Modifier.testTag("fab_create_post"),
          ) {
            Icon(
              imageVector = Icons.Rounded.Add,
              contentDescription = strings.createPost,
            )
          }
        }
      },
      bottomBar = {
        if (!isExpanded && !hideBottomChrome) {
          NavigationBar(
            containerColor = MaterialTheme.colorScheme.surface,
            tonalElevation = 4.dp,
            windowInsets = WindowInsets.navigationBars,
          ) {
            navItems.forEach { item ->
              val selected = state.currentTab == item.tab
              NavigationBarItem(
                selected = selected,
                onClick = { viewModel.selectTab(item.tab) },
                modifier = Modifier.testTag(item.testTag),
                icon = {
                  BadgedBox(
                    badge = {
                      if (item.badgeCount > 0) {
                        Badge(containerColor = MaterialTheme.colorScheme.tertiary) {
                          Text(item.badgeCount.toString())
                        }
                      }
                    }
                  ) {
                    Icon(
                      imageVector = if (selected) item.selectedIcon else item.unselectedIcon,
                      contentDescription = item.label,
                    )
                  }
                },
                label = {
                  Text(
                    text = item.label,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                  )
                },
                colors = NavigationBarItemDefaults.colors(
                  selectedIconColor = MaterialTheme.colorScheme.primary,
                  selectedTextColor = MaterialTheme.colorScheme.primary,
                  indicatorColor = MaterialTheme.colorScheme.primaryContainer,
                ),
              )
            }
          }
        }
      },
    ) { innerPadding ->
      Row(
        modifier = Modifier
          .fillMaxSize()
          .padding(innerPadding),
      ) {
        if (isExpanded && !hideBottomChrome) {
          NavigationRail(
            containerColor = MaterialTheme.colorScheme.surface,
            modifier = Modifier.fillMaxHeight(),
          ) {
            navItems.forEach { item ->
              val selected = state.currentTab == item.tab
              NavigationRailItem(
                selected = selected,
                onClick = { viewModel.selectTab(item.tab) },
                modifier = Modifier.testTag(item.testTag),
                icon = {
                  BadgedBox(
                    badge = {
                      if (item.badgeCount > 0) {
                        Badge(containerColor = MaterialTheme.colorScheme.tertiary) {
                          Text(item.badgeCount.toString())
                        }
                      }
                    }
                  ) {
                    Icon(
                      imageVector = if (selected) item.selectedIcon else item.unselectedIcon,
                      contentDescription = item.label,
                    )
                  }
                },
                label = { Text(item.label, maxLines = 1) },
              )
            }
          }
        }

        Box(
          modifier = Modifier.fillMaxSize(),
          contentAlignment = Alignment.TopCenter,
        ) {
          val contentMod = Modifier
            .fillMaxSize()
            .widthIn(max = 680.dp)

          when {
            state.showSettings -> SettingsScreen(
              darkMode = state.darkMode,
              language = state.language,
              strings = strings,
              onBack = viewModel::closeSettings,
              onToggleDarkMode = viewModel::toggleDarkMode,
              onSelectLanguage = viewModel::setLanguage,
              onResetDemoData = viewModel::resetDemoData,
              onSignOut = viewModel::signOut,
              modifier = contentMod,
            )

            activeChatPeer != null -> ChatConversationScreen(
              peer = activeChatPeer,
              currentUserId = currentUser.id,
              messages = state.messages.filter { it.peerUserId == activeChatPeer.id },
              darkTheme = state.darkMode,
              strings = strings,
              onBack = viewModel::closeChat,
              onSendMessage = { text -> viewModel.sendMessage(activeChatPeer.id, text) },
              modifier = contentMod,
            )

            else -> {
              AnimatedContent(
                targetState = state.currentTab,
                transitionSpec = { fadeIn() togetherWith fadeOut() },
                label = "main_tab",
                modifier = contentMod,
              ) { tab ->
                when (tab) {
                  MainTab.FEED -> FeedScreen(
                    currentUser = currentUser,
                    friends = state.friendUsers,
                    posts = state.posts,
                    language = state.language,
                    darkTheme = state.darkMode,
                    strings = strings,
                    onToggleLanguage = toggleLanguage,
                    onOpenSettings = viewModel::openSettings,
                    onOpenCreatePost = viewModel::openCreatePost,
                    onToggleLike = viewModel::toggleLike,
                    onOpenComments = viewModel::openComments,
                    onDeletePost = viewModel::deletePost,
                    onTapFriend = viewModel::openChat,
                  )
                  MainTab.FRIENDS -> FriendsScreen(
                    users = state.users,
                    relationships = state.relationships,
                    searchQuery = state.friendSearchQuery,
                    selectedTab = state.friendsTabIndex,
                    pendingCount = state.pendingRequestsCount,
                    language = state.language,
                    strings = strings,
                    onSearchChange = viewModel::updateFriendSearch,
                    onSelectTab = viewModel::selectFriendsTab,
                    onAddFriend = viewModel::sendFriendRequest,
                    onCancelRequest = viewModel::cancelFriendRequest,
                    onAcceptRequest = viewModel::acceptFriendRequest,
                    onDeclineRequest = viewModel::declineFriendRequest,
                    onRemoveFriend = viewModel::removeFriend,
                    onMessageFriend = viewModel::openChat,
                  )
                  MainTab.CHAT -> ChatListScreen(
                    friends = state.friendUsers,
                    messages = state.messages,
                    darkTheme = state.darkMode,
                    strings = strings,
                    onOpenChat = viewModel::openChat,
                  )
                  MainTab.ALERTS -> NotificationsScreen(
                    notifications = state.notifications,
                    language = state.language,
                    strings = strings,
                    onMarkAllRead = viewModel::markAllNotificationsRead,
                    onTapNotification = viewModel::handleNotificationTap,
                  )
                  MainTab.PROFILE -> ProfileScreen(
                    user = currentUser,
                    myPosts = state.posts.filter { it.authorId == currentUser.id },
                    friendCount = state.friendUsers.size,
                    language = state.language,
                    strings = strings,
                    onOpenSettings = viewModel::openSettings,
                    onUpdateProfile = viewModel::updateProfile,
                    onToggleLike = viewModel::toggleLike,
                    onOpenComments = viewModel::openComments,
                    onDeletePost = viewModel::deletePost,
                    onOpenCreatePost = viewModel::openCreatePost,
                  )
                }
              }
            }
          }
        }
      }
    }
  }

  if (state.showCreatePostSheet) {
    CreatePostSheet(
      currentUser = currentUser,
      strings = strings,
      onDismiss = viewModel::closeCreatePost,
      onPublish = viewModel::createPost,
    )
  }

  val commentPost = state.activeCommentPostId?.let { id -> state.posts.find { it.id == id } }
  if (commentPost != null) {
    CommentsSheet(
      post = commentPost,
      language = state.language,
      strings = strings,
      onDismiss = viewModel::closeComments,
      onSendComment = { text -> viewModel.addComment(commentPost.id, text) },
    )
  }
}
