package com.example.ui.screens

import androidx.activity.compose.BackHandler
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.rounded.Email
import androidx.compose.material.icons.rounded.Lock
import androidx.compose.material.icons.rounded.Person
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material.icons.rounded.Visibility
import androidx.compose.material.icons.rounded.VisibilityOff
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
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
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import com.example.R
import com.example.i18n.AppLanguage
import com.example.i18n.FriendshipStrings
import com.example.ui.AuthScreen
import com.example.ui.components.DemoNoticeBanner
import com.example.ui.components.FriendshipBrandMark
import com.example.ui.components.LanguageTogglePill

@Composable
fun AuthFlowRoot(
  authScreen: AuthScreen,
  language: AppLanguage,
  darkTheme: Boolean,
  strings: FriendshipStrings,
  onToggleLanguage: () -> Unit,
  onNavigate: (AuthScreen) -> Unit,
  onLogin: (String, String) -> Unit,
  onSignUp: (String, String, String, String) -> Unit,
  onQuickDemo: () -> Unit,
) {
  Box(
    modifier = Modifier
      .fillMaxSize()
      .background(
        Brush.verticalGradient(
          colors = listOf(
            MaterialTheme.colorScheme.primaryContainer.copy(alpha = if (darkTheme) 0.35f else 0.72f),
            MaterialTheme.colorScheme.background,
            MaterialTheme.colorScheme.surface,
          )
        )
      )
      .windowInsetsPadding(WindowInsets.safeDrawing),
    contentAlignment = Alignment.TopCenter,
  ) {
    AnimatedContent(
      targetState = authScreen,
      transitionSpec = { fadeIn() togetherWith fadeOut() },
      label = "auth_screen",
      modifier = Modifier
        .fillMaxSize()
        .widthIn(max = 520.dp),
    ) { screen ->
      when (screen) {
        AuthScreen.WELCOME -> WelcomeScreen(
          language = language,
          darkTheme = darkTheme,
          strings = strings,
          onToggleLanguage = onToggleLanguage,
          onGetStarted = { onNavigate(AuthScreen.SIGNUP) },
          onGoToLogin = { onNavigate(AuthScreen.LOGIN) },
          onQuickDemo = onQuickDemo,
        )
        AuthScreen.LOGIN -> LoginScreen(
          language = language,
          darkTheme = darkTheme,
          strings = strings,
          onToggleLanguage = onToggleLanguage,
          onBack = { onNavigate(AuthScreen.WELCOME) },
          onGoToSignUp = { onNavigate(AuthScreen.SIGNUP) },
          onSubmit = onLogin,
          onQuickDemo = onQuickDemo,
        )
        AuthScreen.SIGNUP -> SignUpScreen(
          language = language,
          darkTheme = darkTheme,
          strings = strings,
          onToggleLanguage = onToggleLanguage,
          onBack = { onNavigate(AuthScreen.WELCOME) },
          onGoToLogin = { onNavigate(AuthScreen.LOGIN) },
          onSubmit = onSignUp,
        )
      }
    }
  }
}

