# MAP-HMS Operations Analytics Event Catalog

**Version:** 1.0  
**Last Updated:** 2025-10-09  
**Purpose:** Define all product events for analytics dashboards and KPI tracking

---

## 1. EVENT STRUCTURE

All events are stored in the `PRODUCT_EVENT` table with the following schema:

```php
{
    "id": 123,
    "tenant_id": 1,
    "campus_id": 2,
    "hostel_id": 3,
    "user_id": 456,
    "role": "Warden",
    "name": "outpass.approved",
    "entity_type": "OutPass",
    "entity_id": 789,
    "properties": { /* event-specific data */ },
    "happened_at": "2025-10-09 14:30:00"
}
```

**Rules:**
- Never include PII/PHI in `properties`
- Never include medical notes or guardian info
- Use entity IDs for joins
- All timestamps in UTC

---

## 2. OUT-PASS EVENTS

### 2.1 Out-Pass Lifecycle

| Event Name | Trigger | Properties | Who Fires |
|------------|---------|-----------|-----------|
| `outpass.requested` | Student submits out-pass | `{type, from_datetime, to_datetime}` | System |
| `outpass.approved` | Rector approves | `{approved_by_role, response_time_seconds}` | System |
| `outpass.declined` | Rector declines | `{reason, response_time_seconds}` | System |
| `outpass.cancelled` | Student cancels | `{cancelled_at}` | System |
| `outpass.expired` | 24h timeout | `{was_pending}` | Scheduler |
| `outpass.emergency_exit` | Emergency exit recorded | `{exit_time}` | System |
| `outpass.emergency_converted` | Rector converts emergency to regular | `{conversion_time_hours}` | System |

### 2.2 Gate Events

| Event Name | Trigger | Properties | Who Fires |
|------------|---------|-----------|-----------|
| `gate.exit_scanned` | Guard scans QR | `{gate_type, scan_time, guard_id}` | System |
| `gate.entry_scanned` | Guard scans return | `{gate_type, scan_time, guard_id, late_return}` | System |
| `gate.late_return` | Return after curfew | `{expected_at, actual_at, delay_minutes}` | System |

---

## 3. ATTENDANCE EVENTS

### 3.1 Session Lifecycle

| Event Name | Trigger | Properties | Who Fires |
|------------|---------|-----------|-----------|
| `attendance.session_opened` | Session created | `{open_time, close_time, hostel_id}` | Scheduler |
| `attendance.session_closed` | Session closed | `{marked_count, unmarked_count, present_count, absent_count}` | Scheduler |
| `attendance.marked` | Student marked | `{status: Present/Absent/Leave, marked_by_role}` | System |
| `attendance.edit_after_close` | Mark changed post-closure | `{old_status, new_status, reason}` | System |

### 3.2 Incidents

| Event Name | Trigger | Properties | Who Fires |
|------------|---------|-----------|-----------|
| `incident.missed_attendance` | Auto-created on session close | `{session_id, unmarked_count}` | Scheduler |
| `incident.created` | Manual incident created | `{type, student_id}` | System |
| `incident.closed` | Incident resolved | `{resolution_time_hours}` | System |

---

## 4. PAYMENT EVENTS

### 4.1 Payment Lifecycle

| Event Name | Trigger | Properties | Who Fires |
|------------|---------|-----------|-----------|
| `payment.requested` | Admin creates payment request | `{amount, type, due_at}` | System |
| `payment.reminder_sent` | Auto reminder 24h before due | `{reminder_type: 24h_before, at_due}` | Scheduler |
| `payment.initiated` | Student starts Razorpay | `{amount, method}` | System |
| `payment.completed` | Razorpay webhook confirms | `{amount, razorpay_payment_id, method}` | Webhook |
| `payment.failed` | Payment fails | `{amount, reason}` | Webhook |
| `payment.marked_as_paid` | Manual mark-as-paid | `{amount, marked_by_role, otp_verified}` | System |
| `payment.expired` | Past due date | `{days_overdue}` | Scheduler |

---

## 5. TICKET EVENTS (R&M / Housekeeping)

### 5.1 Ticket Lifecycle

| Event Name | Trigger | Properties | Who Fires |
|------------|---------|-----------|-----------|
| `ticket.created` | Student submits ticket | `{category, priority, type: RM/HK}` | System |
| `ticket.assigned` | Warden assigns | `{assigned_to_role, assignment_time_hours}` | System |
| `ticket.in_progress` | Staff starts work | `{start_time}` | System |
| `ticket.completed` | Staff completes | `{resolution_time_hours}` | System |
| `ticket.closed` | Warden closes | `{close_time, rating}` | System |
| `ticket.reopened` | Student reopens | `{reason}` | System |

