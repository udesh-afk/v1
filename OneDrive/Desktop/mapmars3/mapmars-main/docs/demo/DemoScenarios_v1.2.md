# DemoScenarios_v1.2.md

**Version:** 1.2  
**Date:** October 1, 2025

## End-to-End Demo Scenarios

### Scenario 1: Student Out-Pass Flow (Normal Day Pass)

**Actors:** Student, Rector, Guard

**Prerequisites:** Student allocated to room, Rector assigned to campus

**Steps:**

1. **Student Requests Out-Pass** (Mobile/Web)
   - Login as student (+919901000001)
   - Navigate to Out-Passes
   - Create new request:
     - Type: Normal
     - Reason: "Going to city for shopping"
     - Overnight: No
     - Valid until: Today 8 PM
   - Submit request

2. **Rector Reviews & Approves**
   - Login as Rector (rector@demo.map.ac.in)
   - View pending requests
   - Review student details, history
   - Approve request with note: "Approved"
   - System sends push notification to student

3. **Student Exits via Gate**
   - Student goes to gate
   - Guard scans student QR (or searches by ID)
   - System shows approved out-pass
   - Guard records OUT entry
   - Timestamp logged

4. **Student Returns**
   - Student returns at 7 PM (before curfew 22:30)
   - Guard scans QR
   - System records IN entry
   - No late return flag

**Expected Outcomes:**
- Out-pass status: Pending → Approved
- Gate entries: 2 (OUT + IN)
- Audit log: approval action by Rector
- Push notifications: approval sent to student
- Attendance: Student auto-marked as "Leave" if return after attendance window

**Demo Data:** 40 approved out-passes exist for today; use any for testing exit/entry

---

### Scenario 2: Late Return & Attendance Impact

**Actors:** Student, Guard, Warden

**Prerequisites:** Student has approved out-pass, attendance session open

**Steps:**

1. **Student Exits Normally**
   - OUT entry recorded at 6 PM

2. **Student Returns Late**
   - IN entry recorded at 11 PM (after curfew 22:30)
   - System flags late return

3. **Attendance Session Closes**
   - Auto-close job runs at curfew + 2h (00:30)
   - Student marked as "Absent" (late return)
   - Incident auto-created: "LateReturn"

4. **Warden Reviews**
   - Login as Warden
   - View attendance report
   - See late return incident
   - Add note and close incident

**Expected Outcomes:**
- Gate entry has late_return flag
- Attendance mark: Absent (or custom rule)
- Incident created and assigned to Warden
- Alert sent to Rector/Campus Manager

**Demo Data:** Modify gate entry timestamps to simulate late return

---

### Scenario 3: Visitor Pre-Registration & Approval

**Actors:** Student, Guard

**Prerequisites:** Student allocated, visiting hours configured (16:00–19:00)

**Steps:**

1. **Student Pre-Registers Visitor**
   - Login as student
   - Navigate to Visitors
   - Create visitor entry:
     - Name: "Ramesh Kumar"
     - Phone: +919988776655
     - Purpose: "Family Visit"
     - Date: Today
     - Time: 17:00
   - Submit

2. **Guard Reviews Pre-Registrations**
   - Login as Guard (guard@demo.map.ac.in)
   - View today's visitors list
   - See "Ramesh Kumar" for Student X
   - Status: Pending

3. **Visitor Arrives**
   - Visitor arrives at 17:15
   - Guard verifies visitor details
   - Guard allows entry via app
   - Status changes to "Allowed"
   - Entry time logged

4. **Visitor Departs**
   - Visitor leaves before 19:00 (visiting end)
   - No explicit check-out required

**Expected Outcomes:**
- Visitor status: Pending → Allowed
- Entry timestamp recorded
- Within visiting window validation
- Push notification to student (visitor allowed)

**Demo Data:** 15 pre-registered visitors exist (5 allowed, 3 pending, 7 denied)

---

### Scenario 4: Attendance Marking (Warden Daily Task)

**Actors:** Warden, Campus Manager

**Prerequisites:** Attendance session auto-created for today, students allocated

**Steps:**

1. **Session Auto-Created**
   - Job runs at curfew - 1h (21:30)
   - Session status: Open
   - Close time: 00:30

2. **Warden Starts Marking**
   - Login as Warden H1
   - Navigate to Attendance
   - View today's session
   - Select room A-1-001

3. **Mark Students**
   - Student 1: Present
   - Student 2: Present
   - Student 3: Absent (with note: "Sick in room")
   - Submit room

