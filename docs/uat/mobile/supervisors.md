# Supervisors Mobile UAT Guide (P1)

## Overview
This guide covers the HK/RM Supervisor mobile screens and workflows for ticket management in P1 mobile UX testing.

## Screens Implemented

### 1. TicketQueue (`src/screens/Supervisors/TicketQueue.tsx`)
**Purpose:** Display ticket queues for supervisors

**Features:**
- Two tabs: "My Queue" and "Unassigned"
- Shows ticket counts in tab headers
- Displays priority badges (urgent, high, medium, low)
- Shows status badges (open, in_progress, resolved, closed)
- Lists ticket title, description, category, creator
- Shows assignment status and comment counts

**API Endpoints:**
- `GET /api/v1/tickets?status=open,in_progress&assignee=me` (My Queue)
- `GET /api/v1/tickets?status=open&assignee=unassigned` (Unassigned)

### 2. TicketDetail (`src/screens/Supervisors/TicketDetail.tsx`)
**Purpose:** View and manage individual tickets

**Features:**
- Display full ticket details
- Add comments to tickets
- Update ticket status (in_progress, resolved, closed)
- Assign ticket to self (for unassigned tickets)
- View comment history
- Status and priority badges
- Action buttons with confirmation dialogs

**API Endpoints:**
- `GET /api/v1/tickets/{id}`
- `POST /api/v1/tickets/{id}/comments`
- `POST /api/v1/tickets/{id}/status`
- `POST /api/v1/tickets/{id}/assign`

## Store (`src/store/supervisor.ts`)

**State Management:**
- `queue`: Array of tickets in current filter
- `ticket`: Currently selected ticket details
- `loading`: Loading states for different operations
- `error`: Error message handling

**Actions:**
- `loadQueue(filter)`: Load tickets by filter (my_queue/unassigned)
- `loadTicket(id)`: Load specific ticket details
- `comment(ticketId, content)`: Add comment to ticket
- `setStatus(ticketId, status)`: Update ticket status
- `assignSelf(ticketId)`: Assign ticket to current user
- `clearError()`: Clear error state

## Testing Workflows

### Happy Path: My Queue Management
1. Navigate to TicketQueue screen
2. Verify "My Queue" tab is selected by default
3. Check ticket count in tab header
4. Tap on a ticket to open TicketDetail
5. Review ticket details
6. Add a comment
7. Update status to "in_progress"
8. Verify changes are reflected

### Happy Path: Unassigned Ticket Assignment
1. Navigate to TicketQueue screen
2. Tap "Unassigned" tab
3. Verify unassigned tickets list
4. Tap on an unassigned ticket
5. Review ticket details
6. Tap "Assign to Me" button
7. Confirm assignment in dialog
8. Verify ticket is now assigned
9. Add initial comment
10. Update status to "in_progress"

### Happy Path: Ticket Resolution
1. Open an assigned ticket in TicketDetail
2. Add progress comment
3. Update status to "resolved"
4. Add final comment
5. Update status to "closed"
6. Verify status changes and comment history

## API Testing

### Manual Testing with curl

```bash
# Login as supervisor
curl -X POST http://localhost:8001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "hk@demo.map.ac.in",
    "password": "demo123",
    "device_name": "P1-Testing"
  }'

# Get my queue
curl -H "Authorization: Bearer YOUR_TOKEN" \
  "http://localhost:8001/api/v1/tickets?status=open,in_progress&assignee=me"

# Get unassigned tickets
curl -H "Authorization: Bearer YOUR_TOKEN" \
  "http://localhost:8001/api/v1/tickets?status=open&assignee=unassigned"

# Get ticket details
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:8001/api/v1/tickets/TICKET_ID

# Add comment
curl -X POST http://localhost:8001/api/v1/tickets/TICKET_ID/comments \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "content": "Working on this ticket, will update progress soon."
  }'

# Update status
curl -X POST http://localhost:8001/api/v1/tickets/TICKET_ID/status \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "in_progress"
  }'

# Assign to self
curl -X POST http://localhost:8001/api/v1/tickets/TICKET_ID/assign \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "assign_to": "me"
  }'
```

### Automated Testing
Run the provided script:
```bash
./docs/uat/mobile/scripts/supervisor-tickets.sh
```

## Expected Demo Data

After running `make demo`, you should have:
- **6 P1 test tickets** with mixed statuses
- **Some tickets assigned** to HK/RM supervisors
- **Some unassigned tickets** for testing assignment
- **Comments on some tickets** for testing comment display

## Common Test Accounts

| Email | Password | Role |
|-------|----------|------|
| hk@demo.map.ac.in | demo123 | HK Supervisor |
| rm@demo.map.ac.in | demo123 | RM Supervisor |

## Validation Checklist

- [ ] TicketQueue loads with correct tab counts
- [ ] My Queue tab shows assigned tickets
- [ ] Unassigned tab shows unassigned tickets
- [ ] Priority badges display with correct colors
- [ ] Status badges display with correct colors
- [ ] TicketDetail loads full ticket information
- [ ] Comment addition works and updates list
- [ ] Status updates work with confirmation
- [ ] Self-assignment works for unassigned tickets
- [ ] All dates formatted in Asia/Kolkata timezone
- [ ] Error handling displays user-friendly messages
- [ ] Loading states show appropriate indicators
- [ ] Confirmation dialogs work for actions

## Priority & Status Mapping

### Priority Colors
- **Urgent:** Red (#DC2626)
- **High:** Orange (#EA580C)
- **Medium:** Yellow (#D97706)
- **Low:** Green (#059669)

### Status Colors
- **Open:** Yellow (#F59E0B)
- **In Progress:** Blue (#3B82F6)
- **Resolved:** Green (#10B981)
- **Closed:** Gray (#6B7280)

### Status Flow
```
open → in_progress → resolved → closed
```

## Known Limitations

- No file attachments support (P1 scope)
- No ticket creation from mobile (P1 scope)
- Basic comment system (rich text planned for P2)
- No bulk operations (P1 scope)
- No ticket filtering/search (P1 scope)

## Troubleshooting

**Issue:** Empty queue despite having tickets
**Solution:** Verify ticket assignment matches logged-in user and status filters

**Issue:** Cannot assign ticket to self
**Solution:** Ensure ticket is unassigned and user has assignment permissions

**Issue:** Status update fails
**Solution:** Check if status transition is valid (e.g., can't go from closed back to open)

**Issue:** Comments not appearing
**Solution:** Refresh ticket details after adding comment

**Issue:** Tab counts incorrect
**Solution:** Verify ticket counts match database state and filter criteria

## Performance Considerations

- Ticket queue loads all tickets at once (acceptable for P1)
- Real-time updates after actions (good UX)
- Optimistic UI updates for better responsiveness
- Pagination not implemented (acceptable for demo data volume)
- Error recovery with retry mechanisms

## Security Notes

- All ticket operations require authentication
- Users can only see tickets for their tenant
- Assignment operations validate user permissions
- Comment additions are attributed to authenticated user
