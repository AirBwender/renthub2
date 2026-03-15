import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useTheme } from '../../theme/ThemeProvider';
import type { OnboardingStackParamList } from '../../navigation/AuthNavigator';
import type { UserRole } from '../../types/models';
import { useCurrentUser } from '../../state/AuthContext';

type RoleRouteProp = RouteProp<OnboardingStackParamList, 'RoleSelection'>;
type RoleNavProp = StackNavigationProp<OnboardingStackParamList, 'RoleSelection'>;

interface Props {
  navigation: RoleNavProp;
  route: RoleRouteProp;
}

export const RoleSelectionScreen: React.FC<Props> = ({ navigation, route }) => {
  const theme = useTheme();
  const { completeOnboarding } = useCurrentUser();
  const { phone, fullName, email } = route.params;
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [loading, setLoading] = useState(false);

  const handleContinue = async () => {
    if (!selectedRole) {
      Alert.alert('Pick a role', 'Please choose how you will use RentHub.');
      return;
    }

    try {
      setLoading(true);
      await completeOnboarding({
        phone,
        fullName,
        email,
        role: selectedRole,
      });

      if (selectedRole === 'manager') {
        navigation.replace('ManagerLandlordLink');
      } else {
        navigation.reset({
          index: 0,
          routes: [{ name: 'Splash' }],
        });
      }
    } catch (e: any) {
      Alert.alert(
        'Error',
        e?.message || 'Unable to complete onboarding. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const renderRoleCard = (role: UserRole, title: string, description: string) => {
    const isSelected = selectedRole === role;
    return (
      <TouchableOpacity
        key={role}
        style={[
          styles.roleCard,
          {
            borderColor: isSelected ? theme.colors.primary : theme.colors.border,
            backgroundColor: isSelected ? '#FFF6F6' : theme.colors.background,
          },
        ]}
        onPress={() => setSelectedRole(role)}
      >
        <Text style={[styles.roleTitle, { color: theme.colors.text }]}>{title}</Text>
        <Text style={[styles.roleDescription, { color: theme.colors.mutedText }]}>
          {description}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.stepText, { color: theme.colors.mutedText }]}>Step 4 of 4</Text>
        <View style={styles.progressBarBackground}>
          <View
            style={[
              styles.progressBarFill,
              { backgroundColor: theme.colors.primary, width: '100%' },
            ]}
          />
        </View>
      </View>

      <Text style={[styles.title, { color: theme.colors.text }]}>Choose your role</Text>
      <Text style={[styles.subtitle, { color: theme.colors.mutedText }]}>
        You can always add more roles later, but let&apos;s start with your primary one.
      </Text>

      {renderRoleCard(
        'landlord',
        'Landlord',
        'Create properties, add tenants, assign managers, and track payments.'
      )}
      {renderRoleCard(
        'manager',
        'Property Manager',
        'Manage properties and tenants on behalf of one or more landlords.'
      )}
      {renderRoleCard(
        'tenant',
        'Tenant',
        'View your rental details, agreements, and pay rent each month.'
      )}

      <TouchableOpacity
        style={[styles.button, { backgroundColor: theme.colors.primary }]}
        onPress={handleContinue}
        disabled={loading}
      >
        <Text style={styles.buttonText}>{loading ? 'Finishing...' : 'Continue'}</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
  },
  header: {
    marginBottom: 24,
  },
  stepText: {
    fontSize: 12,
    marginBottom: 8,
  },
  progressBarBackground: {
    height: 4,
    borderRadius: 999,
    backgroundColor: '#E5E5E5',
  },
  progressBarFill: {
    height: 4,
    borderRadius: 999,
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    marginBottom: 24,
  },
  roleCard: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  roleTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  roleDescription: {
    fontSize: 14,
  },
  button: {
    marginTop: 16,
    paddingVertical: 16,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

