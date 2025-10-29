# 📁 Staff App Implementation - File Structure Guide

**Project:** MAP HMS Staff Mobile App UAT Readiness  
**Date:** October 29, 2025  
**Purpose:** Quick reference for all new files to create

---

## 📱 MOBILE APP (React Native)

### **Phase 1: Critical Blockers**

```
mobile/
├── src/
│   ├── services/
│   │   ├── offline-queue.service.ts               ⭐ NEW - Offline queue management
│   │   └── connection-monitor.service.ts          ⭐ NEW - Network status detection
│   │
│   ├── hooks/
│   │   ├── useOfflineQueue.ts                     ⭐ NEW - Offline queue hook
│   │   └── useNetworkStatus.ts                    ⭐ NEW - Network status hook
│   │
│   ├── components/
│   │   ├── shared/
│   │   │   ├── OfflineIndicator.tsx               ⭐ NEW - Banner showing offline status
│   │   │   ├── QueueStatusBadge.tsx               ⭐ NEW - Shows pending actions count
│   │   │   └── RevealablePII.tsx                  ⭐ NEW (Phase 3) - Tap-to-reveal PII
│   │   │
│   │   ├── guard/
│   │   │   ├── EmergencyExitModal.tsx             ⭐ NEW - Emergency exit UI
│   │   │   ├── VisitorCard.tsx                    ⭐ NEW - Visitor list card
│   │   │   └── PhotoUploader.tsx                  ⭐ NEW - Multi-photo uploader
│   │   │
│   │   ├── warden/
│   │   │   ├── AttendanceStudentRow.tsx           ⭐ ENHANCE - Add unmarked visual
│   │   │   └── UnmarkedBadge.tsx                  ⭐ NEW - Unmarked student badge
│   │   │
│   │   └── supervisor/
│   │       ├── TicketCard.tsx                     ⭐ NEW - Ticket list card
│   │       ├── TicketStatusUpdater.tsx            ⭐ NEW - Status update buttons
│   │       └── ChecklistItemRow.tsx               ⭐ NEW - Checklist item component
│   │
│   ├── screens/
│   │   └── staff/
│   │       ├── GuardVisitorManagementScreen.tsx   ⭐ NEW - Visitor allow/deny
│   │       ├── SecurityIncidentScreen.tsx         ⭐ NEW - Create security incident
│   │       │
│   │       ├── SupervisorTicketsScreen.tsx        ⭐ NEW - Ticket list
│   │       ├── SupervisorTicketDetailScreen.tsx   ⭐ NEW - Ticket detail/update
│   │       ├── SupervisorCreateTicketScreen.tsx   ⭐ NEW - Create new ticket
│   │       ├── SupervisorChecklistDetailScreen.tsx ⭐ NEW - Checklist detail
│   │       │
│   │       ├── SportsBlockoutScreen.tsx           ⭐ NEW (Phase 4) - Blockout management
│   │       │
│   │       ├── LaundryRequestListScreen.tsx       ⭐ NEW (Phase 4) - Laundry jobs list
│   │       ├── LaundryCreateJobScreen.tsx         ⭐ NEW (Phase 4) - Create laundry job
│   │       └── LaundryHandoverScreen.tsx          ⭐ NEW (Phase 4) - Manual verify handover
│   │
│   ├── types/
│   │   ├── visitor.types.ts                       ⭐ NEW - Visitor data types
│   │   ├── incident.types.ts                      ⭐ NEW - Security incident types
│   │   ├── ticket.types.ts                        ⭐ ENHANCE - Add supervisor fields
│   │   └── offline.types.ts                       ⭐ NEW - Offline queue types
│   │
│   └── utils/
│       ├── offline-storage.ts                     ⭐ NEW - AsyncStorage helpers
│       └── photo-upload.ts                        ⭐ NEW - S3 photo upload helpers
```

---

## 🖥️ BACKEND (Laravel)

### **Phase 1: Critical Blockers**

