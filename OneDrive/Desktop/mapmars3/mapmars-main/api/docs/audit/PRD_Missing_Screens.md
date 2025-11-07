# PRD Missing Screens (Auto-Generated)

## Mobile Screens Status
### ✅ Implemented
- **Student**: Splash, OutPassList, OutPassCreate, OutPassDetail, NoticesList, Profile
- **Guard**: Login, GateHome, OutPassesToday, GateOut, GateIn, VisitorsToday  
- **Warden**: Login, AttendanceSessionToday, RoomRoster, SessionHistory
- **Supervisor**: Login, TicketQueue, TicketDetail
- **Laundry**: LaundryList, LaundryDetail
- **Sports**: SportsList, SportsDetail

### ❌ Still Missing
- **Splash/Onboarding**: Custom launch screens (using default RN splash)
- **Individual Marking Screens**: Warden room-by-room marking UI
- **Laundry & Sports Role Screens**: Supervisor-specific mobile interfaces

## API Coverage Status
### ✅ Implemented Endpoints
- Student: GET /api/v1/outpasses/{id}, GET /api/v1/me/profile
- Warden: GET /api/v1/attendance/sessions?range=7d
- Laundry: GET /api/v1/laundry/cycles, GET /api/v1/laundry/cycles/{id}
- Sports: GET /api/v1/sports/events, GET /api/v1/sports/events/{id}

### ❌ Missing Endpoints
- Student Profile Update: PUT /api/v1/me/profile
- Laundry Request Management: POST /api/v1/laundry/requests
- Sports Event Enrollment: POST /api/v1/sports/events/{id}/enroll

## Acceptance Criteria
Marked done when:
- All screens render on device without runtime errors
- Corresponding APIs return 200s with proper data structure
- UAT checklist sections updated with screenshots
- Mobile navigation flows work end-to-end
- Pull-to-refresh and loading states function correctly

## Next Steps
1. Test all new screens on physical devices
2. Verify API endpoints return expected data
3. Update UAT documentation with screenshots
4. Add missing API endpoints for full functionality
5. Implement custom splash screens and onboarding flow