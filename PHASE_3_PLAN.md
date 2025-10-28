# Phase 3: Operational Data Seeding Plan

## Overview
Create realistic operational data for all 5 active tenants to make the system fully functional for testing.

## Modules to Seed

### 1. Notices (Notice model)
- 5-10 notices per tenant
- Various audiences (AllStudents, HostelSpecific, CampusWide)
- Mix of published, draft, expired
- Different channels (App, SMS, Email)

### 2. Tickets (Domain\Tickets\Models\Ticket)
- 15-20 tickets per tenant
- Categories: Maintenance, Electrical, Plumbing, IT, Housekeeping
- Priorities: Low, Medium, High, Critical
- Statuses: Open, InProgress, Resolved, Closed
- Mix of reporter types (students, staff)
- Some with comments

### 3. Incidents (Incident model)
- 10 incidents per tenant
- Types: LateReturn, MissedAttendance, EmergencyExit, Security
- Mix of Open and Closed
- Assigned to students
-Opened by staff/guards

### 4. Gate Entries (GateEntry model)
- 50-100 gate entries per tenant
- Events: entry, exit
- Recent timestamps (last 30 days)
- Assigned to students and guards

### 5. Out Passes (Domain\OutPass\OutPass)
- 20 out passes per tenant
- Reasons: HomeVisit, Medical, Personal, Family
- Statuses: Pending, Approved, Declined, Expired
- Mix of overnight and day passes

### 6. Visitor Logs (VisitorLog model)
- 10-20 visitor logs per tenant
- Mix of allowed and denied
- Guest names, phones
- Guard decisions

### 7. Laundry Requests (LaundryRequest model) - If addon enabled
- 15-20 requests per tenant
- Service types: Standard, Express, Dry Cleaning
- Statuses: Pending, InProgress, Ready, Completed
- Payment tracking

### 8. Sports Events (SportsEvent model) - If addon enabled
- 5-10 events per tenant
- Various sports (Cricket, Football, Basketball, Tennis, Badminton)
- Mix of upcoming, ongoing, completed
- With enrollments

### 9. Checklist Templates (ChecklistTemplate)
- 5-8 templates per tenant
- Roles: Warden, Security, Maintenance, Housekeeping
- Active templates with tasks array

### 10. Checklist Instances (ChecklistInstance)
- 20-30 instances per tenant
- Various dates (last 30 days)
- Shifts: Morning, Evening, Night
- Statuses: Pending, Submitted, Approved
- With ChecklistItem records

## Execution Order
1. Notices (no dependencies)
2. Incidents (needs students, staff)
3. Tickets (needs students, staff)
4. Gate Entries (needs students, guards)
5. Out Passes (needs students, hostels)
6. Visitor Logs (needs hostels, guards)
7. Checklist Templates (no dependencies)
8. Checklist Instances (needs templates, staff)
9. Laundry Requests (if addon, needs students)
10. Sports Events & Enrollments (if addon, needs students)

## Implementation Strategy
- Create one seeder per module
- Check tenant addons before seeding optional modules
- Use realistic timestamps (last 30 days)
- Assign to existing staff/students only
- Update ComprehensiveDemoSeeder to call Phase 3 seeders

