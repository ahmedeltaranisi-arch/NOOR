package eg.noor.islamic

import android.Manifest
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import android.print.PrintAttributes
import android.print.PrintManager
import android.webkit.JavascriptInterface
import android.webkit.WebView
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.ContextCompat
import org.json.JSONArray
import java.util.concurrent.atomic.AtomicInteger

class NoorJsBridge(
    private val activity: MainActivity,
    private val webView: WebView
) {
    private val notificationIdCounter = AtomicInteger(1001)

    @JavascriptInterface
    fun vibrate(patternJson: String) {
        try {
            val vibrator: Vibrator? = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                val vm = activity.getSystemService(Context.VIBRATOR_MANAGER_SERVICE) as? VibratorManager
                vm?.defaultVibrator
            } else {
                @Suppress("DEPRECATION")
                activity.getSystemService(Context.VIBRATOR_SERVICE) as? Vibrator
            }

            if (vibrator == null || !vibrator.hasVibrator()) return

            val trimmed = patternJson.trim()
            if (trimmed.startsWith("[")) {
                val arr = JSONArray(trimmed)
                if (arr.length() == 0) return
                // Web vibrate array is [vibrate, pause, vibrate, ...]; Android waveform starts with delay
                val timings = LongArray(arr.length() + 1)
                timings[0] = 0L
                for (i in 0 until arr.length()) {
                    timings[i + 1] = arr.optLong(i, 20L).coerceIn(1L, 1000L)
                }
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    vibrator.vibrate(VibrationEffect.createWaveform(timings, -1))
                } else {
                    @Suppress("DEPRECATION")
                    vibrator.vibrate(timings, -1)
                }
            } else {
                val durationMs = trimmed.toLongOrNull()?.coerceIn(1L, 1000L) ?: 20L
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    vibrator.vibrate(
                        VibrationEffect.createOneShot(durationMs, VibrationEffect.DEFAULT_AMPLITUDE)
                    )
                } else {
                    @Suppress("DEPRECATION")
                    vibrator.vibrate(durationMs)
                }
            }
        } catch (_: Exception) {
            // Ignore vibration failures on unsupported devices
        }
    }

    @JavascriptInterface
    fun share(title: String, text: String, url: String) {
        activity.runOnUiThread {
            try {
                val parts = listOf(text.trim(), url.trim()).filter { it.isNotEmpty() }
                val body = if (parts.isNotEmpty()) parts.joinToString("\n\n") else title

                val sendIntent = Intent(Intent.ACTION_SEND).apply {
                    type = "text/plain"
                    if (title.isNotBlank()) {
                        putExtra(Intent.EXTRA_SUBJECT, title)
                    }
                    putExtra(Intent.EXTRA_TEXT, body)
                }
                val chooser = Intent.createChooser(
                    sendIntent,
                    activity.getString(R.string.share_chooser_title)
                )
                activity.startActivity(chooser)
            } catch (_: Exception) {
                // Ignore if no share target is available
            }
        }
    }

    @JavascriptInterface
    fun printPage() {
        activity.runOnUiThread {
            try {
                val printManager = activity.getSystemService(Context.PRINT_SERVICE) as? PrintManager
                    ?: return@runOnUiThread
                val jobName = activity.getString(R.string.print_job_name)
                val adapter = webView.createPrintDocumentAdapter(jobName)
                printManager.print(jobName, adapter, PrintAttributes.Builder().build())
            } catch (_: Exception) {
                // Ignore if print spooler is unavailable
            }
        }
    }

    @JavascriptInterface
    fun getNotificationPermission(): String {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            val granted = ContextCompat.checkSelfPermission(
                activity,
                Manifest.permission.POST_NOTIFICATIONS
            ) == PackageManager.PERMISSION_GRANTED
            if (granted) return "granted"
            return if (activity.hasAskedNotificationPermission()) "denied" else "default"
        }
        return if (NotificationManagerCompat.from(activity).areNotificationsEnabled()) {
            "granted"
        } else {
            "denied"
        }
    }

    @JavascriptInterface
    fun requestNotificationPermission() {
        activity.runOnUiThread {
            activity.requestAndroidNotificationPermission()
        }
    }

    @JavascriptInterface
    fun showNotification(title: String, body: String) {
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                val granted = ContextCompat.checkSelfPermission(
                    activity,
                    Manifest.permission.POST_NOTIFICATIONS
                ) == PackageManager.PERMISSION_GRANTED
                if (!granted) return
            }

            val openIntent = Intent(activity, MainActivity::class.java).apply {
                flags = Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP
            }
            val pendingIntent = PendingIntent.getActivity(
                activity,
                0,
                openIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )

            val builder = NotificationCompat.Builder(activity, MainActivity.PRAYER_CHANNEL_ID)
                .setSmallIcon(R.drawable.ic_stat_noor)
                .setContentTitle(title.ifBlank { activity.getString(R.string.app_name) })
                .setContentText(body)
                .setStyle(NotificationCompat.BigTextStyle().bigText(body))
                .setPriority(NotificationCompat.PRIORITY_HIGH)
                .setCategory(NotificationCompat.CATEGORY_ALARM)
                .setColor(ContextCompat.getColor(activity, R.color.noor_emerald))
                .setAutoCancel(true)
                .setContentIntent(pendingIntent)

            NotificationManagerCompat.from(activity)
                .notify(notificationIdCounter.getAndIncrement(), builder.build())
        } catch (_: SecurityException) {
            // Permission revoked
        } catch (_: Exception) {
            // Ignore notification errors
        }
    }

    @JavascriptInterface
    fun setDarkMode(isDark: Boolean) {
        activity.runOnUiThread {
            activity.applySystemBarTheme(isDark)
        }
    }

    @JavascriptInterface
    fun notifyPageReady() {
        activity.runOnUiThread {
            activity.dismissSplashOverlay()
        }
    }
}
