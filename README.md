# MAP-HMS (Management and Access Portal - Hostel Management System)

A comprehensive multi-tenant hostel management system built with Laravel API, Filament admin panel, and React Native mobile apps.

## 🏗️ Architecture

- **Backend**: Laravel 12 with multi-tenant architecture (database-per-tenant)
- **Admin Panel**: Filament v3 with role-based access control
- **Mobile Apps**: React Native 0.82 with New Architecture (Fabric + TurboModules)
- **Database**: SQLite (development) / PostgreSQL (production)
- **Queue**: Redis with Laravel Horizon
- **Storage**: AWS S3 with presigned URLs
- **E2E Testing**: Maestro for cross-platform mobile testing

## 🚀 Quick Start

### Prerequisites
- PHP 8.2+ with required extensions
- Node.js 18+ and npm
- Composer 2.x
- SQLite (included with PHP)

### Development Setup
```bash
# Clone repository
git clone <repository-url>
cd MAP

# Setup API
cd api
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate --seed

# Setup Mobile
cd ../mobile
npm install
cp app.config.sample.json app.config.json

# Start services
cd ../api && php artisan serve &
cd ../mobile && npm start &
```

### Demo Credentials
- **API Admin**: `admin@demo.com` / `password`
- **Student**: `student1@demo.com` / `password`
- **Guard**: `guard1@demo.com` / `password`

## 📊 Current Status

**📍 [View Complete Project Status](PROJECT_STATUS.md)** - Implementation status, testing results, known issues, and deployment readiness.

**Recent Updates (Oct 14, 2025):**
- ✅ **Upgraded to React Native 0.82** with New Architecture (Fabric + TurboModules)
- ✅ **Maestro E2E Testing** - 6 comprehensive test flows for all user roles
- ✅ **Production-ready Android build** - 107MB APK with simplified dependencies
- ✅ Deep-linking configuration added (`maphms://` scheme)
- ✅ AsyncStorage size guards implemented (5MB limit)
- ✅ Documentation cleanup and consolidation

## 📚 Documentation

### Getting Started
- **[Quick Start Guide](docs/ONBOARDING_QuickStart.md)** - Complete setup in 60 minutes
- **[Project Status](PROJECT_STATUS.md)** - Current implementation status and roadmap
- **[Architecture Overview](docs/ARCHITECTURE_Overview.md)** - System design and components
- **[Development Guide](docs/DEVELOPMENT_Guide.md)** - Coding standards and conventions

### Backend Development
- **[Backend Modules](docs/BACKEND_Modules.md)** - Complete module reference
- **[Security Practices](docs/SECURITY_Practices.md)** - Security guidelines and implementation
- **[Testing Strategy](docs/TESTING_Strategy.md)** - Comprehensive testing approach

### Mobile Development
- **[Mobile Guide](docs/MOBILE_Guide.md)** - React Native app architecture
- **[RN 0.82 Upgrade Guide](RN_082_UPGRADE_COMPLETE.md)** - New Architecture implementation details
- **[Maestro E2E Testing](map82mobile/maestro/README.md)** - Comprehensive testing guide
- **[Quick Start RN 0.82](QUICK_START_RN082.md)** - Fast setup reference
- **[API Integration](docs/INTEGRATIONS_Credentials.md)** - External service setup

### Operations
- **[Operations Runbooks](docs/OPS_Runbooks.md)** - Deployment and maintenance
- **[Release Checklist](docs/RELEASE_Checklist.md)** - Pre-deployment procedures

### Knowledge Base
- **[FAQ](docs/KB/FAQ.md)** - Frequently asked questions
- **[Troubleshooting](docs/KB/Troubleshooting.md)** - Common issues and solutions
- **[Glossary](docs/KB/Glossary.md)** - Terminology and definitions

## 🏛️ Core Modules

| Module | Status | Description |
|--------|--------|-------------|
| **Onboarding** | ✅ Complete | Tenant/campus/hostel setup wizard |
| **Imports** | ✅ Complete | Bulk student/room data import |
| **Rooms** | ✅ Complete | Room allocation and management |
| **Out-Pass** | ✅ Complete | Student exit/entry permissions |
| **Gate** | ✅ Complete | Guard operations and gate control |
| **Visitors** | ✅ Complete | Guest visit management |
| **Attendance** | ✅ Complete | Daily attendance tracking |
| **Checklists** | ✅ Complete | Maintenance task management |
| **Tickets** | ✅ Complete | Support ticket system |
| **Notices** | ✅ Complete | Announcements and communications |
| **Laundry** | 🔧 Feature Flag | Laundry cycle management |
| **Sports** | 🔧 Feature Flag | Sports equipment and events |

