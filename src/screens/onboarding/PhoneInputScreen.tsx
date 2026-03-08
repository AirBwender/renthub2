import React, { useRef, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import PhoneInput from 'react-native-phone-input';
import { useTheme } from '../../theme/ThemeProvider';
import type { OnboardingStackParamList } from '../../navigation/AuthNavigator';
import { AuthService } from '../../services/AuthService';

type PhoneInputNavProp = StackNavigationProp<OnboardingStackParamList, 'PhoneInput'>;

interface Props {
  navigation: PhoneInputNavProp;
}

export const PhoneInputScreen: React.FC<Props> = ({ navigation }) => {
  const theme = useTheme();
  const phoneRef = useRef<any | null>(null);
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSendOtp = async () => {
    const formatted = phoneRef.current?.getValue() ?? phone;
    if (!formatted || formatted.length < 6) {
      Alert.alert('Invalid phone', 'Please enter a valid phone number.');
      return;
    }

    try {
      setLoading(true);
      await AuthService.sendOTP(formatted);
      navigation.navigate('Otp', { phone: formatted });
    } catch (e) {
      Alert.alert('Error', 'Failed to send OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.stepText, { color: theme.colors.mutedText }]}>Step 1 of 4</Text>
        <View style={styles.progressBarBackground}>
          <View
            style={[
              styles.progressBarFill,
              { backgroundColor: theme.colors.primary, width: '25%' },
            ]}
          />
        </View>
      </View>

      <Text style={[styles.title, { color: theme.colors.text }]}>Enter your phone number</Text>
      <Text style={[styles.subtitle, { color: theme.colors.mutedText }]}>
        We&apos;ll send you a one-time code to verify your account.
      </Text>

      <View style={styles.inputContainer}>
        <PhoneInput
          ref={phoneRef}
          initialCountry="us"
          textProps={{
            placeholder: '+1 555 000 0000',
          }}
          value={phone}
          onChangePhoneNumber={setPhone}
        />
      </View>

      <TouchableOpacity
        style={[styles.button, { backgroundColor: theme.colors.primary }]}
        onPress={handleSendOtp}
        disabled={loading}
      >
        <Text style={styles.buttonText}>{loading ? 'Sending...' : 'Send OTP'}</Text>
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
  inputContainer: {
    marginBottom: 32,
  },
  button: {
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

