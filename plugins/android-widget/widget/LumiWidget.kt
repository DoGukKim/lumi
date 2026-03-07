package com.oneforall.lumi.widget

import android.content.Context
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.glance.GlanceId
import androidx.glance.GlanceModifier
import androidx.glance.Image
import androidx.glance.ImageProvider
import androidx.glance.appwidget.GlanceAppWidget
import androidx.glance.appwidget.provideContent
import androidx.glance.background
import androidx.glance.currentState
import androidx.glance.layout.Alignment
import androidx.glance.layout.Box
import androidx.glance.layout.ContentScale
import androidx.glance.layout.fillMaxSize
import androidx.glance.layout.padding
import androidx.glance.state.PreferencesGlanceStateDefinition
import androidx.glance.text.Text
import androidx.glance.text.TextStyle
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.core.Preferences
import android.content.Intent
import android.net.Uri
import android.content.ComponentName
import androidx.glance.action.clickable
import com.oneforall.lumi.MainActivity
import androidx.glance.appwidget.action.actionStartActivity

class LumiWidget: GlanceAppWidget(){
  override val stateDefinition = PreferencesGlanceStateDefinition
  override suspend fun provideGlance(context: Context, id: GlanceId) {
    provideContent {
      val prefs = currentState<Preferences>()
      val dataText = prefs[stringPreferencesKey("widget_text")] ?: "성경 구절 데이터 없음"
      val deepLinkUri = "frontend://"

      val intent = Intent(Intent.ACTION_VIEW, Uri.parse(deepLinkUri)).apply {
        component = ComponentName(context, MainActivity::class.java)
        flags = Intent.FLAG_ACTIVITY_NEW_TASK // 필수 플래그
      }

      Box(
        modifier = GlanceModifier.fillMaxSize().clickable(actionStartActivity(intent)),
        contentAlignment = Alignment.Center
      ) {
        Text(
          text = dataText,
          style = TextStyle(
            color = androidx.glance.unit.ColorProvider(Color.White),
            fontSize = 16.sp
          ),
          modifier = GlanceModifier.padding(8.dp)
        )
    }
  }
}
}
