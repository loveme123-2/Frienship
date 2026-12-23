package com.example.ui.screens

import androidx.compose.foundation.BorderStroke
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
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.ChatBubble
import androidx.compose.material.icons.rounded.Favorite
import androidx.compose.material.icons.rounded.Group
import androidx.compose.material.icons.rounded.MarkEmailRead
import androidx.compose.material.icons.rounded.NotificationsNone
import androidx.compose.material.icons.rounded.PersonAdd
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.dp
import com.example.data.model.AppNotification
import com.example.data.model.NotificationKind
import com.example.i18n.AppLanguage
import com.example.i18n.FriendshipStrings
import com.example.ui.components.EmptyStateView
import com.example.ui.components.FriendshipAvatar

@Composable
fun NotificationsScreen(
  notifications: List<AppNotification>,
  language: AppLanguage,
  strings: FriendshipStrings,
  onMarkAllRead: () -> Unit,
  onTapNotification: (AppNotification) -> Unit,
  modifier: Modifier = Modifier,
) {
  val unreadCount = notifications.count { !it.isRead }

  Column(modifier = modifier.fillMaxSize()) {
    Row(
      modifier = Modifier
        .fillMaxWidth()
        .padding(start = 16.dp, end = 8.dp, top = 12.dp, bottom = 8.dp),
      verticalAlignment = Alignment.CenterVertically,
      horizontalArrangement = Arrangement.SpaceBetween,
    ) {
      Column {
        Text(
          text = strings.notificationsTitle,
          style = MaterialTheme.typography.headlineMedium,
        )
        if (unreadCount > 0) {
          Text(
            text = "$unreadCount ${strings.unreadCount}",
            style = MaterialTheme.typography.labelMedium,
            color = MaterialTheme.colorScheme.primary,
          )
        }
      }
      if (unreadCount > 0) {
        TextButton(
          onClick = onMarkAllRead,
          modifier = Modifier
            .height(48.dp)
            .testTag("mark_all_read_button"),
        ) {
          Text(strings.markAllRead)
        }
      }
    }

    if (notifications.isEmpty()) {
      EmptyStateView(
        icon = Icons.Rounded.NotificationsNone,
        title = strings.notificationsTitle,
        body = strings.noNotifications,
      )
    } else {
      LazyColumn(
        contentPadding = PaddingValues(start = 16.dp, end = 16.dp, bottom = 96.dp, top = 4.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp),
      ) {
        items(notifications, key = { it.id }) { item ->
          NotificationCard(
            item = item,
            language = language,
            onClick = { onTapNotification(item) },
          )
        }
      }
    }
  }
}

@Composable
private fun NotificationCard(
  item: AppNotification,
  language: AppLanguage,
  onClick: () -> Unit,
) {
  val (icon, tint) = when (item.kind) {
    NotificationKind.LIKE -> Icons.Rounded.Favorite to MaterialTheme.colorScheme.tertiary
    NotificationKind.COMMENT -> Icons.Rounded.ChatBubble to MaterialTheme.colorScheme.primary
    NotificationKind.FRIEND_REQUEST -> Icons.Rounded.PersonAdd to MaterialTheme.colorScheme.secondary
    NotificationKind.FRIEND_ACCEPTED -> Icons.Rounded.Group to MaterialTheme.colorScheme.primary
    NotificationKind.MESSAGE -> Icons.Rounded.MarkEmailRead to MaterialTheme.colorScheme.secondary
  }

  val messageText = if (language == AppLanguage.BN) item.textBn else item.textEn
  val timeText = if (language == AppLanguage.BN) item.timeBn else item.timeEn

  Surface(
    shape = RoundedCornerShape(18.dp),
    color = if (item.isRead) {
      MaterialTheme.colorScheme.surface
    } else {
      MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.48f)
    },
    border = BorderStroke(
      1.dp,
      if (item.isRead) MaterialTheme.colorScheme.outlineVariant else MaterialTheme.colorScheme.primary.copy(alpha = 0.25f),
    ),
    modifier = Modifier
      .fillMaxWidth()
      .clip(RoundedCornerShape(18.dp))
      .clickable(onClick = onClick)
      .testTag("notification_${item.id}"),
  ) {
    Row(
      modifier = Modifier.padding(14.dp),
      verticalAlignment = Alignment.CenterVertically,
    ) {
      Box(modifier = Modifier.size(48.dp)) {
        FriendshipAvatar(
          name = item.actorName,
          colorIndex = item.actorColorIndex,
          size = 44.dp,
        )
        Box(
          modifier = Modifier
            .align(Alignment.BottomEnd)
            .size(20.dp)
            .clip(CircleShape)
            .background(MaterialTheme.colorScheme.surface)
            .padding(2.dp)
            .clip(CircleShape)
            .background(tint),
          contentAlignment = Alignment.Center,
        ) {
          Icon(
            imageVector = icon,
            contentDescription = null,
            tint = MaterialTheme.colorScheme.onPrimary,
            modifier = Modifier.size(11.dp),
          )
        }
      }

      Spacer(modifier = Modifier.width(12.dp))

      Column(modifier = Modifier.weight(1f)) {
        Text(
          text = buildAnnotatedString {
            withStyle(SpanStyle(fontWeight = FontWeight.SemiBold)) {
              append(item.actorName)
            }
            append(" ")
            append(messageText)
          },
          style = MaterialTheme.typography.bodyMedium,
          color = MaterialTheme.colorScheme.onSurface,
        )
        Spacer(modifier = Modifier.height(3.dp))
        Text(
          text = timeText,
          style = MaterialTheme.typography.labelSmall,
          color = MaterialTheme.colorScheme.onSurfaceVariant,
        )
      }

      if (!item.isRead) {
        Spacer(modifier = Modifier.width(8.dp))
        Box(
          modifier = Modifier
            .size(9.dp)
            .clip(CircleShape)
            .background(MaterialTheme.colorScheme.primary),
        )
      }
    }
  }
}
