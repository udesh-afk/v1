import { createNativeStackNavigator } from '@react-navigation/native-stack';
import LaundryList from '../screens/Laundry/LaundryList';
import LaundryDetail from '../screens/Laundry/LaundryDetail';

const S = createNativeStackNavigator();

export const LaundryNavigator = () => (
  <S.Navigator>
    <S.Screen name="LaundryList" component={LaundryList} options={{ title:'Laundry Cycles' }}/>
    <S.Screen name="LaundryDetail" component={LaundryDetail} options={{ title:'Cycle Detail' }}/>
  </S.Navigator>
);
