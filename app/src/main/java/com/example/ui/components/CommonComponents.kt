package com.example.ui.components

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Forum
import androidx.compose.material.icons.rounded.Info
import androidx.compose.material.icons.rounded.Language
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.minimumInteractiveComponentSize
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil.compose.AsyncImage
import com.example.i18n.AppLanguage
import com.example.ui.theme.AvatarPalettes
import com.example.ui.theme.DemoAmber
import com.example.ui.theme.DemoAmberContainerDark
import com.example.ui.theme.DemoAmberContainerLight
import com.example.ui.theme.DemoAmberTextDark
import com.example.ui.theme.OnlineGreen

@Composable
fun FriendshipAvatar(
  name: String,
  colorIndex: Int,
  avatarUri: String? = null,
  size: Dp = 44.dp,
  showOnlineDot: Boolean = false,
  isOnline: Boolean = false,
  showRing: Boolean = false,
  modifier: Modifier = Modifier,
) {
  val palette = AvatarPalettes[kotlin.math.abs(colorIndex) % AvatarPalettes.size]
  val initials = name.trim()
    .split(Regex("\\s+"))
    .filter { it.isNotEmpty() }
    .let { parts ->
      when {
        parts.isEmpty() -> "F"
        parts.size == 1 -> parts[0].take(2).uppercase()
        else -> "${parts[0].first()}${parts[1].first()}".uppercase()
      }
    }

  Box(modifier = modifier.size(size), contentAlignment = Alignment.Center) {
    val ringMod = if (showRing) {
      Modifier
        .fillMaxSize()
        .border(
          width = 2.dp,
          brush = Brush.linearGradient(listOf(MaterialTheme.colorScheme.primary, MaterialTheme.colorScheme.secondary)),
          shape = CircleShape,
        )
        .padding(3.dp)
    } else {
      Modifier.fillMaxSize()
    }

    Box(
      modifier = ringMod
        .clip(CircleShape)
        .background(Brush.linearGradient(palette)),
      contentAlignment = Alignment.Center,
    ) {
      if (!avatarUri.isNullOrBlank()) {
        AsyncImage(
          model = avatarUri,
          contentDescription = name,
          contentScale = ContentScale.Crop,
          modifier = Modifier.fillMaxSize(),
        )
      } else {
        Text(
          text = initials,
          color = Color.White,
          fontWeight = FontWeight.Bold,
          fontSize = (size.value * 0.34f).sp,
        )
      }
    }

    if (showOnlineDot && isOnline) {
      Box(
        modifier = Modifier
          .align(Alignment.BottomEnd)
          .size((size.value * 0.28f).coerceAtLeast(10f).dp)
          .clip(CircleShape)
          .background(MaterialTheme.colorScheme.surface)
          .padding(2.dp)
          .clip(CircleShape)
          .background(OnlineGreen),
      )
    }
  }
}

@Composable
fun FriendshipBrandMark(
  size: Dp = 40.dp,
  modifier: Modifier = Modifier,
) {
  Box(
    modifier = modifier
      .size(size)
      .clip(RoundedCornerShape(size * 0.30f))
      .background(
        Brush.linearGradient(
          listOf(MaterialTheme.colorScheme.primary, MaterialTheme.colorScheme.secondary)
        )
      ),
    contentAlignment = Alignment.Center,
  ) {
    Icon(
      imageVector = Icons.Rounded.Forum,
      contentDescription = "FRIENDSHIP logo",
      tint = Color.White,
      modifier = Modifier.size(size * 0.56f),
    )
  }
}

@Composable
fun LanguageTogglePill(
  currentLanguage: AppLanguage,
  onToggle: () -> Unit,
  modifier: Modifier = Modifier,
) {
  Surface(
    shape = CircleShape,
    color = MaterialTheme.colorScheme.primaryContainer,
    border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
    modifier = modifier
      .minimumInteractiveComponentSize()
      .clip(CircleShape)
      .clickable(onClick = onToggle)
      .testTag("language_toggle_button"),
  ) {
    Row(
      modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp),
      verticalAlignment = Alignment.CenterVertically,
      horizontalArrangement = Arrangement.spacedBy(6.dp),
    ) {
      Icon(
        imageVector = Icons.Rounded.Language,
        contentDescription = "Switch language",
        tint = MaterialTheme.colorScheme.primary,
        modifier = Modifier.size(16.dp),
      )
      Text(
        text = if (currentLanguage == AppLanguage.EN) "বাংলা" else "EN",
        style = MaterialTheme.typography.labelLarge,
        color = MaterialTheme.colorScheme.onPrimaryContainer,
      )
    }
  }
}

@Composable
fun DemoNoticeBanner(
  text: String,
  isDarkTheme: Boolean,
  modifier: Modifier = Modifier,
) {
  val bg = if (isDarkTheme) DemoAmberContainerDark else DemoAmberContainerLight
  val fg = if (isDarkTheme) DemoAmberTextDark else DemoAmber
  Surface(
    color = bg,
    shape = RoundedCornerShape(14.dp),
    border = BorderStroke(1.dp, fg.copy(alpha = 0.25f)),
    modifier = modifier.fillMaxWidth(),
  ) {
    Row(
      modifier = Modifier.padding(horizontal = 12.dp, vertical = 9.dp),
      verticalAlignment = Alignment.CenterVertically,
      horizontalArrangement = Arrangement.spacedBy(8.dp),
    ) {
      Icon(
        imageVector = Icons.Rounded.Info,
        contentDescription = null,
        tint = fg,
        modifier = Modifier.size(17.dp),
      )
      Text(
        text = text,
        style = MaterialTheme.typography.labelMedium,
        color = fg,
      )
    }
  }
}

@Composable
fun EmptyStateView(
  icon: ImageVector,
  title: String,
  body: String,
  modifier: Modifier = Modifier,
  action: (@Composable () -> Unit)? = null,
) {
  Column(
    modifier = modifier
      .fillMaxWidth()
      .padding(horizontal = 28.dp, vertical = 36.dp),
    horizontalAlignment = Alignment.CenterHorizontally,
  ) {
    Box(
      modifier = Modifier
        .size(64.dp)
        .clip(CircleShape)
        .background(MaterialTheme.colorScheme.primaryContainer),
      contentAlignment = Alignment.Center,
    ) {
      Icon(
        imageVector = icon,
        contentDescription = null,
        tint = MaterialTheme.colorScheme.primary,
        modifier = Modifier.size(30.dp),
      )
    }
    Spacer(modifier = Modifier.height(14.dp))
    Text(
      text = title,
      style = MaterialTheme.typography.titleMedium,
      color = MaterialTheme.colorScheme.onSurface,
      textAlign = TextAlign.Center,
    )
    Spacer(modifier = Modifier.height(6.dp))
    Text(
      text = body,
      style = MaterialTheme.typography.bodyMedium,
      color = MaterialTheme.colorScheme.onSurfaceVariant,
      textAlign = TextAlign.Center,
    )
    if (action != null) {
      Spacer(modifier = Modifier.height(16.dp))
      action()
    }
  }
}
