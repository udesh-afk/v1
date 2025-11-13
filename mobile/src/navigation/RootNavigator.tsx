import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuthStore } from '../store/auth.store';
import { StorageService } from '../services/storage.service';
import { tenantService, Tenant } from '../services/tenant.service';
import { apiService } from '../services/api.service';
import { APP_CONFIG, isStudentApp } from '../config/app.config';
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
import { UnsupportedRoleScreen } from '../screens/Auth/UnsupportedRoleScreen';
import { QRScannerScreen } from '../screens/staff/QRScannerScreen';
import { GatePassApprovalScreen } from '../screens/staff/GatePassApprovalScreen';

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
  } = useAuthStore();

  useEffect(() => {
    loadStoredAuth();
    
    // Set default KTC tenant for student app if no tenant is selected
    if (isStudentApp() && !selectedTenant) {
      const defaultKtcTenant: Tenant = {
        id: 'ktc',
        code: 'KTC',
        name: 'KTC',
        domain: APP_CONFIG.API_BASE_DOMAIN,
        apiUrl: `${APP_CONFIG.API_PROTOCOL}://${APP_CONFIG.API_BASE_DOMAIN}/api/v1`,
      };
      setSelectedTenant(defaultKtcTenant);
      // Update API service base URL
      apiService.updateBaseUrl();
    } else if (isStudentApp() && selectedTenant) {
      // Ensure existing tenant has correct API URL
      const fixedTenant = tenantService.ensureCorrectApiUrl(selectedTenant);
      if (fixedTenant.apiUrl !== selectedTenant.apiUrl) {
        setSelectedTenant(fixedTenant);
        apiService.updateBaseUrl();
      }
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
        return RMSupervisorDashboard;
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
                {/* Add more staff screens as needed */}
              </>
            )}
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

