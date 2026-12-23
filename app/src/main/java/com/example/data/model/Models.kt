package com.example.data.model

import androidx.annotation.DrawableRes

data class UserProfile(
  val id: String,
  val name: String,
  val username: String,
  val email: String = "",
  val bioEn: String,
  val bioBn: String,
  val locationEn: String,
  val locationBn: String,
  val joinedEn: String,
  val joinedBn: String,
  val avatarColorIndex: Int,
  val avatarUri: String? = null,
  val isOnline: Boolean = false,
) {
  fun initials(): String {
    val parts = name.trim().split(Regex("\\s+")).filter { it.isNotEmpty() }
    return when {
      parts.isEmpty() -> "F"
      parts.size == 1 -> parts[0].take(2).uppercase()
      else -> "${parts[0].first()}${parts[1].first()}".uppercase()
    }
  }
}

data class PostComment(
  val id: String,
  val authorId: String,
  val authorName: String,
  val authorColorIndex: Int,
  val authorAvatarUri: String? = null,
  val text: String,
  val timeEn: String,
  val timeBn: String,
)

data class FeedPost(
  val id: String,
  val authorId: String,
  val authorName: String,
  val authorUsername: String,
  val authorColorIndex: Int,
  val authorAvatarUri: String? = null,
  val textEn: String,
  val textBn: String? = null,
  @DrawableRes val imageRes: Int? = null,
  val imageUri: String? = null,
  val likedByMe: Boolean = false,
  val likeCount: Int = 0,
  val comments: List<PostComment> = emptyList(),
  val timeEn: String,
  val timeBn: String,
)

enum class FriendRelationship {
  NONE,
  REQUEST_SENT,
  REQUEST_RECEIVED,
  FRIEND,
}

data class ChatMessage(
  val id: String,
  val peerUserId: String,
  val senderId: String,
  val text: String,
  val timeLabel: String,
  val isLocalOnly: Boolean = true,
)

enum class NotificationKind {
  LIKE,
  COMMENT,
  FRIEND_REQUEST,
  FRIEND_ACCEPTED,
  MESSAGE,
}

data class AppNotification(
  val id: String,
  val kind: NotificationKind,
  val actorId: String,
  val actorName: String,
  val actorColorIndex: Int,
  val textEn: String,
  val textBn: String,
  val timeEn: String,
  val timeBn: String,
  val isRead: Boolean = false,
  val relatedPostId: String? = null,
  val relatedUserId: String? = null,
)
