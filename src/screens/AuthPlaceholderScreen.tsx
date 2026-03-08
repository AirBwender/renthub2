import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { useCurrentUser } from '../state/AuthContext';
import type { UserRole } from '../types/models';

export const AuthPlaceholderScreen: React.FC = () => {
  const theme = useTheme();
  const { signInWithMock } = useCurrentUser();

  const handleMockSignIn = (role: UserRole) => {
    // This is a temporary shortcut for Part 1.
    // Part 2 will replace this with full OTP onboarding.
    void signInWithMock(role);
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Text style={[styles.title, { color: theme.colors.text }]}>Welcome to RentHub</Text>
      <Text style={[styles.subtitle, { color: theme.colors.mutedText }]}>
        This is a temporary login screen to let you explore role-based navigation. The full OTP
        onboarding will be implemented next.
      </Text>

      <View style={styles.buttonRow}>
        <RoleButton label="Landlord" onPress={() => handleMockSignIn('landlord')} />
        <RoleButton label="Manager" onPress={() => handleMockSignIn('manager')} />
        <RoleButton label="Tenant" onPress={() => handleMockSignIn('tenant')} />
      </View>
    </View>
  );
};

interface RoleButtonProps {
  label: string;
  onPress: () => void;
}

const RoleButton: React.FC<RoleButtonProps> = ({ label, onPress }) => {
  const theme = useTheme();
  return (
    <TouchableOpacity
      style={[styles.roleButton, { borderColor: theme.colors.primary }]}
      onPress={onPress}
    >
      <Text style={[styles.roleButtonText, { color: theme.colors.primary }]}>{label}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    marginBottom: 12,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 24,
  },
  buttonRow: {
    width: '100%',
    gap: 12,
  },
  roleButton: {
    paddingVertical: 14,
    borderRadius: 999,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});

