# Student Mobile UAT Guide (P1)

## Overview
This guide covers the Student mobile screens and workflows for P1 mobile UX testing.

## Screens Implemented

### 1. OutPassList (`src/screens/Student/OutPassList.tsx`)
**Purpose:** Display student's out-pass history and current requests

**Features:**
- Lists all out-passes for the authenticated student
- Shows status badges (PENDING, APPROVED, REJECTED, EXPIRED)
- Displays reason, hostel, dates, and notes
- Pull-to-refresh functionality
- Empty state with helpful message

**API Endpoint:** `GET /api/v1/outpasses?mine=true`

### 2. OutPassCreate (`src/screens/Student/OutPassCreate.tsx`)
**Purpose:** Create new out-pass requests

**Features:**
- Reason selection (Normal Outing, Leave, Medical/Sick)
- Overnight stay toggle
- Optional note field
- Form validation
- Loading states and error handling
- Success confirmation

**API Endpoint:** `POST /api/v1/outpasses`

### 3. NoticesList (`src/screens/Student/NoticesList.tsx`)
**Purpose:** View active notices and announcements

**Features:**
- Lists published notices within date range
- Shows notice title, body, publish date, expiry date
- Displays attachments if available
- Pull-to-refresh functionality
- Empty state handling

**API Endpoint:** `GET /api/v1/notices?active_only=true`

## Store (`src/store/student.ts`)

**State Management:**
- `outpasses`: Array of student's out-passes
- `notices`: Array of active notices
- `loading`: Loading states for different operations
- `error`: Error message handling

**Actions:**
- `loadOutpasses()`: Fetch student's out-passes
- `createOutpass(data)`: Create new out-pass
- `loadNotices()`: Fetch active notices
- `clearError()`: Clear error state

## Testing Workflows

### Happy Path: Out-Pass Creation
1. Navigate to OutPassCreate screen
2. Select reason (e.g., "Normal Outing")
3. Toggle overnight stay if needed
4. Add optional note
5. Submit request
6. Verify success message
7. Navigate to OutPassList to see new request

### Happy Path: Notice Viewing
1. Navigate to NoticesList screen
2. Verify notices load automatically
3. Scroll through available notices
4. Pull down to refresh
5. Verify date formatting (Asia/Kolkata timezone)

### Happy Path: Out-Pass History
1. Navigate to OutPassList screen
2. Verify out-passes load automatically
3. Check status badges and colors
4. Verify date formatting
5. Pull down to refresh

## API Testing

### Manual Testing with curl

```bash
# Login as student
curl -X POST http://localhost:8001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "mckayla.gorczany@example.net",
    "password": "demo123",
    "device_name": "P1-Testing"
  }'

# Create out-pass
curl -X POST http://localhost:8001/api/v1/outpasses \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "reason": "personal",
    "overnight": false,
    "note": "P1 mobile UX test"
  }'

# Get out-passes
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:8001/api/v1/outpasses?mine=true

# Get notices
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:8001/api/v1/notices?active_only=true
```

### Automated Testing
Run the provided script:
```bash
./docs/uat/mobile/scripts/student-outpass-create.sh
```

## Expected Demo Data

After running `make demo`, you should have:
- **4 student out-passes** for today (owned by passworded students)
- **6 active notices** published for today
- **Student credentials** with password `demo123`

## Common Test Accounts

| Email | Password | Role |
|-------|----------|------|
| mckayla.gorczany@example.net | demo123 | Student |
| geoffrey79@example.net | demo123 | Student |
| ycasper@example.net | demo123 | Student |
| scummings@example.org | demo123 | Student |

## Validation Checklist

- [ ] OutPassList loads and displays out-passes
- [ ] OutPassCreate form validation works
- [ ] Out-pass creation returns success
- [ ] NoticesList loads and displays notices
- [ ] All dates formatted in Asia/Kolkata timezone
- [ ] Error handling displays user-friendly messages
- [ ] Loading states show appropriate indicators
- [ ] Pull-to-refresh works on list screens
- [ ] Empty states show helpful messages

## Known Limitations

- No offline support (P1 scope)
- No push notifications (P1 scope)
- No file uploads for out-pass attachments (P1 scope)
- Basic error handling (improvements planned for P2)

## Troubleshooting

**Issue:** Out-pass creation fails with validation error
**Solution:** Ensure all required fields are provided and reason is one of: normal, leave, sick

**Issue:** Notices not loading
**Solution:** Verify notices_module feature flag is enabled and notices are published for today

**Issue:** Empty out-pass list
**Solution:** Check if student has any out-passes in the database for their tenant

**Issue:** Date formatting issues
**Solution:** Verify API returns ISO strings and client formats using Asia/Kolkata timezone
