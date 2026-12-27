import React from 'react';
import { colors, routes } from '../styles/wareed';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createDrawerNavigator } from '@react-navigation/drawer';

// Screens
import SignInScreen from '../screens/SignInScreen';
import SignUpScreen from '../screens/SignUpScreen';
import UserFormScreen from '../screens/UserFormScreen';
import GoogleMapScreen from '../screens/GoogleMapScreen';
import DonateScreen from '../screens/DonateScreen';
import UrgencyDetailsScreen from '../screens/UrgencyDetailsScreen';
import DonationsScreen from '../screens/DonationsScreen';
import ProfileScreen from '../screens/ProfileScreen';
import SettingsScreen from '../screens/SettingsScreen';
import ContactUsScreen from '../screens/ContactUsScreen';
import AdminDashboardScreen from '../screens/AdminDashboardScreen';
import CaseManagementScreen from '../screens/CaseManagementScreen';
import AdminDonationsScreen from '../screens/AdminDonationsScreen';


// Components
import CustomDrawerContent from '../components/CustomDrawerContent';
import AdminDrawerContent from '../components/AdminDrawerContent';


const Stack = createNativeStackNavigator();
const Drawer = createDrawerNavigator();

const drawerOptions = ({ route }) => ({
  drawerPosition: 'right',
  drawerType: 'back',
  title: routes[route.name]?.[0] || 'مواعيد التبرع',
  headerTitleAlign: 'center',
  headerTintColor: '#fff',
  headerStyle: { backgroundColor: colors.navy },
  headerShadowVisible: false,
  sceneStyle: { backgroundColor: colors.canvas },
});

function MainApp() {
  return (
    <Drawer.Navigator
    drawerContent={(props) => <CustomDrawerContent {...props} />}
    screenOptions={drawerOptions}
      backBehavior="history"
    >
      <Drawer.Screen name="GoogleMapScreen" component={GoogleMapScreen} />
      <Drawer.Screen name="DonateScreen" component={DonateScreen} />
      <Drawer.Screen name="UrgencyDetailsScreen" component={UrgencyDetailsScreen} />
      <Drawer.Screen name="DonationsScreen" component={DonationsScreen} />
      <Drawer.Screen name="ProfileScreen" component={ProfileScreen} />
      <Drawer.Screen name="SettingsScreen" component={SettingsScreen} />
      <Drawer.Screen name="ContactUsScreen" component={ContactUsScreen} />
    </Drawer.Navigator>
  );
}

function AdminNavigator() {
  return (
    <Drawer.Navigator
    drawerContent={(props) => <AdminDrawerContent {...props} />}
    screenOptions={drawerOptions}
      backBehavior="history"
    >
      <Drawer.Screen name="AdminDashboardScreen" component={AdminDashboardScreen} />
      <Drawer.Screen name="CaseManagementScreen" component={CaseManagementScreen} />
      <Drawer.Screen name="AdminDonationsScreen" component={AdminDonationsScreen} />
    </Drawer.Navigator>
  );
}

export default function StackNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="SignIn" component={SignInScreen} />
    <Stack.Screen name="SignUp" component={SignUpScreen} />
    <Stack.Screen name="UserForm" component={UserFormScreen} />
    <Stack.Screen name="MainApp" component={MainApp} />
    <Stack.Screen name="Admin" component={AdminNavigator} />
  </Stack.Navigator>
  );
}
