package com.doguk.lume.widget

import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import androidx.glance.appwidget.GlanceAppWidgetManager
import androidx.glance.appwidget.state.updateAppWidgetState
import androidx.datastore.preferences.core.stringPreferencesKey
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch

class LumeWidgetModule(reactContext: ReactApplicationContext) : ReactContextBaseJavaModule(reactContext) {
  override fun getName(): String {
    return "LumeWidgetModule"
  }

  @ReactMethod
  fun updateWidgetText(text: String) {
    val context = reactApplicationContext.applicationContext

    CoroutineScope(Dispatchers.IO).launch {
      val manager = GlanceAppWidgetManager(context)
      val widget = LumeWidget()

      val glanceIds = manager.getGlanceIds(LumeWidget::class.java)

      glanceIds.forEach { glanceId ->
        updateAppWidgetState(context, glanceId) { prefs ->
          prefs[stringPreferencesKey("widget_text")] = text
        }

        widget.update(context, glanceId)
      }
    }
  }
}