@Composable
private fun WelcomeScreen(
  language: AppLanguage,
  darkTheme: Boolean,
  strings: FriendshipStrings,
  onToggleLanguage: () -> Unit,
  onGetStarted: () -> Unit,
  onGoToLogin: () -> Unit,
  onQuickDemo: () -> Unit,
) {
  Column(
    modifier = Modifier
      .fillMaxSize()
      .verticalScroll(rememberScrollState())
      .padding(horizontal = 24.dp, vertical = 16.dp),
    horizontalAlignment = Alignment.CenterHorizontally,
  ) {
    Row(
      modifier = Modifier.fillMaxWidth(),
      verticalAlignment = Alignment.CenterVertically,
      horizontalArrangement = Arrangement.SpaceBetween,
    ) {
      Row(
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(10.dp),
      ) {
        FriendshipBrandMark(size = 38.dp)
        Text(
          text = strings.appName,
          style = MaterialTheme.typography.titleLarge,
          color = MaterialTheme.colorScheme.primary,
        )
      }
      LanguageTogglePill(currentLanguage = language, onToggle = onToggleLanguage)
    }

    Spacer(modifier = Modifier.height(22.dp))

    Surface(
      shape = RoundedCornerShape(28.dp),
      shadowElevation = 6.dp,
      border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
      modifier = Modifier.fillMaxWidth(),
    ) {
      Image(
        painter = painterResource(id = R.drawable.img_welcome_hero),
        contentDescription = "Friends connecting on FRIENDSHIP",
        contentScale = ContentScale.Crop,
        modifier = Modifier
          .fillMaxWidth()
          .height(220.dp),
      )
    }

    Spacer(modifier = Modifier.height(28.dp))

    Surface(
      shape = RoundedCornerShape(50),
      color = MaterialTheme.colorScheme.primaryContainer,
    ) {
      Text(
        text = strings.demoBadge,
        style = MaterialTheme.typography.labelSmall,
        fontWeight = FontWeight.Bold,
        color = MaterialTheme.colorScheme.primary,
        modifier = Modifier.padding(horizontal = 12.dp, vertical = 5.dp),
      )
    }

    Spacer(modifier = Modifier.height(14.dp))

    Text(
      text = strings.tagline,
      style = MaterialTheme.typography.displaySmall,
      color = MaterialTheme.colorScheme.onBackground,
      textAlign = TextAlign.Center,
    )

    Spacer(modifier = Modifier.height(10.dp))

    Text(
      text = strings.welcomeSubtitle,
      style = MaterialTheme.typography.bodyLarge,
      color = MaterialTheme.colorScheme.onSurfaceVariant,
      textAlign = TextAlign.Center,
    )

    Spacer(modifier = Modifier.height(28.dp))

    Button(
      onClick = onGetStarted,
      shape = RoundedCornerShape(16.dp),
      modifier = Modifier
        .fillMaxWidth()
        .height(54.dp)
        .testTag("welcome_signup_button"),
    ) {
      Text(text = strings.getStarted, style = MaterialTheme.typography.titleSmall)
    }

    Spacer(modifier = Modifier.height(12.dp))

    OutlinedButton(
      onClick = onGoToLogin,
      shape = RoundedCornerShape(16.dp),
      border = BorderStroke(1.5.dp, MaterialTheme.colorScheme.primary.copy(alpha = 0.45f)),
      modifier = Modifier
        .fillMaxWidth()
        .height(54.dp)
        .testTag("welcome_login_button"),
    ) {
      Text(
        text = strings.iHaveAccount,
        style = MaterialTheme.typography.titleSmall,
        color = MaterialTheme.colorScheme.primary,
      )
    }

    Spacer(modifier = Modifier.height(10.dp))

    TextButton(
      onClick = onQuickDemo,
      modifier = Modifier
        .fillMaxWidth()
        .height(48.dp)
        .testTag("welcome_demo_button"),
    ) {
      Icon(
        imageVector = Icons.Rounded.PlayArrow,
        contentDescription = null,
        modifier = Modifier.size(18.dp),
      )
      Spacer(modifier = Modifier.width(6.dp))
      Text(text = strings.tryDemoAccount, style = MaterialTheme.typography.labelLarge)
    }

    Spacer(modifier = Modifier.height(16.dp))

    DemoNoticeBanner(
      text = strings.demoBannerShort,
      isDarkTheme = darkTheme,
    )
    Spacer(modifier = Modifier.height(12.dp))
  }
}

