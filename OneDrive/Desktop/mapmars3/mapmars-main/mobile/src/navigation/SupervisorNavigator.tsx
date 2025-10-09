import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuthStore } from '../store/auth';

// Import supervisor screens
import SupervisorDashboardScreen from '../screens/Supervisor/DashboardScreen';
import SupervisorAttendanceScreen from '../screens/Supervisor/AttendanceScreen';
import SupervisorReportsScreen from '../screens/Supervisor/ReportsScreen';

export type SupervisorStackParamList = {
  Dashboard: undefined;
  Attendance: undefined;
  Reports: undefined;
};

const Stack = createNativeStackNavigator<SupervisorStackParamList>();

const SupervisorNavigator: React.FC = () => {
  const { role } = useAuthStore();

  return (
    <Stack.Navigator
      initialRouteName="Dashboard"
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="Dashboard" component={SupervisorDashboardScreen} />
      <Stack.Screen name="Attendance" component={SupervisorAttendanceScreen} />
      <Stack.Screen name="Reports" component={SupervisorReportsScreen} />
    </Stack.Navigator>
  );
};

export default SupervisorNavigator;



