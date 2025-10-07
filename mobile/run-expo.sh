#!/bin/bash

echo "🚀 Starting MAP-HMS Student App with Expo Go"
echo "============================================="

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo "❌ Please run this script from the mobile directory"
    exit 1
fi

# Install Expo CLI if not installed
if ! command -v expo &> /dev/null; then
    echo "📦 Installing Expo CLI..."
    npm install -g @expo/cli
fi

# Install Expo dependencies
echo "📦 Installing Expo dependencies..."
npm install expo@~49.0.0
npm install @react-navigation/native@^6.1.7
npm install @react-navigation/stack@^6.3.17
npm install react-native-screens@~3.22.0
npm install react-native-safe-area-context@4.6.3

# Create a simple App.js for Expo
cat > App.js << 'EOF'
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { StyleSheet, Text, View, TouchableOpacity, Alert } from 'react-native';

const Stack = createStackNavigator();

function HomeScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>🏠 MAP-HMS Student App</Text>
      <Text style={styles.subtitle}>Hostel Management System</Text>
      
      <View style={styles.buttonContainer}>
        <TouchableOpacity 
          style={styles.button}
          onPress={() => navigation.navigate('Login')}
        >
          <Text style={styles.buttonText}>🔐 Login</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.button}
          onPress={() => navigation.navigate('Payments')}
        >
          <Text style={styles.buttonText}>💳 Payments</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.button}
          onPress={() => navigation.navigate('QRScanner')}
        >
          <Text style={styles.buttonText}>📱 QR Scanner</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.button}
          onPress={() => navigation.navigate('OutPass')}
        >
          <Text style={styles.buttonText}>🚪 Out-Pass</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function LoginScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>🔐 Login</Text>
      <Text style={styles.subtitle}>OTP-based authentication</Text>
      <TouchableOpacity 
        style={styles.button}
        onPress={() => Alert.alert('Login', 'Login functionality ready!')}
      >
        <Text style={styles.buttonText}>Send OTP</Text>
      </TouchableOpacity>
    </View>
  );
}

function PaymentsScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>💳 Payments</Text>
      <Text style={styles.subtitle}>Razorpay integration</Text>
      <TouchableOpacity 
        style={styles.button}
        onPress={() => Alert.alert('Payment', 'Payment functionality ready!')}
      >
        <Text style={styles.buttonText}>Make Payment</Text>
      </TouchableOpacity>
    </View>
  );
}

function QRScannerScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>📱 QR Scanner</Text>
      <Text style={styles.subtitle}>Gate entry/exit scanning</Text>
      <TouchableOpacity 
        style={styles.button}
        onPress={() => Alert.alert('QR Scanner', 'QR Scanner functionality ready!')}
      >
        <Text style={styles.buttonText}>Scan QR Code</Text>
      </TouchableOpacity>
    </View>
  );
}

function OutPassScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>🚪 Out-Pass</Text>
      <Text style={styles.subtitle}>Request and manage out-passes</Text>
      <TouchableOpacity 
        style={styles.button}
        onPress={() => Alert.alert('Out-Pass', 'Out-Pass functionality ready!')}
      >
        <Text style={styles.buttonText}>Request Out-Pass</Text>
      </TouchableOpacity>
    </View>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Home">
        <Stack.Screen 
          name="Home" 
          component={HomeScreen} 
          options={{ title: 'MAP-HMS Mobile' }}
        />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Payments" component={PaymentsScreen} />
        <Stack.Screen name="QRScanner" component={QRScannerScreen} />
        <Stack.Screen name="OutPass" component={OutPassScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#1E56D9',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 30,
    textAlign: 'center',
  },
  buttonContainer: {
    width: '100%',
    maxWidth: 300,
  },
  button: {
    backgroundColor: '#1E56D9',
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    alignItems: 'center',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
EOF

echo "✅ Created simple App.js for Expo"

# Start Expo
echo "🚀 Starting Expo development server..."
echo ""
echo "📱 Instructions:"
echo "1. Open Expo Go app on your phone"
echo "2. Scan the QR code that appears below"
echo "3. The app will load on your phone!"
echo ""

expo start
