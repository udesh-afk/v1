import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';

export default function LaundryList({ navigation }: any) {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  useEffect(() => { (async () => {
    setLoading(true);
    const res = await fetch(`${process.env.API_URL}/api/v1/laundry/cycles`, {
      headers: { Authorization:`Bearer ${globalThis.TOKEN}` }
    });
    setData(await res.json()); setLoading(false);
  })(); }, []);

  if (loading) return <ActivityIndicator/>;
  return (
    <View style={{ flex:1, padding:16 }}>
      <FlatList data={data} keyExtractor={(x)=>String(x.id)} renderItem={({item}) => (
        <TouchableOpacity onPress={() => navigation.navigate('LaundryDetail', { id:item.id })}>
          <View style={{ paddingVertical:14, borderBottomWidth:1, borderColor:'#eee' }}>
            <Text style={{ fontWeight:'600' }}>{item.title}</Text>
            <Text>Status: {item.status}</Text>
          </View>
        </TouchableOpacity>
      )}/>
    </View>
  );
}