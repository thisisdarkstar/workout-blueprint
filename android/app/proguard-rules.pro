# WorkoutTracker ProGuard & R8 Optimization Rules
# Ensures safe reflection, JNI bindings, and prevents stripping of native modules

# -------------------------------------------------------------
# General Optimizations
# -------------------------------------------------------------
-keepattributes *Annotation*
-keepattributes JavascriptInterface
-keepattributes Signature
-keepattributes InnerClasses
-keepattributes EnclosingMethod
-dontwarn java.lang.invoke.**
-dontwarn kotlinx.coroutines.**

-keepclassmembers enum * {
    public static **[] values();
    public static ** valueOf(java.lang.String);
}

# -------------------------------------------------------------
# React Native Core
# -------------------------------------------------------------
-keep class com.facebook.react.** { *; }
-keep class com.facebook.jni.** { *; }
-keep class com.facebook.yoga.** { *; }
-keep class com.facebook.soloader.** { *; }
-keep class com.facebook.react.turbomodule.** { *; }
-keepclassmembers class * {
    @com.facebook.react.uimanager.annotations.ReactProp <methods>;
    @com.facebook.react.uimanager.annotations.ReactPropGroup <methods>;
}
-dontwarn com.facebook.react.**

# -------------------------------------------------------------
# Hermes Engine
# -------------------------------------------------------------
-keep class com.facebook.hermes.unicode.** { *; }
-keep class com.facebook.hermes.instrumentation.** { *; }
-keep class com.facebook.jni.** { *; }
-dontwarn com.facebook.hermes.**

# -------------------------------------------------------------
# Expo Modules Architecture
# -------------------------------------------------------------
-keep class expo.modules.** { *; }
-keep class * extends expo.modules.kotlin.modules.Module { *; }
-keep class * extends expo.modules.core.ExportedModule { *; }
-keep class * extends expo.modules.core.interfaces.Package { *; }
-keep class * extends expo.modules.core.interfaces.SingletonModule { *; }
-keepclassmembers class * {
    @expo.modules.kotlin.annotations.* <methods>;
    @expo.modules.kotlin.annotations.* <fields>;
}
-dontwarn expo.modules.**

# -------------------------------------------------------------
# Expo SQLite
# -------------------------------------------------------------
-keep class expo.modules.sqlite.** { *; }
-keep class io.requery.android.database.sqlite.** { *; }
-dontwarn io.requery.android.database.sqlite.**

# -------------------------------------------------------------
# Expo AV & Audio
# -------------------------------------------------------------
-keep class expo.modules.av.** { *; }
-keep class com.google.android.exoplayer2.** { *; }
-dontwarn com.google.android.exoplayer2.**

# -------------------------------------------------------------
# Expo Plugins (Haptics, KeepAwake, NavigationBar, Constants)
# -------------------------------------------------------------
-keep class expo.modules.haptics.** { *; }
-keep class expo.modules.keepawake.** { *; }
-keep class expo.modules.navigationbar.** { *; }
-keep class expo.modules.constants.** { *; }

# -------------------------------------------------------------
# React Native Screens & Reanimated
# -------------------------------------------------------------
-keep class com.swmansion.rnscreens.** { *; }
-dontwarn com.swmansion.rnscreens.**
-keep class com.swmansion.reanimated.** { *; }
-dontwarn com.swmansion.reanimated.**

# -------------------------------------------------------------
# React Native SVG & Safe Area Context
# -------------------------------------------------------------
-keep class com.horcrux.svg.** { *; }
-dontwarn com.horcrux.svg.**
-keep class com.th3rdwave.safeareacontext.** { *; }
-dontwarn com.th3rdwave.safeareacontext.**
