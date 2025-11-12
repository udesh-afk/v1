import React, { useEffect, lazy, Suspense } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, ActivityIndicator } from 'react-native';
import { useAuthStore } from '../store/auth.store';
import { StorageService } from '../services/storage.service';
import { APP_CONFIG, isStudentApp } from '../config/app.config';
import { LoginScreen, TenantSelectionScreen } from '../screens/Auth';
import { StudentDashboardScreen } from '../screens/student/DashboardScreen';
import { theme } from '../theme/theme';

// Lazy load screens for better performance
const GatePassScreen = lazy(() => import('../screens/student/GatePassScreen').then(module => ({ default: module.GatePassScreen })));
const ComplaintsScreen = lazy(() => import('../screens/student/ComplaintsScreen').then(module => ({ default: module.ComplaintsScreen })));
const TicketsScreen = lazy(() => import('../screens/student/TicketsScreen').then(module => ({ default: module.TicketsScreen })));
import { TicketDetailScreen as StudentTicketDetailScreen } from '../screens/student/TicketDetailScreen';
import { SportsBookingScreen } from '../screens/student/SportsBookingScreen';
import { LaundryRequestScreen } from '../screens/student/LaundryRequestScreen';
import { LeavePreviewScreen } from '../screens/student/LeavePreviewScreen';
import { LeaveDetailScreen } from '../screens/student/LeaveDetailScreen';
import { LeaveFormScreen } from '../screens/student/LeaveFormScreen';
import { SickLeavePreviewScreen } from '../screens/student/SickLeavePreviewScreen';
import { SickLeaveDetailScreen } from '../screens/student/SickLeaveDetailScreen';
import { SickLeaveFormScreen } from '../screens/student/SickLeaveFormScreen';
import { GuestEntryPreviewScreen } from '../screens/student/GuestEntryPreviewScreen';
import { GuestEntryDetailScreen } from '../screens/student/GuestEntryDetailScreen';
import { GuestEntryFormScreen } from '../screens/student/GuestEntryFormScreen';
import { RoomChangePreviewScreen } from '../screens/student/RoomChangePreviewScreen';
import { RoomChangeDetailScreen } from '../screens/student/RoomChangeDetailScreen';
import { RoomChangeFormScreen } from '../screens/student/RoomChangeFormScreen';
import { CampusManagerDashboard } from '../screens/staff/CampusManagerDashboard';
import { RectorDashboard } from '../screens/staff/RectorDashboard';
import { WardenTabsNavigator } from './warden.tabs';
import { WardenAttendanceDetailScreen } from '../screens/staff/WardenAttendanceDetailScreen';
import { WardenRequestDetailScreen } from '../screens/staff/WardenRequestDetailScreen';
import { WardenStudentDetailScreen } from '../screens/staff/WardenStudentDetailScreen';
import { GuardTabsNavigator } from './guard.tabs';
// import { GuardQRScannerScreen } from '../screens/staff/GuardQRScannerScreen';
// import { GuardGatePassScreen } from '../screens/staff/GuardGatePassScreen';
import { GuardHistoryScreen } from '../screens/staff/GuardHistoryScreen';
import { HKSupervisorTabsNavigator } from './hk-supervisor.tabs';
// import { HKSupervisorRequestsScreen } from '../screens/staff/HKSupervisorRequestsScreen';
// import { HKSupervisorChecklistScreen } from '../screens/staff/HKSupervisorChecklistScreen';
import { RMSupervisorTabsNavigator } from './rm-supervisor.tabs';
import { RMSupervisorRequestDetailScreen } from '../screens/staff/RMSupervisorRequestDetailScreen';
import { LaundryManagerTabsNavigator } from './laundry-manager.tabs';
// import { LaundryManagerQRScannerScreen } from '../screens/staff/LaundryManagerQRScannerScreen';
// import { LaundryManagerGatePassScreen } from '../screens/staff/LaundryManagerGatePassScreen';
// TODO: Create shared screens
// import { AnnouncementsScreen } from '../screens/shared/AnnouncementsScreen';
// import { NotificationsScreen } from '../screens/shared/NotificationsScreen';
import { NoticesScreen } from '../screens/student/NoticesScreen';
import { NotificationsScreen } from '../screens/student/NotificationsScreen';
import { ConnBoxScreen } from '../screens/student/ConnBoxScreen';
import { AttendanceScreen } from '../screens/student/AttendanceScreen';
import { ProfileScreen } from '../screens/student/ProfileScreen';
import { CreateTicketScreen } from '../screens/student/CreateTicketScreen';
import { APITestScreen } from '../screens/student/APITestScreen';
import { SportsManagerDashboard } from '../screens/staff/SportsManagerDashboard';
import { SportsManagerChecklistScreen } from '../screens/staff/SportsManagerChecklistScreen';
import { StaffProfileScreen } from '../screens/staff/StaffProfileScreen';
import { UnsupportedRoleScreen } from '../screens/Auth';
import { QRScannerScreen } from '../screens/staff/QRScannerScreen';
import { GatePassApprovalScreen } from '../screens/staff/GatePassApprovalScreen';
import { RectorInsightsScreen } from '../screens/staff/RectorInsightsScreen';
import { GuardVisitorManagementScreen } from '../screens/staff/GuardVisitorManagementScreen';
import { SecurityIncidentScreen } from '../screens/staff/SecurityIncidentScreen';
import { GateEntryScreen } from '../screens/staff/GateEntryScreen';
import { GateExitScreen } from '../screens/staff/GateExitScreen';
import { GatePassDetailScreen } from '../screens/staff/GatePassDetailScreen';
import { TicketListScreen } from '../screens/staff/TicketListScreen';
import { TicketDetailScreen } from '../screens/staff/TicketDetailScreen';
import { TicketCreateScreen } from '../screens/staff/TicketCreateScreen';
import { SupervisorChecklistDetailScreen } from '../screens/staff/SupervisorChecklistDetailScreen';
import { LaundryRequestListScreen } from '../screens/staff/LaundryRequestListScreen';
import { LaundryRequestDetailScreen } from '../screens/staff/LaundryRequestDetailScreen';
import { SportsBlockoutScreen } from '../screens/staff/SportsBlockoutScreen';
import { SportsFacilityMonitoringScreen } from '../screens/staff/SportsFacilityMonitoringScreen';
import { StudentManagementScreen } from '../screens/staff/StudentManagementScreen';
import { NoticeManagementScreen } from '../screens/staff/NoticeManagementScreen';
import { ReportsScreen } from '../screens/staff/ReportsScreen';
import { RoomAllocationScreen } from '../screens/staff/RoomAllocationScreen';

