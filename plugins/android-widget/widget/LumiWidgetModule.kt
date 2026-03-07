package com.oneforall.lumi.widget

import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import androidx.glance.appwidget.GlanceAppWidgetManager
import androidx.glance.appwidget.state.updateAppWidgetState
import androidx.datastore.preferences.core.stringPreferencesKey
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch

class LumiWidgetModule(reactContext: ReactApplicationContext) : ReactContextBaseJavaModule(reactContext) {
  override fun getName(): String {
    return "LumiWidgetModule"
  }

  @ReactMethod
  fun updateWidgetText(text: String) {
    val context = reactApplicationContext.applicationContext

    CoroutineScope(Dispatchers.IO).launch {
      val manager = GlanceAppWidgetManager(context)
      val widget = LumiWidget()

      val glanceIds = manager.getGlanceIds(LumiWidget::class.java)

      glanceIds.forEach { glanceId ->
        updateAppWidgetState(context, glanceId) { prefs ->
          prefs[stringPreferencesKey("widget_text")] = text
        }

        widget.update(context, glanceId)
      }
    }
  }
}
