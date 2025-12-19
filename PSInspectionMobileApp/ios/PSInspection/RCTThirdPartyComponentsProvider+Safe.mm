#import <Foundation/Foundation.h>
#import <objc/runtime.h>

// Runtime swizzling to safely handle nil components in thirdPartyFabricComponents
// This constructor runs when the library is loaded, before app initialization
__attribute__((constructor))
static void swizzleThirdPartyComponentsProvider() {
  // Find the RCTThirdPartyComponentsProvider class
  Class providerClass = NSClassFromString(@"RCTThirdPartyComponentsProvider");
  if (!providerClass) {
    NSLog(@"[RCTThirdPartyComponentsProvider+Safe] RCTThirdPartyComponentsProvider class not found - this is normal if Fabric is not enabled");
    return;
  }
  
  SEL originalSelector = @selector(thirdPartyFabricComponents);
  Method originalMethod = class_getClassMethod(providerClass, originalSelector);
  
  if (!originalMethod) {
    NSLog(@"[RCTThirdPartyComponentsProvider+Safe] thirdPartyFabricComponents method not found");
    return;
  }
  
  // Get the original implementation
  NSDictionary<NSString *, Class> * (*originalImp)(Class, SEL) = 
    (NSDictionary<NSString *, Class> * (*)(Class, SEL))method_getImplementation(originalMethod);
  
  // Create a safe block-based implementation
  NSDictionary<NSString *, Class> * (^safeBlock)(void) = ^NSDictionary<NSString *, Class> * {
    // Call the original implementation
    NSDictionary<NSString *, Class> *originalComponents = originalImp(providerClass, originalSelector);
    
    if (!originalComponents || originalComponents.count == 0) {
      NSLog(@"[RCTThirdPartyComponentsProvider+Safe] No components to register");
      return @{};
    }
    
    // Filter out nil values safely
    NSMutableDictionary<NSString *, Class> *safeComponents = [NSMutableDictionary new];
    NSInteger skippedCount = 0;
    
    [originalComponents enumerateKeysAndObjectsUsingBlock:^(NSString * _Nonnull key, Class _Nonnull obj, BOOL * _Nonnull stop) {
      if (obj != nil && obj != [NSNull null]) {
        safeComponents[key] = obj;
      } else {
        skippedCount++;
        NSLog(@"[RCTThirdPartyComponentsProvider+Safe] ⚠️ WARNING: Component '%@' is nil, skipping registration", key);
      }
    }];
    
    if (skippedCount > 0) {
      NSLog(@"[RCTThirdPartyComponentsProvider+Safe] Filtered %ld nil components. Registered %lu safe components (from %lu total)", 
            (long)skippedCount, (unsigned long)safeComponents.count, (unsigned long)originalComponents.count);
    } else {
      NSLog(@"[RCTThirdPartyComponentsProvider+Safe] Successfully registered %lu components", 
            (unsigned long)safeComponents.count);
    }
    
    return [safeComponents copy];
  };
  
  // Replace the method implementation with our safe version
  IMP newImplementation = imp_implementationWithBlock(safeBlock);
  method_setImplementation(originalMethod, newImplementation);
  
  NSLog(@"[RCTThirdPartyComponentsProvider+Safe] ✅ Successfully installed safe thirdPartyFabricComponents handler");
}

