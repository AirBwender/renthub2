import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { appStyles } from './AppStyles';

type Props = {
  message: string;
  cta?: string;
  onCta?: () => void;
  onDismiss?: () => void;
  variant?: 'warning' | 'error' | 'info';
};

export const ReminderBanner: React.FC<Props> = ({
  message,
  cta = 'View',
  onCta,
  onDismiss,
  variant = 'warning',
}) => {
  const theme = useTheme();
  const bg =
    variant === 'error'
      ? theme.colors.error
      : variant === 'info'
      ? theme.colors.primary
      : theme.colors.warning;

  return (
    <View
      style={[
        appStyles.card,
        {
          backgroundColor: bg,
          borderColor: 'transparent',
          marginBottom: 12,
        },
      ]}
    >
      <Text style={[appStyles.cardSubtext, { color: '#FFF', marginBottom: 8 }]}>{message}</Text>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        {onCta && (
          <TouchableOpacity
            onPress={onCta}
            style={{
              backgroundColor: 'rgba(255,255,255,0.3)',
              paddingVertical: 8,
              paddingHorizontal: 16,
              borderRadius: 999,
            }}
          >
            <Text style={[appStyles.primaryButtonText, { color: '#FFF' }]}>{cta}</Text>
          </TouchableOpacity>
        )}
        {onDismiss && (
          <TouchableOpacity onPress={onDismiss}>
            <Text style={[appStyles.ghostButtonText, { color: '#FFF' }]}>Dismiss</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};
