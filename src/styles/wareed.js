import { StyleSheet } from 'react-native';

export const colors = {
  navy: '#1a1a2e', cyan: '#4cc9f0', ink: '#192942', muted: '#526581',
  primary: '#096980', pale: '#e1f5fa', canvas: '#f3f6fa', red: '#b02946',
};

export const routes = {
  GoogleMapScreen: ['خريطة المستشفيات', 'map-outline'],
  DonateScreen: ['تبرّع الآن', 'water-outline'],
  DonationsScreen: ['سجل التبرعات', 'calendar-outline'],
  ProfileScreen: ['ملفي الشخصي', 'person-outline'],
  SettingsScreen: ['الإعدادات', 'settings-outline'],
  ContactUsScreen: ['الإرشادات والتواصل', 'chatbubbles-outline'],
  AdminDashboardScreen: ['لوحة الإدارة', 'grid-outline'],
  CaseManagementScreen: ['إدارة الحالات', 'medkit-outline'],
  AdminDonationsScreen: ['طلبات التبرع', 'list-outline'],
};

export const ui = StyleSheet.create({
  page: { flexGrow: 1, width: '100%', maxWidth: 640, alignSelf: 'center', padding: 18, paddingBottom: 44, gap: 12, direction: 'ltr' },
  hero: { backgroundColor: colors.navy, padding: 22, borderRadius: 22, gap: 8, alignItems: 'flex-end' },
  title: { fontWeight: '800', color: 'white', textAlign: 'right', fontSize: 23 },
  sub: { color: '#ccd6ec', textAlign: 'right', fontSize: 15, lineHeight: 24 },
  heading: { color: colors.ink, fontWeight: '700', fontSize: 17, textAlign: 'right', marginTop: 12 },
  row: { backgroundColor: 'white', borderRadius: 16, padding: 16, minHeight: 60,
    flexDirection: 'row-reverse', alignItems: 'center', gap: 12, borderWidth: 1, borderColor: '#dfe7ef' },
  label: { flex: 1, textAlign: 'right', fontSize: 16, color: colors.ink, fontWeight: '600' },
  meta: { color: colors.muted, fontSize: 15, textAlign: 'right', lineHeight: 23 },
  count: { color: colors.primary, fontSize: 22, fontWeight: '800' },
  icon: { width: 42, height: 42, borderRadius: 14, backgroundColor: colors.pale, alignItems: 'center', justifyContent: 'center' },
});
