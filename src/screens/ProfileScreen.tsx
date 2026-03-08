import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { useCurrentUser } from '../state/AuthContext';

export const ProfileScreen: React.FC = () => {
  const theme = useTheme();
  const { user, signOut } = useCurrentUser();

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Text style={[styles.title, { color: theme.colors.text }]}>Profile</Text>
      {user ? (
        <>
          <Text style={[styles.label, { color: theme.colors.mutedText }]}>Name</Text>
          <Text style={[styles.value, { color: theme.colors.text }]}>{user.fullName || 'N/A'}</Text>

          <Text style={[styles.label, { color: theme.colors.mutedText }]}>Phone</Text>
          <Text style={[styles.value, { color: theme.colors.text }]}>{user.phone}</Text>

          <Text style={[styles.label, { color: theme.colors.mutedText }]}>Email</Text>
          <Text style={[styles.value, { color: theme.colors.text }]}>{user.email || 'N/A'}</Text>

          <Text style={[styles.label, { color: theme.colors.mutedText }]}>Role</Text>
          <Text style={[styles.value, { color: theme.colors.text }]}>{user.role}</Text>
        </>
      ) : (
        <Text style={[styles.value, { color: theme.colors.mutedText }]}>Not signed in</Text>
      )}

      <TouchableOpacity
        style={[styles.button, { backgroundColor: theme.colors.primary }]}
        onPress={signOut}
      >
        <Text style={[styles.buttonText, { color: '#FFFFFF' }]}>Logout</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    marginBottom: 16,
  },
  label: {
    fontSize: 12,
    textTransform: 'uppercase',
    marginTop: 12,
  },
  value: {
    fontSize: 16,
    marginTop: 4,
  },
  button: {
    marginTop: 32,
    paddingVertical: 14,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});

