# R8 rules for release builds. React Native and most libraries ship their own
# rules; these cover the classes that are reached by name from JS or C++.

# Readable crash traces
-keepattributes SourceFile,LineNumberTable
-renamesourcefileattribute SourceFile

# React Native, Hermes and JNI
-keep class com.facebook.hermes.unicode.** { *; }
-keep class com.facebook.jni.** { *; }
-keep class com.facebook.react.turbomodule.** { *; }

# Native modules used by the app
-keep class com.BV.LinearGradient.** { *; }
-keep class com.swmansion.rnscreens.** { *; }
-keep class com.th3rdwave.safeareacontext.** { *; }
-keep class com.reactnativecommunity.clipboard.** { *; }
-keep class org.asyncstorage.** { *; }
-keep class com.learnium.RNDeviceInfo.** { *; }
-keep class com.reactnativecommunity.netinfo.** { *; }
-keep class com.reactnativegooglesignin.** { *; }

# Strip debug logging from release builds
-assumenosideeffects class android.util.Log {
    public static int v(...);
    public static int d(...);
}
