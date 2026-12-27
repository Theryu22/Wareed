import React, { useContext } from 'react';
import { ScrollView, View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { UserContext } from '../context/UserContext';
import { MenuRow } from '../components/WareedMenu';
import { ui, colors } from '../styles/wareed';

export default function ProfileScreen({ navigation }) {
  const { userName, bloodType, age, email, isLoading } = useContext(UserContext);
  return (
    <ScrollView contentContainerStyle={ui.page}>
      <View style={ui.hero}>
        <Ionicons name="person-circle-outline" color={colors.cyan} size={44} />
        <Text style={ui.title}>{userName || 'ملفي الشخصي'}</Text>
        {!!email && <Text selectable style={ui.sub}>{email}</Text>}
      </View>
      <View style={ui.row}>
        <Ionicons name="water" size={22} color={colors.red} />
        <Text style={ui.label}>فصيلة الدم</Text>
        <Text style={ui.count}>{bloodType || '—'}</Text>
      </View>
      <View style={ui.row}>
        <Ionicons name="calendar-outline" size={22} color={colors.primary} />
        <Text style={ui.label}>العمر</Text>
        <Text style={ui.meta}>{age ? age + ' سنة' : '—'}</Text>
      </View>
      {!isLoading && <MenuRow icon="create-outline" label="تعديل بياناتي"
        onPress={() => navigation.navigate('UserForm', { editing: true })} />}
      <MenuRow icon="list-outline" label="سجل التبرعات" onPress={() => navigation.navigate('DonationsScreen')} />
    </ScrollView>
  );
}
