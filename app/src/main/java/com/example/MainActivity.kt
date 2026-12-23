package com.example

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.runtime.getValue
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import com.example.i18n.AppLanguage
import com.example.ui.FriendshipApp
import com.example.ui.FriendshipViewModel
import com.example.ui.theme.FriendshipTheme

class MainActivity : ComponentActivity() {
  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    enableEdgeToEdge()
    setContent {
      val viewModel: FriendshipViewModel = viewModel()
      val state by viewModel.uiState.collectAsStateWithLifecycle()

      FriendshipTheme(
        darkTheme = state.darkMode,
        isBengali = state.language == AppLanguage.BN,
      ) {
        FriendshipApp(
          state = state,
          viewModel = viewModel,
        )
      }
    }
  }
}
