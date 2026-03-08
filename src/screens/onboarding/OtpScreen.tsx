import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, TextStyle } from 'react-native';
import { RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import OTPInputView from '@twotalltotems/react-native-otp-input';
import { useTheme } from '../../theme/ThemeProvider';
import type { OnboardingStackParamList } from '../../navigation/AuthNavigator';
import { AuthService } from '../../services/AuthService';

type OtpRouteProp = RouteProp<OnboardingStackParamList, 'Otp'>;
type OtpNavProp = StackNavigationProp<OnboardingStackParamList, 'Otp'>;

interface Props {
  navigation: OtpNavProp;
  route: OtpRouteProp;
}

export const OtpScreen: React.FC<Props> = ({ navigation, route }) => {
  const theme = useTheme();
  const { phone } = route.params;
  const [code, setCode] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleVerify = async () => {
    if (code.length !== 6) {
      Alert.alert('Invalid code', 'Please enter the 6-digit code.');
      return;
    }
    try {
      setSubmitting(true);
      const ok = await AuthService.verifyOTP(phone, code);
      if (!ok) {
        Alert.alert('Invalid OTP', 'The code you entered is incorrect or expired.');
        return;
      }
      navigation.navigate('Details', { phone });
    } catch {
      Alert.alert('Error', 'Could not verify OTP. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    try {
      await AuthService.sendOTP(phone);
      Alert.alert('OTP resent', 'We have sent you a new verification code.');
    } catch {
      Alert.alert('Error', 'Failed to resend OTP. Please try again later.');
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.stepText, { color: theme.colors.mutedText }]}>Step 2 of 4</Text>
        <View style={styles.progressBarBackground}>
          <View
            style={[
              styles.progressBarFill,
              { backgroundColor: theme.colors.primary, width: '50%' },
            ]}
          />
        </View>
      </View>

      <Text style={[styles.title, { color: theme.colors.text }]}>Enter verification code</Text>
      <Text style={[styles.subtitle, { color: theme.colors.mutedText }]}>
        We&apos;ve sent a 6-digit code to {phone}.
      </Text>

      <OTPInputView
        style={styles.otpContainer}
        pinCount={6}
        code={code}
        onCodeChanged={setCode}
        codeInputFieldStyle={
          {
            ...styles.otpInput,
            borderColor: theme.colors.border,
            color: theme.colors.text,
          } as TextStyle
        }
        codeInputHighlightStyle={{ borderColor: theme.colors.primary }}
        autoFocusOnLoad
        selectionColor={theme.colors.primary}
      />

      <TouchableOpacity
        style={[styles.button, { backgroundColor: theme.colors.primary }]}
        onPress={handleVerify}
        disabled={submitting}
      >
        <Text style={styles.buttonText}>{submitting ? 'Verifying...' : 'Verify'}</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.resendButton} onPress={handleResend}>
        <Text style={[styles.resendText, { color: theme.colors.primary }]}>Resend code</Text>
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
  otpContainer: {
    height: 60,
    marginBottom: 32,
  },
  otpInput: {
    width: 40,
    height: 48,
    borderWidth: 1,
    borderRadius: 8,
    fontSize: 20,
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
  resendButton: {
    marginTop: 16,
    alignItems: 'center',
  },
  resendText: {
    fontSize: 14,
    textDecorationLine: 'underline',
  },
});

