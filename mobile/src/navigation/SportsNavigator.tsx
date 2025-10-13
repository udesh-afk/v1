import { createNativeStackNavigator } from '@react-navigation/native-stack';
import SportsList from '../screens/Sports/SportsList';
import SportsDetail from '../screens/Sports/SportsDetail';
import ChecklistList from '../screens/Checklist/ChecklistList';
import ChecklistDetail from '../screens/Checklist/ChecklistDetail';

export type SportsStackParamList = {
  SportsList: undefined;
  SportsDetail: {eventId: number};
  ChecklistList: undefined;
  ChecklistDetail: {checklistId: number};
};

const S = createNativeStackNavigator<SportsStackParamList>();

export const SportsNavigator = () => (
  <S.Navigator>
    <S.Screen name="SportsList" component={SportsList} options={{ title:'Sports Events' }}/>
    <S.Screen name="SportsDetail" component={SportsDetail} options={{ title:'Event Detail' }}/>
    <S.Screen name="ChecklistList" component={ChecklistList} options={{ title:'My Checklists' }}/>
    <S.Screen name="ChecklistDetail" component={ChecklistDetail} options={{ title:'Checklist Detail' }}/>
  </S.Navigator>
);
