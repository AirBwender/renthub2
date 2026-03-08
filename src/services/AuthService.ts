import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { v4 as uuidv4 } from 'uuid';
import type { User, UserRole } from '../types/models';

// Keys for storage
const STORAGE_KEYS = {
  user: 'renthub_user',
  token: 'renthub_token',
};

// In-memory OTP store for mock purposes only
let currentOtp: string | null = null;
let currentPhone: string | null = null;

export const AuthService = {
  async sendOTP(phone: string): Promise<void> {
    // Generate 6-digit code
    currentOtp = Math.floor(100000 + Math.random() * 900000).toString();
    currentPhone = phone;

    // Mock SMS send (replace with Twilio / Firebase in production)
    // eslint-disable-next-line no-console
    console.log(`[AuthService] Mock OTP for ${phone}: ${currentOtp}`);
  },

  async verifyOTP(phone: string, otp: string): Promise<boolean> {
    if (!currentOtp || !currentPhone) return false;
    const isValid = currentPhone === phone && currentOtp === otp;

    if (isValid) {
      currentOtp = null;
      currentPhone = null;
    }

    return isValid;
  },

  async signInWithPhone(phone: string, role: UserRole): Promise<User> {
    const id = uuidv4();
    const mockUser: User = {
      id,
      fullName: '',
      email: '',
      phone,
      role,
    };

    const token = `mock-jwt-${id}`;

    await AsyncStorage.setItem(STORAGE_KEYS.user, JSON.stringify(mockUser));
    await SecureStore.setItemAsync(STORAGE_KEYS.token, token);

    return mockUser;
  },

  async finalizeOnboarding(
    phone: string,
    fullName: string,
    email: string,
    role: UserRole
  ): Promise<User> {
    const id = uuidv4();
    const user: User = {
      id,
      fullName,
      email,
      phone,
      role,
    };

    const token = `mock-jwt-${id}`;
    await AsyncStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
    await SecureStore.setItemAsync(STORAGE_KEYS.token, token);

    return user;
  },

  async getCurrentUser(): Promise<User | null> {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.user);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as User;
    } catch {
      return null;
    }
  },

  async getToken(): Promise<string | null> {
    return SecureStore.getItemAsync(STORAGE_KEYS.token);
  },

  async signOut(): Promise<void> {
    await AsyncStorage.removeItem(STORAGE_KEYS.user);
    await SecureStore.deleteItemAsync(STORAGE_KEYS.token);
  },
};

