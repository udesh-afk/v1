import {createNativeStackNavigator} from '@react-navigation/native-stack';
import LaundryList from '../screens/Laundry/LaundryList';
import LaundryDetail from '../screens/Laundry/LaundryDetail';
import RequestQueue from '../screens/Laundry/RequestQueue';
import RequestDetail from '../screens/Laundry/RequestDetail';
import ChecklistList from '../screens/Checklist/ChecklistList';
import ChecklistDetail from '../screens/Checklist/ChecklistDetail';

export type LaundryStackParamList = {
  LaundryList: undefined;
  LaundryDetail: {id: number};
  RequestQueue: {cycleId: number; cycleName: string};
  RequestDetail: {requestId: number};
  ChecklistList: undefined;
  ChecklistDetail: {checklistId: number};
};

const Stack = createNativeStackNavigator<LaundryStackParamList>();

export const LaundryNavigator = () => (
  <Stack.Navigator>
    <Stack.Screen 
      name="LaundryList" 
      component={LaundryList} 
      options={{title: 'Laundry Cycles'}} 
    />
    <Stack.Screen 
      name="LaundryDetail" 
      component={LaundryDetail} 
      options={{title: 'Cycle Detail'}} 
    />
    <Stack.Screen 
      name="RequestQueue" 
      component={RequestQueue} 
      options={{title: 'Requests'}} 
    />
    <Stack.Screen 
      name="RequestDetail" 
      component={RequestDetail} 
      options={{title: 'Request Detail'}} 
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
