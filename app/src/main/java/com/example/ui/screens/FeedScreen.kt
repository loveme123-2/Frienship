package com.example.ui.screens

import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.Send
import androidx.compose.material.icons.outlined.ChatBubbleOutline
import androidx.compose.material.icons.outlined.FavoriteBorder
import androidx.compose.material.icons.rounded.AddPhotoAlternate
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.DeleteOutline
import androidx.compose.material.icons.rounded.DynamicFeed
import androidx.compose.material.icons.rounded.Favorite
import androidx.compose.material.icons.rounded.Settings
import androidx.compose.material3.Button
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.scale
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import coil.compose.AsyncImage
import com.example.data.model.FeedPost
import com.example.data.model.UserProfile
import com.example.i18n.AppLanguage
import com.example.i18n.FriendshipStrings
import com.example.ui.components.DemoNoticeBanner
import com.example.ui.components.EmptyStateView
import com.example.ui.components.FriendshipAvatar
import com.example.ui.components.FriendshipBrandMark
import com.example.ui.components.LanguageTogglePill

@Composable
fun FeedScreen(
  currentUser: UserProfile,
  friends: List<UserProfile>,
  posts: List<FeedPost>,
  language: AppLanguage,
  darkTheme: Boolean,
  strings: FriendshipStrings,
  onToggleLanguage: () -> Unit,
  onOpenSettings: () -> Unit,
  onOpenCreatePost: () -> Unit,
  onToggleLike: (String) -> Unit,
  onOpenComments: (String) -> Unit,
  onDeletePost: (String) -> Unit,
  onTapFriend: (String) -> Unit,
  modifier: Modifier = Modifier,
) {
  LazyColumn(
    modifier = modifier.fillMaxSize(),
    contentPadding = PaddingValues(bottom = 96.dp),
    verticalArrangement = Arrangement.spacedBy(12.dp),
  ) {
    // Top Header
    item {
      Row(
        modifier = Modifier
          .fillMaxWidth()
          .padding(start = 16.dp, end = 8.dp, top = 12.dp, bottom = 4.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween,
      ) {
        Row(
          verticalAlignment = Alignment.CenterVertically,
          horizontalArrangement = Arrangement.spacedBy(10.dp),
        ) {
          FriendshipBrandMark(size = 38.dp)
          Column {
            Text(
              text = strings.appName,
              style = MaterialTheme.typography.titleLarge,
              color = MaterialTheme.colorScheme.primary,
            )
            Text(
              text = strings.localDemoTag,
              style = MaterialTheme.typography.labelSmall,
              color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
          }
        }
        Row(verticalAlignment = Alignment.CenterVertically) {
          LanguageTogglePill(currentLanguage = language, onToggle = onToggleLanguage)
          IconButton(
            onClick = onOpenSettings,
            modifier = Modifier.testTag("feed_settings_button"),
          ) {
            Icon(
              imageVector = Icons.Rounded.Settings,
              contentDescription = strings.settingsTitle,
              tint = MaterialTheme.colorScheme.onSurfaceVariant,
            )
          }
        }
      }
    }

    // Demo notice
    item {
      DemoNoticeBanner(
        text = strings.demoBannerShort,
        isDarkTheme = darkTheme,
        modifier = Modifier.padding(horizontal = 16.dp),
      )
    }

    // Active friends strip
    if (friends.isNotEmpty()) {
      item {
        Column(modifier = Modifier.padding(top = 4.dp)) {
          Text(
            text = strings.activeFriends,
            style = MaterialTheme.typography.titleSmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
            modifier = Modifier.padding(horizontal = 16.dp, vertical = 4.dp),
          )
          LazyRow(
            contentPadding = PaddingValues(horizontal = 16.dp),
            horizontalArrangement = Arrangement.spacedBy(14.dp),
          ) {
            items(friends, key = { it.id }) { friend ->
              Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                modifier = Modifier
                  .width(64.dp)
                  .clip(RoundedCornerShape(14.dp))
                  .clickable { onTapFriend(friend.id) }
                  .padding(vertical = 4.dp),
              ) {
                FriendshipAvatar(
                  name = friend.name,
                  colorIndex = friend.avatarColorIndex,
                  avatarUri = friend.avatarUri,
                  size = 54.dp,
                  showOnlineDot = true,
                  isOnline = friend.isOnline,
                  showRing = true,
                )
                Spacer(modifier = Modifier.height(6.dp))
                Text(
                  text = friend.name.substringBefore(" "),
                  style = MaterialTheme.typography.labelSmall,
                  color = MaterialTheme.colorScheme.onSurface,
                  maxLines = 1,
                  overflow = TextOverflow.Ellipsis,
                )
              }
            }
          }
        }
      }
    }

    // Composer card
    item {
      Surface(
        shape = RoundedCornerShape(20.dp),
        color = MaterialTheme.colorScheme.surface,
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
        modifier = Modifier
          .fillMaxWidth()
          .padding(horizontal = 16.dp)
          .clip(RoundedCornerShape(20.dp))
          .clickable(onClick = onOpenCreatePost)
          .testTag("feed_composer_card"),
      ) {
        Row(
          modifier = Modifier.padding(14.dp),
          verticalAlignment = Alignment.CenterVertically,
          horizontalArrangement = Arrangement.spacedBy(12.dp),
        ) {
          FriendshipAvatar(
            name = currentUser.name,
            colorIndex = currentUser.avatarColorIndex,
            avatarUri = currentUser.avatarUri,
            size = 42.dp,
          )
          Box(
            modifier = Modifier
              .weight(1f)
              .clip(CircleShape)
              .background(MaterialTheme.colorScheme.surfaceContainerLow)
              .padding(horizontal = 14.dp, vertical = 12.dp),
          ) {
            Text(
              text = strings.sharePrompt,
              style = MaterialTheme.typography.bodyMedium,
              color = MaterialTheme.colorScheme.onSurfaceVariant,
              maxLines = 1,
              overflow = TextOverflow.Ellipsis,
            )
          }
          Icon(
            imageVector = Icons.Rounded.AddPhotoAlternate,
            contentDescription = strings.addPhoto,
            tint = MaterialTheme.colorScheme.primary,
            modifier = Modifier.size(24.dp),
          )
        }
      }
    }

    if (posts.isEmpty()) {
      item {
        EmptyStateView(
          icon = Icons.Rounded.DynamicFeed,
          title = strings.emptyFeedTitle,
          body = strings.emptyFeedBody,
          action = {
            Button(onClick = onOpenCreatePost) { Text(strings.createPost) }
          },
        )
      }
    } else {
      items(posts, key = { it.id }) { post ->
        PostCard(
          post = post,
          isMine = post.authorId == currentUser.id,
          language = language,
          strings = strings,
          onToggleLike = { onToggleLike(post.id) },
          onOpenComments = { onOpenComments(post.id) },
          onDelete = { onDeletePost(post.id) },
          modifier = Modifier.padding(horizontal = 16.dp),
        )
      }
    }
  }
}

@Composable
fun PostCard(
  post: FeedPost,
  isMine: Boolean,
  language: AppLanguage,
  strings: FriendshipStrings,
  onToggleLike: () -> Unit,
  onOpenComments: () -> Unit,
  onDelete: () -> Unit,
  modifier: Modifier = Modifier,
) {
  val likeScale by animateFloatAsState(
    targetValue = if (post.likedByMe) 1.18f else 1f,
    animationSpec = spring(
      dampingRatio = Spring.DampingRatioMediumBouncy,
      stiffness = Spring.StiffnessMedium,
    ),
    label = "like_scale",
  )

  val bodyText = if (language == AppLanguage.BN && !post.textBn.isNullOrBlank()) post.textBn else post.textEn
  val timeText = if (language == AppLanguage.BN) post.timeBn else post.timeEn

  Surface(
    shape = RoundedCornerShape(22.dp),
    color = MaterialTheme.colorScheme.surface,
    tonalElevation = 1.dp,
    border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
    modifier = modifier.fillMaxWidth(),
  ) {
    Column(modifier = Modifier.padding(14.dp)) {
      // Author row
      Row(
        modifier = Modifier.fillMaxWidth(),
        verticalAlignment = Alignment.CenterVertically,
      ) {
        FriendshipAvatar(
          name = post.authorName,
          colorIndex = post.authorColorIndex,
          avatarUri = post.authorAvatarUri,
          size = 42.dp,
        )
        Spacer(modifier = Modifier.width(10.dp))
        Column(modifier = Modifier.weight(1f)) {
          Text(
            text = post.authorName,
            style = MaterialTheme.typography.titleSmall,
            color = MaterialTheme.colorScheme.onSurface,
          )
          Text(
            text = "@${post.authorUsername} • $timeText",
            style = MaterialTheme.typography.bodySmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
          )
        }
        if (isMine) {
          IconButton(
            onClick = onDelete,
            modifier = Modifier.testTag("delete_post_${post.id}"),
          ) {
            Icon(
              imageVector = Icons.Rounded.DeleteOutline,
              contentDescription = strings.deletePost,
              tint = MaterialTheme.colorScheme.onSurfaceVariant,
            )
          }
        }
      }

      if (bodyText.isNotBlank()) {
        Spacer(modifier = Modifier.height(10.dp))
        Text(
          text = bodyText,
          style = MaterialTheme.typography.bodyLarge,
          color = MaterialTheme.colorScheme.onSurface,
        )
      }

      // Photo attachment
      if (post.imageRes != null) {
        Spacer(modifier = Modifier.height(12.dp))
        Image(
          painter = painterResource(id = post.imageRes),
          contentDescription = post.authorName,
          contentScale = ContentScale.Crop,
          modifier = Modifier
            .fillMaxWidth()
            .height(220.dp)
            .clip(RoundedCornerShape(16.dp)),
        )
      } else if (!post.imageUri.isNullOrBlank()) {
        Spacer(modifier = Modifier.height(12.dp))
        AsyncImage(
          model = post.imageUri,
          contentDescription = post.authorName,
          contentScale = ContentScale.Crop,
          modifier = Modifier
            .fillMaxWidth()
            .height(220.dp)
            .clip(RoundedCornerShape(16.dp)),
        )
      }

      Spacer(modifier = Modifier.height(10.dp))
      HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant)
      Spacer(modifier = Modifier.height(4.dp))

      // Like & Comment buttons (each >= 48.dp touch target)
      Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.spacedBy(8.dp),
      ) {
        Surface(
          color = if (post.likedByMe) {
            MaterialTheme.colorScheme.tertiaryContainer.copy(alpha = 0.65f)
          } else {
            MaterialTheme.colorScheme.surface
          },
          shape = RoundedCornerShape(12.dp),
          modifier = Modifier
            .weight(1f)
            .height(48.dp)
            .clip(RoundedCornerShape(12.dp))
            .clickable(onClick = onToggleLike)
            .testTag("like_button_${post.id}"),
        ) {
          Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.Center,
          ) {
            Icon(
              imageVector = if (post.likedByMe) Icons.Rounded.Favorite else Icons.Outlined.FavoriteBorder,
              contentDescription = if (post.likedByMe) strings.liked else strings.like,
              tint = if (post.likedByMe) MaterialTheme.colorScheme.tertiary else MaterialTheme.colorScheme.onSurfaceVariant,
              modifier = Modifier
                .size(20.dp)
                .scale(likeScale),
            )
            Spacer(modifier = Modifier.width(6.dp))
            Text(
              text = "${post.likeCount} ${if (post.likedByMe) strings.liked else strings.like}",
              style = MaterialTheme.typography.labelLarge,
              color = if (post.likedByMe) MaterialTheme.colorScheme.tertiary else MaterialTheme.colorScheme.onSurfaceVariant,
            )
          }
        }

        Surface(
          color = MaterialTheme.colorScheme.surface,
          shape = RoundedCornerShape(12.dp),
          modifier = Modifier
            .weight(1f)
            .height(48.dp)
            .clip(RoundedCornerShape(12.dp))
            .clickable(onClick = onOpenComments)
            .testTag("comment_button_${post.id}"),
        ) {
          Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.Center,
          ) {
            Icon(
              imageVector = Icons.Outlined.ChatBubbleOutline,
              contentDescription = strings.comment,
              tint = MaterialTheme.colorScheme.onSurfaceVariant,
              modifier = Modifier.size(19.dp),
            )
            Spacer(modifier = Modifier.width(6.dp))
            Text(
              text = "${post.comments.size} ${strings.comment}",
              style = MaterialTheme.typography.labelLarge,
              color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
          }
        }
      }
    }
  }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun CreatePostSheet(
  currentUser: UserProfile,
  strings: FriendshipStrings,
  onDismiss: () -> Unit,
  onPublish: (String, String?) -> Unit,
) {
  val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
  var text by remember { mutableStateOf("") }
  var selectedImageUri by remember { mutableStateOf<Uri?>(null) }

  // Zero-permission Android Photo Picker
  val photoPickerLauncher = rememberLauncherForActivityResult(
    contract = ActivityResultContracts.PickVisualMedia(),
  ) { uri ->
    if (uri != null) selectedImageUri = uri
  }

  ModalBottomSheet(
    onDismissRequest = onDismiss,
    sheetState = sheetState,
    containerColor = MaterialTheme.colorScheme.surface,
  ) {
    Column(
      modifier = Modifier
        .fillMaxWidth()
        .imePadding()
        .padding(horizontal = 20.dp)
        .padding(bottom = 24.dp),
    ) {
      Row(
        modifier = Modifier.fillMaxWidth(),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween,
      ) {
        Text(text = strings.createPost, style = MaterialTheme.typography.titleLarge)
        Button(
          onClick = { onPublish(text, selectedImageUri?.toString()) },
          enabled = text.isNotBlank() || selectedImageUri != null,
          shape = CircleShape,
          modifier = Modifier.testTag("publish_post_button"),
        ) {
          Text(strings.publishPost)
        }
      }

      Spacer(modifier = Modifier.height(12.dp))
      Row(
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(10.dp),
      ) {
        FriendshipAvatar(
          name = currentUser.name,
          colorIndex = currentUser.avatarColorIndex,
          avatarUri = currentUser.avatarUri,
          size = 40.dp,
        )
        Column {
          Text(currentUser.name, style = MaterialTheme.typography.titleSmall)
          Text(
            strings.localDemoTag,
            style = MaterialTheme.typography.labelSmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
          )
        }
      }

      Spacer(modifier = Modifier.height(12.dp))

      OutlinedTextField(
        value = text,
        onValueChange = { text = it },
        placeholder = { Text(strings.postPlaceholder) },
        minLines = 3,
        maxLines = 6,
        shape = RoundedCornerShape(16.dp),
        modifier = Modifier
          .fillMaxWidth()
          .testTag("create_post_text_input"),
      )

      if (selectedImageUri != null) {
        Spacer(modifier = Modifier.height(12.dp))
        Box(modifier = Modifier.fillMaxWidth()) {
          AsyncImage(
            model = selectedImageUri,
            contentDescription = strings.addPhoto,
            contentScale = ContentScale.Crop,
            modifier = Modifier
              .fillMaxWidth()
              .height(180.dp)
              .clip(RoundedCornerShape(16.dp)),
          )
          IconButton(
            onClick = { selectedImageUri = null },
            modifier = Modifier
              .align(Alignment.TopEnd)
              .padding(8.dp)
              .background(MaterialTheme.colorScheme.surface.copy(alpha = 0.85f), CircleShape),
          ) {
            Icon(Icons.Rounded.Close, contentDescription = strings.removePhoto)
          }
        }
      }

      Spacer(modifier = Modifier.height(14.dp))

      OutlinedButton(
        onClick = {
          photoPickerLauncher.launch(
            PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly)
          )
        },
        shape = RoundedCornerShape(14.dp),
        modifier = Modifier
          .fillMaxWidth()
          .height(48.dp)
          .testTag("pick_post_photo_button"),
      ) {
        Icon(Icons.Rounded.AddPhotoAlternate, contentDescription = null, modifier = Modifier.size(20.dp))
        Spacer(modifier = Modifier.width(8.dp))
        Text(if (selectedImageUri == null) strings.addPhoto else strings.changePhoto)
      }
    }
  }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun CommentsSheet(
  post: FeedPost,
  language: AppLanguage,
  strings: FriendshipStrings,
  onDismiss: () -> Unit,
  onSendComment: (String) -> Unit,
) {
  val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
  var draft by remember { mutableStateOf("") }

  ModalBottomSheet(
    onDismissRequest = onDismiss,
    sheetState = sheetState,
    containerColor = MaterialTheme.colorScheme.surface,
  ) {
    Column(
      modifier = Modifier
        .fillMaxWidth()
        .imePadding()
        .padding(horizontal = 20.dp)
        .padding(bottom = 20.dp),
    ) {
      Row(
        modifier = Modifier.fillMaxWidth(),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween,
      ) {
        Text(
          text = "${strings.comments} (${post.comments.size})",
          style = MaterialTheme.typography.titleLarge,
        )
        TextButton(onClick = onDismiss) { Text(strings.close) }
      }

      HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant)
      Spacer(modifier = Modifier.height(10.dp))

      if (post.comments.isEmpty()) {
        Text(
          text = strings.noCommentsYet,
          style = MaterialTheme.typography.bodyMedium,
          color = MaterialTheme.colorScheme.onSurfaceVariant,
          modifier = Modifier.padding(vertical = 24.dp),
        )
      } else {
        Column(
          verticalArrangement = Arrangement.spacedBy(12.dp),
          modifier = Modifier.padding(vertical = 6.dp),
        ) {
          post.comments.forEach { comment ->
            Row(
              horizontalArrangement = Arrangement.spacedBy(10.dp),
              verticalAlignment = Alignment.Top,
            ) {
              FriendshipAvatar(
                name = comment.authorName,
                colorIndex = comment.authorColorIndex,
                avatarUri = comment.authorAvatarUri,
                size = 34.dp,
              )
              Surface(
                color = MaterialTheme.colorScheme.surfaceContainerLow,
                shape = RoundedCornerShape(14.dp),
                modifier = Modifier.weight(1f),
              ) {
                Column(modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp)) {
                  Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                  ) {
                    Text(
                      text = comment.authorName,
                      style = MaterialTheme.typography.labelLarge,
                      fontWeight = FontWeight.SemiBold,
                    )
                    Text(
                      text = if (language == AppLanguage.BN) comment.timeBn else comment.timeEn,
                      style = MaterialTheme.typography.labelSmall,
                      color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                  }
                  Spacer(modifier = Modifier.height(2.dp))
                  Text(
                    text = comment.text,
                    style = MaterialTheme.typography.bodyMedium,
                  )
                }
              }
            }
          }
        }
      }

      Spacer(modifier = Modifier.height(12.dp))
      Row(
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(8.dp),
      ) {
        OutlinedTextField(
          value = draft,
          onValueChange = { draft = it },
          placeholder = { Text(strings.writeComment) },
          singleLine = true,
          shape = CircleShape,
          modifier = Modifier
            .weight(1f)
            .testTag("comment_input"),
        )
        IconButton(
          onClick = {
            if (draft.isNotBlank()) {
              onSendComment(draft)
              draft = ""
            }
          },
          modifier = Modifier
            .background(MaterialTheme.colorScheme.primary, CircleShape)
            .testTag("comment_send_button"),
        ) {
          Icon(
            imageVector = Icons.AutoMirrored.Rounded.Send,
            contentDescription = strings.send,
            tint = MaterialTheme.colorScheme.onPrimary,
          )
        }
      }
    }
  }
}