const Stack = createNativeStackNavigator();

export const RootNavigator = () => {
  const {
    isAuthenticated,
    loadStoredAuth,
    user,
    selectedTenant,
    roleValidation,
    clearRoleValidation,
    logout,
    setSelectedTenant,
    setDefaultTestTenant,
  } = useAuthStore();

  useEffect(() => {
    console.log('[RootNavigator] Initializing...');
    
    // Set default test tenant for testing
    // Also update if tenant code is wrong (e.g., old DEMO instead of DEMO-COLLEGE)
    if (!selectedTenant || selectedTenant.code === 'DEMO') {
      console.log('[RootNavigator] Setting default test tenant');
      setDefaultTestTenant();
    }
    
    // BYPASS LOGIN: Auto-authenticate with mock student user for development
    if (isStudentApp() && !isAuthenticated) {
      console.log('[RootNavigator] Bypassing login - auto-authenticating with mock student');
      const mockStudent = {
        id: 1,
        name: 'Test Student',
        phone: '+919876543211',
        email: 'test.student@example.com',
        role: 'student' as const,
        tenant_id: selectedTenant?.id || '7426ab14-f215-4d9e-b4e8-ed615fe54ac0',
        student_uid: 'STU001',
        hostel_id: 1,
        hostel_name: 'Demo Hostel',
        campus_id: 1,
        campus_name: 'Demo Campus',
      };
      
      // Set mock authentication
      useAuthStore.setState({
        user: mockStudent,
        token: 'mock-token-bypass-login',
        isAuthenticated: true,
        roleValidation: {
          mismatch: false,
          expected: 'student',
          actual: 'student',
        },
      });
      
      // Store in storage for persistence
      StorageService.set(APP_CONFIG.STORAGE_KEYS.AUTH_TOKEN, 'mock-token-bypass-login');
      StorageService.setObject(APP_CONFIG.STORAGE_KEYS.USER_DATA, mockStudent);
      
      // Load feature flags
      useAuthStore.getState().loadFeatureFlags();
    } else {
      // Normal flow: load stored auth
      loadStoredAuth();
    }
  }, []);

  useEffect(() => {
    if (roleValidation.mismatch) {
      StorageService.clear();
    }
  }, [roleValidation.mismatch]);

  const getStaffDashboard = () => {
    switch (user?.role) {
      case 'campus_manager':
        return CampusManagerDashboard;
      case 'rector':
        return RectorDashboard;
      case 'warden':
        return WardenTabsNavigator;
      case 'guard':
        return GuardTabsNavigator;
      case 'hk_supervisor':
        return HKSupervisorTabsNavigator;
      case 'rm_supervisor':
        return RMSupervisorTabsNavigator;
      case 'laundry_manager':
        return LaundryManagerTabsNavigator;
      case 'sports_manager':
        return SportsManagerDashboard;
      default:
        return CampusManagerDashboard; // Default fallback
    }
  };

  if (roleValidation.mismatch) {
    return (
      <UnsupportedRoleScreen
        userRole={roleValidation.actual ?? 'unknown'}
        onLogout={async () => {
          clearRoleValidation();
          await logout();
        }}
      />
    );
  }

  // Show tenant selection if not authenticated or no tenant selected
  if (!isAuthenticated || !selectedTenant) {
    console.log('[RootNavigator] Showing login/tenant selection', { isAuthenticated, selectedTenant });
    return (
      <NavigationContainer
        onReady={() => console.log('[RootNavigator] NavigationContainer ready')}
        onStateChange={() => console.log('[RootNavigator] Navigation state changed')}>
        <Stack.Navigator
          screenOptions={{
            headerShown: false,
          }}
          initialRouteName={!isAuthenticated ? "Login" : "TenantSelection"}>
          {!isAuthenticated ? (
            <Stack.Screen 
              name="Login" 
              component={LoginScreen}
              options={{ title: 'Login' }}
            />
          ) : (
            <Stack.Screen 
              name="TenantSelection"
              options={{ title: 'Select Tenant' }}>
              {() => (
                <TenantSelectionScreen
                  onTenantSelected={(tenant) => {
                    setSelectedTenant(tenant);
                  }}
                />
              )}
            </Stack.Screen>
          )}
        </Stack.Navigator>
      </NavigationContainer>
    );
  }

  console.log('[RootNavigator] Rendering main app', { isAuthenticated, userRole: user?.role, isStudentApp: isStudentApp() });

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
        }}>
        {!isAuthenticated ? (
          <Stack.Screen name="Login" component={LoginScreen} />
        ) : (
          <>
            {isStudentApp() ? (
              <>
                {/* Student Dashboard - No bottom tabs */}
                <Stack.Screen
                  name="StudentDashboard"
                  component={StudentDashboardScreen}
                  options={{ headerShown: false }}
                />
                {/* Modal/Detail screens */}
                <Stack.Screen
                  name="GatePass"
                  options={{ 
                    title: 'Gate Pass',
                    presentation: 'card',
                    headerStyle: { backgroundColor: theme.colors.primary },
                    headerTintColor: theme.colors.black,
                    headerTitleStyle: { fontWeight: 'bold', color: theme.colors.black },
                  }}>
                  {(props) => (
                    <Suspense fallback={<View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}><ActivityIndicator size="large" color={theme.colors.primary} /></View>}>
                      <GatePassScreen {...props} />
                    </Suspense>
                  )}
                </Stack.Screen>
                <Stack.Screen
                  name="Complaints"
                  options={{ 
                    title: 'Complaints',
                    presentation: 'card',
                    headerStyle: { backgroundColor: theme.colors.primary },
                    headerTintColor: theme.colors.black,
                    headerTitleStyle: { fontWeight: 'bold', color: theme.colors.black },
                  }}>
                  {(props) => (
                    <Suspense fallback={<View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}><ActivityIndicator size="large" color={theme.colors.primary} /></View>}>
                      <ComplaintsScreen {...props} />
                    </Suspense>
                  )}
                </Stack.Screen>
                <Stack.Screen
                  name="Tickets"
                  options={{ 
                    title: 'Tickets',
                    presentation: 'card',
                    headerStyle: { backgroundColor: theme.colors.primary },
                    headerTintColor: theme.colors.black,
                    headerTitleStyle: { fontWeight: 'bold', color: theme.colors.black },
                  }}>
                  {(props) => (
                    <Suspense fallback={<View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}><ActivityIndicator size="large" color={theme.colors.primary} /></View>}>
                      <TicketsScreen {...props} />
                    </Suspense>
                  )}
                </Stack.Screen>
                <Stack.Screen
                  name="TicketDetail"
                  component={StudentTicketDetailScreen}
                  options={{ 
                    title: 'Ticket Details',
                    presentation: 'card',
                    headerStyle: { backgroundColor: theme.colors.primary },
                    headerTintColor: theme.colors.black,
                    headerTitleStyle: { fontWeight: 'bold', color: theme.colors.black },
                  }}
                />
                <Stack.Screen
                  name="SportsBooking"
                  component={SportsBookingScreen}
                  options={{ 
                    title: 'Sports Booking',
                    presentation: 'card',
                    headerStyle: { backgroundColor: theme.colors.primary },
                    headerTintColor: theme.colors.black,
                    headerTitleStyle: { fontWeight: 'bold', color: theme.colors.black },
                  }}
                />
                <Stack.Screen
                  name="LaundryRequest"
                  component={LaundryRequestScreen}
                  options={{ 
                    title: 'Laundry Service',
                    presentation: 'card',
                    headerStyle: { backgroundColor: theme.colors.primary },
                    headerTintColor: theme.colors.black,
                    headerTitleStyle: { fontWeight: 'bold', color: theme.colors.black },
                  }}
                />
                <Stack.Screen
                  name="LeavePreview"
                  component={LeavePreviewScreen}
                  options={{ 
                    title: 'Leaves',
                    presentation: 'card',
                    headerStyle: { backgroundColor: theme.colors.primary },
                    headerTintColor: theme.colors.black,
                    headerTitleStyle: { fontWeight: 'bold', color: theme.colors.black },
                  }}
                />
                <Stack.Screen
                  name="LeaveDetail"
                  component={LeaveDetailScreen}
                  options={{ 
                    title: 'Leave Details',
                    presentation: 'card',
                    headerStyle: { backgroundColor: theme.colors.primary },
                    headerTintColor: theme.colors.black,
                    headerTitleStyle: { fontWeight: 'bold', color: theme.colors.black },
                  }}
                />
                <Stack.Screen
                  name="LeaveForm"
                  component={LeaveFormScreen}
                  options={{ 
                    title: 'Leave Request',
                    presentation: 'card',
                    headerStyle: { backgroundColor: theme.colors.primary },
                    headerTintColor: theme.colors.black,
                    headerTitleStyle: { fontWeight: 'bold', color: theme.colors.black },
                  }}
                />
                <Stack.Screen
                  name="SickLeavePreview"
                  component={SickLeavePreviewScreen}
                  options={{ 
                    title: 'Sick Leave',
                    presentation: 'card',
                    headerStyle: { backgroundColor: theme.colors.primary },
                    headerTintColor: theme.colors.black,
                    headerTitleStyle: { fontWeight: 'bold', color: theme.colors.black },
                  }}
                />
                <Stack.Screen
                  name="SickLeaveDetail"
                  component={SickLeaveDetailScreen}
                  options={{ 
                    title: 'Sick Leave Details',
                    presentation: 'card',
                    headerStyle: { backgroundColor: theme.colors.primary },
                    headerTintColor: theme.colors.black,
                    headerTitleStyle: { fontWeight: 'bold', color: theme.colors.black },
                  }}
                />
                <Stack.Screen
                  name="SickLeaveForm"
                  component={SickLeaveFormScreen}
                  options={{ 
                    title: 'Sick Leave Request',
                    presentation: 'card',
                    headerStyle: { backgroundColor: theme.colors.primary },
                    headerTintColor: theme.colors.black,
                    headerTitleStyle: { fontWeight: 'bold', color: theme.colors.black },
                  }}
                />
                <Stack.Screen
                  name="GuestEntryPreview"
                  component={GuestEntryPreviewScreen}
                  options={{ 
                    title: 'Guest Entry',
                    presentation: 'card',
                    headerStyle: { backgroundColor: theme.colors.primary },
                    headerTintColor: theme.colors.black,
                    headerTitleStyle: { fontWeight: 'bold', color: theme.colors.black },
                  }}
                />
                <Stack.Screen
                  name="GuestEntryDetail"
                  component={GuestEntryDetailScreen}
                  options={{ 
                    title: 'Guest Entry Details',
                    presentation: 'card',
                    headerStyle: { backgroundColor: theme.colors.primary },
                    headerTintColor: theme.colors.black,
                    headerTitleStyle: { fontWeight: 'bold', color: theme.colors.black },
                  }}
                />
                <Stack.Screen
                  name="GuestEntryForm"
                  component={GuestEntryFormScreen}
                  options={{ 
                    title: 'Guest Entry Request',
                    presentation: 'card',
                    headerStyle: { backgroundColor: theme.colors.primary },
                    headerTintColor: theme.colors.black,
                    headerTitleStyle: { fontWeight: 'bold', color: theme.colors.black },
                  }}
                />
                <Stack.Screen
                  name="RoomChangePreview"
                  component={RoomChangePreviewScreen}
                  options={{ 
                    title: 'Room Change',
                    presentation: 'card',
                    headerStyle: { backgroundColor: theme.colors.primary },
                    headerTintColor: theme.colors.black,
                    headerTitleStyle: { fontWeight: 'bold', color: theme.colors.black },
                  }}
                />
                <Stack.Screen
                  name="RoomChangeDetail"
                  component={RoomChangeDetailScreen}
                  options={{ 
                    title: 'Room Change Details',
                    presentation: 'card',
                    headerStyle: { backgroundColor: theme.colors.primary },
                    headerTintColor: theme.colors.black,
                    headerTitleStyle: { fontWeight: 'bold', color: theme.colors.black },
                  }}
                />
                <Stack.Screen
                  name="RoomChangeForm"
                  component={RoomChangeFormScreen}
                  options={{ 
                    title: 'Room Change Request',
                    presentation: 'card',
                    headerStyle: { backgroundColor: theme.colors.primary },
                    headerTintColor: theme.colors.black,
                    headerTitleStyle: { fontWeight: 'bold', color: theme.colors.black },
                  }}
                />
                <Stack.Screen
                  name="Notifications"
                  component={NotificationsScreen}
                  options={{ 
                    title: 'Notifications',
                    presentation: 'card',
                    headerShown: false,
                  }}
                />
                <Stack.Screen
                  name="Notices"
                  component={NoticesScreen}
                  options={{ 
                    title: 'Notices',
                    presentation: 'card',
                    headerStyle: { backgroundColor: theme.colors.primary },
                    headerTintColor: theme.colors.black,
                    headerTitleStyle: { fontWeight: 'bold', color: theme.colors.black },
                  }}
                />
                <Stack.Screen
                  name="ConnBox"
                  component={ConnBoxScreen}
                  options={{ 
                    title: 'Conn-Box',
                    presentation: 'card',
                    headerShown: false,
                  }}
                />
                <Stack.Screen
                  name="Attendance"
                  component={AttendanceScreen}
                  options={{ 
                    title: 'Attendance',
                    presentation: 'card',
                    headerStyle: { backgroundColor: theme.colors.primary },
                    headerTintColor: theme.colors.black,
                    headerTitleStyle: { fontWeight: 'bold', color: theme.colors.black },
                  }}
                />
                <Stack.Screen
                  name="Profile"
                  component={ProfileScreen}
                  options={{ 
                    title: 'Profile',
                    presentation: 'card',
                    headerStyle: { backgroundColor: theme.colors.primary },
                    headerTintColor: theme.colors.black,
                    headerTitleStyle: { fontWeight: 'bold', color: theme.colors.black },
                  }}
                />
                <Stack.Screen
                  name="APITest"
                  component={APITestScreen}
                  options={{ 
                    title: 'API Testing',
                    presentation: 'card',
                    headerStyle: { backgroundColor: theme.colors.primary },
                    headerTintColor: theme.colors.black,
                    headerTitleStyle: { fontWeight: 'bold', color: theme.colors.black },
                  }}
                />
                <Stack.Screen
                  name="CreateTicket"
                  component={CreateTicketScreen}
                  options={{ 
                    title: 'Create Ticket',
                    presentation: 'card',
                    headerShown: false,
                  }}
                />
              </>
            ) : (
              <>
                <Stack.Screen
                  name="StaffDashboard"
                  component={getStaffDashboard()}
                  options={{ title: 'Dashboard' }}
                />
                <Stack.Screen
                  name="QRScanner"
                  component={QRScannerScreen}
                  options={{ title: 'QR Scanner' }}
                />
                <Stack.Screen
                  name="GatePassApprovals"
                  component={GatePassApprovalScreen}
                  options={{ title: 'Gate Pass Approvals' }}
                />
                <Stack.Screen
                  name="RectorInsights"
                  component={RectorInsightsScreen}
                  options={{ title: 'Student Insights' }}
                />
                <Stack.Screen
                  name="WardenAttendanceDetail"
                  component={WardenAttendanceDetailScreen}
                  options={{ title: 'Room Attendance' }}
                />
                <Stack.Screen
                  name="WardenRequestDetail"
                  component={WardenRequestDetailScreen}
                  options={{ title: 'Request Details' }}
                />
                <Stack.Screen
                  name="WardenStudentDetail"
                  component={WardenStudentDetailScreen}
                  options={{ title: 'Student Details' }}
                />
                <Stack.Screen
                  name="RMSupervisorRequestDetail"
                  component={RMSupervisorRequestDetailScreen}
                  options={{ title: 'Request Details' }}
                />
                <Stack.Screen
                  name="Profile"
                  component={StaffProfileScreen}
                  options={{ title: 'Profile' }}
                />
                <Stack.Screen
                  name="Checklist"
                  component={SportsManagerChecklistScreen}
                  options={{ title: 'Daily Checklist' }}
                />
                <Stack.Screen
                  name="ChecklistDetail"
                  component={SupervisorChecklistDetailScreen}
                  options={{ title: "Today's Checklist" }}
                />
                <Stack.Screen
                  name="GuardVisitorManagement"
                  component={GuardVisitorManagementScreen}
                  options={{ title: 'Visitor Management' }}
                />
                <Stack.Screen
                  name="SecurityIncident"
                  component={SecurityIncidentScreen}
                  options={{ title: 'Security Incident' }}
                />
                <Stack.Screen
                  name="GateEntry"
                  component={GateEntryScreen}
                  options={{ title: 'Gate Entry' }}
                />
                <Stack.Screen
                  name="GateExit"
                  component={GateExitScreen}
                  options={{ title: 'Gate Exit' }}
                />
                <Stack.Screen
                  name="GatePassDetail"
                  component={GatePassDetailScreen}
                  options={{ title: 'Gate Pass Details' }}
                />
                <Stack.Screen
                  name="TicketList"
                  component={TicketListScreen}
                  options={{ title: 'Tickets' }}
                />
                <Stack.Screen
                  name="TicketDetail"
                  component={TicketDetailScreen}
                  options={{ title: 'Ticket Details' }}
                />
                <Stack.Screen
                  name="TicketCreate"
                  component={TicketCreateScreen}
                  options={{ title: 'Create Ticket' }}
                />
                <Stack.Screen
                  name="LaundryRequestList"
                  component={LaundryRequestListScreen}
                  options={{ title: 'Laundry Requests' }}
                />
                <Stack.Screen
                  name="LaundryRequestDetail"
                  component={LaundryRequestDetailScreen}
                  options={{ title: 'Request Details' }}
                />
                <Stack.Screen
                  name="SportsBlockouts"
                  component={SportsBlockoutScreen}
                  options={{ title: 'Facility Blockouts' }}
                />
                <Stack.Screen
                  name="SportsFacilityMonitoring"
                  component={SportsFacilityMonitoringScreen}
                  options={{ title: 'Facility Monitoring' }}
                />
                {/* Campus Manager Screens */}
                <Stack.Screen
                  name="StudentManagement"
                  component={StudentManagementScreen}
                  options={{ title: 'Student Management' }}
                />
                <Stack.Screen
                  name="NoticeManagement"
                  component={NoticeManagementScreen}
                  options={{ title: 'Notice Management' }}
                />
                <Stack.Screen
                  name="Reports"
                  component={ReportsScreen}
                  options={{ title: 'Reports & Analytics' }}
                />
                <Stack.Screen
                  name="RoomAllocation"
                  component={RoomAllocationScreen}
                  options={{ title: 'Room Allocation' }}
                />
                {/* HK Supervisor Screens */}
                {/* TODO: Create these screens
                <Stack.Screen
                  name="HKSupervisorRequests"
                  component={HKSupervisorRequestsScreen}
                  options={{ title: 'Requests' }}
                />
                <Stack.Screen
                  name="HKSupervisorChecklist"
                  component={HKSupervisorChecklistScreen}
                  options={{ title: 'Checklist' }}
                />
                */}
                {/* Guard Screens */}
                {/* TODO: Create these screens
                <Stack.Screen
                  name="GuardQRScanner"
                  component={GuardQRScannerScreen}
                  options={{ title: 'Scan QR' }}
                />
                <Stack.Screen
                  name="GuardGatePass"
                  component={GuardGatePassScreen}
                  options={{ title: 'Gate Pass' }}
                />
                */}
                <Stack.Screen
                  name="GuardHistory"
                  component={GuardHistoryScreen}
                  options={{ title: 'History' }}
                />
                {/* Laundry Manager Screens */}
                {/* TODO: Create these screens
                <Stack.Screen
                  name="LaundryManagerQRScanner"
                  component={LaundryManagerQRScannerScreen}
                  options={{ title: 'Scan QR' }}
                />
                <Stack.Screen
                  name="LaundryManagerGatePass"
                  component={LaundryManagerGatePassScreen}
                  options={{ title: 'Gate Pass' }}
                />
                */}
                <Stack.Screen
                  name="LaundryManagerHistory"
                  component={GuardHistoryScreen}
                  options={{ title: 'History' }}
                />
                {/* Shared Screens */}
                {/* TODO: Create AnnouncementsScreen
                <Stack.Screen
                  name="Announcements"
                  component={AnnouncementsScreen}
                  options={{ title: 'Announcements' }}
                />
                */}
                <Stack.Screen
                  name="Announcements"
                  component={NoticesScreen}
                  options={{ title: 'Announcements' }}
                />
                {/* TODO: Create NotificationsScreen
                <Stack.Screen
                  name="Notifications"
                  component={NotificationsScreen}
                  options={{ title: 'Notifications' }}
                />
                */}
                <Stack.Screen
                  name="Notifications"
                  component={NotificationsScreen}
                  options={{ 
                    title: 'Notifications',
                    presentation: 'card',
                    headerShown: false,
                  }}
                />
                {/* Add more staff screens as needed */}
              </>
            )}
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

