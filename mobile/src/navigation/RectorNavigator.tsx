import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import RectorDashboard from '../screens/Rector/RectorDashboard';
import ApprovalQueue from '../screens/Rector/ApprovalQueue';
import IncidentTimeline from '../screens/Rector/IncidentTimeline';
import HostelHealth from '../screens/Rector/HostelHealth';
import RectorReports from '../screens/Rector/RectorReports';
import RectorSettings from '../screens/Rector/RectorSettings';
import ChecklistList from '../screens/Checklist/ChecklistList';
import ChecklistDetail from '../screens/Checklist/ChecklistDetail';

export type RectorStackParamList = {
  Dashboard: undefined;
  Approvals: undefined;
  Incidents: undefined;
  HostelHealth: undefined;
  Reports: undefined;
  Settings: undefined;
  ChecklistList: undefined;
  ChecklistDetail: {checklistId: number};
};

const Stack = createNativeStackNavigator<RectorStackParamList>();

const RectorNavigator = () => {
  return (
    <Stack.Navigator
      initialRouteName="Dashboard"
      screenOptions={{
        headerStyle: {
          backgroundColor: '#1E56D9',
        },
        headerTintColor: '#fff',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      }}>
      <Stack.Screen
        name="Dashboard"
        component={RectorDashboard}
        options={{title: 'Rector Dashboard'}}
      />
      <Stack.Screen
        name="Approvals"
        component={ApprovalQueue}
        options={{title: 'Approval Queue'}}
      />
      <Stack.Screen
        name="Incidents"
        component={IncidentTimeline}
        options={{title: 'Incident Timeline'}}
      />
      <Stack.Screen
        name="HostelHealth"
        component={HostelHealth}
        options={{title: 'Hostel Health'}}
      />
      <Stack.Screen
        name="Reports"
        component={RectorReports}
        options={{title: 'Reports & Analytics'}}
      />
      <Stack.Screen
        name="Settings"
        component={RectorSettings}
        options={{title: 'Settings'}}
      />
      <Stack.Screen
        name="ChecklistList"
        component={ChecklistList}
        options={{title: 'My Checklists'}}
      />
      <Stack.Screen
        name="ChecklistDetail"
        component={ChecklistDetail}
        options={{title: 'Checklist Detail'}}
      />
    </Stack.Navigator>
  );
};

export default RectorNavigator;
