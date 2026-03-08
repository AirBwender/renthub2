import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { useCurrentUser } from '../state/AuthContext';

export const DashboardScreen: React.FC = () => {
  const theme = useTheme();
  const { user } = useCurrentUser();

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Text style={[styles.title, { color: theme.colors.text }]}>
        {user ? `Welcome, ${user.fullName || user.phone}` : 'Welcome to RentHub'}
      </Text>
      <Text style={[styles.subtitle, { color: theme.colors.mutedText }]}>
        Role: {user?.role ?? 'Not set yet'}
      </Text>
      <Text style={[styles.body, { color: theme.colors.mutedText }]}>
        This is your dashboard. Role-specific summaries will appear here.
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    marginBottom: 16,
  },
  body: {
    fontSize: 14,
    textAlign: 'center',
  },
});

