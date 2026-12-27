import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import useLiveList from './useLiveList';

export function useDemoCases() {
  const live = useLiveList(__DEV__ ? 'demoDonationCases' : null);
  if (!__DEV__) return [];
  // Keep the development flow usable offline or under restrictive database rules.
  const fallback = require('./demoCases.json');
  return live.loading || live.error
    ? Object.entries(fallback).map(([id, item]) => ({ ...item, id }))
    : live.rows.filter(item => item.isDemo === true);
}

const key = uid => 'wareed:demoBookings:' + uid;

async function read(uid) {
  if (!__DEV__ || !uid) return [];
  return JSON.parse(await AsyncStorage.getItem(key(uid)) || '[]');
}

export async function bookDemo(uid, request, time, ticketCode) {
  if (!__DEV__ || !uid || !request.isDemo) throw new Error('Invalid demo session');
  const rows = await read(uid);
  const record = { id: ticketCode, ticketCode, time, createdAt: Date.now(),
    location: request.location, urgency: request.urgency, status: 'demo', localDemo: true };
  await AsyncStorage.setItem(key(uid), JSON.stringify([record, ...rows]));
}

export function useDemoHistory(uid) {
  const [records, setRecords] = useState([]);
  useFocusEffect(useCallback(() => {
    let active = true;
    setRecords([]);
    read(uid).then(rows => { if (active) setRecords(rows); })
      .catch(() => { if (active) setRecords([]); });
    return () => { active = false; };
  }, [uid]));

  async function cancelDemo(id) {
    const remaining = records.filter(row => row.id !== id);
    await AsyncStorage.setItem(key(uid), JSON.stringify(remaining));
    setRecords(remaining);
  }
  return { records, cancelDemo };
}
