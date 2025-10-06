import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { useWardenStore } from '../../store/warden';

type Props = { route: { params: { sessionId: number; roomId: number; roomName: string } } };

export default function RoomMark({ route }: Props) {
  const { sessionId, roomId, roomName } = route.params;
  const { loadRoomRoster, roster, markStudent, submitRoom, loading } = useWardenStore();
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { loadRoomRoster(sessionId, roomId); }, [sessionId, roomId]);

  const statuses = ['present','absent','leave'] as const;

  return (
    <View style={{ flex:1, padding:16 }}>
      <Text style={{ fontSize:18, fontWeight:'600', marginBottom:8 }}>{roomName}</Text>
      {loading ? <ActivityIndicator/> :
        <FlatList
          data={roster[roomId] || []}
          keyExtractor={(x)=>String(x.student_id)}
          renderItem={({item}) => (
            <View style={{ paddingVertical:12, borderBottomWidth:1, borderColor:'#eee' }}>
              <Text style={{ fontSize:16, marginBottom:6 }}>{item.name} ({item.map_student_id})</Text>
              <View style={{ flexDirection:'row', gap:8 }}>
                {statuses.map(s => (
                  <TouchableOpacity
                    key={s}
                    onPress={() => markStudent(sessionId, roomId, item.student_id, s)}
                    style={{
                      paddingVertical:6, paddingHorizontal:10, borderRadius:8,
                      backgroundColor: item.status === s ? '#1E56D9' : '#E7EEF9'
                    }}>
                    <Text style={{ color: item.status === s ? '#fff' : '#1E56D9' }}>{s}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}
        />
      }
      <TouchableOpacity
        disabled={submitting}
        onPress={async () => {
          try { setSubmitting(true); await submitRoom(sessionId, roomId); Alert.alert('Submitted'); }
          catch { Alert.alert('Error submitting room'); }
          finally { setSubmitting(false); }
        }}
        style={{ marginTop:12, backgroundColor:'#0A2E6F', padding:14, borderRadius:10 }}>
        <Text style={{ color:'#fff', textAlign:'center', fontWeight:'600' }}>
          {submitting ? 'Submitting...' : 'Submit Room Attendance'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}
