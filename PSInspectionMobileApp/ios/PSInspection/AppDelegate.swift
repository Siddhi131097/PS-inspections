import UIKit
import React
import React_RCTAppDelegate
import ReactAppDependencyProvider
import GoogleMaps
import FirebaseCore
import RNBranch
import OneSignalFramework

@main
class AppDelegate: RCTAppDelegate {
  // override func application(_ application: UIApplication, didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey : Any]? = nil) -> Bool {
  //   self.moduleName = "PSInspection"
  //   self.dependencyProvider = RCTAppDependencyProvider()

  //   // You can add your custom initial props in the dictionary below.
  //   // They will be passed down to the ViewController used by React Native.
  //   self.initialProps = [:]
  //   FirebaseApp.configure()

  //   // Provide Google Maps API Key
  //   GMSServices.provideAPIKey("AIzaSyC81IAA5AThaEHlEvnCC3oS5AtCjBiOdVc")

  //   // Initialize RNBranch session
  //   RNBranch.initSession(launchOptions: launchOptions, isReferrable: true)

  //   return super.application(application, didFinishLaunchingWithOptions: launchOptions)
  // }

  override func application(_ application: UIApplication, didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey : Any]? = nil) -> Bool {
  self.moduleName = "PSInspection"
  self.dependencyProvider = RCTAppDependencyProvider()
  self.initialProps = [:]

  FirebaseApp.configure()
  GMSServices.provideAPIKey("AIzaSyC81IAA5AThaEHlEvnCC3oS5AtCjBiOdVc")
  RNBranch.initSession(launchOptions: launchOptions, isReferrable: true)

  // ✅ Initialize OneSignal
  OneSignal.initialize("b2e19875-01fb-472b-8651-a17fe89e8260", withLaunchOptions: launchOptions)

  // Optional: Prompt for push
  OneSignal.Notifications.requestPermission({ accepted in
    print("User accepted notifications: \(accepted)")
  }, fallbackToSettings: true)

  return super.application(application, didFinishLaunchingWithOptions: launchOptions)
}


  // Handle URL for Branch
  override func application(_ app: UIApplication, open url: URL, options: [UIApplication.OpenURLOptionsKey : Any] = [:]) -> Bool {
    let handledByBranch = RNBranch.application(app, open: url, options: options)
    return handledByBranch
  }

  // // Continue user activity for Branch
  override func application(_ application: UIApplication, continue userActivity: NSUserActivity, restorationHandler: @escaping ([UIUserActivityRestoring]?) -> Void) -> Bool {
    RNBranch.continue(userActivity)
    return true
  }

  override func sourceURL(for bridge: RCTBridge) -> URL? {
    self.bundleURL()
  }

  override func bundleURL() -> URL? {
#if DEBUG
    return RCTBundleURLProvider.sharedSettings().jsBundleURL(forBundleRoot: "index")
#else
    return Bundle.main.url(forResource: "main", withExtension: "jsbundle")
#endif
  }
}
