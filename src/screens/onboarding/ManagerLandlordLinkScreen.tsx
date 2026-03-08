import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert } from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useTheme } from '../../theme/ThemeProvider';
import type { OnboardingStackParamList } from '../../navigation/AuthNavigator';

type ManagerLinkNavProp = StackNavigationProp<OnboardingStackParamList, 'ManagerLandlordLink'>;

interface Props {
  navigation: ManagerLinkNavProp;
}

export const ManagerLandlordLinkScreen: React.FC<Props> = ({ navigation }) => {
  const theme = useTheme();
  const [identifier, setIdentifier] = useState('');

  const handleLink = () => {
    if (!identifier.trim()) {
      Alert.alert('Missing details', 'Enter a landlord email or phone to continue.');
      return;
    }

    // For MVP this is a mock and does not validate the landlord.
    Alert.alert(
      'Invitation sent',
      'We have recorded your request to manage this landlord. They will appear in your dashboard once they accept.'
    );

    navigation.reset({
      index: 0,
      routes: [{ name: 'Splash' }],
    });
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Text style={[styles.title, { color: theme.colors.text }]}>Link to a landlord</Text>
      <Text style={[styles.subtitle, { color: theme.colors.mutedText }]}>
        Enter the landlord&apos;s email or phone number. We&apos;ll create a link request so they
        can approve you as their manager.
      </Text>

      <TextInput
        placeholder="Landlord email or phone"
        placeholderTextColor={theme.colors.mutedText}
        style={[
          styles.input,
          {
            borderColor: theme.colors.border,
            color: theme.colors.text,
          },
        ]}
        value={identifier}
        onChangeText={setIdentifier}
      />

      <TouchableOpacity
        style={[styles.button, { backgroundColor: theme.colors.primary }]}
        onPress={handleLink}
      >
        <Text style={styles.buttonText}>Finish</Text>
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
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    marginBottom: 24,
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
    marginTop: 8,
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

