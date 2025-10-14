import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { OutPassListScreen } from '../screens/Student/OutPass/OutPassListScreen';
import { CreateOutPassScreen } from '../screens/Student/OutPass/CreateOutPassScreen';
import { OutPassDetailScreen } from '../screens/Student/OutPass/OutPassDetailScreen';
import { LoginScreen } from '../screens/Auth/LoginScreen';
import { useAuthStore } from '../store/auth';

export type StudentStackParamList = {
  Login:
    | undefined
    | {
        email?: string;
      };
  OutPassList: undefined;
  CreateOutPass: undefined;
  OutPassDetail: { id: string };
};

const Stack = createNativeStackNavigator<StudentStackParamList>();

export function StudentStack(): JSX.Element {
  const user = useAuthStore((state) => state.user);

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {user ? (
          <>
            <Stack.Screen
              name="OutPassList"
              component={OutPassListScreen}
              options={{ headerShown: true, title: 'Out Passes' }}
            />
            <Stack.Screen
              name="CreateOutPass"
              component={CreateOutPassScreen}
              options={{ headerShown: true, title: 'Request Out Pass' }}
            />
            <Stack.Screen
              name="OutPassDetail"
              component={OutPassDetailScreen}
              options={{ headerShown: true, title: 'Out Pass Detail' }}
            />
          </>
        ) : (
          <Stack.Screen name="Login" component={LoginScreen} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
