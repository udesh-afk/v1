import React, { useEffect, useRef, useState } from 'react';
import { View, ActivityIndicator, Text, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuthStore } from '../store/auth.store';
import { StorageService } from '../services/storage.service';
import { tenantService, Tenant } from '../services/tenant.service';
import { apiService } from '../services/api.service';
import { APP_CONFIG, isStudentApp } from '../config/app.config';
import { colors } from '../theme/colors';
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
import { GuardTabsNavigator } from './guard.tabs';
import { HKSupervisorTabsNavigator } from './hk-supervisor.tabs';
import { RMSupervisorTabsNavigator } from './rm-supervisor.tabs';
import { HKSupervisorChecklistScreen } from '../screens/staff/HKSupervisorChecklistScreen';
import { RMSupervisorChecklistScreen } from '../screens/staff/RMSupervisorChecklistScreen';
import { LaundryManagerDashboard } from '../screens/staff/LaundryManagerDashboard';
import { SportsManagerDashboard } from '../screens/staff/SportsManagerDashboard';
import { SportsManagerChecklistScreen } from '../screens/staff/SportsManagerChecklistScreen';
import { StaffProfileScreen } from '../screens/staff/StaffProfileScreen';
import { UnsupportedRoleScreen } from '../screens/Auth/UnsupportedRoleScreen';
import { QRScannerScreen } from '../screens/staff/QRScannerScreen';
import { GatePassApprovalScreen } from '../screens/staff/GatePassApprovalScreen';
import { NotificationsAndAnnouncementsScreen } from '../screens/staff/NotificationsAndAnnouncementsScreen';
import { ListsOfCourtsScreen } from '../screens/staff/ListsOfCourtsScreen';
import { ActiveRequestsScreen } from '../screens/staff/ActiveRequestsScreen';
import { BookingDetailScreen } from '../screens/staff/BookingDetailScreen';
import { CourtEditScreen } from '../screens/staff/CourtEditScreen';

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

  const tenantInitialized = useRef(false);
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    if (__DEV__) {
      console.log('[RootNavigator] Initializing, loading stored auth...');
      console.log('[RootNavigator] BUILD_VARIANT:', APP_CONFIG.BUILD_VARIANT);
    }
    loadStoredAuth();
    // Give a small delay to allow BUILD_VARIANT to be read from native
    setTimeout(() => {
      setIsInitializing(false);
    }, 100);
  }, []);

  useEffect(() => {
    // Set default STXAV tenant for both student and staff apps if no tenant is selected (only once)
    // Changed from KTC to STXAV to match test user 7777777777
    if (tenantInitialized.current) {
      return; // Already initialized, prevent re-running
    }
    
    tenantInitialized.current = true; // Mark as initialized immediately to prevent loops
    
    if (__DEV__) {
      console.log('[RootNavigator] Initializing tenant, selectedTenant:', selectedTenant);
    }
    
    if (!selectedTenant) {
      const defaultStxavTenant: Tenant = {
        id: 'stxav',
        code: 'STXAV',
        name: 'STXAV',
        domain: APP_CONFIG.API_BASE_DOMAIN,
        apiUrl: `${APP_CONFIG.API_PROTOCOL}://${APP_CONFIG.API_BASE_DOMAIN}/api/v1`,
      };
      if (__DEV__) {
        console.log('[RootNavigator] Setting default tenant:', defaultStxavTenant);
      }
      setSelectedTenant(defaultStxavTenant);
      // Update API service base URL
      apiService.updateBaseUrl();
    } else {
      // Ensure existing tenant has correct API URL
      const fixedTenant = tenantService.ensureCorrectApiUrl(selectedTenant);
      if (fixedTenant.apiUrl !== selectedTenant.apiUrl) {
        setSelectedTenant(fixedTenant);
        apiService.updateBaseUrl();
      }
    }
  }, [selectedTenant, setSelectedTenant]);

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
        return LaundryManagerDashboard;
      case 'sports_manager':
        return SportsManagerDashboard;
      default:
        return CampusManagerDashboard; // Default fallback
    }
  };

  // Show loading screen during initialization
  if (isInitializing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  if (roleValidation.mismatch) {
    return (
      <UnsupportedRoleScreen />
    );
  }

  // Show tenant selection if not authenticated or no tenant selected
  if (!isAuthenticated || !selectedTenant) {
    if (__DEV__) {
      console.log('[RootNavigator] Rendering auth flow, isAuthenticated:', isAuthenticated, 'selectedTenant:', selectedTenant);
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
  
  if (__DEV__) {
    console.log('[RootNavigator] Rendering main app, isAuthenticated:', isAuthenticated, 'user role:', user?.role);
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
                  name="HKSupervisorChecklist"
                  component={HKSupervisorChecklistScreen}
                  options={{ title: 'Daily Task List', headerShown: false }}
                />
                <Stack.Screen
                  name="RMSupervisorChecklist"
                  component={RMSupervisorChecklistScreen}
                  options={{ title: 'Daily Task List', headerShown: false }}
                />
                <Stack.Screen
                  name="NotificationsAndAnnouncements"
                  component={NotificationsAndAnnouncementsScreen}
                  options={{ title: 'Notifications & Announcements' }}
                />
                <Stack.Screen
                  name="ListsOfCourts"
                  component={ListsOfCourtsScreen}
                  options={{ title: 'Lists of Courts' }}
                />
                <Stack.Screen
                  name="ActiveRequests"
                  component={ActiveRequestsScreen}
                  options={{ title: 'Active Requests' }}
                />
                <Stack.Screen
                  name="BookingDetail"
                  component={BookingDetailScreen}
                  options={{ title: 'Booking Details' }}
                />
                <Stack.Screen
                  name="CourtEdit"
                  component={CourtEditScreen}
                  options={{ 
                    title: 'Edit Court',
                    headerShown: true,
                    headerStyle: { backgroundColor: colors.primary },
                    headerTintColor: '#fff',
                    headerTitleStyle: { fontWeight: 'bold' },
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

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
});

