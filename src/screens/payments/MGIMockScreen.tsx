import React, { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider';
import { appStyles } from '../../components/AppStyles';
import { FirestoreService } from '../../services/FirestoreService';
import { v4 as uuidv4 } from 'uuid';
import type { Payment } from '../../types/models';

type PaymentItem = { payment: Payment; landlordId: string };

type Props = {
  item: PaymentItem;
  onSuccess: () => void;
};

export const MGIMockScreen: React.FC<Props> = ({ item, onSuccess }) => {
  const theme = useTheme();
  const [step, setStep] = useState<'redirecting' | 'success'>('redirecting');

  useEffect(() => {
    const t = setTimeout(async () => {
      setStep('success');
      try {
        await FirestoreService.updatePayment(item.landlordId, item.payment.id, {
          status: 'paid',
          datePaid: new Date(),
          transactionId: `mgi_${uuidv4().slice(0, 12)}`,
          confirmedBy: 'system',
        });
      } catch (_) {}
      const t2 = setTimeout(onSuccess, 1500);
      return () => clearTimeout(t2);
    }, 3000);
    return () => clearTimeout(t);
  }, [item.landlordId, item.payment.id, onSuccess]);

  return (
    <View style={[appStyles.screen, { justifyContent: 'center', alignItems: 'center', padding: 24 }]}>
      {step === 'redirecting' ? (
        <>
          <ActivityIndicator size="large" color={theme.colors.primary} style={{ marginBottom: 16 }} />
          <Text style={[appStyles.sectionTitle, { color: theme.colors.text, textAlign: 'center' }]}>
            Redirecting to MGI…
          </Text>
          <Text style={[appStyles.cardSubtext, { color: theme.colors.mutedText, textAlign: 'center', marginTop: 8 }]}>
            Simulating payment of ${item.payment.amount} for {item.payment.month}
          </Text>
        </>
      ) : (
        <>
          <Text style={[appStyles.sectionTitle, { color: theme.colors.success, textAlign: 'center' }]}>
            Payment successful
          </Text>
          <Text style={[appStyles.cardSubtext, { color: theme.colors.mutedText, textAlign: 'center', marginTop: 8 }]}>
            Returning to payments…
          </Text>
        </>
      )}
    </View>
  );
};
