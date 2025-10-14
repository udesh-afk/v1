import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator } from 'react-native';
import StudentApp from './apps/StudentApp';
import StaffApp from './apps/StaffApp';
import { getVariant } from './config/appConfig';

const App = () => {
  const [variant, setVariant] = useState<'student' | 'staff' | null>(null);

  useEffect(() => {
    setVariant(getVariant());
  }, []);

  if (!variant) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#1E56D9" />
      </View>
    );
  }

  return variant === 'staff' ? <StaffApp /> : <StudentApp />;
};

export default App;
