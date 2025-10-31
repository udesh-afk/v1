import React, { useEffect } from 'react';
import { View, Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuthStore } from '../store/auth.store';
import { StorageService } from '../services/storage.service';
import { LoginScreen } from '../screens/Auth/LoginScreen';
import { TenantSelectionScreen } from '../screens/Auth/TenantSelectionScreen';
import { StudentTabsNavigator } from './student.tabs';
import { ComplaintsScreen } from '../screens/student/ComplaintsScreen';
import { TicketsScreen } from '../screens/student/TicketsScreen';
import { PaymentStatusScreen } from '../screens/student/PaymentStatusScreen';
import { SportsBookingScreen } from '../screens/student/SportsBookingScreen';
import { LaundryRequestScreen } from '../screens/student/LaundryRequestScreen';
import { CampusManagerDashboard } from '../screens/staff/CampusManagerDashboard';
import { RectorDashboard } from '../screens/staff/RectorDashboard';
import { WardenTabsNavigator } from './warden.tabs';
import { WardenAttendanceDetailScreen } from '../screens/staff/WardenAttendanceDetailScreen';
import { GuardDashboard } from '../screens/staff/GuardDashboard';
import { HKSupervisorDashboard } from '../screens/staff/HKSupervisorDashboard';
import { RMSupervisorDashboard } from '../screens/staff/RMSupervisorDashboard';
import { LaundryManagerDashboard } from '../screens/staff/LaundryManagerDashboard';
import { SportsManagerDashboard } from '../screens/staff/SportsManagerDashboard';
import { SportsManagerChecklistScreen } from '../screens/staff/SportsManagerChecklistScreen';
import { StaffProfileScreen } from '../screens/staff/StaffProfileScreen';
import { isStudentApp } from '../config/app.config';
import { UnsupportedRoleScreen } from '../screens/Auth/UnsupportedRoleScreen';
import { QRScannerScreen } from '../screens/staff/QRScannerScreen';
import { GatePassApprovalScreen } from '../screens/staff/GatePassApprovalScreen';
import { GuardVisitorManagementScreen } from '../screens/staff/GuardVisitorManagementScreen';
import { SecurityIncidentScreen } from '../screens/staff/SecurityIncidentScreen';
import { GateEntryScreen } from '../screens/staff/GateEntryScreen';
import { GateExitScreen } from '../screens/staff/GateExitScreen';
import { GatePassDetailScreen } from '../screens/staff/GatePassDetailScreen';
import { TicketListScreen } from '../screens/staff/TicketListScreen';
import { TicketDetailScreen } from '../screens/staff/TicketDetailScreen';
import { TicketCreateScreen } from '../screens/staff/TicketCreateScreen';

const Stack = createNativeStackNavigator();

export const RootNavigator = () => {
  console.log('[RootNavigator] Component loading...');
  
  const {
    isAuthenticated,
    loadStoredAuth,
    user,
    selectedTenant,
    roleValidation,
    clearRoleValidation,
    logout,
    setSelectedTenant,
  } = useAuthStore();

  console.log('[RootNavigator] Auth state - isAuthenticated:', isAuthenticated, 'hasUser:', !!user, 'hasTenant:', !!selectedTenant);

  useEffect(() => {
    console.log('[RootNavigator] useEffect: loadStoredAuth called');
    try {
      loadStoredAuth();
    } catch (error) {
      console.error('[RootNavigator] Error in loadStoredAuth:', error);
    }
  }, []);

  useEffect(() => {
    if (roleValidation.mismatch) {
      console.log('[RootNavigator] Role mismatch detected, clearing storage');
      StorageService.clear();
    }
  }, [roleValidation.mismatch]);
  
  console.log('[RootNavigator] Rendering with state:', { isAuthenticated, hasTenant: !!selectedTenant, roleMismatch: roleValidation.mismatch });

  const getStaffDashboard = () => {
    // Normalize role to lowercase for case-insensitive comparison
    const normalizedRole = user?.role?.toLowerCase();
    console.log('[RootNavigator] Getting staff dashboard for role:', user?.role, 'normalized:', normalizedRole);
    
    switch (normalizedRole) {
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
        return RMSupervisorDashboard;
      case 'laundry_manager':
        return LaundryManagerDashboard;
      case 'sports_manager':
        return SportsManagerDashboard;
      default:
        console.log('[RootNavigator] No matching role, using CampusManagerDashboard as fallback');
        return CampusManagerDashboard; // Default fallback
    }
  };

  if (roleValidation.mismatch) {
    return (
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="UnsupportedRole" component={UnsupportedRoleScreen} />
        </Stack.Navigator>
      </NavigationContainer>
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
                    title: 'Support Tickets',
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
                  name="WardenAttendanceDetail"
                  component={WardenAttendanceDetailScreen}
                  options={{ title: 'Room Attendance' }}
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
                {/* Add more staff screens as needed */}
              </>
            )}
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

