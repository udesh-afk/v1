import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import AttendanceSessionToday from '../screens/Warden/AttendanceSessionToday';
import RoomRoster from '../screens/Warden/RoomRoster';
import SessionHistory from '../screens/Warden/SessionHistory';

export type WardenStackParamList = {
  AttendanceSessionToday: undefined;
  RoomRoster: {sessionId: string};
  SessionHistory: undefined;
};

const Stack = createNativeStackNavigator<WardenStackParamList>();

const WardenNavigator = () => {
  return (
    <Stack.Navigator
      initialRouteName="AttendanceSessionToday"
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
        name="AttendanceSessionToday"
        component={AttendanceSessionToday}
        options={{title: "Today's Session"}}
      />
      <Stack.Screen
        name="RoomRoster"
        component={RoomRoster}
        options={{title: 'Room Roster'}}
      />
      <Stack.Screen
        name="SessionHistory"
        component={SessionHistory}
        options={{title: 'Session History'}}
      />
    </Stack.Navigator>
  );
};

export default WardenNavigator;
