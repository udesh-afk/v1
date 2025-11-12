import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';

export default function SportsList({ navigation }: any) {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  useEffect(()=>{ (async()=>{
    setLoading(true);
    const r = await fetch(`${process.env.API_URL}/api/v1/sports/events`, {
      headers: { Authorization:`Bearer ${globalThis.TOKEN}` }
    });
    setItems(await r.json()); setLoading(false);
  })(); }, []);

  if (loading) return <ActivityIndicator/>;
  return (
    <View style={{ flex:1, padding:16 }}>
      <FlatList data={items} keyExtractor={(x)=>String(x.id)} renderItem={({item})=>(
        <TouchableOpacity onPress={()=>navigation.navigate('SportsDetail',{ id:item.id })}>
          <View style={{ paddingVertical:14, borderBottomWidth:1, borderColor:'#eee' }}>
            <Text style={{ fontWeight:'600' }}>{item.title}</Text>
            <Text>{item.scheduled_at}</Text>
          </View>
        </TouchableOpacity>
      )}/>
    </View>
  );
}