import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import GateHome from '../screens/Guard/GateHome';
import GateOut from '../screens/Guard/GateOut';
import GateIn from '../screens/Guard/GateIn';
import OutPassesToday from '../screens/Guard/OutPassesToday';
import VisitorsToday from '../screens/Guard/VisitorsToday';

export type GuardStackParamList = {
  GateHome: undefined;
  GateOut: undefined;
  GateIn: undefined;
  OutPassesToday: undefined;
  VisitorsToday: undefined;
};

const Stack = createNativeStackNavigator<GuardStackParamList>();

const GuardNavigator = () => {
  return (
    <Stack.Navigator
      initialRouteName="GateHome"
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
        name="GateHome"
        component={GateHome}
        options={{title: 'Guard Gate'}}
      />
      <Stack.Screen
        name="GateOut"
        component={GateOut}
        options={{title: 'Record OUT'}}
      />
      <Stack.Screen
        name="GateIn"
        component={GateIn}
        options={{title: 'Record IN'}}
      />
      <Stack.Screen
        name="OutPassesToday"
        component={OutPassesToday}
        options={{title: "Today's Out-Passes"}}
      />
      <Stack.Screen
        name="VisitorsToday"
        component={VisitorsToday}
        options={{title: "Today's Visitors"}}
      />
    </Stack.Navigator>
  );
};

export default GuardNavigator;

