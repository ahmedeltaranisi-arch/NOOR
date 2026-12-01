# Keep NOOR JavaScriptInterface bridge methods intact under R8 / ProGuard
-keepclassmembers class eg.noor.islamic.NoorJsBridge {
    @android.webkit.JavascriptInterface <methods>;
}
-keep class eg.noor.islamic.NoorJsBridge { *; }
-keepattributes JavascriptInterface
-keepattributes *Annotation*
