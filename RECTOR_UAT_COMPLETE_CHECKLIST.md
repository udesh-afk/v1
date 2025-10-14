# Rector UAT - Complete Testing Checklist

**Status**: Ready for execution after subdomain fix  
**Estimated Testing Time**: 2-3 hours  
**Prerequisites**: Local subdomain DNS configured  

---

## Pre-UAT Setup ✅ COMPLETED

- [x] Created Rector test user (`rector@ashoka.edu`)
- [x] Verified Rector role and permissions  
- [x] Created 23 comprehensive Playwright tests
- [x] Created API testing scripts
- [x] Documented all issues and solutions
- [x] Generated test artifacts and screenshots

---

## Phase 1: Infrastructure Verification

### DNS & Routing
- [ ] Subdomain DNS configured (`ashoka.localhost` resolves)
- [ ] Campus manager login page loads (HTTP 200)
- [ ] No tenant resolution errors in logs
- [ ] Laravel server responding on port 8000

### Authentication  
- [ ] Can login as Rector via web interface
- [ ] Session persists across page navigation
- [ ] Proper role permissions applied
- [ ] No authentication errors in browser console

---

## Phase 2: Web Interface Testing

### Core Navigation (16 Pages)
- [ ] Dashboard (`/campus-manager`)
- [ ] Checklists (`/campus-manager/checklist-instances`)
- [ ] Checklist Templates (`/campus-manager/checklist-templates`)  
- [ ] Gate Entries (`/campus-manager/gate-entries`)
- [ ] Guest Visits (`/campus-manager/guest-visits`)
- [ ] Hostels (`/campus-manager/hostels`)
- [ ] Incidents (`/campus-manager/incidents`)
- [ ] Laundry Requests (`/campus-manager/laundry-requests`)
- [ ] Notices (`/campus-manager/notices`)  
- [ ] Out Passes (`/campus-manager/out-passes`)
- [ ] Rooms (`/campus-manager/rooms`)
- [ ] Sports Events (`/campus-manager/sports-events`)
- [ ] Students (`/campus-manager/students`)
- [ ] Tickets (`/campus-manager/tickets`)
- [ ] Attendance Sessions (`/campus-manager/attendance-sessions`)
- [ ] Import Jobs (`/campus-manager/import-jobs`)

### Error Handling
- [ ] 404 page displays correctly for invalid URLs
- [ ] No 500 errors on valid navigation
- [ ] Graceful handling of empty data states
- [ ] Proper error messages for unauthorized access

### User Experience
- [ ] All navigation menu items clickable
- [ ] Page load times under 5 seconds  
- [ ] No JavaScript console errors
- [ ] Responsive design on different screen sizes
- [ ] Proper loading states and transitions

---

## Phase 3: Functional Testing

### Dashboard Functionality
- [ ] Campus-wide occupancy metrics display
- [ ] Pending approvals count accurate
- [ ] Recent incidents visible  
- [ ] Widget data refreshes properly
- [ ] Date ranges and filters work

### Out Pass Management
- [ ] Can view pending outpass approvals
- [ ] Filtering by hostel works
- [ ] Filtering by reason works  
- [ ] Filtering by overnight status works
- [ ] Approval/rejection functionality (if implemented)
- [ ] Bulk operations available (if applicable)

### Incident Management  
- [ ] Can view all campus incidents
- [ ] Filtering by hostel works
- [ ] Filtering by incident type works
- [ ] Filtering by status works
- [ ] Incident details accessible
- [ ] Can create/update incidents (if permitted)

### Data Integrity
- [ ] Data shows across all hostels (campus-wide view)
- [ ] Tenant isolation maintained (only own tenant data)
- [ ] Real-time updates working (if applicable)
- [ ] Export functionality works (if available)

---

## Phase 4: API Testing (Optional)

### Authentication  
- [ ] Can obtain API token via login endpoint
- [ ] Token works for authenticated requests
- [ ] Token expires appropriately
- [ ] Refresh token mechanism (if implemented)

