import AsyncStorage from '@react-native-async-storage/async-storage';

const NEW_KEY = '@map/token';
const OLD_KEY = 'auth_token';

export async function migrateToken() {
  const old = await AsyncStorage.getItem(OLD_KEY);
  if (old && !(await AsyncStorage.getItem(NEW_KEY))) {
    await AsyncStorage.setItem(NEW_KEY, old);
    await AsyncStorage.removeItem(OLD_KEY);
  }
}
