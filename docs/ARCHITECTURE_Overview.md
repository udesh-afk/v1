# MAP-HMS Architecture Overview

High-level system architecture and component relationships for the MAP-HMS multi-tenant hostel management system.

## System Architecture

```mermaid
graph TB
    subgraph "Client Layer"
        MA[Mobile App - Students]
        MG[Mobile App - Guards]
        WA[Web Admin - Filament]
    end
    
    subgraph "API Layer"
        AL[Laravel API v1]
        AF[Authentication & Authorization]
        AM[Multi-tenant Middleware]
        AR[Rate Limiting]
    end
    
    subgraph "Business Logic"
        BL[Domain Services]
        BP[Policies & Guards]
        BJ[Background Jobs]
        BF[Feature Flags]
    end
    
    subgraph "Data Layer"
        DB[(SQLite Database)]
        CACHE[Redis Cache]
        QUEUE[Queue System]
        FILES[File Storage]
    end
    
    subgraph "External Services"
        SMS[MSG91 SMS]
        EMAIL[SendGrid Email]
        PUSH[FCM Push]
        PAY[Razorpay Payments]
        S3[AWS S3 Storage]
    end
    
    MA --> AL
    MG --> AL
    WA --> AL
    
    AL --> AF
    AL --> AM
    AL --> AR
    
    AF --> BL
    AM --> BL
    AR --> BL
    
    BL --> BP
    BL --> BJ
    BL --> BF
    
    BP --> DB
    BJ --> DB
    BF --> CACHE
    
    BJ --> QUEUE
    BJ --> SMS
    BJ --> EMAIL
    BJ --> PUSH
    BJ --> PAY
    BJ --> S3
    
    AL --> FILES
```

## Multi-Tenant Architecture

MAP-HMS implements a **multi-tenant architecture** with the following hierarchy:

```
Tenant (University/Organization)
├── Campus (Physical location)
    ├── Hostel (Residence building)
        ├── Room Block (Floor/Section)
            ├── Room (Individual space)
                ├── Bed (Student allocation)
```

### Tenant Isolation

- **Database Level**: All business tables include `tenant_id`
- **Application Level**: Global scopes enforce tenant isolation
- **Policy Level**: Authorization policies check tenant membership
- **API Level**: Middleware validates tenant access

## Core Components

### 1. Laravel API (`/api`)

**Framework**: Laravel 11 with PHP 8.2+

**Key Features**:
- RESTful API with OpenAPI documentation
- Multi-tenant data isolation
- Role-based access control (RBAC)
- Feature flag system
- Queue-based background processing
- Comprehensive audit logging

**Directory Structure**:
```
app/
├── Domain/          # Business logic modules
├── Http/            # Controllers, Requests, Resources
├── Models/          # Eloquent models
├── Policies/        # Authorization policies
├── Jobs/            # Background jobs
├── Services/        # Business services
├── Filament/        # Admin panel resources
└── Support/         # Utilities and helpers
```

### 2. Filament Admin Panel

**Framework**: Filament v3

**Features**:
- Multi-panel architecture (Campus Manager, Rector, etc.)
- Real-time dashboards and widgets
- Bulk operations and exports
- Role-based UI customization
- Advanced filtering and search

### 3. React Native Mobile Apps

**Framework**: React Native with TypeScript

**Two App Variants**:
- **Student App**: Out-pass requests, notices, attendance
- **Guard App**: Gate operations, visitor management

**Key Features**:
- Offline-first architecture
- Zustand state management
- React Hook Form with Zod validation
- Push notifications (FCM)
- Background sync

## Data Flow Patterns

### 1. Authentication Flow

```mermaid
sequenceDiagram
    participant M as Mobile App
    participant A as API
    participant U as User Model
    participant P as Policy
    
    M->>A: POST /auth/login
    A->>U: Validate credentials
    A->>P: Check login policy
    P-->>A: Authorization result
    A->>M: JWT token + user data
    M->>M: Store token locally
```

