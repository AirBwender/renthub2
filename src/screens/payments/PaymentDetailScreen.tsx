import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider';
import { appStyles } from '../../components/AppStyles';
import type { Payment } from '../../types/models';

type PaymentItem = { payment: Payment; landlordId: string };

type Props = {
  item: PaymentItem;
  onBack: () => void;
};

export const PaymentDetailScreen: React.FC<Props> = ({ item, onBack }) => {
  const theme = useTheme();
  const { payment } = item;

  return (
    <ScrollView style={appStyles.screen} contentContainerStyle={appStyles.screenContent}>
      <Text style={[appStyles.sectionTitle, { color: theme.colors.text }]}>Payment details</Text>
      <View style={appStyles.card}>
        <Row label="Month" value={payment.month} theme={theme} />
        <Row label="Amount" value={`$${payment.amount}`} theme={theme} />
        <Row
          label="Due date"
          value={payment.dueDate ? new Date(payment.dueDate).toLocaleDateString() : '—'}
          theme={theme}
        />
        <Row
          label="Date paid"
          value={payment.datePaid ? new Date(payment.datePaid).toLocaleDateString() : '—'}
          theme={theme}
        />
        <Row label="Transaction ID" value={payment.transactionId || '—'} theme={theme} />
        <Row label="Confirmed by" value={payment.confirmedBy || '—'} theme={theme} />
        <Row label="Status" value={payment.status} theme={theme} />
      </View>
      <TouchableOpacity style={[appStyles.ghostButton, { marginTop: 16 }]} onPress={onBack}>
        <Text style={appStyles.ghostButtonText}>Back</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

function Row({
  label,
  value,
  theme,
}: {
  label: string;
  value: string;
  theme: any;
}) {
  return (
    <View style={{ marginBottom: 12 }}>
      <Text style={[appStyles.label, { color: theme.colors.mutedText }]}>{label}</Text>
      <Text style={[appStyles.cardSubtext, { color: theme.colors.text, fontSize: 16 }]}>{value}</Text>
    </View>
  );
}
