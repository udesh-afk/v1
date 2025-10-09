import { createNativeStackNavigator } from '@react-navigation/native-stack';
import SportsList from '../screens/Sports/SportsList';
import SportsDetail from '../screens/Sports/SportsDetail';

const S = createNativeStackNavigator();

export const SportsNavigator = () => (
  <S.Navigator>
    <S.Screen name="SportsList" component={SportsList} options={{ title:'Sports Events' }}/>
    <S.Screen name="SportsDetail" component={SportsDetail} options={{ title:'Event Detail' }}/>
  </S.Navigator>
);
