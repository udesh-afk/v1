import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';

type Job = { id: string; url: string; method: 'POST'|'PUT'|'PATCH'; body: any; headers?: Record<string,string> };

const KEY = 'MAP_HMS_OUTBOX';

export async function enqueue(job: Job) {
  const list: Job[] = JSON.parse((await AsyncStorage.getItem(KEY)) || '[]');
  await AsyncStorage.setItem(KEY, JSON.stringify([...list, job]));
}

export async function flush(authedHeaders: Record<string,string>) {
  const state = await NetInfo.fetch();
  if (!state.isConnected) return;

  const list: Job[] = JSON.parse((await AsyncStorage.getItem(KEY)) || '[]');
  const kept: Job[] = [];
  for (const job of list) {
    try {
      const res = await fetch(job.url, {
        method: job.method,
        headers: { 'Content-Type':'application/json', ...authedHeaders, ...(job.headers||{}) },
        body: JSON.stringify(job.body),
      });
      if (!res.ok) kept.push(job); // keep to retry
    } catch { kept.push(job); }
  }
  await AsyncStorage.setItem(KEY, JSON.stringify(kept));
}
