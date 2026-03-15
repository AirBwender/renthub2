import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationProp } from '@react-navigation/native';
import { Text } from 'react-native';
import { DashboardScreen } from '../screens/DashboardScreen';
import { PropertiesStackNavigator } from './PropertiesStack';
import { MessagesStackNavigator } from './MessagesStack';
import { PaymentsStackNavigator } from './PaymentsStack';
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
        tabBarShowLabel: false,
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
          title: `🏡 ${roleLabel} Dashboard`,
          tabBarIcon: ({ focused }) => (
            <Text style={{ fontSize: 22, color: focused ? theme.colors.primary : theme.colors.mutedText }}>
              🏡
            </Text>
          ),
        }}
      />
      <Tab.Screen
        name="Properties"
        component={PropertiesStackNavigator}
        options={{
          title: '🏠 Properties',
          tabBarIcon: ({ focused }) => (
            <Text style={{ fontSize: 22, color: focused ? theme.colors.primary : theme.colors.mutedText }}>
              🏠
            </Text>
          ),
        }}
      />
      <Tab.Screen
        name="Messages"
        component={MessagesStackNavigator}
        options={{
          title: '💬 Messages',
          tabBarIcon: ({ focused }) => (
            <Text style={{ fontSize: 22, color: focused ? theme.colors.primary : theme.colors.mutedText }}>
              💬
            </Text>
          ),
        }}
      />
      <Tab.Screen
        name="Payments"
        component={PaymentsStackNavigator}
        options={{
          title: '💳 Payments',
          tabBarIcon: ({ focused }) => (
            <Text style={{ fontSize: 22, color: focused ? theme.colors.primary : theme.colors.mutedText }}>
              💳
            </Text>
          ),
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          title: '👤 Profile',
          tabBarIcon: ({ focused }) => (
            <Text style={{ fontSize: 22, color: focused ? theme.colors.primary : theme.colors.mutedText }}>
              👤
            </Text>
          ),
        }}
      />
    </Tab.Navigator>
  );
};

