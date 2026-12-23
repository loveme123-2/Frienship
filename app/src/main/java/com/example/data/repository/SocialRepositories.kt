package com.example.data.repository

import android.content.Context
import androidx.datastore.preferences.core.booleanPreferencesKey
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import com.example.data.model.AppNotification
import com.example.data.model.ChatMessage
import com.example.data.model.FeedPost
import com.example.data.model.FriendRelationship
import com.example.data.model.UserProfile
import com.example.i18n.AppLanguage
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map

private val Context.friendshipPrefs by preferencesDataStore(name = "friendship_prefs")

/**
 * Contract ready for future Firebase Authentication integration.
 * Replace DemoAuthRepository with FirebaseAuthRepository when backend is enabled.
 */
interface AuthRepository {
  fun currentUser(): UserProfile?
  fun signInDemo(email: String, password: String): UserProfile
  fun signUpDemo(name: String, username: String, email: String, bio: String): UserProfile
  fun signInQuickDemo(): UserProfile
  fun signOut()
}

/**
 * Contract ready for future Cloud Firestore integration.
 * All methods operate locally on demo data for this prototype.
 */
interface SocialRepository {
  fun initialUsers(): List<UserProfile>
  fun initialPosts(): List<FeedPost>
  fun initialRelationships(): Map<String, FriendRelationship>
  fun initialMessages(currentUserId: String): List<ChatMessage>
  fun initialNotifications(): List<AppNotification>
}

class PreferencesRepository(private val context: Context) {
  private val keyDarkMode = booleanPreferencesKey("dark_mode")
  private val keyLanguage = stringPreferencesKey("language")

  val darkModeFlow: Flow<Boolean> = context.friendshipPrefs.data.map { prefs ->
    prefs[keyDarkMode] ?: false
  }

  val languageFlow: Flow<AppLanguage> = context.friendshipPrefs.data.map { prefs ->
    when (prefs[keyLanguage]) {
      AppLanguage.BN.code -> AppLanguage.BN
      else -> AppLanguage.EN
    }
  }

  suspend fun setDarkMode(enabled: Boolean) {
    context.friendshipPrefs.edit { prefs ->
      prefs[keyDarkMode] = enabled
    }
  }

  suspend fun setLanguage(language: AppLanguage) {
    context.friendshipPrefs.edit { prefs ->
      prefs[keyLanguage] = language.code
    }
  }
}
