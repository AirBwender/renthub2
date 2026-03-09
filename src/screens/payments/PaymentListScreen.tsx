import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { useTheme } from '../../theme/ThemeProvider';
import { useCurrentUser } from '../../state/AuthContext';
import { useManagerLandlord } from '../../state/ManagerLandlordContext';
import { PaymentService } from '../../services/PaymentService';
import { appStyles } from '../../components/AppStyles';
import type { Payment } from '../../types/models';

export type PaymentItem = { payment: Payment; landlordId: string };

type Props = {
  onPaymentPress: (item: PaymentItem) => void;
  onPayWithMGI?: (item: PaymentItem) => void;
  onUploadReceipt?: (item: PaymentItem) => void;
  onConfirmPayment?: (item: PaymentItem) => Promise<void>;
};

export const PaymentListScreen: React.FC<Props> = ({
  onPaymentPress,
  onPayWithMGI,
  onUploadReceipt,
  onConfirmPayment,
}) => {
  const theme = useTheme();
  const { user } = useCurrentUser();
  const { landlordIds } = useManagerLandlord();
  const [items, setItems] = useState<PaymentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const managerIds = user?.role === 'manager' ? landlordIds : [];
  const load = useCallback(async () => {
    if (!user) {
      setItems([]);
      setLoading(false);
      return;
    }
    try {
      if (user.role === 'landlord') {
        await PaymentService.markOverdueForLandlord(user.id);
      }
      if (user.role === 'manager' && managerIds.length) {
        for (const lid of managerIds) {
          await PaymentService.markOverdueForLandlord(lid);
        }
      }
      if (user.role === 'tenant' && user.landlordId) {
        await PaymentService.markOverdueForLandlord(user.landlordId);
      }
      const list = await PaymentService.getPaymentsForUser(user, managerIds);
      setItems(list.sort((a, b) => b.payment.month.localeCompare(a.payment.month)));
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user?.id, user?.role, user?.landlordId, managerIds.length]);

  useEffect(() => {
    load();
  }, [load]);

  const getStatusStyle = (status: string) => {
    if (status === 'paid') return [appStyles.badge, appStyles.badgeSuccess];
    if (status === 'overdue') return [appStyles.badge, appStyles.badgeError];
    return [appStyles.badge, appStyles.badgeWarning];
  };

  if (loading) {
    return (
      <View style={[appStyles.screen, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <View style={appStyles.screen}>
      <FlatList
        data={items}
        keyExtractor={(item) => item.payment.id}
        contentContainerStyle={[appStyles.screenContent, { paddingBottom: 100 }]}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} colors={[theme.colors.primary]} />
        }
        ListEmptyComponent={
          <View style={appStyles.emptyState}>
            <Text style={[appStyles.emptyStateText, { color: theme.colors.mutedText }]}>
              No payments yet.
            </Text>
          </View>
        }
        renderItem={({ item }) => {
          const { payment } = item;
          return (
            <TouchableOpacity
              style={[appStyles.card, { marginBottom: 12 }]}
              onPress={() => onPaymentPress(item)}
              activeOpacity={0.7}
            >
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                <Text style={[appStyles.cardTitle, { color: theme.colors.text }]}>{payment.month}</Text>
                <View style={getStatusStyle(payment.status)}>
                  <Text style={appStyles.badgeText}>{payment.status}</Text>
                </View>
              </View>
              <Text style={[appStyles.cardSubtext, { color: theme.colors.text }]}>
                ${payment.amount} due
                {payment.dueDate
                  ? ` · ${new Date(payment.dueDate).toLocaleDateString()}`
                  : ''}
              </Text>
              {payment.datePaid ? (
                <Text style={[appStyles.cardSubtext, { color: theme.colors.success, marginTop: 4 }]}>
                  Paid {new Date(payment.datePaid).toLocaleDateString()}
                </Text>
              ) : null}
              {user?.role === 'tenant' && (payment.status === 'pending' || payment.status === 'overdue') && (
                <View style={{ flexDirection: 'row', marginTop: 12, gap: 8 }}>
                  {onPayWithMGI && (
                    <TouchableOpacity
                      style={[appStyles.primaryButton, { flex: 1, paddingVertical: 10 }]}
                      onPress={() => onPayWithMGI(item)}
                    >
                      <Text style={[appStyles.primaryButtonText, { fontSize: 14 }]}>Pay via MGI</Text>
                    </TouchableOpacity>
                  )}
                  {onUploadReceipt && (
                    <TouchableOpacity
                      style={[appStyles.outlineButton, { flex: 1, paddingVertical: 10 }]}
                      onPress={() => onUploadReceipt(item)}
                    >
                      <Text style={[appStyles.outlineButtonText, { fontSize: 14 }]}>Upload receipt</Text>
                    </TouchableOpacity>
                  )}
                </View>
              )}
              {user?.role !== 'tenant' && payment.status === 'pending' && payment.receiptUrl && onConfirmPayment && (
                <TouchableOpacity
                  style={[appStyles.primaryButton, { marginTop: 12, paddingVertical: 10 }]}
                  onPress={async () => {
                    await onConfirmPayment(item);
                    load();
                  }}
                >
                  <Text style={[appStyles.primaryButtonText, { fontSize: 14 }]}>Confirm payment</Text>
                </TouchableOpacity>
              )}
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
};
