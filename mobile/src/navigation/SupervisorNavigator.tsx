import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuthStore } from '../store/auth';

// Import supervisor screens
import SupervisorDashboardScreen from '../screens/Supervisor/DashboardScreen';
import SupervisorAttendanceScreen from '../screens/Supervisor/AttendanceScreen';
import SupervisorReportsScreen from '../screens/Supervisor/ReportsScreen';
import ChecklistList from '../screens/Checklist/ChecklistList';
import ChecklistDetail from '../screens/Checklist/ChecklistDetail';

export type SupervisorStackParamList = {
  Dashboard: undefined;
  Attendance: undefined;
  Reports: undefined;
  ChecklistList: undefined;
  ChecklistDetail: {checklistId: number};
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
      <Stack.Screen name="ChecklistList" component={ChecklistList} options={{headerShown: true, title: 'My Checklists'}} />
      <Stack.Screen name="ChecklistDetail" component={ChecklistDetail} options={{headerShown: true, title: 'Checklist Detail'}} />
    </Stack.Navigator>
  );
};

export default SupervisorNavigator;



