import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {TouchableOpacity, Text} from 'react-native';
import AttendanceSessionTodayV2 from '../screens/Warden/AttendanceSessionTodayV2';
import RoomRosterV2 from '../screens/Warden/RoomRosterV2';
import SessionHistory from '../screens/Warden/SessionHistory';
import SessionDetail from '../screens/Warden/SessionDetail';

export type WardenStackParamList = {
  AttendanceSessionTodayV2: undefined;
  RoomRosterV2: {
    sessionId: number;
    roomId: number;
    roomName: string;
    readOnly?: boolean;
  };
  SessionHistory: undefined;
  SessionDetail: {
    sessionId: number;
    sessionDate: string;
  };
};

const Stack = createNativeStackNavigator<WardenStackParamList>();

const WardenNavigator = () => {
  return (
    <Stack.Navigator
      initialRouteName="AttendanceSessionTodayV2"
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
        name="AttendanceSessionTodayV2"
        component={AttendanceSessionTodayV2}
        options={({ navigation }) => ({
          title: "Today's Session",
          headerRight: () => (
            <TouchableOpacity
              onPress={() => navigation.navigate('SessionHistory')}
              style={{ marginRight: 16 }}
            >
              <Text style={{ color: '#fff', fontSize: 16 }}>📅 History</Text>
            </TouchableOpacity>
          ),
        })}
      />
      <Stack.Screen
        name="RoomRosterV2"
        component={RoomRosterV2}
        options={{title: 'Room Roster'}}
      />
      <Stack.Screen
        name="SessionHistory"
        component={SessionHistory}
        options={{title: 'Past Sessions'}}
      />
      <Stack.Screen
        name="SessionDetail"
        component={SessionDetail}
        options={{title: 'Session Detail'}}
      />
    </Stack.Navigator>
  );
};

export default WardenNavigator;
