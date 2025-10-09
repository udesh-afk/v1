import React, {useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {StudentStackParamList} from '../../navigation/StudentNavigator';
import AsyncStorage from '@react-native-async-storage/async-storage';

type SplashScreenNavigationProp = NativeStackNavigationProp<
  StudentStackParamList,
  'Splash'
>;

const Splash: React.FC = () => {
  const navigation = useNavigation<SplashScreenNavigationProp>();
  const fadeAnim = new Animated.Value(0);

  useEffect(() => {
    // Fade in animation
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 1000,
      useNativeDriver: true,
    }).start();

    // Check for existing token after 2 seconds
    const timer = setTimeout(async () => {
      try {
        const token = await AsyncStorage.getItem('auth_token');
        if (token) {
          // Token exists, navigate to main app
          navigation.replace('OutPassList');
        } else {
          // No token, show role selection
          // For now, just navigate to OutPassList (will show login if needed)
          navigation.replace('OutPassList');
        }
      } catch (error) {
        console.error('Error checking auth token:', error);
        navigation.replace('OutPassList');
      }
    }, 2000);

    return () => clearTimeout(timer);
  }, [fadeAnim, navigation]);

  return (
    <SafeAreaView style={styles.container}>
      <Animated.View style={[styles.content, {opacity: fadeAnim}]}>
        <View style={styles.logoContainer}>
          <Text style={styles.logo}>MAP</Text>
          <Text style={styles.subtitle}>Hostel Management System</Text>
        </View>
        
        <View style={styles.footer}>
          <Text style={styles.footerText}>Student Portal</Text>
        </View>
      </Animated.View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1E56D9',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 100,
  },
  logo: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#E3F2FD',
    textAlign: 'center',
  },
  footer: {
    position: 'absolute',
    bottom: 50,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 14,
    color: '#BBDEFB',
  },
});

export default Splash;
