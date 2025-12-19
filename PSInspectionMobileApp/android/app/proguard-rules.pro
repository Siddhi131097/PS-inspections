# Keep React Native classes
-keep class com.facebook.react.** { *; }
-dontwarn com.facebook.react.**

# Keep Hermes classes
-keep class com.facebook.hermes.** { *; }
-dontwarn com.facebook.hermes.**

# Apollo GraphQL
-keep class com.apollographql.** { *; }
-dontwarn com.apollographql.**

# OneSignal
-keep class com.onesignal.** { *; }
-dontwarn com.onesignal.**

# Firebase (Messaging, Analytics, etc.)
-keep class com.google.firebase.** { *; }
-dontwarn com.google.firebase.**
-keep class com.google.android.gms.** { *; }
-dontwarn com.google.android.gms.**

# React Native WebView
-keep class com.reactnativecommunity.webview.** { *; }
-dontwarn com.reactnativecommunity.webview.**

# React Native Vector Icons
-keep class com.oblador.vectoricons.** { *; }
-dontwarn com.oblador.vectoricons.**

# React Native FS, Blob Util
-keep class com.rnfs.** { *; }
-dontwarn com.rnfs.**
-keep class com.ReactNativeBlobUtil.** { *; }
-dontwarn com.ReactNativeBlobUtil.**

# React Native Maps & Directions
-keep class com.airbnb.android.react.maps.** { *; }
-dontwarn com.airbnb.android.react.maps.**

# Handle ViewManagerWithGeneratedInterface duplicate (provided by react-native-maps)
-keep class com.facebook.react.uimanager.ViewManagerWithGeneratedInterface { *; }
-dontwarn com.facebook.react.uimanager.ViewManagerWithGeneratedInterface

# Image Picker
-keep class com.reactnative.ivpusic.imagepicker.** { *; }
-dontwarn com.reactnative.ivpusic.imagepicker.**

# React Navigation & Gesture Handler
-keep class com.swmansion.** { *; }
-dontwarn com.swmansion.**

# Prevent removal of model classes (adjust your.package.name if needed)
-keep class com.psinspection.model.** { *; }

# okhttp / okio (used by Apollo, Sentry, etc.)
-dontwarn okhttp3.**
-dontwarn okio.**
-keep class okhttp3.** { *; }
-keep class okio.** { *; }

# Sentry
-keep class io.sentry.** { *; }
-dontwarn io.sentry.**

# Suppress all other library warnings
-dontwarn javax.annotation.**
-dontwarn org.codehaus.mojo.**
-dontwarn sun.misc.**