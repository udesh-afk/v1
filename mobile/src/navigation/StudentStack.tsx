import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { OutPassListScreen } from '../screens/Student/OutPass/OutPassListScreen';
import { CreateOutPassScreen } from '../screens/Student/OutPass/CreateOutPassScreen';

export type StudentStackParamList = {
  OutPassList: undefined;
  CreateOutPass: undefined;
};

const Stack = createNativeStackNavigator<StudentStackParamList>();

export function StudentStack(): JSX.Element {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="OutPassList" component={OutPassListScreen} options={{ title: 'Out Passes' }} />
        <Stack.Screen name="CreateOutPass" component={CreateOutPassScreen} options={{ title: 'Request Out Pass' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