---

## 6. LAUNDRY EVENTS (Add-On)

### 6.1 Laundry Request Lifecycle

| Event Name | Trigger | Properties | Who Fires |
|------------|---------|-----------|-----------|
| `laundry.requested` | Student submits | `{items_count, amount}` | System |
| `laundry.collected` | Vendor collects | `{collection_time}` | System |
| `laundry.in_wash` | Cycle started | `{cycle_id}` | System |
| `laundry.ready` | Cycle completed | `{cycle_duration_hours}` | System |
| `laundry.delivered` | Vendor delivers | `{delivery_time, turnaround_time_hours}` | System |
| `laundry.payment_initiated` | Student pays | `{amount}` | System |
| `laundry.payment_completed` | Payment confirmed | `{amount, method}` | Webhook |

---

## 7. SPORTS EVENTS (Add-On)

### 7.1 Sports Booking

| Event Name | Trigger | Properties | Who Fires |
|------------|---------|-----------|-----------|
| `sports.booked` | Student books facility | `{facility, start_at, duration_minutes}` | System |
| `sports.checked_in` | Student checks in | `{check_in_time}` | System |
| `sports.no_show` | No check-in after 15 min | `{booking_time, expected_time}` | Scheduler |
| `sports.completed` | Booking ended | `{actual_duration_minutes}` | System |

---

## 8. VISITOR EVENTS

### 8.1 Visitor Pre-Registration

| Event Name | Trigger | Properties | Who Fires |
|------------|---------|-----------|-----------|
| `visitor.pre_registered` | Student pre-registers | `{guest_name, visiting_date}` | System |
| `visitor.approved` | Warden approves | `{approval_time_hours}` | System |
| `visitor.declined` | Warden declines | `{reason}` | System |
| `visitor.cancelled` | Student cancels | `{}` | System |

### 8.2 Visitor Entry

| Event Name | Trigger | Properties | Who Fires |
|------------|---------|-----------|-----------|
| `visitor.allowed` | Guard allows entry | `{pre_reg_id, guard_id}` | System |
| `visitor.denied` | Guard denies entry | `{reason, guard_id}` | System |
| `visitor.emergency_entry` | Emergency entry logged | `{guard_id}` | System |

---

## 9. NOTICE EVENTS

| Event Name | Trigger | Properties | Who Fires |
|------------|---------|-----------|-----------|
| `notice.published` | Admin publishes notice | `{target: All/Campus/Hostel, priority}` | System |
| `notice.viewed` | Student views | `{}` | System |
| `notice.archived` | Auto-archived after expiry | `{}` | Scheduler |

---

## 10. CHECKLIST EVENTS

| Event Name | Trigger | Properties | Who Fires |
|------------|---------|-----------|-----------|
| `checklist.assigned` | Auto-assigned to staff | `{role, shift, checklist_template_id}` | Scheduler |
| `checklist.item_completed` | Staff marks item | `{item_code}` | System |
| `checklist.submitted` | Staff submits | `{completion_percentage}` | System |
| `checklist.approved` | Warden approves | `{approval_time_hours}` | System |
| `checklist.escalated` | T+60 escalation | `{items_pending}` | Scheduler |

---

## 11. AUTHENTICATION EVENTS

| Event Name | Trigger | Properties | Who Fires |
|------------|---------|-----------|-----------|
| `auth.login_success` | User logs in | `{method: email/otp, device_type}` | System |
| `auth.login_failed` | Login fails | `{reason}` | System |
| `auth.logout` | User logs out | `{session_duration_minutes}` | System |
| `auth.otp_sent` | OTP sent | `{phone}` | System |
| `auth.otp_verified` | OTP verified | `{}` | System |

---

## 12. KPI FORMULAS

### 12.1 Out-Pass KPIs

| KPI | Formula | Event Source |
|-----|---------|-------------|
| **Avg Approval Time** | `AVG(response_time_seconds)` | `outpass.approved` |
| **Approval Rate** | `COUNT(approved) / COUNT(requested)` | `outpass.requested`, `outpass.approved` |
| **Emergency Conversion Rate** | `COUNT(converted) / COUNT(emergency)` | `outpass.emergency_converted`, `outpass.emergency_exit` |
| **Late Return Rate** | `COUNT(late_return) / COUNT(entry_scanned)` | `gate.late_return`, `gate.entry_scanned` |

### 12.2 Attendance KPIs

