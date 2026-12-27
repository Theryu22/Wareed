import { HAFAR_HOSPITALS } from '../context/hospitals';
import React, { useContext } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { UserContext } from '../context/UserContext';
import useLiveList from '../context/useLiveList';
import { MenuRow } from '../components/WareedMenu';
import { colors, ui } from '../styles/wareed';


const priorities = [['عاجل جدًا', colors.red], ['عاجل', '#99520a'], ['عادي', colors.primary]];

export default function DonateScreen({ navigation }) {
  const { userName } = useContext(UserContext);
  const cases = useLiveList('donationCases');
  return (
    <ScrollView contentContainerStyle={ui.page}>
      <View style={ui.hero}>
        <Ionicons name="water" color={colors.cyan} size={34} />
        <Text style={ui.title}>{userName ? 'مرحبًا، ' + userName : 'مرحبًا بك'}</Text>
        <Text style={ui.sub}>اختر مستشفى في حفر الباطن أو تصفّح طلبات التبرع حسب الأولوية.</Text>
      </View>
      <Text style={ui.heading}>اختر مستشفى للتبرع الطوعي</Text>
      {HAFAR_HOSPITALS.map(hospital => (
        <TouchableOpacity key={hospital.id} style={ui.row} accessibilityRole="button"
          onPress={() => navigation.navigate('UrgencyDetailsScreen', { hospitalId: hospital.id, urgency: null })}>
          <View style={ui.icon}><Ionicons name="medical" size={22} color={colors.primary} /></View>
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={{ color: colors.ink, fontSize: 16, fontWeight: '700', textAlign: 'right' }}>{hospital.name}</Text>
            <Text style={ui.meta}>{hospital.address}</Text>
          </View>
          <Ionicons name="chevron-back" size={18} color={colors.muted} />
        </TouchableOpacity>
      ))}
      <Text style={ui.heading}>طلبات التبرع حسب الأولوية</Text>
      {priorities.map(([urgency, color]) => (
        <MenuRow key={urgency} label={urgency} icon="water-outline"
          onPress={() => navigation.navigate('UrgencyDetailsScreen', { urgency, hospitalId: null })}>
          {cases.loading ? <ActivityIndicator /> : <Text style={[ui.count, { color }]}>
            {cases.error ? '—' : cases.rows.filter(item => item.urgency === urgency).length}
          </Text>}
          <Ionicons name="chevron-back" color={colors.muted} size={18} />
        </MenuRow>
      ))}
      {cases.error && <MenuRow icon="refresh" label="تعذّر تحميل الأعداد، أعد المحاولة" onPress={cases.refresh} />}
      <Text style={ui.heading}>مواعيدي</Text>
      <MenuRow icon="calendar-outline" label="عرض سجل التبرعات" onPress={() => navigation.navigate('DonationsScreen')} />
    </ScrollView>
  );
}
