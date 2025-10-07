# MAP HMS Mobile - Smoke Tests

## Basic Launch & Login Flow

### Prerequisites
- iOS Simulator or Android Emulator running
- API server running on `http://localhost:8000`
- Valid test credentials

### Test Steps

1. **App Launch**
   ```bash
   # Start Metro bundler
   npx react-native start
   
   # Run on iOS
   npx react-native run-ios
   
   # Run on Android
   npx react-native run-android
   ```

2. **Login Flow**
   - App should show login screen
   - Enter test credentials:
     - Email: `student@test.com`
     - Password: `password123`
   - Tap "Login" button
   - Should navigate to role-specific dashboard

3. **Navigation Test**
   - Verify role-based navigation works
   - Test deep linking (if implemented)
   - Check back button behavior

4. **API Connectivity**
   - Verify API calls work
   - Check error handling for network failures
   - Test offline behavior

### Expected Results
- App launches without crashes
- Login succeeds with valid credentials
- Navigation works correctly
- API calls return expected data
- Error states are handled gracefully

### Troubleshooting
- Check Metro bundler logs for JavaScript errors
- Verify API server is running and accessible
- Check device/simulator network connectivity
- Review console logs for authentication issues



