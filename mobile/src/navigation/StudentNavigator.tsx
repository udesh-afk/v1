import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import OutPassList from '../screens/Student/OutPassList';
import OutPassCreate from '../screens/Student/OutPassCreate';
import OutPassDetail from '../screens/Student/OutPassDetail';
import NoticesList from '../screens/Student/NoticesList';
import Profile from '../screens/Student/Profile';
import Splash from '../screens/Student/Splash';

export type StudentStackParamList = {
  Splash: undefined;
  OutPassList: undefined;
  OutPassCreate: undefined;
  OutPassDetail: {outpassId: string};
  NoticesList: undefined;
  Profile: undefined;
};

const Stack = createNativeStackNavigator<StudentStackParamList>();

const StudentNavigator = () => {
  return (
    <Stack.Navigator
      initialRouteName="Splash"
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
        name="Splash"
        component={Splash}
        options={{headerShown: false}}
      />
      <Stack.Screen
        name="OutPassList"
        component={OutPassList}
        options={{title: 'My Out-Passes'}}
      />
      <Stack.Screen
        name="OutPassCreate"
        component={OutPassCreate}
        options={{title: 'Request Out-Pass'}}
      />
      <Stack.Screen
        name="OutPassDetail"
        component={OutPassDetail}
        options={{title: 'Out-Pass Details'}}
      />
      <Stack.Screen
        name="NoticesList"
        component={NoticesList}
        options={{title: 'Notices'}}
      />
      <Stack.Screen
        name="Profile"
        component={Profile}
        options={{title: 'My Profile'}}
      />
    </Stack.Navigator>
  );
};

export default StudentNavigator;
