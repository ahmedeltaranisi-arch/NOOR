package eg.noor.islamic

import android.Manifest
import android.annotation.SuppressLint
import android.app.NotificationChannel
import android.app.NotificationManager
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.content.res.Configuration
import android.graphics.Bitmap
import android.net.ConnectivityManager
import android.net.Network
import android.net.NetworkCapabilities
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Message
import android.view.View
import android.webkit.GeolocationPermissions
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Button
import android.widget.FrameLayout
import android.widget.LinearLayout
import android.widget.ProgressBar
import android.widget.TextView
import android.widget.Toast
import androidx.activity.OnBackPressedCallback
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.browser.customtabs.CustomTabsIntent
import androidx.core.content.ContextCompat
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.swiperefreshlayout.widget.SwipeRefreshLayout

class MainActivity : AppCompatActivity() {

    companion object {
        const val PRAYER_CHANNEL_ID = "noor_prayer_alerts"
        private const val PREFS_NAME = "noor_android_prefs"
        private const val KEY_ASKED_NOTIF = "asked_notif_perm"

        /**
         * Injected into WebView so NOOR's existing Web APIs (Notification, vibrate, share, print)
         * seamlessly invoke native Android system services.
         */
        private val BRIDGE_INIT_JS = """
            (function() {
              if (window.__noorBridgeInitialized || !window.NoorAndroid) return;
              window.__noorBridgeInitialized = true;

              // 1. Native Haptics for Tasbeeh & Adhkar
              navigator.vibrate = function(pattern) {
                try {
                  if (Array.isArray(pattern)) {
                    window.NoorAndroid.vibrate(JSON.stringify(pattern));
                  } else {
                    window.NoorAndroid.vibrate(String(Number(pattern) || 20));
                  }
                  return true;
                } catch (e) {
                  return false;
                }
              };

              // 2. Native Android Share Sheet
              navigator.share = function(data) {
                return new Promise(function(resolve, reject) {
                  try {
                    var d = data || {};
                    window.NoorAndroid.share(
                      String(d.title || ''),
                      String(d.text || ''),
                      String(d.url || '')
                    );
                    resolve();
                  } catch (e) {
                    reject(e);
                  }
                });
              };

              // 3. Native Android Print / PDF Export
              window.print = function() {
                try {
                  window.NoorAndroid.printPage();
                } catch (e) {}
              };

              // 4. Native Android Notifications for Prayer Times & Adhan
              function NoorNotification(title, options) {
                var opts = options || {};
                this.title = String(title || '');
                this.body = String(opts.body || '');
                try {
                  window.NoorAndroid.showNotification(this.title, this.body);
                } catch (e) {}
              }
              Object.defineProperty(NoorNotification, 'permission', {
                get: function() {
                  try {
                    return window.NoorAndroid.getNotificationPermission();
                  } catch (e) {
                    return 'default';
                  }
                }
              });
              NoorNotification.requestPermission = function(cb) {
                return new Promise(function(resolve) {
                  window.__noorResolveNotifPerm = function(perm) {
                    if (typeof cb === 'function') cb(perm);
                    resolve(perm);
                  };
                  try {
                    window.NoorAndroid.requestNotificationPermission();
                  } catch (e) {
                    resolve('denied');
                  }
                });
              };
              window.Notification = NoorNotification;
            })();
        """.trimIndent()
    }

    private lateinit var rootContainer: FrameLayout
    private lateinit var swipeRefresh: SwipeRefreshLayout
    private lateinit var webView: WebView
    private lateinit var topProgress: ProgressBar
    private lateinit var offlineContainer: LinearLayout
    private lateinit var splashContainer: LinearLayout

    private var pendingGeoCallback: GeolocationPermissions.Callback? = null
    private var pendingGeoOrigin: String? = null
    private var lastBackPressedAt: Long = 0L
    private var mainFrameLoadFailed: Boolean = false
    private var networkCallback: ConnectivityManager.NetworkCallback? = null

    private val baseWebHost: String by lazy {
        Uri.parse(BuildConfig.NOOR_WEB_URL).host.orEmpty().lowercase()
    }

    private val locationPermissionLauncher =
        registerForActivityResult(ActivityResultContracts.RequestMultiplePermissions()) { result ->
            val granted = result[Manifest.permission.ACCESS_FINE_LOCATION] == true ||
                result[Manifest.permission.ACCESS_COARSE_LOCATION] == true
            val origin = pendingGeoOrigin
            val callback = pendingGeoCallback
            pendingGeoOrigin = null
            pendingGeoCallback = null
            if (origin != null && callback != null) {
                callback.invoke(origin, granted, false)
            }
        }

