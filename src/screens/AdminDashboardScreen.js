import React, { useContext } from 'react';
import { View, Text, ScrollView, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { UserContext } from '../context/UserContext';
import useLiveList from '../context/useLiveList';
import { MenuRow } from '../components/WareedMenu';
import { colors, ui } from '../styles/wareed';


export default function AdminDashboardScreen({ navigation }) {
  const { isAdmin, isLoading } = useContext(UserContext);
  const cases = useLiveList(isAdmin ? 'donationCases' : null);
  const requests = useLiveList(isAdmin ? 'donations' : null);
  if (isLoading) return <ActivityIndicator style={{ flex: 1 }} />;
  if (!isAdmin) return <Text style={ui.meta}>تحتاج إلى صلاحية الإدارة.</Text>;
  const pending = requests.rows.filter(item => item.status === 'pending').length;
  const urgent = cases.rows.filter(item => item.urgency === 'عاجل جدًا').length;
  return (
    <ScrollView contentContainerStyle={ui.page}>
      <View style={ui.hero}>
        <Ionicons name="pulse" size={34} color={colors.cyan} />
        <Text style={ui.title}>متابعة التبرعات</Text>
        <Text style={ui.sub}>{cases.loading || cases.error ? 'حالات التبرع' : 'حالات عاجلة جدًا: ' + urgent}</Text>
      </View>
      <Text style={ui.heading}>حالات التبرع</Text>
      <MenuRow label="إدارة الحالات" icon="medkit-outline" onPress={() => navigation.navigate('CaseManagementScreen')}>
        <Text style={ui.count}>{cases.loading || cases.error ? '—' : cases.rows.length}</Text>
      </MenuRow>
      <Text style={ui.heading}>مراجعة الطلبات</Text>
      <MenuRow label="طلبات تنتظر المراجعة" icon="time-outline" onPress={() => navigation.navigate('AdminDonationsScreen', { filter: 'pending' })}>
        <Text style={ui.count}>{requests.loading || requests.error ? '—' : pending}</Text>
      </MenuRow>
      <MenuRow label="كل الطلبات" icon="list-outline" onPress={() => navigation.navigate('AdminDonationsScreen', { filter: 'all' })} />
      {(cases.error || requests.error) && <MenuRow label="تعذّر التحديث، أعد المحاولة" icon="refresh" onPress={() => { cases.refresh(); requests.refresh(); }} />}
    </ScrollView>
  );
}