4. **Batch Mark (Alternative)**
   - Select multiple students
   - Mark all as Present
   - Bulk submit

5. **Review Leave Auto-Fill**
   - Student with approved out-pass (overnight) auto-marked as "Leave"
   - Read-only, cannot edit

6. **Session Closes**
   - Auto-close job at 00:30
   - Unmarked students remain "Unmarked"
   - Incidents created for unmarked students

7. **Campus Manager Post-Close Edit**
   - Login as Campus Manager
   - Navigate to Attendance
   - View closed session
   - Edit specific mark (audited)
   - Add note: "Late manual correction"

**Expected Outcomes:**
- Attendance logs created per student
- Leave auto-derived from out-passes
- Unmarked → Incident
- Audit trail for post-close edits

**Demo Data:** Today's session has 8 rooms marked (5 fully, 3 partially)

---

### Scenario 5: Checklist Daily Workflow

**Actors:** HK Supervisor, Warden (Manager)

**Prerequisites:** Checklist template created, auto-instance generated

**Steps:**

1. **Instance Auto-Created**
   - Job runs daily at 05:00 IST
   - Creates instances for all templates
   - Status: Pending

2. **HK Supervisor Completes Checklist**
   - Login as HK Supervisor
   - View today's checklist
   - Items:
     - "Verify floor cleaning completed" → Mark done + comment
     - "Check bathroom supplies" → Mark done + photo (optional)
     - "Confirm waste disposal" → Mark done + comment
   - Submit checklist

3. **Reminders**
   - If not submitted by T-60, reminder push sent
   - If not submitted by T-15, escalation push sent

4. **Manager Reviews**
   - Login as Warden (manager)
   - View submitted checklists
   - Review items and evidence
   - Approve or send back with note

5. **Send Back Scenario**
   - Warden sends back: "Need clearer photo for corridor"
   - HK Supervisor receives notification
   - Re-submit with updated photo
   - Warden approves

**Expected Outcomes:**
- Checklist status: Pending → Submitted → Approved (or Sent Back)
- Reminders and escalations sent on schedule
- Audit trail of submissions and reviews
- Photos stored in S3 (presigned access)

**Demo Data:** 3 templates, today's instances in various statuses

---

### Scenario 6: Laundry Cycle Management

**Actors:** Student, Laundry Manager

**Prerequisites:** Laundry add-on enabled, cycle created

**Steps:**

1. **Cycle Created**
   - Laundry Manager creates "Weekly Cycle - Week 1"
   - Pickup date: Today
   - Delivery date: +2 days
   - Status: Active

2. **Student Submits Request**
   - Login as student
   - Navigate to Laundry
   - Create request:
     - Shirts: 3
     - Pants: 2
     - Jeans: 1
     - Others: 0
     - Total weight: 5 kg
   - Submit

3. **Laundry Manager Verifies**
   - View all requests for active cycle
   - Student brings laundry bag (physical)
   - Manager verifies items and weight
   - Assigns bag ID: BAG-0001
   - Update status: Requested → Processing

4. **Laundry Ready**
   - Manager updates status: Processing → Ready
   - Push notification sent to student

5. **Student Collects**
   - Student arrives to collect
   - Manager verifies bag ID
   - Update status: Ready → Completed

**Expected Outcomes:**
- Request status: Requested → Processing → Ready → Completed
- Push notifications at each status change
- Bag ID tracked
- Weight validated

**Demo Data:** 8 laundry requests in various statuses

---

### Scenario 7: Sports Event Enrollment

**Actors:** Sports Manager, Student

**Prerequisites:** Sports add-on enabled

**Steps:**

1. **Sports Manager Creates Event**
   - Login as Sports Manager
   - Create new event:
     - Name: "Inter-Hostel Cricket Tournament"
     - Type: Tournament
     - Start: 7 days from now, 10 AM
     - End: Same day, 5 PM
     - Max participants: 50
     - Registration deadline: 5 days from now
     - Status: Open

2. **Student Enrolls**
   - Login as student
   - View sports events
   - Enroll in cricket tournament
   - Status: Confirmed

3. **Sports Manager Views Enrollments**
   - View event details
   - See list of enrolled students
   - Export list if needed

4. **Event Day**
   - Sports Manager marks attendance
   - Updates event status: Open → InProgress → Completed

**Expected Outcomes:**
- Event created and published
- Students can enroll until deadline
- Max participants enforced
- Enrollment confirmations sent

**Demo Data:** 1 upcoming tournament, 10 enrollments

---

### Scenario 8: Equipment Loan Workflow