@Composable
private fun LoginScreen(
  language: AppLanguage,
  darkTheme: Boolean,
  strings: FriendshipStrings,
  onToggleLanguage: () -> Unit,
  onBack: () -> Unit,
  onGoToSignUp: () -> Unit,
  onSubmit: (String, String) -> Unit,
  onQuickDemo: () -> Unit,
) {
  BackHandler(onBack = onBack)

  var email by remember { mutableStateOf("") }
  var password by remember { mutableStateOf("") }
  var showPassword by remember { mutableStateOf(false) }
  var error by remember { mutableStateOf<String?>(null) }

  Column(
    modifier = Modifier
      .fillMaxSize()
      .verticalScroll(rememberScrollState())
      .padding(horizontal = 24.dp, vertical = 14.dp),
  ) {
    Row(
      modifier = Modifier.fillMaxWidth(),
      verticalAlignment = Alignment.CenterVertically,
      horizontalArrangement = Arrangement.SpaceBetween,
    ) {
      IconButton(onClick = onBack, modifier = Modifier.testTag("login_back_button")) {
        Icon(
          imageVector = Icons.AutoMirrored.Rounded.ArrowBack,
          contentDescription = strings.back,
        )
      }
      LanguageTogglePill(currentLanguage = language, onToggle = onToggleLanguage)
    }

    Spacer(modifier = Modifier.height(16.dp))
    FriendshipBrandMark(size = 48.dp)
    Spacer(modifier = Modifier.height(16.dp))

    Text(text = strings.loginTitle, style = MaterialTheme.typography.headlineMedium)
    Spacer(modifier = Modifier.height(6.dp))
    Text(
      text = strings.loginSubtitle,
      style = MaterialTheme.typography.bodyMedium,
      color = MaterialTheme.colorScheme.onSurfaceVariant,
    )

    Spacer(modifier = Modifier.height(16.dp))
    DemoNoticeBanner(text = strings.demoAuthNote, isDarkTheme = darkTheme)
    Spacer(modifier = Modifier.height(20.dp))

    OutlinedTextField(
      value = email,
      onValueChange = { email = it; error = null },
      label = { Text(strings.email) },
      leadingIcon = { Icon(Icons.Rounded.Email, contentDescription = null) },
      singleLine = true,
      keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Email),
      shape = RoundedCornerShape(16.dp),
      modifier = Modifier
        .fillMaxWidth()
        .testTag("login_email_input"),
    )

    Spacer(modifier = Modifier.height(14.dp))

    OutlinedTextField(
      value = password,
      onValueChange = { password = it; error = null },
      label = { Text(strings.password) },
      leadingIcon = { Icon(Icons.Rounded.Lock, contentDescription = null) },
      trailingIcon = {
        IconButton(onClick = { showPassword = !showPassword }) {
          Icon(
            imageVector = if (showPassword) Icons.Rounded.VisibilityOff else Icons.Rounded.Visibility,
            contentDescription = null,
          )
        }
      },
      visualTransformation = if (showPassword) VisualTransformation.None else PasswordVisualTransformation(),
      singleLine = true,
      shape = RoundedCornerShape(16.dp),
      modifier = Modifier
        .fillMaxWidth()
        .testTag("login_password_input"),
    )

    if (error != null) {
      Spacer(modifier = Modifier.height(10.dp))
      Text(
        text = error ?: "",
        color = MaterialTheme.colorScheme.error,
        style = MaterialTheme.typography.bodySmall,
      )
    }

    Spacer(modifier = Modifier.height(22.dp))

    Button(
      onClick = {
        when {
          !email.contains("@") || email.trim().length < 5 -> error = strings.invalidEmailError
          password.length < 6 -> error = strings.shortPasswordError
          else -> onSubmit(email.trim(), password)
        }
      },
      shape = RoundedCornerShape(16.dp),
      modifier = Modifier
        .fillMaxWidth()
        .height(54.dp)
        .testTag("login_submit_button"),
    ) {
      Text(strings.loginButton, style = MaterialTheme.typography.titleSmall)
    }

    Spacer(modifier = Modifier.height(10.dp))

    OutlinedButton(
      onClick = onQuickDemo,
      shape = RoundedCornerShape(16.dp),
      colors = ButtonDefaults.outlinedButtonColors(contentColor = MaterialTheme.colorScheme.primary),
      modifier = Modifier
        .fillMaxWidth()
        .height(50.dp)
        .testTag("login_demo_button"),
    ) {
      Icon(Icons.Rounded.PlayArrow, contentDescription = null, modifier = Modifier.size(18.dp))
      Spacer(modifier = Modifier.width(6.dp))
      Text(strings.tryDemoAccount, style = MaterialTheme.typography.labelLarge)
    }

    Spacer(modifier = Modifier.height(14.dp))

    TextButton(
      onClick = onGoToSignUp,
      modifier = Modifier
        .align(Alignment.CenterHorizontally)
        .height(48.dp)
        .testTag("login_switch_signup"),
    ) {
      Text(strings.switchToSignUp)
    }
  }
}