    private val notificationPermissionLauncher =
        registerForActivityResult(ActivityResultContracts.RequestPermission()) { granted ->
            getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
                .edit()
                .putBoolean(KEY_ASKED_NOTIF, true)
                .apply()
            val status = if (granted) "granted" else "denied"
            webView.evaluateJavascript(
                "window.__noorResolveNotifPerm && window.__noorResolveNotifPerm('$status');",
                null
            )
        }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        WindowCompat.setDecorFitsSystemWindows(window, false)
        setContentView(R.layout.activity_main)

        rootContainer = findViewById(R.id.root_container)
        swipeRefresh = findViewById(R.id.swipe_refresh)
        webView = findViewById(R.id.web_view)
        topProgress = findViewById(R.id.top_progress)
        offlineContainer = findViewById(R.id.offline_container)
        splashContainer = findViewById(R.id.splash_container)

        val isSystemDark =
            (resources.configuration.uiMode and Configuration.UI_MODE_NIGHT_MASK) ==
                Configuration.UI_MODE_NIGHT_YES
        applySystemBarTheme(isSystemDark)

        setupWindowInsets()
        createPrayerNotificationChannel()
        setupSwipeRefresh()
        setupWebView()
        setupBackNavigation()
        setupNetworkAutoRecovery()

        findViewById<Button>(R.id.btn_retry).setOnClickListener {
            retryLoading()
        }