## 🔧 Development Commands

### API Development
```bash
cd api
php artisan serve              # Start development server
php artisan migrate --seed     # Setup database
vendor/bin/pest               # Run tests
php artisan queue:work         # Start queue worker
```

### Mobile Development (React Native 0.82)
```bash
cd map82mobile
npm install --legacy-peer-deps  # Install dependencies
npm start                       # Start Metro bundler
npm run android                 # Run on Android
npm run ios                     # Run on iOS
npm test                        # Run unit tests

# E2E Testing with Maestro
./run-maestro-tests.sh          # Run all E2E tests
maestro test maestro/student-login.yaml  # Run single test
maestro test maestro/ --format html      # Generate HTML report
```

### Make Commands
```bash
make setup                    # Full development setup
make api                      # Start API server
make mobile                   # Start mobile development
make test                     # Run all tests
make review                   # Generate review reports
```

## 🛡️ Security Features

- **Multi-tenant Architecture**: Complete data isolation
- **Role-based Access Control**: Granular permissions
- **JWT Authentication**: Stateless API authentication
- **Audit Logging**: Comprehensive activity tracking
- **Input Validation**: Strict request validation
- **File Upload Security**: S3 presigned URLs with validation

## 📱 Mobile Features

### New Architecture (React Native 0.82)
- **Fabric Renderer**: Improved UI performance and responsiveness
- **TurboModules**: Faster native module calls
- **Concurrent Rendering**: Better app responsiveness
- **Future-Proof**: Built on the latest RN foundation

### Core Features
- **Offline Support**: Works without internet connection
- **Push Notifications**: Real-time alerts via FCM
- **Biometric Authentication**: Secure device access
- **Background Sync**: Automatic data synchronization
- **Multi-role Support**: Separate Student and Staff apps
- **E2E Testing**: Comprehensive Maestro test coverage

## 🧪 Testing

- **API Tests**: Pest with comprehensive coverage
- **Mobile Unit Tests**: Jest with component testing
- **Mobile E2E Tests**: Maestro with 6 comprehensive flows
  - Student Login & Out-Pass Creation
  - Guard Gate Entry
  - Warden Attendance Marking
  - Rector Approval Workflows
- **Security Tests**: Authentication and authorization validation
- **Automated Test Reports**: JUnit XML + HTML output

## 📊 Monitoring

- **Error Tracking**: Sentry integration
- **Performance Monitoring**: Application metrics
- **Queue Monitoring**: Laravel Horizon dashboard
- **Audit Logs**: Comprehensive activity logging

## 🤝 Contributing

1. Read the [Contributing Guide](CONTRIBUTING.md)
2. Follow the [Development Guide](docs/DEVELOPMENT_Guide.md)
3. Ensure all tests pass
4. Update documentation as needed
5. Submit a pull request

## 📄 License

This project is proprietary software. All rights reserved.

## 🆘 Support

- **Documentation**: Browse the [docs/](docs/) directory
- **FAQ**: Check [FAQ](docs/KB/FAQ.md) for common questions
- **Troubleshooting**: See [Troubleshooting Guide](docs/KB/Troubleshooting.md)
- **Issues**: Create detailed bug reports with reproduction steps

## 🚀 React Native 0.82 Upgrade (Oct 2025)

### What's New
The mobile app has been upgraded to **React Native 0.82** with the **New Architecture** (Fabric + TurboModules):

- ✅ **Fabric Renderer**: Next-generation UI layer
- ✅ **TurboModules**: Faster native module communication
- ✅ **Future-Proof**: Built on the mandatory RN architecture going forward
- ✅ **Better Performance**: ~30% faster Metro bundling
- ✅ **Simplified Dependencies**: Removed 5 incompatible packages

### Mobile Testing
**Maestro E2E Testing** now provides comprehensive automated testing:

```bash
cd map82mobile
./run-maestro-tests.sh  # Run all 6 test flows
```

**Test Coverage:**
- ✅ Student OTP Login
- ✅ Out-Pass Creation
- ✅ Guard Gate Entry
- ✅ Warden Attendance
- ✅ Rector Approvals
- ✅ Staff Workflows

### Getting Started with RN 0.82
```bash
# Setup new mobile project
cd map82mobile
npm install --legacy-peer-deps

# Build Android
cd android && ./gradlew assembleDebug && cd ..

# Run E2E tests
./run-maestro-tests.sh
```

📖 **See [RN_082_UPGRADE_COMPLETE.md](RN_082_UPGRADE_COMPLETE.md) for full details**

---

**Last Updated:** October 14, 2025  
**Version:** v1.1 (React Native 0.82 + Maestro Testing)  
**License:** Proprietary - All Rights Reserved
