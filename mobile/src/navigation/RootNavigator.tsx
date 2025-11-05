import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuthStore } from '../store/auth.store';
import { StorageService } from '../services/storage.service';
import { LoginScreen } from '../screens/auth/LoginScreen';
import { TenantSelectionScreen } from '../screens/auth/TenantSelectionScreen';
import { StudentTabsNavigator } from './student.tabs';
import { GatePassScreen } from '../screens/student/GatePassScreen';
import { ComplaintsScreen } from '../screens/student/ComplaintsScreen';
import { TicketsScreen } from '../screens/student/TicketsScreen';
import { TicketDetailScreen as StudentTicketDetailScreen } from '../screens/student/TicketDetailScreen';
import { PaymentStatusScreen } from '../screens/student/PaymentStatusScreen';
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
import { GuardDashboard } from '../screens/staff/GuardDashboard';
import { HKSupervisorDashboard } from '../screens/staff/HKSupervisorDashboard';
import { RMSupervisorDashboard } from '../screens/staff/RMSupervisorDashboard';
import { RMSupervisorTabsNavigator } from './rm-supervisor.tabs';
import { RMSupervisorRequestsScreen } from '../screens/staff/RMSupervisorRequestsScreen';
import { RMSupervisorRequestDetailScreen } from '../screens/staff/RMSupervisorRequestDetailScreen';
import { LaundryManagerDashboard } from '../screens/staff/LaundryManagerDashboard';
import { SportsManagerDashboard } from '../screens/staff/SportsManagerDashboard';
import { SportsManagerChecklistScreen } from '../screens/staff/SportsManagerChecklistScreen';
import { StaffProfileScreen } from '../screens/staff/StaffProfileScreen';
import { isStudentApp } from '../config/app.config';
import { UnsupportedRoleScreen } from '../screens/auth/UnsupportedRoleScreen';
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
    loadStoredAuth();
    
    // Set default test tenant for testing
    if (!selectedTenant) {
      setDefaultTestTenant();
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
        return GuardDashboard;
      case 'hk_supervisor':
        return HKSupervisorDashboard;
      case 'rm_supervisor':
        return RMSupervisorTabsNavigator;
      case 'laundry_manager':
        return LaundryManagerDashboard;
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
    return (
      <NavigationContainer>
        <Stack.Navigator
          screenOptions={{
            headerShown: false,
          }}>
          {!isAuthenticated ? (
            <Stack.Screen name="Login" component={LoginScreen} />
          ) : (
            <Stack.Screen name="TenantSelection">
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
                {/* Bottom Tab Navigator for main screens */}
                <Stack.Screen
                  name="StudentTabs"
                  component={StudentTabsNavigator}
                  options={{ headerShown: false }}
                />
                {/* Modal/Detail screens */}
                <Stack.Screen
                  name="GatePass"
                  component={GatePassScreen}
                  options={{ 
                    title: 'Gate Pass',
                    presentation: 'card',
                    headerStyle: { backgroundColor: '#FF6B35' },
                    headerTintColor: '#fff',
                    headerTitleStyle: { fontWeight: 'bold' },
                  }}
                />
                <Stack.Screen
                  name="Complaints"
                  component={ComplaintsScreen}
                  options={{ 
                    title: 'Complaints',
                    presentation: 'card',
                    headerStyle: { backgroundColor: '#FF6B35' },
                    headerTintColor: '#fff',
                    headerTitleStyle: { fontWeight: 'bold' },
                  }}
                />
                <Stack.Screen
                  name="Tickets"
                  component={TicketsScreen}
                  options={{ 
                    title: 'Tickets',
                    presentation: 'card',
                    headerStyle: { backgroundColor: '#FF6B35' },
                    headerTintColor: '#fff',
                    headerTitleStyle: { fontWeight: 'bold' },
                  }}
                />
                <Stack.Screen
                  name="TicketDetail"
                  component={StudentTicketDetailScreen}
                  options={{ 
                    title: 'Ticket Details',
                    presentation: 'card',
                    headerStyle: { backgroundColor: '#FF6B35' },
                    headerTintColor: '#fff',
                    headerTitleStyle: { fontWeight: 'bold' },
                  }}
                />
                <Stack.Screen
                  name="PaymentStatus"
                  component={PaymentStatusScreen}
                  options={{ 
                    title: 'Payment Status',
                    presentation: 'card',
                    headerStyle: { backgroundColor: '#FF6B35' },
                    headerTintColor: '#fff',
                    headerTitleStyle: { fontWeight: 'bold' },
                  }}
                />
                <Stack.Screen
                  name="SportsBooking"
                  component={SportsBookingScreen}
                  options={{ 
                    title: 'Sports Booking',
                    presentation: 'card',
                    headerStyle: { backgroundColor: '#FF6B35' },
                    headerTintColor: '#fff',
                    headerTitleStyle: { fontWeight: 'bold' },
                  }}
                />
                <Stack.Screen
                  name="LaundryRequest"
                  component={LaundryRequestScreen}
                  options={{ 
                    title: 'Laundry Service',
                    presentation: 'card',
                    headerStyle: { backgroundColor: '#FF6B35' },
                    headerTintColor: '#fff',
                    headerTitleStyle: { fontWeight: 'bold' },
                  }}
                />
                <Stack.Screen
                  name="LeavePreview"
                  component={LeavePreviewScreen}
                  options={{ 
                    title: 'Leaves',
                    presentation: 'card',
                    headerStyle: { backgroundColor: '#FF6B35' },
                    headerTintColor: '#fff',
                    headerTitleStyle: { fontWeight: 'bold' },
                  }}
                />
                <Stack.Screen
                  name="LeaveDetail"
                  component={LeaveDetailScreen}
                  options={{ 
                    title: 'Leave Details',
                    presentation: 'card',
                    headerStyle: { backgroundColor: '#FF6B35' },
                    headerTintColor: '#fff',
                    headerTitleStyle: { fontWeight: 'bold' },
                  }}
                />
                <Stack.Screen
                  name="LeaveForm"
                  component={LeaveFormScreen}
                  options={{ 
                    title: 'Leave Request',
                    presentation: 'card',
                    headerStyle: { backgroundColor: '#FF6B35' },
                    headerTintColor: '#fff',
                    headerTitleStyle: { fontWeight: 'bold' },
                  }}
                />
                <Stack.Screen
                  name="SickLeavePreview"
                  component={SickLeavePreviewScreen}
                  options={{ 
                    title: 'Sick Leave',
                    presentation: 'card',
                    headerStyle: { backgroundColor: '#FF6B35' },
                    headerTintColor: '#fff',
                    headerTitleStyle: { fontWeight: 'bold' },
                  }}
                />
                <Stack.Screen
                  name="SickLeaveDetail"
                  component={SickLeaveDetailScreen}
                  options={{ 
                    title: 'Sick Leave Details',
                    presentation: 'card',
                    headerStyle: { backgroundColor: '#FF6B35' },
                    headerTintColor: '#fff',
                    headerTitleStyle: { fontWeight: 'bold' },
                  }}
                />
                <Stack.Screen
                  name="SickLeaveForm"
                  component={SickLeaveFormScreen}
                  options={{ 
                    title: 'Sick Leave Request',
                    presentation: 'card',
                    headerStyle: { backgroundColor: '#FF6B35' },
                    headerTintColor: '#fff',
                    headerTitleStyle: { fontWeight: 'bold' },
                  }}
                />
                <Stack.Screen
                  name="GuestEntryPreview"
                  component={GuestEntryPreviewScreen}
                  options={{ 
                    title: 'Guest Entry',
                    presentation: 'card',
                    headerStyle: { backgroundColor: '#FF6B35' },
                    headerTintColor: '#fff',
                    headerTitleStyle: { fontWeight: 'bold' },
                  }}
                />
                <Stack.Screen
                  name="GuestEntryDetail"
                  component={GuestEntryDetailScreen}
                  options={{ 
                    title: 'Guest Entry Details',
                    presentation: 'card',
                    headerStyle: { backgroundColor: '#FF6B35' },
                    headerTintColor: '#fff',
                    headerTitleStyle: { fontWeight: 'bold' },
                  }}
                />
                <Stack.Screen
                  name="GuestEntryForm"
                  component={GuestEntryFormScreen}
                  options={{ 
                    title: 'Guest Entry Request',
                    presentation: 'card',
                    headerStyle: { backgroundColor: '#FF6B35' },
                    headerTintColor: '#fff',
                    headerTitleStyle: { fontWeight: 'bold' },
                  }}
                />
                <Stack.Screen
                  name="RoomChangePreview"
                  component={RoomChangePreviewScreen}
                  options={{ 
                    title: 'Room Change',
                    presentation: 'card',
                    headerStyle: { backgroundColor: '#FF6B35' },
                    headerTintColor: '#fff',
                    headerTitleStyle: { fontWeight: 'bold' },
                  }}
                />
                <Stack.Screen
                  name="RoomChangeDetail"
                  component={RoomChangeDetailScreen}
                  options={{ 
                    title: 'Room Change Details',
                    presentation: 'card',
                    headerStyle: { backgroundColor: '#FF6B35' },
                    headerTintColor: '#fff',
                    headerTitleStyle: { fontWeight: 'bold' },
                  }}
                />
                <Stack.Screen
                  name="RoomChangeForm"
                  component={RoomChangeFormScreen}
                  options={{ 
                    title: 'Room Change Request',
                    presentation: 'card',
                    headerStyle: { backgroundColor: '#FF6B35' },
                    headerTintColor: '#fff',
                    headerTitleStyle: { fontWeight: 'bold' },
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
                {/* Add more staff screens as needed */}
              </>
            )}
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

