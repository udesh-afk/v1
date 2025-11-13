# Quick Test Steps - Device Connected

## ✅ Device Status
- **Device**: RZCY405VAPD
- **Status**: Connected
- **Build**: Running staff variant

## 🚀 Quick Test Flow

### 1. Wait for Build
The app is building with staff variant. Once installed on device, proceed:

### 2. Test HK Supervisor (Priority 1)

**Login:**
- Use HK Supervisor credentials
- Should see: Dashboard, Requests, Checklists tabs

**Dashboard Test:**
- ✅ MAP logo visible
- ✅ "Housekeeping App" title
- ✅ Kebab menu (⋮) in top right
- ✅ Greeting: "Good morning/afternoon/evening, Hi Repair and Management {name}"
- ✅ "Today's Raised Tickets" with 3 cards (Open, In Progress, Completed)
- ✅ "Recent Requests" section with cards

**Requests Tab:**
- Tap "Requests" tab
- ✅ See request cards
- ✅ Each card shows: issue, student name, room, time, status
- ✅ Tap "View Details" → Modal opens
- ✅ Tap "Update Status" → Popup opens
- ✅ Try status change: Open → In Progress → Complete

**Checklist Tab:**
- Tap "Checklists" tab
- ✅ See housekeeping tasks
- ✅ Tasks with comment/photo icons visible
- ✅ Tap task → Detail modal opens
- ✅ Try completing a task

### 3. Test Security Guard (Priority 2)

**Login:**
- Use Guard credentials
- Should see: Dashboard, Scan QR, Gate Pass tabs

**Dashboard Test:**
- ✅ MAP logo visible
- ✅ "Guard App" title
- ✅ Kebab menu with: Profile, History, Notification, Announcement
- ✅ Greeting: "Hi Security Guard {name}"
- ✅ Verification breakdown: 3 cards (Outpass, Leave, Guest Entry)
- ✅ Recent activity feed (last 3 activities)

**Scan QR Tab:**
- Tap "Scan QR" tab
- ✅ See scan button
- ✅ Manual entry option works

**Gate Pass Tab:**
- Tap "Gate Pass" tab
- ✅ See 3 tabs: Outpass, Leave, Guest Entry
- ✅ Badge counts visible on tabs
- ✅ Tap "View" on any pass → Detail screen opens
- ✅ Test all 3 detail screens (Outpass, Leave, Guest Entry)

**Kebab Menu:**
- Tap kebab menu (⋮)
- ✅ Profile opens
- ✅ History opens (with filters)
- ✅ Notifications opens
- ✅ Announcements opens

### 4. Test Laundry Manager (Priority 3)

**Login:**
- Use Laundry Manager credentials
- Should see same structure as Guard
- ✅ All features work same as Guard

## ⚠️ Common Issues to Watch

1. **Red Screen**: Check Metro bundler console
2. **Navigation Error**: Verify screen names
3. **API Error**: Check network/endpoints
4. **Image Missing**: Check map-logo.png asset
5. **Blank Screen**: Check console logs

## 📱 Real-time Log Monitoring

Open a new terminal and run:
```bash
cd /Users/paragmasteh/Downloads/MAP/mobile
adb logcat | grep -E "ReactNativeJS|Error"
```

## ✅ Success Indicators

- App installs successfully
- No red error screens
- All tabs navigate correctly
- Data displays (even if mock)
- Kebab menu works
- Detail screens open
- Status updates work

## 📝 Quick Notes

- If build fails, check: `tail -f /tmp/react-native-build-staff.log`
- If app crashes, check: `adb logcat`
- If navigation fails, check RootNavigator imports










