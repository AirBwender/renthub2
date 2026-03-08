import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationProp } from '@react-navigation/native';
import { DashboardScreen } from '../screens/DashboardScreen';
import { PropertiesScreen } from '../screens/PropertiesScreen';
import { MessagesScreen } from '../screens/MessagesScreen';
import { PaymentsScreen } from '../screens/PaymentsScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { useTheme } from '../theme/ThemeProvider';
import { useCurrentUser } from '../state/AuthContext';

export type MainTabParamList = {
  Dashboard: undefined;
  Properties: undefined;
  Messages: undefined;
  Payments: undefined;
  Profile: undefined;
};

export type MainTabNavProp = NavigationProp<MainTabParamList>;

const Tab = createBottomTabNavigator<MainTabParamList>();

export const MainTabNavigator: React.FC = () => {
  const theme = useTheme();
  const { user } = useCurrentUser();

  const roleLabel = user?.role === 'landlord'
    ? 'Landlord'
    : user?.role === 'manager'
    ? 'Manager'
    : user?.role === 'tenant'
    ? 'Tenant'
    : 'Guest';

  return (
    <Tab.Navigator
      screenOptions={{
        headerTitleAlign: 'center',
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.mutedText,
        tabBarStyle: {
          backgroundColor: theme.colors.background,
          borderTopColor: theme.colors.border,
        },
      }}
    >
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{
          title: `${roleLabel} Dashboard`,
        }}
      />
      <Tab.Screen name="Properties" component={PropertiesScreen} />
      <Tab.Screen name="Messages" component={MessagesScreen} />
      <Tab.Screen name="Payments" component={PaymentsScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
};

