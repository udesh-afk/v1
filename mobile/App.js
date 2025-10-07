import 'react-native-gesture-handler';
import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StyleSheet, Text, View, ActivityIndicator } from 'react-native';

// Import Simplified Screens
import OtpLoginScreen from './src/screens/Auth/OtpLoginScreen';
import SimpleProfile from './src/screens/Student/SimpleProfile';
import SimpleNoticesList from './src/screens/Student/SimpleNoticesList';
import SimpleOutPassList from './src/screens/Student/OutPass/SimpleOutPassList';
import SimpleCreateOutPass from './src/screens/Student/OutPass/SimpleCreateOutPass';
import SimpleOutPassDetail from './src/screens/Student/OutPass/SimpleOutPassDetail';
import SimplePaymentScreen from './src/screens/Student/Payments/SimplePaymentScreen';
import SimplePaymentHistory from './src/screens/Student/Payments/SimplePaymentHistory';

import { useAuthStore } from './src/store/auth';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

// OutPass Stack Navigator
function OutPassStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="OutPassList" 
        component={SimpleOutPassList}
        options={{ title: 'My Out-Passes', headerShown: false }}
      />
      <Stack.Screen 
        name="CreateOutPass" 
        component={SimpleCreateOutPass}
        options={{ title: 'Request Out-Pass' }}
      />
      <Stack.Screen 
        name="OutPassDetail" 
        component={SimpleOutPassDetail}
        options={{ title: 'Out-Pass Details' }}
      />
    </Stack.Navigator>
  );
}

// Payment Stack Navigator
function PaymentStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="PaymentList" 
        component={SimplePaymentScreen}
        options={{ title: 'Payments', headerShown: false }}
      />
      <Stack.Screen 
        name="PaymentHistory" 
        component={SimplePaymentHistory}
        options={{ title: 'Payment History' }}
      />
    </Stack.Navigator>
  );
}

// Main App Tabs (After Login)
function AppTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: '#1E56D9',
        tabBarInactiveTintColor: '#6B7280',
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabBarLabel,
        headerShown: true,
      }}
    >
      <Tab.Screen 
        name="HomeTab" 
        component={SimpleNoticesList}
        options={{
          title: 'Home',
          headerShown: false,
          tabBarIcon: ({ color }) => <Text style={{ fontSize: 24, color }}>🏠</Text>,
        }}
      />
      <Tab.Screen 
        name="OutPassTab" 
        component={OutPassStack}
        options={{
          title: 'Out-Pass',
          headerShown: false,
          tabBarIcon: ({ color }) => <Text style={{ fontSize: 24, color }}>🚪</Text>,
        }}
      />
      <Tab.Screen 
        name="PaymentsTab" 
        component={PaymentStack}
        options={{
          title: 'Payments',
          headerShown: false,
          tabBarIcon: ({ color }) => <Text style={{ fontSize: 24, color }}>💳</Text>,
        }}
      />
      <Tab.Screen 
        name="ProfileTab" 
        component={SimpleProfile}
        options={{
          title: 'Profile',
          headerShown: false,
          tabBarIcon: ({ color }) => <Text style={{ fontSize: 24, color }}>👤</Text>,
        }}
      />
    </Tab.Navigator>
  );
}

// Main App Component
export default function App() {
  const { user, isInitialized, bootstrap } = useAuthStore();
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const init = async () => {
      await bootstrap();
      // Short splash for better UX
      setTimeout(() => setShowSplash(false), 1000);
    };
    init();
  }, [bootstrap]);

  if (showSplash || !isInitialized) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.logo}>🏠</Text>
        <ActivityIndicator size="large" color="#1E56D9" style={styles.spinner} />
        <Text style={styles.loadingTitle}>MAP-HMS Mobile</Text>
        <Text style={styles.loadingSubtitle}>Hostel Management System</Text>
      </View>
    );
  }

  const isAuthenticated = !!user;

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!isAuthenticated ? (
          // Auth Flow
          <Stack.Screen 
            name="Login" 
            component={OtpLoginScreen}
            options={{ headerShown: true, title: 'Login' }}
          />
        ) : (
          // Main App Flow
          <Stack.Screen name="Main" component={AppTabs} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  logo: {
    fontSize: 80,
    marginBottom: 24,
  },
  spinner: {
    marginBottom: 16,
  },
  loadingTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1E56D9',
    marginBottom: 8,
  },
  loadingSubtitle: {
    fontSize: 16,
    color: '#6B7280',
  },
  tabBar: {
    height: 60,
    paddingBottom: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    backgroundColor: '#fff',
  },
  tabBarLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
});
