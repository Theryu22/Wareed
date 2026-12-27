import React, { useContext } from 'react';
import { ScrollView, View, Text, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase/firebaseConfig';
import { UserContext } from '../context/UserContext';
import { ui, colors, routes } from '../styles/wareed';

export function logout(navigation) {
  Alert.alert('تسجيل الخروج', 'هل تريد الخروج من حسابك؟', [
    { text: 'إلغاء', style: 'cancel' },
    { text: 'تسجيل الخروج', style: 'destructive', onPress: async () => {
      try {
        await signOut(auth);
        navigation.getParent().reset({ index: 0, routes: [{ name: 'SignIn' }] });
      } catch {
        Alert.alert('تعذّر تسجيل الخروج', 'حاول مرة أخرى.');
      }
    } },
  ]);
}

export function MenuRow({ icon, label, onPress, selected, danger, children }) {
  const tint = danger ? colors.red : colors.primary;
  return (
    <TouchableOpacity accessibilityRole="button" accessibilityState={{ selected: !!selected }}
      style={[ui.row, selected && { backgroundColor: colors.pale, borderColor: colors.primary }]}
      onPress={onPress}>
      <Ionicons name={icon} size={23} color={tint} />
      <Text style={[ui.label, danger && { color: tint }]}>{label}</Text>
      {children || <Ionicons name="chevron-back" size={18} color={colors.muted} />}
    </TouchableOpacity>
  );
}

export default function WareedMenu({ state, navigation, admin }) {
  const { userName, bloodType } = useContext(UserContext);
  const active = state.routes[state.index].name;
  return (
    <SafeAreaView style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={ui.page}>
        <View style={ui.hero}>
          <Ionicons name={admin ? 'shield-checkmark' : 'water'} size={30} color={colors.cyan} />
          <Text style={ui.title}>{admin ? 'إدارة وريد' : 'وريد'}</Text>
          <Text style={ui.sub}>{userName || 'أهلًا بك'}{!admin && bloodType ? '  ·  ' + bloodType : ''}</Text>
        </View>
        {Object.keys(routes).filter(key => state.routeNames.includes(key)).map(key => (
          <MenuRow key={key} label={routes[key][0]} icon={routes[key][1]}
            selected={key === active || (active === 'UrgencyDetailsScreen' && key === 'DonateScreen')}
            onPress={() => navigation.navigate(key)} />
        ))}
        <MenuRow danger icon="log-out-outline" label="تسجيل الخروج" onPress={() => logout(navigation)} />
      </ScrollView>
    </SafeAreaView>
  );
}
