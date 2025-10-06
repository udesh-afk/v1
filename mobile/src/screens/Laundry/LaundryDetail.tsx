import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';

export default function LaundryDetail({ route }: any) {
  const { id } = route.params;
  const [item, setItem] = useState<any>(null);
  const [busy, setBusy] = useState(false);

  async function load() {
    const r = await fetch(`${process.env.API_URL}/api/v1/laundry/cycles/${id}`, {
      headers: { Authorization:`Bearer ${globalThis.TOKEN}` }
    });
    setItem(await r.json());
  }
  useEffect(() => { load(); }, [id]);

  const setStatus = async (status: 'in_progress'|'completed') => {
    setBusy(true);
    await fetch(`${process.env.API_URL}/api/v1/laundry/cycles/${id}/status`, {
      method: 'POST',
      headers: { 'Content-Type':'application/json', Authorization:`Bearer ${globalThis.TOKEN}` },
      body: JSON.stringify({ status })
    });
    setBusy(false); Alert.alert('Updated'); load();
  };

  if (!item) return <ActivityIndicator/>;
  return (
    <View style={{ flex:1, padding:16 }}>
      <Text style={{ fontSize:18, fontWeight:'700' }}>{item.title}</Text>
      <Text style={{ marginTop:4 }}>Status: {item.status}</Text>
      <View style={{ flexDirection:'row', gap:12, marginTop:16 }}>
        <TouchableOpacity disabled={busy} onPress={()=>setStatus('in_progress')}
          style={{ backgroundColor:'#1E56D9', padding:12, borderRadius:10 }}>
          <Text style={{ color:'#fff' }}>Start</Text>
        </TouchableOpacity>
        <TouchableOpacity disabled={busy} onPress={()=>setStatus('completed')}
          style={{ backgroundColor:'#0A8F55', padding:12, borderRadius:10 }}>
          <Text style={{ color:'#fff' }}>Complete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}