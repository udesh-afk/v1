# Testing on Connected Device

## Device Information
- **Device ID**: RZCY405VAPD
- **Status**: Connected ✅
- **Build Status**: Building...

## Testing Steps

### 1. Build Complete Check
Once the build completes, the app should automatically install and launch on your device.

### 2. Test Login Flows

#### HK Supervisor
1. Login with HK Supervisor credentials
2. **Expected**: Should see HK Supervisor tabs (Dashboard, Requests, Checklists)
3. **Verify**:
   - ✅ MAP logo displays before "Housekeeping App" title
   - ✅ Kebab menu (⋮) in header
   - ✅ Time-based greeting with "Hi Repair and Management {name}"
   - ✅ Bottom navigation: Dashboard, Requests, Checklists
   - ✅ "Today's Raised Tickets" section with 3 count cards
   - ✅ Recent Requests section

#### Security Guard
1. Login with Guard credentials
2. **Expected**: Should see Guard tabs (Dashboard, Scan QR, Gate Pass)
3. **Verify**:
   - ✅ MAP logo displays before "Guard App" title
   - ✅ Kebab menu with: Profile, History, Notification, Announcement
   - ✅ Time-based greeting with "Hi Security Guard {name}"
   - ✅ Verification breakdown (Outpass, Leave, Guest Entry counts)
   - ✅ Recent activity feed

#### Laundry Manager
1. Login with Laundry Manager credentials
2. **Expected**: Should see Laundry Manager tabs (same as Guard)
3. **Verify**:
   - ✅ MAP logo displays before "Laundry App" title
   - ✅ All features work same as Guard

### 3. Test Navigation

#### HK Supervisor
- [ ] Dashboard → Requests tab (should show request cards)
- [ ] Dashboard → Checklists tab (should show task list)
- [ ] Requests → Tap "View Details" (should open detail modal)
- [ ] Requests → Tap "Update Status" (should open status popup)
- [ ] Kebab menu → Profile (should navigate)
- [ ] Kebab menu → Announcements (should navigate)
- [ ] Kebab menu → Notifications (should navigate)

#### Security Guard
- [ ] Dashboard → Scan QR tab (should show scan button)
- [ ] Dashboard → Gate Pass tab (should show 3 tabs)
- [ ] Gate Pass → Outpass tab (should show outpass list)
- [ ] Gate Pass → Leave tab (should show leave list)
- [ ] Gate Pass → Guest Entry tab (should show guest list)
- [ ] Tap "View" on any pass → Detail screen opens
- [ ] Kebab menu → History (should show gate logs)
- [ ] Kebab menu → Profile (should show profile)
- [ ] Kebab menu → Notifications (should show notifications)
- [ ] Kebab menu → Announcements (should show announcements)

### 4. Test Functionality

#### HK Supervisor Requests
- [ ] Request cards display correctly
- [ ] Status badges show correct colors (Open/In Progress/Completed)
- [ ] Time elapsed shows relative format ("15 mins ago")
- [ ] Detail modal shows all fields
- [ ] Status update popup works
- [ ] Status progression: Open → In Progress → Complete
- [ ] Status updates reflect immediately

#### HK Supervisor Checklist
- [ ] All tasks display
- [ ] Tasks with comment requirement show icon
- [ ] Tasks with photo requirement show icon
- [ ] Tapping task opens detail modal
- [ ] Required fields validate correctly
- [ ] Task completion updates progress

#### Security Guard QR Scanner
- [ ] Scan button visible
- [ ] Manual entry option works
- [ ] Entering code shows result

#### Security Guard Gate Pass
- [ ] Outpass tab shows correct data
- [ ] Leave tab shows correct data
- [ ] Guest Entry tab shows correct data
- [ ] Badge counts display correctly
- [ ] Detail screens show all fields
- [ ] Close button returns to list

#### Security Guard History
- [ ] Gate logs display
- [ ] Date filters work (Today, Yesterday, Week, Month)
- [ ] Search by name works
- [ ] Search by roll number works
- [ ] Logs grouped by date

### 5. Test Shared Screens

#### Announcements
- [ ] List displays correctly
- [ ] Each announcement shows: Date, Title, Description
- [ ] Tapping announcement opens detail view
- [ ] Close button works

#### Notifications
- [ ] List displays correctly
- [ ] Unread notifications highlighted
- [ ] Notification types display (Gate alerts, expired pass, etc.)
- [ ] Tapping notification opens detail view

### 6. Error Checking

Watch for:
- ❌ Red error screens
- ❌ Navigation errors
- ❌ API call failures
- ❌ Missing images
- ❌ Type errors in console

### 7. Performance Check
- [ ] App loads quickly (< 3 seconds)
- [ ] Navigation is smooth
- [ ] No lag when scrolling
- [ ] Images load correctly
- [ ] No memory leaks (check over time)

## Log Monitoring

To monitor logs in real-time:
```bash
adb logcat | grep -E "ReactNativeJS|Error|Exception"
```

Or filter for specific errors:
```bash
adb logcat *:E
```

## Common Issues & Solutions

### Issue: App doesn't install
**Solution**: Check if device is connected: `adb devices`

### Issue: Build fails
**Solution**: Check build logs: `tail -f /tmp/react-native-build.log`

### Issue: Red screen error
**Solution**: Check Metro bundler logs and device logs

### Issue: Navigation doesn't work
**Solution**: Verify screen names match exactly in RootNavigator

### Issue: API calls fail
**Solution**: Check API endpoint configuration and network connectivity

## Test Results Template

```
Date: ___________
Device: RZCY405VAPD
Build: ___________

Role: HK Supervisor
- Login: [ ] Pass [ ] Fail
- Dashboard: [ ] Pass [ ] Fail
- Requests: [ ] Pass [ ] Fail
- Checklist: [ ] Pass [ ] Fail
- Navigation: [ ] Pass [ ] Fail

Role: Security Guard
- Login: [ ] Pass [ ] Fail
- Dashboard: [ ] Pass [ ] Fail
- Scan QR: [ ] Pass [ ] Fail
- Gate Pass: [ ] Pass [ ] Fail
- History: [ ] Pass [ ] Fail
- Navigation: [ ] Pass [ ] Fail

Role: Laundry Manager
- Login: [ ] Pass [ ] Fail
- All Screens: [ ] Pass [ ] Fail

Issues Found:
1. ___________
2. ___________
```

## Next Steps

1. Wait for build to complete
2. App should auto-launch on device
3. Start testing with HK Supervisor login
4. Test each feature systematically
5. Report any issues found