@Composable
private fun SignUpScreen(
  language: AppLanguage,
  darkTheme: Boolean,
  strings: FriendshipStrings,
  onToggleLanguage: () -> Unit,
  onBack: () -> Unit,
  onGoToLogin: () -> Unit,
  onSubmit: (String, String, String, String) -> Unit,
) {
  BackHandler(onBack = onBack)

  var name by remember { mutableStateOf("") }
  var username by remember { mutableStateOf("") }
  var email by remember { mutableStateOf("") }
  var password by remember { mutableStateOf("") }
  var confirmPassword by remember { mutableStateOf("") }
  var bio by remember { mutableStateOf("") }
  var showPassword by remember { mutableStateOf(false) }
  var error by remember { mutableStateOf<String?>(null) }

  Column(
    modifier = Modifier
      .fillMaxSize()
      .verticalScroll(rememberScrollState())
      .padding(horizontal = 24.dp, vertical = 14.dp),
  ) {
    Row(
      modifier = Modifier.fillMaxWidth(),
      verticalAlignment = Alignment.CenterVertically,
      horizontalArrangement = Arrangement.SpaceBetween,
    ) {
      IconButton(onClick = onBack, modifier = Modifier.testTag("signup_back_button")) {
        Icon(
          imageVector = Icons.AutoMirrored.Rounded.ArrowBack,
          contentDescription = strings.back,
        )
      }
      LanguageTogglePill(currentLanguage = language, onToggle = onToggleLanguage)
    }

    Spacer(modifier = Modifier.height(10.dp))
    Text(text = strings.signUpTitle, style = MaterialTheme.typography.headlineMedium)
    Spacer(modifier = Modifier.height(4.dp))
    Text(
      text = strings.signUpSubtitle,
      style = MaterialTheme.typography.bodyMedium,
      color = MaterialTheme.colorScheme.onSurfaceVariant,
    )

    Spacer(modifier = Modifier.height(14.dp))
    DemoNoticeBanner(text = strings.demoAuthNote, isDarkTheme = darkTheme)
    Spacer(modifier = Modifier.height(16.dp))

    OutlinedTextField(
      value = name,
      onValueChange = { name = it; error = null },
      label = { Text(strings.fullName) },
      leadingIcon = { Icon(Icons.Rounded.Person, contentDescription = null) },
      singleLine = true,
      shape = RoundedCornerShape(16.dp),
      modifier = Modifier
        .fillMaxWidth()
        .testTag("signup_name_input"),
    )
    Spacer(modifier = Modifier.height(12.dp))

    OutlinedTextField(
      value = username,
      onValueChange = { username = it; error = null },
      label = { Text(strings.username) },
      prefix = { Text("@") },
      singleLine = true,
      shape = RoundedCornerShape(16.dp),
      modifier = Modifier
        .fillMaxWidth()
        .testTag("signup_username_input"),
    )
    Spacer(modifier = Modifier.height(12.dp))

    OutlinedTextField(
      value = email,
      onValueChange = { email = it; error = null },
      label = { Text(strings.email) },
      leadingIcon = { Icon(Icons.Rounded.Email, contentDescription = null) },
      singleLine = true,
      keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Email),
      shape = RoundedCornerShape(16.dp),
      modifier = Modifier
        .fillMaxWidth()
        .testTag("signup_email_input"),
    )
    Spacer(modifier = Modifier.height(12.dp))

    OutlinedTextField(
      value = password,
      onValueChange = { password = it; error = null },
      label = { Text(strings.password) },
      leadingIcon = { Icon(Icons.Rounded.Lock, contentDescription = null) },
      trailingIcon = {
        IconButton(onClick = { showPassword = !showPassword }) {
          Icon(
            imageVector = if (showPassword) Icons.Rounded.VisibilityOff else Icons.Rounded.Visibility,
            contentDescription = null,
          )
        }
      },
      visualTransformation = if (showPassword) VisualTransformation.None else PasswordVisualTransformation(),
      singleLine = true,
      shape = RoundedCornerShape(16.dp),
      modifier = Modifier
        .fillMaxWidth()
        .testTag("signup_password_input"),
    )
    Spacer(modifier = Modifier.height(12.dp))

    OutlinedTextField(
      value = confirmPassword,
      onValueChange = { confirmPassword = it; error = null },
      label = { Text(strings.confirmPassword) },
      leadingIcon = { Icon(Icons.Rounded.Lock, contentDescription = null) },
      visualTransformation = if (showPassword) VisualTransformation.None else PasswordVisualTransformation(),
      singleLine = true,
      shape = RoundedCornerShape(16.dp),
      modifier = Modifier
        .fillMaxWidth()
        .testTag("signup_confirm_password_input"),
    )
    Spacer(modifier = Modifier.height(12.dp))

    OutlinedTextField(
      value = bio,
      onValueChange = { bio = it },
      label = { Text(strings.bioOptional) },
      maxLines = 3,
      shape = RoundedCornerShape(16.dp),
      modifier = Modifier
        .fillMaxWidth()
        .testTag("signup_bio_input"),
    )

    if (error != null) {
      Spacer(modifier = Modifier.height(10.dp))
      Text(
        text = error ?: "",
        color = MaterialTheme.colorScheme.error,
        style = MaterialTheme.typography.bodySmall,
      )
    }

    Spacer(modifier = Modifier.height(20.dp))

    Button(
      onClick = {
        when {
          name.trim().isEmpty() -> error = strings.nameRequiredError
          !email.contains("@") || email.trim().length < 5 -> error = strings.invalidEmailError
          password.length < 6 -> error = strings.shortPasswordError
          password != confirmPassword -> error = strings.passwordMismatchError
          else -> onSubmit(name.trim(), username.trim(), email.trim(), bio.trim())
        }
      },
      shape = RoundedCornerShape(16.dp),
      modifier = Modifier
        .fillMaxWidth()
        .height(54.dp)
        .testTag("signup_submit_button"),
    ) {
      Text(strings.signUpButton, style = MaterialTheme.typography.titleSmall)
    }

    Spacer(modifier = Modifier.height(10.dp))
    TextButton(
      onClick = onGoToLogin,
      modifier = Modifier
        .align(Alignment.CenterHorizontally)
        .height(48.dp)
        .testTag("signup_switch_login"),
    ) {
      Text(strings.switchToLogin)
    }
    Spacer(modifier = Modifier.height(16.dp))
  }
}
