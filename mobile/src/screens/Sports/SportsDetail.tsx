import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';

export default function SportsDetail({ route }: any) {
  const { id } = route.params;
  const [item, setItem] = useState<any>(null);

  async function load() {
    const r = await fetch(`${process.env.API_URL}/api/v1/sports/events/${id}`, {
      headers: { Authorization:`Bearer ${globalThis.TOKEN}` }
    });
    setItem(await r.json());
  }
  useEffect(()=>{ load(); },[id]);

  const enroll = async () => {
    await fetch(`${process.env.API_URL}/api/v1/sports/events/${id}/enrollments`, {
      method:'POST',
      headers: { 'Content-Type':'application/json', Authorization:`Bearer ${globalThis.TOKEN}` },
      body: JSON.stringify({})
    });
    Alert.alert('Enrolled'); load();
  };

  if (!item) return <ActivityIndicator/>;
  return (
    <View style={{ flex:1, padding:16 }}>
      <Text style={{ fontSize:18, fontWeight:'700' }}>{item.title}</Text>
      <Text style={{ marginTop:4 }}>{item.description}</Text>
      <Text style={{ marginTop:4 }}>When: {item.scheduled_at}</Text>
      <TouchableOpacity onPress={enroll} style={{ marginTop:16, backgroundColor:'#1E56D9', padding:12, borderRadius:10 }}>
        <Text style={{ color:'#fff', textAlign:'center' }}>Enroll</Text>
      </TouchableOpacity>
    </View>
  );
}