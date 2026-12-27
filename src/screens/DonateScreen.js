import { useDemoCases } from '../context/demoBookings';
import React, { useContext } from 'react';
import { View, Text, ScrollView, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { UserContext } from '../context/UserContext';
import useLiveList from '../context/useLiveList';
import { MenuRow } from '../components/WareedMenu';
import { colors, ui } from '../styles/wareed';


const priorities = [['عاجل جدًا', colors.red], ['عاجل', '#99520a'], ['عادي', colors.primary]];

export default function DonateScreen({ navigation }) {
  const { userName } = useContext(UserContext);
  const demoCases = useDemoCases();
  const cases = useLiveList('donationCases');
  return (
    <ScrollView contentContainerStyle={ui.page}>
      <View style={ui.hero}>
        <Ionicons name="water" color={colors.cyan} size={34} />
        <Text style={ui.title}>{userName ? 'مرحبًا، ' + userName : 'مرحبًا بك'}</Text>
        <Text style={ui.sub}>اختر درجة الاستعجال لعرض حالات التبرع في حفر الباطن وحجز موعد.</Text>
      </View>
      {__DEV__ && demoCases.length > 0 && <>
        <Text style={ui.heading}>تجربة الحجز</Text>
        <Text style={ui.meta}>حالات افتراضية متاحة طوال اليوم. تُحفظ التجربة على جهازك فقط.</Text>
        {priorities.map(([urgency, color]) => (
          <MenuRow key={'demo-' + urgency} label={urgency} icon="flask-outline"
            onPress={() => navigation.navigate('UrgencyDetailsScreen', { urgency, demo: true })}>
            <Text style={[ui.count, { color }]}>{demoCases.filter(item => item.urgency === urgency).length}</Text>
            <Ionicons name="chevron-back" color={colors.muted} size={18} />
          </MenuRow>
        ))}
      </>}
      <Text style={ui.heading}>عدد الحالات حسب الأولوية</Text>
      {priorities.map(([urgency, color]) => (
        <MenuRow key={urgency} label={urgency} icon="water-outline"
          onPress={() => navigation.navigate('UrgencyDetailsScreen', { urgency, demo: false })}>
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
