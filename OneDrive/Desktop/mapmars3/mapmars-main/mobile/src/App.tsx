import React, { useEffect } from 'react';
import RNBootSplash from 'react-native-bootsplash';
import { NavigationContainer } from '@react-navigation/native';
import { StudentNavigator } from './navigation/StudentNavigator';
import { WardenNavigator } from './navigation/WardenNavigator';
import { SupervisorNavigator } from './navigation/SupervisorNavigator';
import { LaundryNavigator } from './navigation/LaundryNavigator';
import { SportsNavigator } from './navigation/SportsNavigator';
import { useAuthStore } from './store/auth';
import { registerPush } from './utils/push';

export default function App() {
  const { token, role, bootstrap } = useAuthStore();

  useEffect(() => {
    (async () => {
      await bootstrap();               // restore token, fetch me()
      if (token) {
        await registerPush(process.env.API_URL!, token).catch(()=>{});
      }
      RNBootSplash.hide({ fade: true }); // hide only after we're ready
    })();
  }, [token]);

  if (!token) return <RNBootSplash />; // keep splash while bootstrapping

  return (
    <NavigationContainer>
      {role === 'Student' && <StudentNavigator />}
      {role === 'Warden' && <WardenNavigator />}
      {role === 'HKSupervisor' || role === 'RMSupervisor' ? <SupervisorNavigator/> : null}
      {role === 'LaundryManager' && <LaundryNavigator />}
      {role === 'SportsManager' && <SportsNavigator />}
    </NavigationContainer>
  );
}