### 2. Multi-Tenant Request Flow

```mermaid
sequenceDiagram
    participant C as Client
    participant M as Middleware
    participant P as Policy
    participant S as Service
    participant D as Database
    
    C->>M: API Request + JWT
    M->>M: Extract tenant_id
    M->>P: Check permissions
    P-->>M: Authorized
    M->>S: Business logic
    S->>D: Query with tenant_id
    D-->>S: Filtered results
    S-->>M: Processed data
    M-->>C: JSON response
```

### 3. Offline Sync Flow

```mermaid
sequenceDiagram
    participant MA as Mobile App
    participant Q as Offline Queue
    participant A as API
    participant DB as Database
    
    MA->>Q: Store offline action
    MA->>MA: Continue offline
    MA->>A: Network reconnected
    MA->>Q: Process queued actions
    Q->>A: Send batched requests
    A->>DB: Update database
    A-->>Q: Success/failure
    Q-->>MA: Sync complete
```

## Security Architecture

### Authentication & Authorization

- **JWT Tokens**: Stateless authentication
- **Laravel Sanctum**: Token management
- **Spatie Permissions**: Role-based access control
- **Policy-based Authorization**: Granular permissions

### Data Protection

- **Tenant Isolation**: Database-level separation
- **PII Encryption**: Sensitive data encrypted at rest
- **Audit Logging**: Comprehensive activity tracking
- **Input Validation**: Strict request validation

### API Security

- **Rate Limiting**: Per-tenant and per-user limits
- **CORS Configuration**: Controlled cross-origin access
- **Request Validation**: RFC7807 error responses
- **HMAC Verification**: Webhook signature validation

## Integration Architecture

### External Services

| Service | Purpose | Integration Method |
|---------|---------|-------------------|
| **MSG91** | SMS notifications | REST API with DLT |
| **SendGrid** | Email notifications | REST API with templates |
| **FCM** | Push notifications | REST API with topics |
| **Razorpay** | Payment processing | REST API with webhooks |
| **AWS S3** | File storage | Presigned URLs |

### Webhook Handling

```mermaid
graph LR
    ES[External Service]
    WH[Webhook Endpoint]
    VF[HMAC Verification]
    DL[Duplicate Check]
    PJ[Process Job]
    Q[Queue]
    
    ES --> WH
    WH --> VF
    VF --> DL
    DL --> PJ
    PJ --> Q
```

## Performance Considerations

### Database Optimization

- **Indexing Strategy**: Tenant-scoped indexes
- **Query Optimization**: Eager loading, N+1 prevention
- **Connection Pooling**: Efficient database connections

### Caching Strategy

- **Redis Cache**: Session storage, feature flags
- **Application Cache**: Computed values, API responses
- **CDN**: Static asset delivery

### Mobile Optimization

- **Offline Storage**: SQLite for local data
- **Image Optimization**: Compressed uploads
- **Background Sync**: Efficient data synchronization

## Deployment Architecture

### Development Environment

- **Local Development**: Laravel Valet or Docker
- **Database**: SQLite for simplicity
- **Queue**: Sync driver for testing

### Production Environment

- **Web Server**: Nginx with PHP-FPM
- **Database**: PostgreSQL with read replicas
- **Queue**: Redis with Horizon monitoring
- **Storage**: AWS S3 with CloudFront CDN
- **Monitoring**: Sentry error tracking

## Monitoring & Observability

### Application Monitoring

- **Error Tracking**: Sentry integration
- **Performance Metrics**: Laravel Telescope (dev)
- **Queue Monitoring**: Laravel Horizon
- **Audit Logs**: Comprehensive activity tracking

### Business Metrics

- **Dashboard Widgets**: Real-time KPIs
- **Export Reports**: CSV/Excel downloads
- **Analytics Integration**: Segment.com (mobile)

---

*Architecture version: v1.1*
*Owner: MAP Co-Pilot*
