# 🏢 MAP-HMS - Multi-Tenant Hostel Management System

[![React Native](https://img.shields.io/badge/React_Native-0.82-blue.svg)](https://reactnative.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-blue.svg)](https://www.typescriptlang.org/)
[![Laravel](https://img.shields.io/badge/Laravel-11.x-red.svg)](https://laravel.com/)
[![Filament](https://img.shields.io/badge/Filament-3.x-orange.svg)](https://filamentphp.com/)
[![License](https://img.shields.io/badge/License-Proprietary-red.svg)]()

> v1.3 status: Demo-ready, UAT tag `v1.3-uat` published. See `PROJECT_STATUS.md` for detailed module coverage and `api_spec_v_1_1.md` for contracts.

A comprehensive multi-tenant hostel management system designed for educational institutions across India. Built with modern web and mobile technologies, featuring complete role-based access control, offline capabilities, and production-ready architecture.

## 🎯 Project Overview

MAP-HMS is a complete hostel management solution that provides:

- **Multi-tenant Architecture**: Database-per-tenant isolation for complete data security
- **Dual Mobile Apps**: Separate Student and Staff applications built with React Native 0.82
- **Web Admin Panels**: Four distinct admin interfaces for different user roles
- **Offline-First Design**: Mobile apps work seamlessly offline with automatic sync
- **Role-Based Security**: Granular permissions and step-up authentication
- **Production Ready**: Complete with monitoring, logging, and deployment configurations

## 🏗️ Architecture

### System Components

```
MAP-HMS System
├── 🌐 Web Applications (Laravel + Filament)
│   ├── Super Admin Panel (System-wide management)
│   ├── Campus Manager Panel (Tenant administration)
│   ├── Rector Panel (College oversight)
│   └── College Management Panel (Read-only analytics)
│
├── 📱 Mobile Applications (React Native 0.82)
│   ├── Student App (Self-service features)
│   └── Staff App (Role-based dashboards)
│
└── 🗄️ Database Architecture
    ├── Central Database (Users, Tenants, System Data)
    └── Tenant Databases (Business Data per College)
```

### Technology Stack

**Backend:**
- Laravel 11.x with Filament 3.x
- PostgreSQL with database-per-tenant architecture
- Redis for caching and queues
- AWS S3 for file storage
- Stancl Tenancy for multi-tenancy

**Mobile:**
- React Native 0.82 with New Architecture
- TypeScript for type safety
- Zustand for state management
- MMKV for secure storage
- React Navigation v7

**Infrastructure:**
- Docker for containerization
- Railway for deployment
- GitHub Actions for CI/CD
- Sentry for error tracking

## 🚀 Quick Start

### Prerequisites

- PHP 8.2+
- Node.js 18+
- PostgreSQL 14+
- Redis 6+
- Docker (optional)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/paragmasteh/mapmars.git
   cd mapmars
   ```

2. **Backend Setup**
   ```bash
   cd api
   composer install
   cp .env.example .env
   php artisan key:generate
   php artisan migrate
   php artisan serve
   ```

3. **Mobile Setup**
   ```bash
   cd mobile
   npm install
   
   # For Android
   npx react-native run-android --variant=studentDebug
   npx react-native run-android --variant=staffDebug
   
   # For iOS (Mac only)
   cd ios && pod install && cd ..
   npx react-native run-ios --scheme=StudentApp
   npx react-native run-ios --scheme=StaffApp
   ```

   **📱 For detailed mobile testing guide, see [MOBILE_APP_TESTING_GUIDE.md](MOBILE_APP_TESTING_GUIDE.md)**

4. **Access Applications**
   - Super Admin: `http://localhost:8000/admin`
   - Campus Manager: `http://demo-college.localhost:8000/campus-manager`
   - Rector: `http://demo-college.localhost:8000/rector`

## 📱 Mobile Applications

### 🎓 Student App Features
- **Gate Pass Management**: Create, track, and manage leave requests
- **Attendance Tracking**: View attendance records and statistics
- **Complaints System**: Submit and track complaints with photo evidence
- **Support Tickets**: Create and manage support requests
- **Profile Management**: Update personal information and preferences
- **Notices**: View campus notices and announcements
- **Payment Status**: Track fee payments and dues
- **Sports Booking**: Book sports facilities and equipment
- **Laundry Requests**: Submit laundry service requests
- **Offline Support**: Work offline with automatic sync when online

### 👥 Staff App Features
- **Role-Based Dashboards**: Customized interfaces for each staff role
- **Gate Operations**: QR scanning, entry/exit management, visitor handling
- **Attendance Management**: Mark and manage student attendance
- **Approval Workflows**: Gate pass approvals with step-up authentication
- **Ticket Management**: Create, assign, and track maintenance tickets
- **Security Incidents**: Report and manage security issues
- **Visitor Management**: Handle visitor approvals and tracking
- **Emergency Procedures**: Quick access to emergency exit procedures
- **Reports & Analytics**: Comprehensive reporting dashboards
- **Offline Support**: Full offline functionality with automatic sync

### 👨‍💼 Staff Roles & Capabilities

#### 1. **Campus Manager**
- Full administrative control over campus operations
- Student management and room allocation
- Staff assignment and oversight
- Comprehensive reporting and analytics

#### 2. **Rector**
- College oversight and monitoring
- High-level analytics and KPIs
- Gate pass monitoring and approvals
- Student performance insights

#### 3. **Warden**
- Hostel management and student oversight
- Gate pass approvals with step-up authentication
- Attendance management and room inspections
- Daily checklist management
- Emergency response coordination

#### 4. **Guard**
- Gate operations and security management
- QR code scanning for student entry/exit
- Visitor management and approvals
- Security incident reporting
- Emergency exit procedures
- Manual gate entry/exit recording

#### 5. **HK Supervisor (Housekeeping)**
- Housekeeping operations management
- Cleaning request handling
- Maintenance ticket management
- Staff scheduling and oversight
- Inventory management

#### 6. **RM Supervisor (Room Management)**
- Room allocation and management
- Room transfer processing
- Room inspection and maintenance
- Ticket management for room issues
- Vacancy management

#### 7. **Laundry Manager**
- Laundry service operations
- Request processing and tracking
- Service quality management
- Equipment maintenance

#### 8. **Sports Manager**
- Sports facility management
- Booking and scheduling
- Equipment management
- Activity coordination

### 🔧 Mobile App Technical Features

#### Offline-First Architecture
- **Offline Queue**: Actions queued when offline, sync when online
- **Optimistic Updates**: UI updates immediately for better UX
- **Conflict Resolution**: Smart handling of sync conflicts
- **Storage Management**: Intelligent local storage management

#### Security Features
- **OTP Authentication**: Phone number + OTP verification
- **Step-Up Authentication**: Additional verification for sensitive actions
- **PII Protection**: Tap-to-reveal for sensitive information
- **Screenshot Blocking**: Prevents screenshots on sensitive screens
- **Secure Storage**: Encrypted local storage for sensitive data

#### Performance Optimizations
- **React Native 0.82**: Latest RN with New Architecture
- **TypeScript**: Full type safety across the app
- **Zustand State Management**: Lightweight and efficient state management
- **MMKV Storage**: Fast and secure local storage
- **Image Optimization**: Efficient image loading and caching

## 🌐 Web Applications

### Super Admin Panel
- **Tenant Management**: Create and manage college tenants
- **Staff Assignment**: Assign staff to different colleges
- **System Monitoring**: Overall system health and analytics
- **Onboarding Wizard**: Guided tenant setup process

### Campus Manager Panel
- **Student Management**: Import, activate, and manage students
- **Room Allocation**: Manage hostel rooms and bed assignments
- **Gate Pass Approvals**: Approve/reject student leave requests
- **Attendance Management**: Oversee attendance marking
- **Reports & Exports**: Generate comprehensive reports

### Rector Panel
- **College Oversight**: Monitor campus operations
- **Analytics Dashboard**: Key performance indicators
- **Student Reports**: Academic and attendance insights
- **Gate Pass Monitoring**: Track student movements

### College Management Panel
- **Read-Only Analytics**: View-only access to college data
- **Performance Metrics**: Occupancy, attendance, and operational KPIs
- **Historical Data**: Trends and patterns analysis

## 🔐 Security Features

### Authentication & Authorization
- **OTP-Based Login**: Phone number + OTP verification
- **Role-Based Access Control**: Granular permissions per role
- **Step-Up Authentication**: Additional verification for sensitive operations
- **Multi-Device Support**: One active device per user per app

### Data Protection
- **Tenant Isolation**: Complete database separation
- **PII Protection**: Tap-to-reveal for sensitive information
- **Audit Logging**: Comprehensive activity tracking
- **Secure Storage**: Encrypted local storage on mobile devices

### Compliance
- **MASVS L2**: Mobile Application Security Verification Standard
- **Data Retention**: Configurable retention policies
- **Privacy Controls**: User consent and data management
- **Export Restrictions**: Controlled data exports

## 📊 Key Features

### Multi-Tenancy
- **Database-Per-Tenant**: Complete data isolation
- **Subdomain Routing**: Automatic tenant detection
- **Tenant Switching**: Super admin can switch between tenants
- **Onboarding Wizard**: Automated tenant setup

### Offline Capabilities
- **Offline Queue**: Actions queued when offline
- **Automatic Sync**: Sync when connection restored
- **Storage Management**: Intelligent storage warnings
- **Conflict Resolution**: Handle sync conflicts gracefully

### Mobile Features
- **QR Code Integration**: Student QR for gate operations
- **Camera Integration**: Photo capture for evidence
- **Push Notifications**: Real-time updates and alerts
- **Deep Linking**: Direct navigation to specific features

### Analytics & Reporting
- **Real-Time Dashboards**: Live operational metrics
- **Export Functionality**: CSV/PDF report generation
- **Performance Monitoring**: System health and usage analytics
- **Audit Trails**: Complete activity logging

## 🧪 Testing

### Test Coverage
- **Unit Tests**: 124+ Laravel tests, 50+ React Native tests
- **Integration Tests**: API endpoints and database operations
- **E2E Tests**: Complete user workflows
- **Security Tests**: Authentication and authorization flows
- **Mobile App Tests**: Comprehensive testing across all roles

### Test Commands
```bash
# Backend tests
cd api && php artisan test

# Mobile tests
cd mobile && npm test

# E2E tests
cd api && npm run test:e2e

# Mobile app testing
cd mobile && npm run test:android
cd mobile && npm run test:ios
```

### 🚀 Quick Mobile Testing

#### Test Users (All use OTP: `123456`)
- **Student**: `+91 98765 43210`
- **Guard**: `+91 98765 43211`
- **Warden**: `+91 98765 43212`
- **HK Supervisor**: `+91 98765 43213`
- **RM Supervisor**: `+91 98765 43214`
- **Campus Manager**: `+91 98765 43215`
- **Rector**: `+91 98765 43216`

#### Key Testing Areas
1. **Authentication**: Login/logout with OTP
2. **Offline Mode**: Test with airplane mode enabled
3. **Role-Based Access**: Verify different dashboards per role
4. **Gate Operations**: QR scanning, entry/exit, visitor management
5. **Approval Workflows**: Gate pass approvals with step-up auth
6. **Ticket Management**: Create, assign, and track tickets
7. **Emergency Procedures**: Test emergency exit functionality

**📱 For detailed testing instructions, see [MOBILE_APP_TESTING_GUIDE.md](MOBILE_APP_TESTING_GUIDE.md)**

## 🚀 Deployment

### Production Deployment
- **Railway**: Automated deployment with environment management
- **Docker**: Containerized applications for consistency
- **Environment Variables**: Secure configuration management
- **Database Migrations**: Automated schema updates

### Monitoring & Logging
- **Sentry**: Error tracking and performance monitoring
- **Laravel Horizon**: Queue monitoring and management
- **Custom Logging**: Application-specific logging
- **Health Checks**: System health monitoring

## 📚 Documentation

### Core Documentation
- **[PRD v1.1](prd_v_1_1.md)**: Product Requirements Document
- **[API Specification](api_spec_v_1_1.md)**: Complete API documentation
- **[Data Dictionary](data_dictionary_v_1_1.md)**: Database schema and relationships
- **[Security Plan](SECURITY.md)**: Security controls and threat model
- **[Design System](design_system_v_1_0.md)**: UI/UX guidelines

### Implementation Guides
- **[Quick Start Guide](docs/QUICK_START.md)**: Getting started quickly
- **[Deployment Guide](docs/deployment/README.md)**: Production deployment
- **[Mobile Guide](docs/MOBILE_Guide.md)**: Mobile app development
- **[Testing Strategy](docs/TESTING_Strategy.md)**: Comprehensive testing approach

## 🤝 Contributing

### Development Workflow
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Submit a pull request

### Code Standards
- **PHP**: Follow PSR-12 coding standards
- **TypeScript**: Use strict mode and proper typing
- **Commits**: Use conventional commit messages
- **Documentation**: Update docs for new features

## 📈 Project Status

### ✅ Completed Features
- [x] Multi-tenant architecture with database isolation
- [x] Complete web admin panels (4 roles)
- [x] Mobile applications (Student + Staff)
- [x] Role-based access control
- [x] OTP authentication system
- [x] Offline-first mobile design
- [x] QR code integration
- [x] Comprehensive testing suite
- [x] Production deployment configuration

### 🚧 In Progress
- [ ] iOS App Store submission
- [ ] Android Play Store submission
- [ ] Advanced analytics dashboard
- [ ] Multi-language support
- [ ] Advanced reporting features

### 📋 Roadmap
- [ ] Biometric authentication
- [ ] Advanced offline capabilities
- [ ] Mobile app performance optimization
- [ ] Advanced security features
- [ ] Integration with external systems

## 🏆 Achievements

### Technical Milestones
- **100% Feature Completion**: All PRD v1.1 requirements implemented
- **Modern Architecture**: React Native 0.82 with New Architecture
- **Security Compliance**: MASVS L2 security standards
- **Production Ready**: Complete deployment and monitoring setup
- **Comprehensive Testing**: 200+ automated tests

### Performance Metrics
- **API Response Time**: < 500ms for GET, < 800ms for POST
- **Mobile App Size**: 114MB (Student), 101MB (Staff)
- **Offline Sync**: 100% accuracy for queued actions
- **Test Coverage**: 75%+ across all modules

## 📞 Support

### Getting Help
- **Documentation**: Comprehensive guides in `/docs` folder
- **GitHub Issues**: Report bugs and request features
- **Code Comments**: Inline documentation throughout codebase
- **API Documentation**: OpenAPI specification available

### Contact
- **Repository**: [GitHub - paragmasteh/mapmars](https://github.com/paragmasteh/mapmars)
- **Issues**: [GitHub Issues](https://github.com/paragmasteh/mapmars/issues)
- **Discussions**: [GitHub Discussions](https://github.com/paragmasteh/mapmars/discussions)

## 📄 License

This project is proprietary software developed for MAP HMS system. All rights reserved.

---

**Last Updated**: October 15, 2025  
**Version**: v1.0  
**Status**: ✅ Production Ready

**🎉 MAP-HMS is a complete, production-ready hostel management system! 🎉**