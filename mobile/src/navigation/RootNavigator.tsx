import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuthStore } from '../store/auth.store';
import { StorageService } from '../services/storage.service';
import { LoginScreen } from '../screens/auth/LoginScreen';
import { StudentDashboardScreen } from '../screens/student/DashboardScreen';
import { GatePassScreen } from '../screens/student/GatePassScreen';
import { AttendanceScreen } from '../screens/student/AttendanceScreen';
import { ComplaintsScreen } from '../screens/student/ComplaintsScreen';
import { TicketsScreen } from '../screens/student/TicketsScreen';
import { NoticesScreen } from '../screens/student/NoticesScreen';
import { PaymentStatusScreen } from '../screens/student/PaymentStatusScreen';
import { SportsBookingScreen } from '../screens/student/SportsBookingScreen';
import { LaundryRequestScreen } from '../screens/student/LaundryRequestScreen';
import { ProfileScreen } from '../screens/student/ProfileScreen';
import { CampusManagerDashboard } from '../screens/staff/CampusManagerDashboard';
import { RectorDashboard } from '../screens/staff/RectorDashboard';
import { WardenTabsNavigator } from './warden.tabs';
import { WardenAttendanceDetailScreen } from '../screens/staff/WardenAttendanceDetailScreen';
import { GuardDashboard } from '../screens/staff/GuardDashboard';
import { HKSupervisorDashboard } from '../screens/staff/HKSupervisorDashboard';
import { RMSupervisorDashboard } from '../screens/staff/RMSupervisorDashboard';
import { LaundryManagerDashboard } from '../screens/staff/LaundryManagerDashboard';
import { SportsManagerDashboard } from '../screens/staff/SportsManagerDashboard';
import { StaffProfileScreen } from '../screens/staff/StaffProfileScreen';
import { isStudentApp } from '../config/app.config';
import { UnsupportedRoleScreen } from '../screens/auth/UnsupportedRoleScreen';
import { QRScannerScreen } from '../screens/staff/QRScannerScreen';
import { GatePassApprovalScreen } from '../screens/staff/GatePassApprovalScreen';

const Stack = createNativeStackNavigator();

export const RootNavigator = () => {
  const {
    isAuthenticated,
    loadStoredAuth,
    user,
    roleValidation,
    clearRoleValidation,
    logout,
  } = useAuthStore();

  useEffect(() => {
    loadStoredAuth();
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
                <Stack.Screen
                  name="StudentDashboard"
                  component={StudentDashboardScreen}
                  options={{ title: 'Dashboard' }}
                />
                <Stack.Screen
                  name="GatePass"
                  component={GatePassScreen}
                  options={{ title: 'Gate Pass' }}
                />
                <Stack.Screen
                  name="Attendance"
                  component={AttendanceScreen}
                  options={{ title: 'Attendance' }}
                />
                <Stack.Screen
                  name="Complaints"
                  component={ComplaintsScreen}
                  options={{ title: 'Complaints' }}
                />
                <Stack.Screen
                  name="Tickets"
                  component={TicketsScreen}
                  options={{ title: 'Support Tickets' }}
                />
                <Stack.Screen
                  name="Notices"
                  component={NoticesScreen}
                  options={{ title: 'Notices' }}
                />
                <Stack.Screen
                  name="PaymentStatus"
                  component={PaymentStatusScreen}
                  options={{ title: 'Payment Status' }}
                />
                <Stack.Screen
                  name="SportsBooking"
                  component={SportsBookingScreen}
                  options={{ title: 'Sports Booking' }}
                />
                <Stack.Screen
                  name="LaundryRequest"
                  component={LaundryRequestScreen}
                  options={{ title: 'Laundry Service' }}
                />
                <Stack.Screen
                  name="Profile"
                  component={ProfileScreen}
                  options={{ title: 'Profile' }}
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
                {/* Add more staff screens as needed */}
              </>
            )}
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