**Actors:** Sports Manager, Student

**Prerequisites:** Sports add-on enabled

**Steps:**

1. **Student Requests Equipment**
   - Login as student
   - Navigate to Sports → Equipment
   - Request loan:
     - Item: Cricket Bat
     - Quantity: 1
     - Duration: 7 days

2. **Sports Manager Issues**
   - Review request
   - Verify equipment availability
   - Issue equipment
   - Record:
     - Issued at: Now
     - Due at: +7 days
     - Status: Active

3. **Student Returns**
   - Student brings equipment back
   - Sports Manager verifies condition
   - Update status: Active → Returned
   - Return timestamp logged

4. **Overdue Scenario**
   - If not returned by due date
   - Status auto-marked: Overdue
   - Reminder sent to student
   - Late fee (if applicable, not in v1)

**Expected Outcomes:**
- Loan status: Active → Returned (or Overdue)
- Due date tracked
- Equipment availability updated

**Demo Data:** 5 active equipment loans

---

### Scenario 9: Notice Publication

**Actors:** Campus Manager, Students/Staff

**Prerequisites:** Hostel configured

**Steps:**

1. **Campus Manager Creates Notice**
   - Login as Campus Manager
   - Navigate to Notices
   - Create notice:
     - Title: "Upcoming Cultural Event"
     - Content: "Join us for the annual cultural fest next weekend. Registration open!"
     - Audience: Students
     - Hostel: H1
     - Start: Now
     - End: +7 days
     - Attachment: event_poster.jpg (optional)
   - Publish

2. **Students View Notice**
   - Login as student (from H1)
   - View notices feed
   - See new notice at top
   - Can view attachment

3. **Push Notification**
   - All students in H1 receive push notification
   - Email sent (if configured)

4. **Notice Expires**
   - After 7 days, notice auto-hides from active feed
   - Still visible in archive

**Expected Outcomes:**
- Notice published and visible to target audience
- Push + Email sent
- Attachment accessible via presigned URL
- Expires as scheduled

**Demo Data:** 6 published notices (mix of student/staff/both)

---

### Scenario 10: Offline Gate Operations & Sync

**Actors:** Guard

**Prerequisites:** Guard app installed, device registered, approved out-passes cached

**Steps:**

1. **Guard Goes Offline**
   - Disable device network (airplane mode)
   - Guard app shows "Offline" indicator
   - Pending sync counter: 0

2. **Student Exits (Offline)**
   - Guard searches for student by ID
   - System checks local cache for approved out-pass
   - Out-pass found (cached ≤24h)
   - Record OUT entry → Queued locally
   - Pending sync counter: 1

3. **Student Returns (Offline)**
   - Guard scans student QR
   - System finds student in local DB
   - Record IN entry → Queued locally
   - Pending sync counter: 2

4. **Guard Comes Online**
   - Enable network
   - Guard app auto-detects connectivity
   - Sync button appears (or auto-sync)
   - POST /api/v1/gate-entries/sync with queued entries

5. **Server Processes Sync**
   - Server validates entries
   - Checks for duplicates (client_reference)
   - Inserts valid entries
   - Returns success/errors

6. **Guard App Updates**
   - Pending sync counter: 0
   - Success toast: "2 entries synced"

**Expected Outcomes:**
- Offline entries queued locally
- No data loss
- Server deduplicates on client_reference
- Sync banner visible during offline mode

**Demo Data:** Use DEMO-TABLET-01, test offline mode manually

---

## Testing Checklist

Use these scenarios to validate end-to-end flows:

- [ ] Out-pass request → approval → gate exit/entry
- [ ] Late return → attendance impact → incident
- [ ] Visitor pre-registration → gate approval
- [ ] Attendance marking → auto-close → unmarked incidents
- [ ] Checklist completion → manager review → approval/send-back
- [ ] Laundry request → verify → ready → completed
- [ ] Sports event → enrollment → attendance
- [ ] Equipment loan → return → availability update
- [ ] Notice publication → push notification → student view
- [ ] Offline gate operations → sync → server validation

## Performance Benchmarks

Based on PRD acceptance criteria:

- QR scan → entry recorded: **< 2 seconds**
- Rector decision time (median): **≤ 2 hours** (7-day avg)
- Attendance unmarked rate: **≤ 3%** in last session
- Ticket resolve time (median): **≤ 3 days** (7-day avg)
- API p95 latency: **≤ 500ms (read), ≤ 800ms (write)**

**Note:** Tickets module not yet implemented; skip ticket scenario.

