import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { SplashScreen } from '../screens/onboarding/SplashScreen';
import { PhoneInputScreen } from '../screens/onboarding/PhoneInputScreen';
import { OtpScreen } from '../screens/onboarding/OtpScreen';
import { DetailsScreen } from '../screens/onboarding/DetailsScreen';
import { RoleSelectionScreen } from '../screens/onboarding/RoleSelectionScreen';
import { ManagerLandlordLinkScreen } from '../screens/onboarding/ManagerLandlordLinkScreen';

export type OnboardingStackParamList = {
  Splash: undefined;
  PhoneInput: undefined;
  Otp: { phone: string };
  Details: { phone: string };
  RoleSelection: { phone: string; fullName: string; email: string };
  ManagerLandlordLink: undefined;
};

const Stack = createStackNavigator<OnboardingStackParamList>();

export const AuthNavigator: React.FC = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="Splash" component={SplashScreen} />
      <Stack.Screen name="PhoneInput" component={PhoneInputScreen} />
      <Stack.Screen name="Otp" component={OtpScreen} />
      <Stack.Screen name="Details" component={DetailsScreen} />
      <Stack.Screen name="RoleSelection" component={RoleSelectionScreen} />
      <Stack.Screen name="ManagerLandlordLink" component={ManagerLandlordLinkScreen} />
    </Stack.Navigator>
  );
};

