import React, { useEffect, useState } from 'react';
import { ScrollView, View, Text, Switch, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { deleteUser } from 'firebase/auth';
import { auth } from '../firebase/firebaseConfig';
import { MenuRow, logout } from '../components/WareedMenu';
import { colors, ui } from '../styles/wareed';

export default function SettingsScreen({ navigation }) {
  const [notifications, setNotifications] = useState(false);
  const [language, setLanguage] = useState('ar');
  const [ready, setReady] = useState(false);
  const key = 'notifications:' + auth.currentUser?.uid;

  useEffect(() => {
    let active = true;
    AsyncStorage.multiGet([key, 'appLanguage']).then(([[, enabled], [, lang]]) => {
      if (!active) return;
      setNotifications(enabled === 'true');
      setLanguage(lang === 'en' ? 'en' : 'ar');
    }).catch(() => Alert.alert('تعذّر قراءة التفضيلات'))
      .finally(() => { if (active) setReady(true); });
    return () => { active = false; };
  }, [key]);

  async function save(name, value, apply) {
    try {
      await AsyncStorage.setItem(name, String(value));
      apply(value);
    } catch {
      Alert.alert('تعذّر حفظ التفضيل');
    }
  }

  function confirmDelete() {
    Alert.alert('حذف حساب الدخول', 'ستفقد إمكانية تسجيل الدخول. هذا الإجراء لا يحذف سجلات التبرعات أو بيانات ملفك من قاعدة البيانات.', [
      { text: 'إلغاء', style: 'cancel' },
      { text: 'حذف حساب الدخول', style: 'destructive', onPress: async () => {
        try {
          await deleteUser(auth.currentUser);
          navigation.getParent().reset({ index: 0, routes: [{ name: 'SignIn' }] });
        } catch {
          Alert.alert('تعذّر حذف الحساب', 'سجّل الدخول من جديد ثم حاول مرة أخرى.');
        }
      } },
    ]);
  }

  return (
    <ScrollView contentContainerStyle={ui.page}>
      <Text style={ui.heading}>تفضيلات هذا الجهاز</Text>
      <View style={ui.row}>
        <Text style={ui.label}>الإشعارات</Text>
        <Switch accessibilityLabel="الإشعارات" trackColor={{ true: colors.primary }}
          disabled={!ready} value={notifications} onValueChange={value => save(key, value, setNotifications)} />
      </View>
      <MenuRow icon="language-outline" label="اللغة المفضلة" onPress={() => {
        if (ready) Alert.alert('اللغة المفضلة', 'واجهة التطبيق متاحة حاليًا بالعربية.', [
          { text: 'العربية', onPress: () => save('appLanguage', 'ar', setLanguage) },
          { text: 'English', onPress: () => save('appLanguage', 'en', setLanguage) },
          { text: 'إلغاء', style: 'cancel' },
        ]);
      }}>
        <Text style={ui.meta}>{language === 'ar' ? 'العربية' : 'English'}</Text>
      </MenuRow>
      <Text style={ui.meta}>تُحفظ التفضيلات على هذا الجهاز. لا تتوفر حاليًا خدمة إرسال الإشعارات أو ترجمة الواجهة.</Text>
      <Text style={ui.heading}>عن وريد</Text>
      <MenuRow icon="information-circle-outline" label="عن التطبيق" onPress={() =>
        Alert.alert('وريد', 'تصفّح حالات التبرع بالدم في حفر الباطن، واحجز موعدك وتابع حالة الطلب من سجل التبرعات.')} />
      <MenuRow icon="shield-outline" label="البيانات والخصوصية" onPress={() =>
        Alert.alert('بياناتك في وريد', 'يُحفظ ملفك وطلبات التبرع في Firebase. يمكنك تصفح الخريطة دون مشاركة موقعك. للاستفسار عن بياناتك استخدم صفحة الإرشادات والتواصل.')} />
      <MenuRow icon="chatbubbles-outline" label="تواصل معنا" onPress={() => navigation.navigate('ContactUsScreen')} />
      <Text style={ui.heading}>الحساب</Text>
      <MenuRow icon="log-out-outline" label="تسجيل الخروج" onPress={() => logout(navigation)} />
      <MenuRow icon="trash-outline" danger label="حذف حساب الدخول" onPress={confirmDelete} />
    </ScrollView>
  );
}