### Rector API Endpoints
- [ ] `GET /v1/rector/dashboard` returns campus metrics
- [ ] `GET /v1/rector/approvals` returns pending outpasses  
- [ ] `GET /v1/rector/incidents` returns incident list
- [ ] `GET /v1/rector/hostels/health` returns hostel metrics
- [ ] `GET /v1/rector/analytics` returns analytics data

### API Data Quality
- [ ] Response times under 2 seconds
- [ ] Proper HTTP status codes
- [ ] Consistent JSON response format  
- [ ] Error responses well-formatted
- [ ] Pagination works correctly

---

## Phase 5: Performance & Security

### Performance
- [ ] Initial page load under 3 seconds
- [ ] Subsequent navigation under 2 seconds  
- [ ] Large data sets load efficiently
- [ ] No memory leaks in browser
- [ ] Database queries optimized (no N+1 issues)

### Security  
- [ ] Can only access own tenant's data
- [ ] Role-based access properly enforced
- [ ] No sensitive data in browser console
- [ ] Session timeout works correctly
- [ ] CSRF protection enabled

---

## Phase 6: Edge Cases & Error Scenarios

### Data Edge Cases
- [ ] Handles empty hostel data gracefully
- [ ] Displays appropriate messages for no pending approvals
- [ ] Shows proper state when no incidents exist
- [ ] Handles missing student/room data

### Network & System
- [ ] Graceful degradation on slow network
- [ ] Proper error handling for server errors
- [ ] Database connection failure handling
- [ ] Cache invalidation works correctly

---

## Phase 7: Documentation & Screenshots

### Evidence Collection
- [ ] Screenshots of all major pages captured
- [ ] Error scenarios documented with screenshots
- [ ] Performance metrics recorded  
- [ ] API response samples saved
- [ ] Browser console logs reviewed

### User Documentation
- [ ] Navigation flow documented
- [ ] Key features explained
- [ ] Known limitations noted
- [ ] Troubleshooting guide updated

---

## Phase 8: UAT Sign-off

### Final Verification
- [ ] All critical functionality works
- [ ] No blocking bugs identified
- [ ] Performance within acceptable limits
- [ ] Security requirements met
- [ ] User experience acceptable

### Stakeholder Approval
- [ ] Rector role representative tested system
- [ ] Campus Manager feedback incorporated  
- [ ] Technical team sign-off obtained
- [ ] Product owner approval received

---

## Test Commands Quick Reference

### Playwright E2E Tests
```bash
cd /Users/paragmasteh/Downloads/MAP/api
npx playwright test tests/e2e/rector-uat-test.spec.ts --headed
npx playwright show-report
```

### API Testing
```bash
cd /Users/paragmasteh/Downloads/MAP  
./test-rector-api-manual.sh
```

### Manual Testing URLs
- Dashboard: `http://ashoka.localhost:8000/campus-manager`
- Login: `http://ashoka.localhost:8000/campus-manager/login`  
- Students: `http://ashoka.localhost:8000/campus-manager/students`
- Out Passes: `http://ashoka.localhost:8000/campus-manager/out-passes`

### Monitoring Commands  
```bash
# Laravel logs
tail -f api/storage/logs/laravel.log

# Check tenant data
cd api && php artisan tinker
# > Tenant::first()
# > User::whereHas('roles', fn($q) => $q->where('name', 'Rector'))->first()
```

---

## Success Criteria Summary

### Must Have ✅
- [ ] Rector can login via web interface  
- [ ] All navigation pages load without errors
- [ ] Dashboard shows campus-wide data
- [ ] Out pass approval queue accessible
- [ ] Incident management functional
- [ ] No critical security vulnerabilities  

### Should Have ✅  
- [ ] API endpoints return proper data
- [ ] Performance within acceptable limits
- [ ] Responsive design works
- [ ] Error handling graceful
- [ ] Documentation complete

### Could Have ✅
- [ ] Real-time updates
- [ ] Advanced filtering options  
- [ ] Export functionality
- [ ] Bulk operations
- [ ] Mobile optimization

---

**Total Checklist Items**: 100+  
**Estimated Completion**: 2-3 hours with proper setup  
**Prerequisites**: Subdomain DNS configured, test data seeded
