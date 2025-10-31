# 📱 MAP-HMS Mobile App Testing Guide

## 🎯 Overview

This guide will help your colleagues set up and test both the Student and Staff mobile applications for the MAP-HMS system. The apps are built with React Native 0.82 and support both Android and iOS platforms.

## 🚀 Quick Setup (5 Minutes)

### Prerequisites

Before starting, ensure you have:

- **Node.js 18+** (Download from [nodejs.org](https://nodejs.org/))
- **Android Studio** (for Android testing)
- **Xcode** (for iOS testing - Mac only)
- **Git** (for cloning the repository)

### 1. Clone and Install

```bash
# Clone the repository
git clone https://github.com/paragmasteh/mapmars.git
cd mapmars

# Install mobile dependencies
cd mobile
npm install
```

### 2. Environment Setup

```bash
# Copy environment files
cp .env.example .env

# Edit the .env file with your API endpoints
# The default configuration should work for testing
```

### 3. Run the Apps

#### For Android:
```bash
# Student App
npx react-native run-android --variant=studentDebug

# Staff App  
npx react-native run-android --variant=staffDebug
```

#### For iOS (Mac only):
```bash
# Install iOS dependencies
cd ios && pod install && cd ..

# Student App
npx react-native run-ios --scheme=StudentApp

# Staff App
npx react-native run-ios --scheme=StaffApp
```

## 📱 App Variants Explained

### Student App (`studentDebug`)
- **Target Users**: Students living in hostels
- **Key Features**: Gate passes, attendance, complaints, profile
- **Login**: Phone number + OTP
- **Test Phone**: `+91 98765 43210` (OTP: `123456`)

### Staff App (`staffDebug`)
- **Target Users**: Hostel staff (Guards, Wardens, Supervisors, etc.)
- **Key Features**: Role-based dashboards, gate operations, approvals
- **Login**: Phone number + OTP
- **Test Phone**: `+91 98765 43211` (OTP: `123456`)

## 🧪 Testing Scenarios

### Student App Testing

#### 1. Authentication Flow
```
1. Open Student App
2. Enter phone number: +91 98765 43210
3. Enter OTP: 123456
4. Verify successful login
5. Check profile information displays correctly
```

#### 2. Gate Pass Management
```
1. Navigate to "Gate Pass" section
2. Create a new gate pass request
3. Fill in details (purpose, duration, etc.)
4. Submit request
5. Check request appears in "My Requests"
6. Test offline mode (airplane mode)
7. Verify request syncs when back online
```

#### 3. Attendance Tracking
```
1. Go to "Attendance" section
2. View attendance calendar
3. Check attendance statistics
4. Test different date ranges
```

#### 4. Complaints System
```
1. Navigate to "Complaints"
2. Create a new complaint
3. Add description and category
4. Submit complaint
5. Check complaint status updates
```

### Staff App Testing

#### 1. Role-Based Login
```
1. Open Staff App
2. Login with different staff roles:
   - Guard: +91 98765 43211 (OTP: 123456)
   - Warden: +91 98765 43212 (OTP: 123456)
   - HK Supervisor: +91 98765 43213 (OTP: 123456)
   - RM Supervisor: +91 98765 43214 (OTP: 123456)
3. Verify different dashboards appear
```

#### 2. Guard Operations
```
1. Login as Guard
2. Test QR Scanner functionality
3. Test Gate Entry/Exit screens
4. Test Visitor Management
5. Test Security Incident reporting
6. Test Emergency Exit functionality
7. Test offline mode operations
```

#### 3. Warden Operations
```
1. Login as Warden
2. Test Gate Pass Approvals
3. Test Attendance Management
4. Test Daily Checklist
5. Test Room Management
6. Test offline sync capabilities
```

#### 4. Supervisor Operations
```
1. Login as HK/RM Supervisor
2. Test Ticket Management system
3. Create new tickets
4. Assign tickets to staff
5. Update ticket status
6. Add comments to tickets
7. Test filtering and search
```

## 🔧 Troubleshooting

### Common Issues

#### 1. Metro Bundler Issues
```bash
# Clear Metro cache
npx react-native start --reset-cache

# Or clear npm cache
npm start -- --reset-cache
```

#### 2. Android Build Issues
```bash
# Clean Android build
cd android
./gradlew clean
cd ..
npx react-native run-android
```

#### 3. iOS Build Issues
```bash
# Clean iOS build
cd ios
rm -rf build
pod install
cd ..
npx react-native run-ios
```

#### 4. Dependencies Issues
```bash
# Clear node_modules and reinstall
rm -rf node_modules
npm install

# For iOS, also reinstall pods
cd ios && pod install && cd ..
```

### Network Issues

#### API Connection Problems
1. Check if backend is running on `http://localhost:8000`
2. Verify API endpoints in `.env` file
3. Check network connectivity
4. Test with different network conditions

#### Offline Testing
1. Enable airplane mode
2. Perform various actions
3. Check offline indicators appear
4. Re-enable network
5. Verify actions sync properly

## 📊 Test Data

### Pre-configured Test Users

#### Students
- **Phone**: `+91 98765 43210`
- **Name**: John Doe
- **Hostel**: Boys Hostel A, Room 101
- **Status**: Active

#### Staff Users
- **Guard**: `+91 98765 43211` - John Smith
- **Warden**: `+91 98765 43212` - Sarah Johnson  
- **HK Supervisor**: `+91 98765 43213` - Mike Wilson
- **RM Supervisor**: `+91 98765 43214` - Lisa Brown
- **Campus Manager**: `+91 98765 43215` - David Lee
- **Rector**: `+91 98765 43216` - Dr. Emily Davis

### Test Scenarios Data

#### Gate Passes
- Pending approval requests
- Approved requests
- Rejected requests
- Emergency exits

#### Tickets
- Maintenance issues
- Cleaning requests
- Security incidents
- Supply requests

#### Attendance
- Present students
- Absent students
- Late arrivals
- Room-wise attendance

## 🎯 Testing Checklist

### Student App
- [ ] Login/Logout functionality
- [ ] Gate pass creation and tracking
- [ ] Attendance viewing
- [ ] Complaint submission
- [ ] Profile management
- [ ] Notices viewing
- [ ] Offline mode operations
- [ ] Push notifications (if enabled)

### Staff App
- [ ] Role-based login
- [ ] Dashboard functionality per role
- [ ] Gate operations (Guard)
- [ ] Approval workflows (Warden)
- [ ] Ticket management (Supervisors)
- [ ] Attendance management
- [ ] Offline sync capabilities
- [ ] Emergency procedures

### Cross-Platform
- [ ] Android functionality
- [ ] iOS functionality (if available)
- [ ] Performance testing
- [ ] Memory usage
- [ ] Battery optimization
- [ ] Network resilience

## 📱 Device Testing

### Recommended Test Devices

#### Android
- **Physical**: Samsung Galaxy S21+, OnePlus 9, Pixel 6
- **Emulator**: API 30+ (Android 11+)
- **Screen Sizes**: Test on different screen sizes

#### iOS (if available)
- **Physical**: iPhone 12+, iPhone 13+
- **Simulator**: iOS 14+ simulators
- **Screen Sizes**: Test on different screen sizes

### Performance Testing
- App launch time
- Screen transition smoothness
- Memory usage monitoring
- Battery consumption
- Network efficiency

## 🐛 Bug Reporting

When reporting bugs, please include:

1. **Device Information**
   - Device model and OS version
   - App version and build number
   - Network conditions

2. **Steps to Reproduce**
   - Detailed step-by-step instructions
   - Expected vs actual behavior
   - Screenshots or videos if possible

3. **Logs**
   - Metro bundler logs
   - Device logs (if available)
   - Network request logs

## 📞 Support

### Getting Help
- Check this guide first
- Review the main README.md
- Check GitHub issues
- Contact the development team

### Useful Commands
```bash
# Check app status
npx react-native doctor

# View logs
npx react-native log-android
npx react-native log-ios

# Debug mode
npx react-native run-android --variant=studentDebug --verbose
```

---

**Happy Testing! 🎉**

This guide should help your colleagues quickly set up and thoroughly test both mobile applications. The apps are designed to work seamlessly across different devices and network conditions, with robust offline capabilities for real-world usage scenarios.