```
api/
├── app/
│   ├── Services/
│   │   └── OfflineQueueService.php                ⭐ NEW - Offline queue sync service
│   │
│   ├── Http/
│   │   └── Controllers/
│   │       └── Api/
│   │           └── V1/
│   │               ├── OfflineController.php      ⭐ NEW - Offline sync endpoint
│   │               │
│   │               ├── Staff/
│   │               │   ├── GuardController.php    ⭐ ENHANCE - Add emergency exit
│   │               │   ├── VisitorController.php  ⭐ NEW - Visitor management
│   │               │   └── WardenController.php   ⭐ ENHANCE - Add unmarked tracking
│   │               │
│   │               ├── SecurityIncidentController.php ⭐ NEW - Security incidents
│   │               ├── TicketController.php        ⭐ ENHANCE - Supervisor features
│   │               ├── ChecklistController.php     ⭐ ENHANCE - Reminders + submit
│   │               ├── AuditController.php         ⭐ NEW (Phase 3) - PII audit
│   │               │
│   │               ├── Rector/
│   │               │   └── ApprovalController.php  ⭐ ENHANCE - Bulk approval
│   │               │
│   │               ├── SportsBlockoutController.php ⭐ NEW (Phase 4) - Blockouts
│   │               └── LaundryController.php       ⭐ ENHANCE (Phase 4) - Full workflow
│   │
│   ├── Models/
│   │   ├── SecurityIncident.php                   ⭐ NEW - Security incident model
│   │   ├── Visitor.php                            ⭐ NEW - Visitor model
│   │   ├── PiiRevealLog.php                       ⭐ NEW (Phase 3) - PII audit log
│   │   ├── SportsBlockout.php                     ⭐ NEW (Phase 4) - Blockout model
│   │   └── OfflineAction.php                      ⭐ NEW - Offline queue log
│   │
│   ├── Jobs/
│   │   ├── SendChecklistReminder.php              ⭐ NEW - Checklist T-60/T-15 reminders
│   │   ├── EscalateOverdueChecklist.php           ⭐ NEW - Checklist T+60 escalation
│   │   └── DetectNoShows.php                      ⭐ NEW (Phase 4) - Sports no-show detection
│   │
│   └── Notifications/
│       ├── ChecklistReminderNotification.php      ⭐ NEW - Push: Checklist reminder
│       ├── ChecklistEscalationNotification.php    ⭐ NEW - Push: Manager escalation
│       ├── LaundryReadyNotification.php           ⭐ NEW (Phase 4) - Push: Laundry ready
│       └── NoShowAlertNotification.php            ⭐ NEW (Phase 4) - Push: Sports no-show
│
├── routes/
│   └── api/
│       ├── offline.php                            ⭐ NEW - Offline sync routes
│       ├── guard.php                              ⭐ ENHANCE - Emergency exit + visitor
│       ├── visitor.php                            ⭐ NEW - Visitor management routes
│       ├── security.php                           ⭐ NEW - Security incident routes
│       ├── supervisor.php                         ⭐ ENHANCE - Ticket + checklist routes
│       ├── rector.php                             ⭐ ENHANCE - Bulk approval route
│       ├── sports.php                             ⭐ ENHANCE (Phase 4) - Blockouts + no-show
│       └── laundry.php                            ⭐ ENHANCE (Phase 4) - Full workflow
│
├── database/
│   └── migrations/
│       ├── 2025_10_29_create_security_incidents_table.php      ⭐ NEW
│       ├── 2025_10_29_create_visitors_table.php                ⭐ NEW
│       ├── 2025_10_29_create_offline_actions_table.php         ⭐ NEW
│       ├── 2025_10_29_create_pii_reveal_logs_table.php         ⭐ NEW (Phase 3)
│       ├── 2025_10_29_create_sports_blockouts_table.php        ⭐ NEW (Phase 4)
│       └── 2025_10_29_add_no_show_to_bookings.php              ⭐ NEW (Phase 4)
```

---

## 📊 QUICK STATS

| Category | New Files | Enhanced Files | Total Changes |
|----------|-----------|----------------|---------------|
| **Mobile Screens** | 10 | 4 | 14 |
| **Mobile Components** | 11 | 2 | 13 |
| **Mobile Services** | 3 | 1 | 4 |
| **Mobile Hooks** | 2 | 0 | 2 |
| **Backend Controllers** | 5 | 6 | 11 |
| **Backend Models** | 5 | 0 | 5 |
| **Backend Jobs** | 3 | 0 | 3 |
| **Backend Routes** | 3 | 4 | 7 |
| **Migrations** | 6 | 0 | 6 |
| **TOTAL** | **48** | **17** | **65 files** |

---

## 🎯 PRIORITY ORDER

