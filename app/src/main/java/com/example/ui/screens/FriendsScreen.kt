package com.example.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.Arrangement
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
import androidx.compose.material.icons.rounded.ChatBubbleOutline
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.Group
import androidx.compose.material.icons.rounded.PersonAdd
import androidx.compose.material.icons.rounded.PersonRemove
import androidx.compose.material.icons.rounded.Search
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.example.data.model.FriendRelationship
import com.example.data.model.UserProfile
import com.example.i18n.AppLanguage
import com.example.i18n.FriendshipStrings
import com.example.ui.components.EmptyStateView
import com.example.ui.components.FriendshipAvatar

@Composable
fun FriendsScreen(
  users: List<UserProfile>,
  relationships: Map<String, FriendRelationship>,
  searchQuery: String,
  selectedTab: Int,
  pendingCount: Int,
  language: AppLanguage,
  strings: FriendshipStrings,
  onSearchChange: (String) -> Unit,
  onSelectTab: (Int) -> Unit,
  onAddFriend: (String) -> Unit,
  onCancelRequest: (String) -> Unit,
  onAcceptRequest: (String) -> Unit,
  onDeclineRequest: (String) -> Unit,
  onRemoveFriend: (String) -> Unit,
  onMessageFriend: (String) -> Unit,
  modifier: Modifier = Modifier,
) {
  val query = searchQuery.trim().lowercase()
  val matchesQuery: (UserProfile) -> Boolean = { user ->
    query.isEmpty() ||
      user.name.lowercase().contains(query) ||
      user.username.lowercase().contains(query)
  }

  val friendsCount = users.count { relationships[it.id] == FriendRelationship.FRIEND }

  val filteredList = if (query.isNotEmpty()) {
    users.filter(matchesQuery)
  } else {
    when (selectedTab) {
      0 -> users.filter { relationships[it.id] == FriendRelationship.FRIEND }
      1 -> users.filter { relationships[it.id] == FriendRelationship.REQUEST_RECEIVED }
      else -> users.filter {
        val rel = relationships[it.id] ?: FriendRelationship.NONE
        rel == FriendRelationship.NONE || rel == FriendRelationship.REQUEST_SENT
      }
    }
  }

  Column(modifier = modifier.fillMaxSize()) {
    Column(modifier = Modifier.padding(horizontal = 16.dp, vertical = 12.dp)) {
      Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically,
      ) {
        Text(
          text = strings.friendsTitle,
          style = MaterialTheme.typography.headlineMedium,
        )
        Surface(
          shape = CircleShape,
          color = MaterialTheme.colorScheme.primaryContainer,
        ) {
          Text(
            text = "$friendsCount ${strings.friendsCount}",
            style = MaterialTheme.typography.labelMedium,
            color = MaterialTheme.colorScheme.onPrimaryContainer,
            modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp),
          )
        }
      }

      Spacer(modifier = Modifier.height(12.dp))

      OutlinedTextField(
        value = searchQuery,
        onValueChange = onSearchChange,
        placeholder = { Text(strings.searchPeople) },
        leadingIcon = { Icon(Icons.Rounded.Search, contentDescription = null) },
        trailingIcon = {
          if (searchQuery.isNotEmpty()) {
            IconButton(onClick = { onSearchChange("") }) {
              Icon(Icons.Rounded.Close, contentDescription = strings.cancel)
            }
          }
        },
        singleLine = true,
        shape = CircleShape,
        modifier = Modifier
          .fillMaxWidth()
          .testTag("friends_search_input"),
      )

      if (query.isEmpty()) {
        Spacer(modifier = Modifier.height(10.dp))
        Row(
          modifier = Modifier.fillMaxWidth(),
          horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
          val tabs = listOf(
            strings.tabMyFriends,
            if (pendingCount > 0) "${strings.tabRequests} ($pendingCount)" else strings.tabRequests,
            strings.tabDiscover,
          )
          tabs.forEachIndexed { index, label ->
            FilterChip(
              selected = selectedTab == index,
              onClick = { onSelectTab(index) },
              label = { Text(label, maxLines = 1, overflow = TextOverflow.Ellipsis) },
              shape = CircleShape,
              colors = FilterChipDefaults.filterChipColors(
                selectedContainerColor = MaterialTheme.colorScheme.primary,
                selectedLabelColor = MaterialTheme.colorScheme.onPrimary,
              ),
              modifier = Modifier
                .weight(1f)
                .height(48.dp)
                .testTag("friends_tab_$index"),
            )
          }
        }
      }
    }

    if (filteredList.isEmpty()) {
      EmptyStateView(
        icon = if (query.isNotEmpty()) Icons.Rounded.Search else Icons.Rounded.Group,
        title = when {
          query.isNotEmpty() -> strings.noSearchResults
          selectedTab == 1 -> strings.noRequestsYet
          else -> strings.noFriendsYet
        },
        body = strings.localDemoTag,
      )
    } else {
      LazyColumn(
        contentPadding = PaddingValues(start = 16.dp, end = 16.dp, bottom = 96.dp, top = 4.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp),
      ) {
        items(filteredList, key = { it.id }) { user ->
          val rel = relationships[user.id] ?: FriendRelationship.NONE
          PersonCard(
            user = user,
            relationship = rel,
            language = language,
            strings = strings,
            onAdd = { onAddFriend(user.id) },
            onCancel = { onCancelRequest(user.id) },
            onAccept = { onAcceptRequest(user.id) },
            onDecline = { onDeclineRequest(user.id) },
            onRemove = { onRemoveFriend(user.id) },
            onMessage = { onMessageFriend(user.id) },
          )
        }
      }
    }
  }
}