        val initialUrl = resolveTargetUrl(intent)
        loadNoorUrl(initialUrl)
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        val targetUrl = resolveTargetUrl(intent)
        if (targetUrl != webView.url) {
            loadNoorUrl(targetUrl)
        }
    }

    private fun setupWindowInsets() {
        ViewCompat.setOnApplyWindowInsetsListener(rootContainer) { view, windowInsets ->
            val bars = windowInsets.getInsets(
                WindowInsetsCompat.Type.systemBars() or
                    WindowInsetsCompat.Type.displayCutout() or
                    WindowInsetsCompat.Type.ime()
            )
            view.setPadding(bars.left, bars.top, bars.right, bars.bottom)
            WindowInsetsCompat.CONSUMED
        }
    }

    private fun createPrayerNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                PRAYER_CHANNEL_ID,
                getString(R.string.notif_channel_name),
                NotificationManager.IMPORTANCE_HIGH
            ).apply {
                description = getString(R.string.notif_channel_desc)
                enableVibration(true)
            }
            val manager = getSystemService(NotificationManager::class.java)
            manager?.createNotificationChannel(channel)
        }
    }

    private fun setupSwipeRefresh() {
        swipeRefresh.setColorSchemeColors(
            ContextCompat.getColor(this, R.color.noor_emerald),
            ContextCompat.getColor(this, R.color.noor_gold)
        )
        // Only allow pull-to-refresh when WebView is at the very top
        swipeRefresh.setOnChildScrollUpCallback { _, _ ->
            webView.scrollY > 0
        }
        swipeRefresh.setOnRefreshListener {
            mainFrameLoadFailed = false
            updateCacheMode()
            webView.reload()
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    private fun setupWebView() {
        webView.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            databaseEnabled = true
            setGeolocationEnabled(true)
            mediaPlaybackRequiresUserGesture = false
            loadsImagesAutomatically = true
            allowFileAccess = false
            allowContentAccess = false
            setSupportMultipleWindows(true)
            javaScriptCanOpenWindowsAutomatically = false
            userAgentString = "$userAgentString NoorAndroidApp/1.0.0"
        }
        updateCacheMode()

        webView.addJavascriptInterface(NoorJsBridge(this, webView), "NoorAndroid")

        webView.webViewClient = object : WebViewClient() {
            override fun onPageStarted(view: WebView?, url: String?, favicon: Bitmap?) {
                super.onPageStarted(view, url, favicon)
                view?.evaluateJavascript(BRIDGE_INIT_JS, null)
            }

            override fun onPageFinished(view: WebView?, url: String?) {
                super.onPageFinished(view, url)
                swipeRefresh.isRefreshing = false
                topProgress.visibility = View.GONE
                view?.evaluateJavascript(BRIDGE_INIT_JS, null)

                if (!mainFrameLoadFailed) {
                    offlineContainer.visibility = View.GONE
                    dismissSplashOverlay()
                }
            }

            override fun shouldOverrideUrlLoading(
                view: WebView?,
                request: WebResourceRequest?
            ): Boolean {
                val uri = request?.url ?: return false
                // Allow embedded iframes (e.g., OpenStreetMap on Qibla page) to load inside WebView
                if (!request.isForMainFrame) return false

                val scheme = uri.scheme?.lowercase().orEmpty()
                if (scheme != "http" && scheme != "https") {
                    openExternalUri(uri)
                    return true
                }

                val host = uri.host?.lowercase().orEmpty()
                if (host == baseWebHost || host == "localhost" || host == "10.0.2.2") {
                    return false
                }

                openExternalUri(uri)
                return true
            }

            override fun onReceivedError(
                view: WebView?,
                request: WebResourceRequest?,
                error: WebResourceError?
            ) {
                super.onReceivedError(view, request, error)
                if (request?.isForMainFrame == true) {
                    mainFrameLoadFailed = true
                    swipeRefresh.isRefreshing = false
                    topProgress.visibility = View.GONE
                    dismissSplashOverlay()
                    offlineContainer.visibility = View.VISIBLE
                }
            }
        }

        webView.webChromeClient = object : WebChromeClient() {
            override fun onProgressChanged(view: WebView?, newProgress: Int) {
                super.onProgressChanged(view, newProgress)
                if (newProgress in 1..99) {
                    topProgress.visibility = View.VISIBLE
                    topProgress.progress = newProgress
                } else {
                    topProgress.visibility = View.GONE
                }
            }

            override fun onGeolocationPermissionsShowPrompt(
                origin: String?,
                callback: GeolocationPermissions.Callback?
            ) {
                if (origin == null || callback == null) return
                val hasFine = ContextCompat.checkSelfPermission(
                    this@MainActivity,
                    Manifest.permission.ACCESS_FINE_LOCATION
                ) == PackageManager.PERMISSION_GRANTED
                val hasCoarse = ContextCompat.checkSelfPermission(
                    this@MainActivity,
                    Manifest.permission.ACCESS_COARSE_LOCATION
                ) == PackageManager.PERMISSION_GRANTED

                if (hasFine || hasCoarse) {
                    callback.invoke(origin, true, false)
                } else {
                    pendingGeoOrigin = origin
                    pendingGeoCallback = callback
                    locationPermissionLauncher.launch(
                        arrayOf(
                            Manifest.permission.ACCESS_FINE_LOCATION,
                            Manifest.permission.ACCESS_COARSE_LOCATION
                        )
                    )
                }
            }

            override fun onCreateWindow(
                view: WebView?,
                isDialog: Boolean,
                isUserGesture: Boolean,
                resultMsg: Message?
            ): Boolean {
                val transport = resultMsg?.obj as? WebView.WebViewTransport ?: return false
                val tempWebView = WebView(this@MainActivity)
                tempWebView.webViewClient = object : WebViewClient() {
                    override fun shouldOverrideUrlLoading(
                        v: WebView?,
                        req: WebResourceRequest?
                    ): Boolean {
                        req?.url?.let { openExternalUri(it) }
                        tempWebView.destroy()
                        return true
                    }
                }
                transport.webView = tempWebView
                resultMsg.sendToTarget()
                return true
            }
        }
    }

    private fun setupBackNavigation() {
        onBackPressedDispatcher.addCallback(
            this,
            object : OnBackPressedCallback(true) {
                override fun handleOnBackPressed() {
                    if (offlineContainer.visibility == View.VISIBLE && webView.canGoBack()) {
                        offlineContainer.visibility = View.GONE
                        mainFrameLoadFailed = false
                        webView.goBack()
                        return
                    }
                    if (webView.canGoBack()) {
                        webView.goBack()
                        return
                    }
                    val now = System.currentTimeMillis()
                    if (now - lastBackPressedAt < 2000L) {
                        finish()
                    } else {
                        lastBackPressedAt = now
                        Toast.makeText(
                            this@MainActivity,
                            getString(R.string.exit_press_again),
                            Toast.LENGTH_SHORT
                        ).show()
                    }
                }
            }
        )
    }

    private fun setupNetworkAutoRecovery() {
        val cm = getSystemService(Context.CONNECTIVITY_SERVICE) as? ConnectivityManager ?: return
        val callback = object : ConnectivityManager.NetworkCallback() {
            override fun onAvailable(network: Network) {
                runOnUiThread {
                    if (offlineContainer.visibility == View.VISIBLE) {
                        retryLoading()
                    }
                }
            }
        }
        try {
            cm.registerDefaultNetworkCallback(callback)
            networkCallback = callback
        } catch (_: Exception) {
            // Ignore on restricted devices
        }
    }

    private fun resolveTargetUrl(intent: Intent?): String {
        val base = BuildConfig.NOOR_WEB_URL.trimEnd('/')
        val data = intent?.data ?: return "$base/"

        if (data.scheme == "noor" && data.host == "open") {
            val path = data.path?.takeIf { it.isNotEmpty() } ?: "/"
            return "$base$path"
        }
        if ((data.scheme == "https" || data.scheme == "http") &&
            data.host?.lowercase() == baseWebHost
        ) {
            return data.toString()
        }
        return "$base/"
    }

    private fun loadNoorUrl(url: String) {
        mainFrameLoadFailed = false
        updateCacheMode()
        webView.loadUrl(url)
    }

    private fun retryLoading() {
        offlineContainer.visibility = View.GONE
        splashContainer.alpha = 1f
        splashContainer.visibility = View.VISIBLE
        mainFrameLoadFailed = false
        updateCacheMode()
        val current = webView.url
        if (current.isNullOrBlank() || current == "about:blank") {
            webView.loadUrl(resolveTargetUrl(intent))
        } else {
            webView.reload()
        }
    }

    private fun updateCacheMode() {
        webView.settings.cacheMode = if (isNetworkAvailable()) {
            WebSettings.LOAD_DEFAULT
        } else {
            WebSettings.LOAD_CACHE_ELSE_NETWORK
        }
    }

    private fun isNetworkAvailable(): Boolean {
        val cm = getSystemService(Context.CONNECTIVITY_SERVICE) as? ConnectivityManager
            ?: return true
        val activeNetwork = cm.activeNetwork ?: return false
        val caps = cm.getNetworkCapabilities(activeNetwork) ?: return false
        return caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
    }

    private fun openExternalUri(uri: Uri) {
        try {
            val scheme = uri.scheme?.lowercase().orEmpty()
            if (scheme == "http" || scheme == "https") {
                val customTabs = CustomTabsIntent.Builder()
                    .setShowTitle(true)
                    .build()
                customTabs.launchUrl(this, uri)
            } else {
                startActivity(Intent(Intent.ACTION_VIEW, uri))
            }
        } catch (_: Exception) {
            try {
                startActivity(Intent(Intent.ACTION_VIEW, uri))
            } catch (_: Exception) {
                // Ignore if no external app handles this URI
            }
        }
    }

    fun hasAskedNotificationPermission(): Boolean {
        return getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            .getBoolean(KEY_ASKED_NOTIF, false)
    }

    fun requestAndroidNotificationPermission() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            val alreadyGranted = ContextCompat.checkSelfPermission(
                this,
                Manifest.permission.POST_NOTIFICATIONS
            ) == PackageManager.PERMISSION_GRANTED
            if (alreadyGranted) {
                webView.evaluateJavascript(
                    "window.__noorResolveNotifPerm && window.__noorResolveNotifPerm('granted');",
                    null
                )
            } else {
                notificationPermissionLauncher.launch(Manifest.permission.POST_NOTIFICATIONS)
            }
        } else {
            val status = if (
                androidx.core.app.NotificationManagerCompat.from(this).areNotificationsEnabled()
            ) {
                "granted"
            } else {
                "denied"
            }
            webView.evaluateJavascript(
                "window.__noorResolveNotifPerm && window.__noorResolveNotifPerm('$status');",
                null
            )
        }
    }

    fun applySystemBarTheme(isDark: Boolean) {
        val bgColor = ContextCompat.getColor(
            this,
            if (isDark) R.color.noor_bg_dark else R.color.noor_bg_light
        )
        val surfaceColor = ContextCompat.getColor(
            this,
            if (isDark) R.color.noor_surface_dark else R.color.noor_surface_light
        )
        val textColor = ContextCompat.getColor(
            this,
            if (isDark) R.color.noor_text_dark else R.color.noor_text_light
        )
        val mutedColor = ContextCompat.getColor(
            this,
            if (isDark) R.color.noor_muted_dark else R.color.noor_muted_light
        )

        rootContainer.setBackgroundColor(bgColor)
        webView.setBackgroundColor(bgColor)
        offlineContainer.setBackgroundColor(bgColor)
        splashContainer.setBackgroundColor(bgColor)
        swipeRefresh.setProgressBackgroundColorSchemeColor(surfaceColor)

        findViewById<TextView>(R.id.offline_title_text)?.setTextColor(textColor)
        findViewById<TextView>(R.id.offline_message_text)?.setTextColor(mutedColor)
        findViewById<TextView>(R.id.splash_subtitle_text)?.setTextColor(mutedColor)

        @Suppress("DEPRECATION")
        window.statusBarColor = bgColor
        @Suppress("DEPRECATION")
        window.navigationBarColor = surfaceColor

        val controller = WindowCompat.getInsetsController(window, window.decorView)
        controller.isAppearanceLightStatusBars = !isDark
        controller.isAppearanceLightNavigationBars = !isDark
    }

    fun dismissSplashOverlay() {
        if (splashContainer.visibility == View.VISIBLE) {
            splashContainer.animate()
                .alpha(0f)
                .setDuration(240L)
                .withEndAction {
                    splashContainer.visibility = View.GONE
                    splashContainer.alpha = 1f
                }
                .start()
        }
    }

    override fun onDestroy() {
        networkCallback?.let { cb ->
            val cm = getSystemService(Context.CONNECTIVITY_SERVICE) as? ConnectivityManager
            try {
                cm?.unregisterNetworkCallback(cb)
            } catch (_: Exception) {
                // Ignore
            }
        }
        webView.destroy()
        super.onDestroy()
    }
}
