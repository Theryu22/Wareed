import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { HAFAR_HOSPITALS } from './hospitals';

const key = uid => 'wareed:visits:' + uid;

async function read(uid) {
  if (!uid) return [];
  return JSON.parse(await AsyncStorage.getItem(key(uid)) || '[]');
}

export async function saveVisit(uid, hospital, time, ticketCode) {
  if (!uid || !HAFAR_HOSPITALS.some(item => item.id === hospital.id)) {
    throw new Error('Invalid visit');
  }
  const rows = await read(uid);
  const visit = { id: 'visit-' + ticketCode, ticketCode, time, createdAt: Date.now(),
    hospitalId: hospital.id, location: hospital.name, urgency: 'تبرع طوعي', status: 'planned', localVisit: true };
  await AsyncStorage.setItem(key(uid), JSON.stringify([visit, ...rows]));
}

export function useVisits(uid) {
  const [records, setRecords] = useState([]);
  useFocusEffect(useCallback(() => {
    let active = true;
    setRecords([]);
    read(uid).then(rows => { if (active) setRecords(rows); })
      .catch(() => { if (active) setRecords([]); });
    return () => { active = false; };
  }, [uid]));

  async function cancelVisit(id) {
    const remaining = (await read(uid)).filter(row => row.id !== id);
    await AsyncStorage.setItem(key(uid), JSON.stringify(remaining));
    setRecords(remaining);
  }
  return { records, cancelVisit };
}
