# Demo Scenarios v1.3

This document outlines key demo scenarios for the MAP-HMS system, including the new Tickets module.

## 🎫 Ticket Triage Scenario

### Overview
Demonstrate the complete ticket lifecycle from creation to resolution, showcasing role-based permissions and workflow management.

### Steps

#### 1. Login as Campus Manager
- **URL**: `http://localhost:8000/admin`
- **Credentials**: `campus@demo.map.ac.in` / `password`
- **Role**: Campus Manager

#### 2. Navigate to Tickets
- Go to **Tickets** in the left navigation
- View the list of demo tickets with various statuses and priorities

#### 3. Filter High Priority Tickets
- Use the **Priority** filter
- Select **High** priority
- Observe tickets with urgent issues (broken faucet, security concerns, power outages)

#### 4. Assign Ticket to Supervisor
- Click on a high-priority ticket (e.g., "Broken faucet in bathroom")
- Click **Assign** action
- Select **HK Supervisor Demo** from the dropdown
- Click **Assign**
- Verify the ticket is now assigned

#### 5. Add Comment
- In the ticket detail view, click **Add Comment**
- Add comment: "Maintenance team has been notified. Expected resolution within 2 hours."
- Click **Add Comment**
- Verify comment appears in the timeline

#### 6. Change Status to Resolved
- Click **Change Status** action
- Select **Resolved** from the dropdown
- Click **Change Status**
- Verify ticket status updates and closed_at timestamp is set

#### 7. Verify Audit Trail
- Check application logs for audit events:
  - `ticket.assigned`
  - `ticket.comment_added`
  - `ticket.status_changed`
- Verify notification logs for each action

### Expected Outcomes
- ✅ Ticket assignment visible in list and detail views
- ✅ Comments appear in chronological order
- ✅ Status transitions follow business rules
- ✅ Audit logs capture all actions with proper context
- ✅ Notifications are logged for each significant event

## 🔍 Supervisor Workflow Scenario

### Overview
Demonstrate how supervisors can manage tickets within their hostel scope.

### Steps

#### 1. Login as HK Supervisor
- **URL**: `http://localhost:8000/admin`
- **Credentials**: `hk@demo.map.ac.in` / `password`
- **Role**: HK Supervisor

#### 2. View Assigned Tickets
- Navigate to **Tickets**
- Use **My Assignments** filter to see only tickets assigned to you
- Observe hostel-scoped ticket visibility

#### 3. Update Ticket Status
- Select an assigned ticket
- Change status from **Open** to **In Progress**
- Add a comment explaining the work being done

#### 4. Test Permission Boundaries
- Try to access tickets from other hostels (should be filtered out)
- Verify you can only see tickets within your scope

### Expected Outcomes
- ✅ Hostel-scoped ticket visibility
- ✅ Assignment-based filtering works
- ✅ Status transitions allowed for supervisors
- ✅ Comments can be added by assigned users

## 📊 Dashboard Integration Scenario

### Overview
Verify that ticket metrics are properly integrated into the dashboard KPIs.

### Steps

#### 1. Login as Campus Manager
- Navigate to the main dashboard
- Look for **Tickets SLA Pie** widget

#### 2. Verify KPI Data
- Check that the pie chart shows:
  - Tickets within SLA (green)
  - Tickets breached SLA (red)
- Verify the data reflects the demo tickets created

#### 3. Test Real-time Updates
- Create a new ticket via API
- Verify the KPI updates accordingly

### Expected Outcomes
- ✅ Tickets SLA pie chart displays correctly
- ✅ Data reflects actual ticket statuses
- ✅ KPIs update in real-time

## 🔧 API Integration Scenario

### Overview
Test the complete API workflow for ticket management.

### Steps

#### 1. Create Ticket via API
```bash
curl -X POST http://localhost:8000/api/v1/tickets \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "hostel_id": 1,
    "category": "maintenance",
    "priority": "high",
    "title": "API Test Ticket",
    "description": "Testing ticket creation via API"
  }'
```

#### 2. Assign Ticket
```bash
curl -X POST http://localhost:8000/api/v1/tickets/{ticket_id}/assign \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "assignee_user_id": 6
  }'
```

#### 3. Add Comment
```bash
curl -X POST http://localhost:8000/api/v1/tickets/{ticket_id}/comments \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "body": "API test comment"
  }'
```

#### 4. Update Status
```bash
curl -X POST http://localhost:8000/api/v1/tickets/{ticket_id}/status \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "resolved"
  }'
```

### Expected Outcomes
- ✅ All API endpoints return proper responses
- ✅ Audit logs are generated for each action
- ✅ Notifications are triggered appropriately
- ✅ Data persists correctly in database

## 🎯 Key Features Demonstrated

### 1. Role-Based Access Control
- **Campus Manager**: Full access to all tickets
- **Supervisors**: Hostel-scoped access
- **Students**: Can create and view own tickets

### 2. Workflow Management
- Status transitions follow business rules
- Assignment workflow with notifications
- Comment system for communication

### 3. Audit & Compliance
- Complete audit trail for all actions
- Structured logging with request IDs
- PII redaction in logs

### 4. Integration Points
- Dashboard KPIs reflect ticket data
- API endpoints for mobile integration
- Filament admin interface for staff

### 5. Demo Data Quality
- Realistic ticket scenarios
- Varied priorities and statuses
- Comments and assignments
- SLA breaches for testing

## 🚀 Next Steps

After demonstrating these scenarios:

1. **Mobile Integration**: Show how tickets can be created and managed via mobile app
2. **Notification System**: Extend to email/SMS notifications
3. **Advanced Filtering**: Demonstrate complex queries and reporting
4. **Bulk Operations**: Show mass assignment and status updates
5. **Analytics**: Deep dive into ticket metrics and trends

## 📝 Notes

- All demo data is created with realistic timestamps
- Tickets include both within-SLA and breached examples
- Comments demonstrate typical support interactions
- Assignments show proper role-based workflows
- Audit logs provide complete traceability