### **Week 1 (Sprint 1):**
```
1. mobile/src/services/offline-queue.service.ts
2. mobile/src/components/shared/OfflineIndicator.tsx
3. api/app/Services/OfflineQueueService.php
4. api/app/Http/Controllers/Api/V1/OfflineController.php
5. mobile/src/components/guard/EmergencyExitModal.tsx
6. mobile/src/screens/staff/GuardVisitorManagementScreen.tsx
```

### **Week 2 (Sprint 2):**
```
7. mobile/src/screens/staff/SecurityIncidentScreen.tsx
8. mobile/src/screens/staff/SupervisorTicketsScreen.tsx
9. mobile/src/screens/staff/SupervisorTicketDetailScreen.tsx
10. mobile/src/screens/staff/SupervisorCreateTicketScreen.tsx
```

### **Week 3 (Sprint 3):**
```
11. mobile/src/screens/staff/SupervisorChecklistDetailScreen.tsx
12. api/app/Jobs/SendChecklistReminder.php
13. mobile/src/components/shared/RevealablePII.tsx
14. api/app/Models/PiiRevealLog.php
```

### **Week 4 (Sprint 4 - Optional):**
```
15. mobile/src/screens/staff/SportsBlockoutScreen.tsx
16. api/app/Jobs/DetectNoShows.php
17. mobile/src/screens/staff/Laundry*.tsx (if needed)
```

---

## 🔧 TEMPLATES

### **Mobile Screen Template:**
```typescript
// mobile/src/screens/staff/NewScreen.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import { useAuthStore } from '../../store/auth.store';
import { apiService } from '../../services/api.service';
import { APP_CONFIG } from '../../config/app.config';
import { colors } from '../../theme/colors';

export const NewScreen = ({ navigation }: any) => {
  const { user } = useAuthStore();
  const [data, setData] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const response = await apiService.get(APP_CONFIG.ENDPOINTS.YOUR_ENDPOINT);
      setData(response.data);
    } catch (error) {
      console.error('Fetch error:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={fetchData} />
      }>
      <Text>Your content here</Text>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
});
```

### **Backend Controller Template:**
```php
<?php
// api/app/Http/Controllers/Api/V1/NewController.php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Symfony\Component\HttpFoundation\Response;

class NewController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        
        try {
            // Your logic here
            $data = [];
            
            return response()->json([
                'data' => $data,
            ], Response::HTTP_OK);
            
        } catch (\Exception $e) {
            Log::error('Failed to fetch data', [
                'error' => $e->getMessage(),
                'user_id' => $user->id,
            ]);
            
            return response()->json([
                'type' => 'https://map-hms.dev/errors/fetch_failed',
                'title' => 'Fetch Failed',
                'status' => Response::HTTP_INTERNAL_SERVER_ERROR,
                'detail' => 'Failed to retrieve data. Please try again.',
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }
}
```

### **Migration Template:**
```php
<?php
// api/database/migrations/2025_10_29_create_table_name.php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('table_name', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tenant_id')->constrained()->onDelete('cascade');
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->string('field_name');
            $table->timestamps();
            
            $table->index(['tenant_id', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('table_name');
    }
};
```

---

## 📝 CHECKLIST FOR EACH NEW FILE

### **Before Creating:**
- [ ] Check if similar component/service exists
- [ ] Verify naming convention matches project style
- [ ] Confirm directory structure is correct

### **While Creating:**
- [ ] Follow TypeScript/PHP type safety
- [ ] Add error handling
- [ ] Add loading states (mobile)
- [ ] Add validation (backend)
- [ ] Follow existing code patterns

### **After Creating:**
- [ ] Run linter and fix errors
- [ ] Test locally
- [ ] Update imports in related files
- [ ] Update route registration (if applicable)
- [ ] Add to test seeder (if data model)
- [ ] Document in API spec (if endpoint)

---

## 🚀 GETTING STARTED

**To begin Phase 1 implementation:**

```bash
# 1. Create feature branch
git checkout -b feature/offline-queue

# 2. Create directories
mkdir -p mobile/src/services
mkdir -p mobile/src/hooks
mkdir -p mobile/src/components/shared
mkdir -p api/app/Services

# 3. Start with offline queue service
touch mobile/src/services/offline-queue.service.ts
touch api/app/Services/OfflineQueueService.php

# 4. Implement following the templates above
# 5. Test locally
# 6. Commit and push
# 7. Deploy to AWS
```

---

**Happy Coding! 🎉**

This guide will be updated as implementation progresses.

