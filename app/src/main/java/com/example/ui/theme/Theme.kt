package com.example.ui.theme

import android.app.Activity
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.SideEffect
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.unit.dp
import androidx.core.view.WindowCompat

private val FriendshipLightColorScheme = lightColorScheme(
  primary = BluePrimary,
  onPrimary = BlueOnPrimary,
  primaryContainer = BluePrimaryContainer,
  onPrimaryContainer = BlueOnPrimaryContainer,
  secondary = SkySecondary,
  onSecondary = SkyOnSecondary,
  secondaryContainer = SkySecondaryContainer,
  onSecondaryContainer = SkyOnSecondaryContainer,
  tertiary = CoralTertiary,
  onTertiary = CoralOnTertiary,
  tertiaryContainer = CoralTertiaryContainer,
  onTertiaryContainer = CoralOnTertiaryContainer,
  background = LightBackground,
  onBackground = LightOnBackground,
  surface = LightSurface,
  onSurface = LightOnSurface,
  surfaceVariant = LightSurfaceVariant,
  onSurfaceVariant = LightOnSurfaceVariant,
  surfaceContainerLow = LightSurfaceContainerLow,
  surfaceContainer = LightSurfaceContainer,
  surfaceContainerHigh = LightSurfaceContainerHigh,
  outline = LightOutline,
  outlineVariant = LightOutlineVariant,
  error = ErrorRed,
)

private val FriendshipDarkColorScheme = darkColorScheme(
  primary = DarkBluePrimary,
  onPrimary = DarkBlueOnPrimary,
  primaryContainer = DarkBluePrimaryContainer,
  onPrimaryContainer = DarkBlueOnPrimaryContainer,
  secondary = DarkSkySecondary,
  onSecondary = DarkSkyOnSecondary,
  secondaryContainer = DarkSkySecondaryContainer,
  onSecondaryContainer = DarkSkyOnSecondaryContainer,
  tertiary = DarkCoralTertiary,
  onTertiary = DarkCoralOnTertiary,
  tertiaryContainer = DarkCoralTertiaryContainer,
  onTertiaryContainer = DarkCoralOnTertiaryContainer,
  background = DarkBackground,
  onBackground = DarkOnBackground,
  surface = DarkSurface,
  onSurface = DarkOnSurface,
  surfaceVariant = DarkSurfaceVariant,
  onSurfaceVariant = DarkOnSurfaceVariant,
  surfaceContainerLow = DarkSurfaceContainerLow,
  surfaceContainer = DarkSurfaceContainer,
  surfaceContainerHigh = DarkSurfaceContainerHigh,
  outline = DarkOutline,
  outlineVariant = DarkOutlineVariant,
  error = DarkErrorRed,
)

val FriendshipShapes = Shapes(
  small = RoundedCornerShape(10.dp),
  medium = RoundedCornerShape(16.dp),
  large = RoundedCornerShape(22.dp),
  extraLarge = RoundedCornerShape(28.dp),
)

@Composable
fun FriendshipTheme(
  darkTheme: Boolean,
  isBengali: Boolean = false,
  content: @Composable () -> Unit,
) {
  val colorScheme = if (darkTheme) FriendshipDarkColorScheme else FriendshipLightColorScheme
  val view = LocalView.current
  if (!view.isInEditMode) {
    SideEffect {
      val window = (view.context as? Activity)?.window
      if (window != null) {
        WindowCompat.getInsetsController(window, view).apply {
          isAppearanceLightStatusBars = !darkTheme
          isAppearanceLightNavigationBars = !darkTheme
        }
      }
    }
  }

  MaterialTheme(
    colorScheme = colorScheme,
    typography = buildAppTypography(isBengali = isBengali),
    shapes = FriendshipShapes,
    content = content,
  )
}
