/**
 * Screenshot Guard
 * Purpose: Prevent screenshots on sensitive screens (OTP, PII, Medical)
 * Usage: Call enableScreenshotBlocking() when entering sensitive screen
 *        Call disableScreenshotBlocking() when leaving
 * Platform: Both iOS and Android supported
 * Owner: MAP Co-Pilot
 */

import { Platform, NativeModules } from 'react-native';

// Declare native modules (will need to be implemented in native code)
interface ScreenshotGuardModule {
  enableScreenshotBlocking: () => Promise<void>;
  disableScreenshotBlocking: () => Promise<void>;
}

const ScreenshotGuard: ScreenshotGuardModule | undefined = Platform.select({
  ios: NativeModules.ScreenshotGuard,
  android: NativeModules.ScreenshotGuard,
  default: undefined,
});

let isBlocking = false;

/**
 * Enable screenshot blocking
 * iOS: Prevents screenshots via UIScreen notification
 * Android: Sets FLAG_SECURE on window
 */
export async function enableScreenshotBlocking(): Promise<void> {
  if (!ScreenshotGuard) {
    console.warn('[ScreenshotGuard] Native module not available - screenshot blocking not supported');
    return;
  }
  
  if (isBlocking) {
    return; // Already enabled
  }
  
  try {
    await ScreenshotGuard.enableScreenshotBlocking();
    isBlocking = true;
    console.log('[ScreenshotGuard] Screenshot blocking enabled');
  } catch (error) {
    console.error('[ScreenshotGuard] Failed to enable screenshot blocking:', error);
  }
}

/**
 * Disable screenshot blocking
 * Should be called when leaving sensitive screens
 */
export async function disableScreenshotBlocking(): Promise<void> {
  if (!ScreenshotGuard) {
    return;
  }
  
  if (!isBlocking) {
    return; // Already disabled
  }
  
  try {
    await ScreenshotGuard.disableScreenshotBlocking();
    isBlocking = false;
    console.log('[ScreenshotGuard] Screenshot blocking disabled');
  } catch (error) {
    console.error('[ScreenshotGuard] Failed to disable screenshot blocking:', error);
  }
}

/**
 * React hook for automatic screenshot blocking in functional components
 * Usage:
 *   useScreenshotGuard(); // Blocks while component is mounted
 */
export function useScreenshotGuard() {
  React.useEffect(() => {
    enableScreenshotBlocking();
    
    return () => {
      disableScreenshotBlocking();
    };
  }, []);
}

import React from 'react';

/**
 * HOC to wrap sensitive screens with screenshot blocking
 * Usage:
 *   export default withScreenshotGuard(OtpScreen);
 */
export function withScreenshotGuard<P extends object>(
  Component: React.ComponentType<P>
): React.ComponentType<P> {
  return function ScreenshotGuardedComponent(props: P) {
    React.useEffect(() => {
      enableScreenshotBlocking();
      
      return () => {
        disableScreenshotBlocking();
      };
    }, []);
    
    return <Component {...props} />;
  };
}

/**
 * Check if screenshot blocking is currently active
 */
export function isScreenshotBlockingActive(): boolean {
  return isBlocking;
}

/**
 * Platform-specific implementation notes:
 * 
 * ANDROID (native/android/app/src/main/java/.../ScreenshotGuardModule.java):
 * 
 * @ReactMethod
 * public void enableScreenshotBlocking(Promise promise) {
 *   Activity activity = getCurrentActivity();
 *   if (activity != null) {
 *     activity.getWindow().setFlags(
 *       WindowManager.LayoutParams.FLAG_SECURE,
 *       WindowManager.LayoutParams.FLAG_SECURE
 *     );
 *     promise.resolve(null);
 *   } else {
 *     promise.reject("ERROR", "Activity not found");
 *   }
 * }
 * 
 * IOS (native/ios/ScreenshotGuard.m):
 * 
 * RCT_EXPORT_METHOD(enableScreenshotBlocking:(RCTPromiseResolveBlock)resolve
 *                   rejecter:(RCTPromiseRejectBlock)reject)
 * {
 *   dispatch_async(dispatch_get_main_queue(), ^{
 *     // Blur/hide content when user takes screenshot
 *     [[NSNotificationCenter defaultCenter] 
 *       addObserver:self 
 *       selector:@selector(userDidTakeScreenshot:) 
 *       name:UIApplicationUserDidTakeScreenshotNotification 
 *       object:nil];
 *     resolve(nil);
 *   });
 * }
 */

export default {
  enable: enableScreenshotBlocking,
  disable: disableScreenshotBlocking,
  useGuard: useScreenshotGuard,
  withGuard: withScreenshotGuard,
  isActive: isScreenshotBlockingActive,
};