| KPI | Formula | Event Source |
|-----|---------|-------------|
| **Attendance Coverage %** | `(marked / total_students) * 100` | `attendance.session_closed` |
| **Present %** | `(present_count / marked_count) * 100` | `attendance.session_closed` |
| **Missed Attendance Incidents** | `COUNT(incidents)` | `incident.missed_attendance` |

### 12.3 Payment KPIs

| KPI | Formula | Event Source |
|-----|---------|-------------|
| **Collection Rate** | `(completed / requested) * 100` | `payment.completed`, `payment.requested` |
| **Avg Payment Time** | `AVG(completed_at - requested_at)` | `payment.requested`, `payment.completed` |
| **Mark-as-Paid %** | `(marked_as_paid / completed) * 100` | `payment.marked_as_paid`, `payment.completed` |

### 12.4 Ticket KPIs

| KPI | Formula | Event Source |
|-----|---------|-------------|
| **Avg Resolution Time** | `AVG(resolution_time_hours)` | `ticket.completed` |
| **First Response Time** | `AVG(assigned_at - created_at)` | `ticket.created`, `ticket.assigned` |
| **Ticket Reopen Rate** | `COUNT(reopened) / COUNT(closed)` | `ticket.reopened`, `ticket.closed` |

### 12.5 Laundry KPIs

| KPI | Formula | Event Source |
|-----|---------|-------------|
| **Avg Turnaround Time** | `AVG(turnaround_time_hours)` | `laundry.delivered` |
| **On-Time Delivery %** | `(delivered_on_time / total_delivered) * 100` | `laundry.delivered` |

---

## 13. DASHBOARD WIDGETS

### 13.1 Campus Manager Dashboard

| Widget | Data Source | Refresh |
|--------|-------------|---------|
| Today's Out-Passes | `outpass.requested` (today) | Real-time |
| Attendance Coverage (Today) | `attendance.session_closed` (today) | Hourly |
| Open Tickets | `ticket.created`, `ticket.closed` | Real-time |
| Payment Collection Rate (This Month) | `payment.*` (this month) | Daily |
| Active Visitors | `visitor.allowed`, `visitor.denied` (today) | Real-time |

### 13.2 Warden Dashboard

| Widget | Data Source | Refresh |
|--------|-------------|---------|
| Pending Out-Passes (My Hostel) | `outpass.requested` (hostel_id) | Real-time |
| Today's Attendance (My Hostel) | `attendance.session_closed` | Hourly |
| Open Incidents (My Hostel) | `incident.created`, `incident.closed` | Real-time |
| Tickets Assigned to Me | `ticket.assigned` | Real-time |

### 13.3 Rector Dashboard

| Widget | Data Source | Refresh |
|--------|-------------|---------|
| Pending Approvals | `outpass.requested` (status=Pending) | Real-time |
| Emergency Exits (Last 24h) | `outpass.emergency_exit` | Hourly |
| Late Returns (This Week) | `gate.late_return` | Daily |

---

## 14. RETENTION POLICY

| Event Category | Retention Period | Action After Expiry |
|---------------|------------------|---------------------|
| All Events | 3 years hot | Archive to S3 |
| Archived Events | 7 years cold | Purge |
| Audit Events | 7 years hot | Archive to S3 after 7 years |

---

## 15. IMPLEMENTATION NOTES

### 15.1 Event Emission

```php
// Example: Out-Pass Approval
use App\Models\ProductEvent;

ProductEvent::create([
    'tenant_id' => $outPass->tenant_id,
    'campus_id' => $outPass->hostel->campus_id,
    'hostel_id' => $outPass->hostel_id,
    'user_id' => auth()->id(),
    'role' => auth()->user()->role,
    'name' => 'outpass.approved',
    'entity_type' => 'OutPass',
    'entity_id' => $outPass->id,
    'properties' => [
        'approved_by_role' => auth()->user()->role,
        'response_time_seconds' => $outPass->decided_at->diffInSeconds($outPass->requested_at),
    ],
    'happened_at' => now(),
]);
```

### 15.2 Querying for Dashboards

```php
// KPI: Avg Out-Pass Approval Time (This Month)
$avgApprovalTime = ProductEvent::query()
    ->where('name', 'outpass.approved')
    ->where('tenant_id', auth()->user()->tenant_id)
    ->whereBetween('happened_at', [now()->startOfMonth(), now()->endOfMonth()])
    ->avg('properties->response_time_seconds');
```

---

## 16. CHANGELOG

| Date | Version | Changes |
|------|---------|---------|
| 2025-10-09 | 1.0 | Initial event catalog created |

---

**Maintained By:** MAP Co-Pilot  
**Review Frequency:** Quarterly


