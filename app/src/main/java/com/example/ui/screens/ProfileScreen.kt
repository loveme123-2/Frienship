package com.example.ui.screens

import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.CalendarToday
import androidx.compose.material.icons.rounded.CameraAlt
import androidx.compose.material.icons.rounded.DynamicFeed
import androidx.compose.material.icons.rounded.Edit
import androidx.compose.material.icons.rounded.LocationOn
import androidx.compose.material.icons.rounded.Settings
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.example.data.model.FeedPost
import com.example.data.model.UserProfile
import com.example.i18n.AppLanguage
import com.example.i18n.FriendshipStrings
import com.example.ui.components.EmptyStateView
import com.example.ui.components.FriendshipAvatar

@Composable
fun ProfileScreen(
  user: UserProfile,
  myPosts: List<FeedPost>,
  friendCount: Int,
  language: AppLanguage,
  strings: FriendshipStrings,
  onOpenSettings: () -> Unit,
  onUpdateProfile: (String, String, String, String?) -> Unit,
  onToggleLike: (String) -> Unit,
  onOpenComments: (String) -> Unit,
  onDeletePost: (String) -> Unit,
  onOpenCreatePost: () -> Unit,
  modifier: Modifier = Modifier,
) {
  var showEditDialog by remember { mutableStateOf(false) }

  val avatarPickerLauncher = rememberLauncherForActivityResult(
    contract = ActivityResultContracts.PickVisualMedia(),
  ) { uri: Uri? ->
    if (uri != null) {
      onUpdateProfile(
        user.name,
        if (language == AppLanguage.BN) user.bioBn else user.bioEn,
        if (language == AppLanguage.BN) user.locationBn else user.locationEn,
        uri.toString(),
      )
    }
  }

  LazyColumn(
    modifier = modifier.fillMaxSize(),
    contentPadding = PaddingValues(bottom = 96.dp),
    verticalArrangement = Arrangement.spacedBy(12.dp),
  ) {
    // Cover header + overlapping avatar
    item {
      Column(modifier = Modifier.fillMaxWidth()) {
        Box(
          modifier = Modifier
            .fillMaxWidth()
            .height(144.dp)
            .background(
              Brush.linearGradient(
                listOf(
                  MaterialTheme.colorScheme.primary,
                  MaterialTheme.colorScheme.secondary,
                )
              )
            ),
        ) {
          Row(
            modifier = Modifier
              .fillMaxWidth()
              .padding(horizontal = 12.dp, vertical = 10.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically,
          ) {
            Text(
              text = strings.profileTitle,
              style = MaterialTheme.typography.titleLarge,
              color = Color.White,
              modifier = Modifier.padding(start = 4.dp),
            )
            IconButton(
              onClick = onOpenSettings,
              modifier = Modifier
                .background(Color.White.copy(alpha = 0.2f), CircleShape)
                .testTag("profile_settings_button"),
            ) {
              Icon(
                imageVector = Icons.Rounded.Settings,
                contentDescription = strings.settingsTitle,
                tint = Color.White,
              )
            }
          }
        }

        // Overlapping avatar row
        Surface(
          color = MaterialTheme.colorScheme.surface,
          shape = RoundedCornerShape(bottomStart = 24.dp, bottomEnd = 24.dp),
          border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
          modifier = Modifier.fillMaxWidth(),
        ) {
          Column(
            modifier = Modifier
              .fillMaxWidth()
              .padding(horizontal = 16.dp)
              .padding(bottom = 18.dp),
          ) {
            Row(
              modifier = Modifier
                .fillMaxWidth()
                .offset(y = (-34).dp),
              verticalAlignment = Alignment.Bottom,
              horizontalArrangement = Arrangement.SpaceBetween,
            ) {
              Box {
                Box(
                  modifier = Modifier
                    .size(92.dp)
                    .clip(CircleShape)
                    .background(MaterialTheme.colorScheme.surface)
                    .padding(4.dp),
                ) {
                  FriendshipAvatar(
                    name = user.name,
                    colorIndex = user.avatarColorIndex,
                    avatarUri = user.avatarUri,
                    size = 84.dp,
                  )
                }
                IconButton(
                  onClick = {
                    avatarPickerLauncher.launch(
                      PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly)
                    )
                  },
                  modifier = Modifier
                    .align(Alignment.BottomEnd)
                    .background(MaterialTheme.colorScheme.primary, CircleShape)
                    .testTag("profile_avatar_picker"),
                ) {
                  Icon(
                    imageVector = Icons.Rounded.CameraAlt,
                    contentDescription = strings.changeAvatar,
                    tint = MaterialTheme.colorScheme.onPrimary,
                    modifier = Modifier.size(18.dp),
                  )
                }
              }

              OutlinedButton(
                onClick = { showEditDialog = true },
                shape = CircleShape,
                modifier = Modifier
                  .height(48.dp)
                  .offset(y = 24.dp)
                  .testTag("edit_profile_button"),
              ) {
                Icon(Icons.Rounded.Edit, contentDescription = null, modifier = Modifier.size(16.dp))
                Spacer(modifier = Modifier.width(6.dp))
                Text(strings.editProfile)
              }
            }

            Column(modifier = Modifier.offset(y = (-16).dp)) {
              Text(
                text = user.name,
                style = MaterialTheme.typography.headlineSmall,
                fontWeight = FontWeight.Bold,
              )
              Text(
                text = "@${user.username}",
                style = MaterialTheme.typography.bodyMedium,
                color = MaterialTheme.colorScheme.primary,
              )

              val bio = if (language == AppLanguage.BN) user.bioBn else user.bioEn
              if (bio.isNotBlank()) {
                Spacer(modifier = Modifier.height(8.dp))
                Text(
                  text = bio,
                  style = MaterialTheme.typography.bodyLarge,
                  color = MaterialTheme.colorScheme.onSurface,
                )
              }

              Spacer(modifier = Modifier.height(10.dp))
              Row(
                horizontalArrangement = Arrangement.spacedBy(16.dp),
                verticalAlignment = Alignment.CenterVertically,
              ) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                  Icon(
                    imageVector = Icons.Rounded.LocationOn,
                    contentDescription = strings.locationLabel,
                    tint = MaterialTheme.colorScheme.onSurfaceVariant,
                    modifier = Modifier.size(16.dp),
                  )
                  Text(
                    text = if (language == AppLanguage.BN) user.locationBn else user.locationEn,
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                  )
                }
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                  Icon(
                    imageVector = Icons.Rounded.CalendarToday,
                    contentDescription = strings.joinedLabel,
                    tint = MaterialTheme.colorScheme.onSurfaceVariant,
                    modifier = Modifier.size(14.dp),
                  )
                  Text(
                    text = if (language == AppLanguage.BN) user.joinedBn else user.joinedEn,
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                  )
                }
              }

              Spacer(modifier = Modifier.height(14.dp))
              Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                StatChip(
                  value = myPosts.size.toString(),
                  label = strings.postsLabel,
                  modifier = Modifier.weight(1f),
                )
                StatChip(
                  value = friendCount.toString(),
                  label = strings.friendsLabel,
                  modifier = Modifier.weight(1f),
                )
              }
            }
          }
        }
      }
    }

    item {
      Text(
        text = strings.myPosts,
        style = MaterialTheme.typography.titleMedium,
        fontWeight = FontWeight.Bold,
        modifier = Modifier.padding(horizontal = 16.dp, vertical = 4.dp),
      )
    }

    if (myPosts.isEmpty()) {
      item {
        EmptyStateView(
          icon = Icons.Rounded.DynamicFeed,
          title = strings.emptyFeedTitle,
          body = strings.noOwnPosts,
          action = {
            Button(onClick = onOpenCreatePost) { Text(strings.createPost) }
          },
        )
      }
    } else {
      items(myPosts, key = { it.id }) { post ->
        PostCard(
          post = post,
          isMine = true,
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

  if (showEditDialog) {
    EditProfileDialog(
      user = user,
      language = language,
      strings = strings,
      onDismiss = { showEditDialog = false },
      onSave = { name, bio, location ->
        onUpdateProfile(name, bio, location, null)
        showEditDialog = false
      },
    )
  }
}

@Composable
private fun StatChip(
  value: String,
  label: String,
  modifier: Modifier = Modifier,
) {
  Surface(
    color = MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.6f),
    shape = RoundedCornerShape(14.dp),
    modifier = modifier,
  ) {
    Column(
      modifier = Modifier.padding(vertical = 10.dp, horizontal = 12.dp),
      horizontalAlignment = Alignment.CenterHorizontally,
    ) {
      Text(
        text = value,
        style = MaterialTheme.typography.titleLarge,
        color = MaterialTheme.colorScheme.primary,
        fontWeight = FontWeight.Bold,
      )
      Text(
        text = label,
        style = MaterialTheme.typography.labelMedium,
        color = MaterialTheme.colorScheme.onPrimaryContainer,
      )
    }
  }
}

@Composable
private fun EditProfileDialog(
  user: UserProfile,
  language: AppLanguage,
  strings: FriendshipStrings,
  onDismiss: () -> Unit,
  onSave: (String, String, String) -> Unit,
) {
  var name by remember { mutableStateOf(user.name) }
  var bio by remember { mutableStateOf(if (language == AppLanguage.BN) user.bioBn else user.bioEn) }
  var location by remember { mutableStateOf(if (language == AppLanguage.BN) user.locationBn else user.locationEn) }

  AlertDialog(
    onDismissRequest = onDismiss,
    title = { Text(strings.editProfile) },
    text = {
      Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
        OutlinedTextField(
          value = name,
          onValueChange = { name = it },
          label = { Text(strings.fullName) },
          singleLine = true,
          modifier = Modifier
            .fillMaxWidth()
            .testTag("edit_name_input"),
        )
        OutlinedTextField(
          value = bio,
          onValueChange = { bio = it },
          label = { Text(strings.bioOptional) },
          maxLines = 4,
          modifier = Modifier
            .fillMaxWidth()
            .testTag("edit_bio_input"),
        )
        OutlinedTextField(
          value = location,
          onValueChange = { location = it },
          label = { Text(strings.locationLabel) },
          singleLine = true,
          modifier = Modifier.fillMaxWidth(),
        )
      }
    },
    confirmButton = {
      Button(
        onClick = { onSave(name, bio, location) },
        modifier = Modifier.testTag("save_profile_button"),
      ) {
        Text(strings.saveChanges)
      }
    },
    dismissButton = {
      TextButton(onClick = onDismiss) { Text(strings.cancel) }
    },
  )
}
