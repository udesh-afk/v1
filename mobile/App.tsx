import React from 'react';
import { StatusBar, View, Text } from 'react-native';
import { RootNavigator } from './src/navigation/RootNavigator';

console.log('[App.tsx] App component loading...');

function App(): React.JSX.Element {
  console.log('[App.tsx] App component rendering');
  
  try {
    return (
      <>
        <StatusBar barStyle="dark-content" backgroundColor="#fff" />
        <RootNavigator />
      </>
    );
  } catch (error) {
    console.error('[App.tsx] Error rendering App:', error);
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' }}>
        <Text style={{ color: 'red', fontSize: 16 }}>Error loading app</Text>
        <Text style={{ color: 'gray', fontSize: 12, marginTop: 8 }}>
          {error instanceof Error ? error.message : 'Unknown error'}
        </Text>
      </View>
    );
  }
}

export default App;
