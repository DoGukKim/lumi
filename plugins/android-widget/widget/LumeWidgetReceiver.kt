package com.doguk.lume.widget

import androidx.glance.appwidget.GlanceAppWidget
import androidx.glance.appwidget.GlanceAppWidgetReceiver

class LumeWidgetReceiver: GlanceAppWidgetReceiver() {
  override val glanceAppWidget: GlanceAppWidget = LumeWidget()
}