@Composable
private fun PersonCard(
  user: UserProfile,
  relationship: FriendRelationship,
  language: AppLanguage,
  strings: FriendshipStrings,
  onAdd: () -> Unit,
  onCancel: () -> Unit,
  onAccept: () -> Unit,
  onDecline: () -> Unit,
  onRemove: () -> Unit,
  onMessage: () -> Unit,
) {
  Surface(
    shape = RoundedCornerShape(20.dp),
    color = MaterialTheme.colorScheme.surface,
    tonalElevation = 1.dp,
    border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
    modifier = Modifier.fillMaxWidth(),
  ) {
    Column(modifier = Modifier.padding(14.dp)) {
      Row(verticalAlignment = Alignment.CenterVertically) {
        FriendshipAvatar(
          name = user.name,
          colorIndex = user.avatarColorIndex,
          avatarUri = user.avatarUri,
          size = 50.dp,
          showOnlineDot = true,
          isOnline = user.isOnline,
        )
        Spacer(modifier = Modifier.width(12.dp))
        Column(modifier = Modifier.weight(1f)) {
          Text(
            text = user.name,
            style = MaterialTheme.typography.titleMedium,
            fontWeight = FontWeight.SemiBold,
          )
          Text(
            text = "@${user.username} • ${if (language == AppLanguage.BN) user.locationBn else user.locationEn}",
            style = MaterialTheme.typography.bodySmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
          )
          Spacer(modifier = Modifier.height(2.dp))
          Text(
            text = if (language == AppLanguage.BN) user.bioBn else user.bioEn,
            style = MaterialTheme.typography.bodySmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
            maxLines = 2,
            overflow = TextOverflow.Ellipsis,
          )
        }
      }

      Spacer(modifier = Modifier.height(12.dp))

      when (relationship) {
        FriendRelationship.FRIEND -> {
          Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Button(
              onClick = onMessage,
              shape = RoundedCornerShape(12.dp),
              modifier = Modifier
                .weight(1f)
                .height(48.dp)
                .testTag("message_friend_${user.id}"),
            ) {
              Icon(Icons.Rounded.ChatBubbleOutline, contentDescription = null, modifier = Modifier.size(18.dp))
              Spacer(modifier = Modifier.width(6.dp))
              Text(strings.message)
            }
            OutlinedButton(
              onClick = onRemove,
              shape = RoundedCornerShape(12.dp),
              colors = ButtonDefaults.outlinedButtonColors(contentColor = MaterialTheme.colorScheme.onSurfaceVariant),
              modifier = Modifier
                .height(48.dp)
                .testTag("remove_friend_${user.id}"),
            ) {
              Icon(Icons.Rounded.PersonRemove, contentDescription = strings.removeFriend, modifier = Modifier.size(18.dp))
            }
          }
        }
        FriendRelationship.REQUEST_RECEIVED -> {
          Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Button(
              onClick = onAccept,
              shape = RoundedCornerShape(12.dp),
              modifier = Modifier
                .weight(1f)
                .height(48.dp)
                .testTag("accept_request_${user.id}"),
            ) {
              Text(strings.accept)
            }
            OutlinedButton(
              onClick = onDecline,
              shape = RoundedCornerShape(12.dp),
              modifier = Modifier
                .weight(1f)
                .height(48.dp)
                .testTag("decline_request_${user.id}"),
            ) {
              Text(strings.decline)
            }
          }
        }
        FriendRelationship.REQUEST_SENT -> {
          OutlinedButton(
            onClick = onCancel,
            shape = RoundedCornerShape(12.dp),
            modifier = Modifier
              .fillMaxWidth()
              .height(48.dp)
              .testTag("cancel_request_${user.id}"),
          ) {
            Text("${strings.requested} • ${strings.cancelRequest}")
          }
        }
        FriendRelationship.NONE -> {
          Button(
            onClick = onAdd,
            shape = RoundedCornerShape(12.dp),
            modifier = Modifier
              .fillMaxWidth()
              .height(48.dp)
              .testTag("add_friend_${user.id}"),
          ) {
            Icon(Icons.Rounded.PersonAdd, contentDescription = null, modifier = Modifier.size(18.dp))
            Spacer(modifier = Modifier.width(6.dp))
            Text(strings.addFriend)
          }
        }
      }
    }
  }
}
