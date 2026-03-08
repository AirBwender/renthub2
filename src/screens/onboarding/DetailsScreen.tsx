import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert } from 'react-native';
import { RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useTheme } from '../../theme/ThemeProvider';
import type { OnboardingStackParamList } from '../../navigation/AuthNavigator';

type DetailsRouteProp = RouteProp<OnboardingStackParamList, 'Details'>;
type DetailsNavProp = StackNavigationProp<OnboardingStackParamList, 'Details'>;

interface Props {
  navigation: DetailsNavProp;
  route: DetailsRouteProp;
}

export const DetailsScreen: React.FC<Props> = ({ navigation, route }) => {
  const theme = useTheme();
  const { phone } = route.params;
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');

  const handleContinue = () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!fullName.trim()) {
      Alert.alert('Missing name', 'Please enter your full name.');
      return;
    }
    if (!emailRegex.test(email.trim())) {
      Alert.alert('Invalid email', 'Please enter a valid email address.');
      return;
    }

    navigation.navigate('RoleSelection', {
      phone,
      fullName: fullName.trim(),
      email: email.trim(),
    });
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.stepText, { color: theme.colors.mutedText }]}>Step 3 of 4</Text>
        <View style={styles.progressBarBackground}>
          <View
            style={[
              styles.progressBarFill,
              { backgroundColor: theme.colors.primary, width: '75%' },
            ]}
          />
        </View>
      </View>

      <Text style={[styles.title, { color: theme.colors.text }]}>Tell us about you</Text>
      <Text style={[styles.subtitle, { color: theme.colors.mutedText }]}>
        We&apos;ll use this information to personalize your experience.
      </Text>

      <TextInput
        placeholder="Full name"
        placeholderTextColor={theme.colors.mutedText}
        style={[
          styles.input,
          {
            borderColor: theme.colors.border,
            color: theme.colors.text,
          },
        ]}
        value={fullName}
        onChangeText={setFullName}
      />

      <TextInput
        placeholder="Email"
        placeholderTextColor={theme.colors.mutedText}
        keyboardType="email-address"
        autoCapitalize="none"
        style={[
          styles.input,
          {
            borderColor: theme.colors.border,
            color: theme.colors.text,
          },
        ]}
        value={email}
        onChangeText={setEmail}
      />

      <TouchableOpacity
        style={[styles.button, { backgroundColor: theme.colors.primary }]}
        onPress={handleContinue}
      >
        <Text style={styles.buttonText}>Continue</Text>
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
    marginBottom: 32,
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 16,
    fontSize: 16,
    marginBottom: 16,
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

