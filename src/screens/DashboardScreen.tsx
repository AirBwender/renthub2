import React, { useCallback, useEffect, useLayoutEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../theme/ThemeProvider';
import { useCurrentUser } from '../state/AuthContext';
import { useManagerLandlord } from '../state/ManagerLandlordContext';
import { getApi } from '../api/instance';
import { ReminderBanner } from '../components/ReminderBanner';
import type { Payment, Property } from '../types/models';

export const DashboardScreen: React.FC = () => {
  const theme = useTheme();
  const navigation = useNavigation<any>();
  const { user } = useCurrentUser();
  const { landlordIds, selectedLandlordId, setSelectedLandlordId, refresh: refreshManager } = useManagerLandlord();
  const [properties, setProperties] = useState<Property[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [dashboardMode, setDashboardMode] = useState<'primary' | 'tenant'>('primary');

  const landlordId = user?.role === 'landlord' ? user.id : user?.role === 'manager' ? selectedLandlordId : null;

  const load = useCallback(async () => {
    if (!landlordId) {
      setProperties([]);
      setPayments([]);
      setLoading(false);
      setRefreshing(false);
      return;
    }
    try {
      const api = getApi();
      const [props, pays] = await Promise.all([
        api.getPropertiesForLandlord(landlordId),
        api.getPaymentsForLandlord(landlordId),
      ]);
      setProperties(props);
      setPayments(pays);
    } catch {
      setProperties([]);
      setPayments([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [landlordId]);

  useEffect(() => {
    load();
  }, [load]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    if (user?.role === 'manager') refreshManager();
    load();
  }, [load, user?.role, refreshManager]);

  const upcomingPayments = payments
    .filter((p) => p.status === 'pending' || p.status === 'overdue')
    .sort((a, b) => a.month.localeCompare(b.month))
    .slice(0, 3);

  const [tenantPayments, setTenantPayments] = useState<Payment[]>([]);
  const [reminderDismissed, setReminderDismissed] = useState(false);
  useEffect(() => {
    if (user?.role !== 'tenant' || !user?.landlordId || !user?.tenantId) return;
    getApi().getPaymentsForTenant(user.landlordId, user.tenantId).then(setTenantPayments);
  }, [user?.role, user?.landlordId, user?.tenantId]);

  const nextDueTenant = tenantPayments
    .filter((p) => p.status === 'pending' || p.status === 'overdue')
    .sort((a, b) => (a.dueDate?.getTime() ?? 0) - (b.dueDate?.getTime() ?? 0))[0];
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const dueDays = nextDueTenant?.dueDate
    ? Math.ceil((new Date(nextDueTenant.dueDate).setHours(0, 0, 0, 0) - now.getTime()) / (24 * 60 * 60 * 1000))
    : null;

  const hasMyRentalLink = !!user?.tenantId && !!user?.propertyId && !!user?.landlordId;

  const canSwitchToTenantView = (user?.role === 'landlord' || user?.role === 'manager') && hasMyRentalLink;

  useLayoutEffect(() => {
    if (!canSwitchToTenantView) return;
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity
          onPress={() => setDashboardMode((m) => (m === 'tenant' ? 'primary' : 'tenant'))}
          style={{ paddingHorizontal: 14, paddingVertical: 8 }}
        >
          <Text style={{ color: theme.colors.primary, fontWeight: '700' }}>
            {dashboardMode === 'tenant' ? '👔 Owner' : '🏡 Tenant'}
          </Text>
        </TouchableOpacity>
      ),
    });
  }, [navigation, canSwitchToTenantView, dashboardMode, theme.colors.primary]);

  const renderTenantDashboard = useMemo(
    () => (
      <ScrollView
        style={[styles.container, { backgroundColor: theme.colors.background }]}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[theme.colors.primary]} />
        }
      >
        <Text style={[styles.welcome, { color: theme.colors.text }]}>
          Welcome, {user?.fullName || user?.phone}
        </Text>
        {nextDueTenant && !reminderDismissed && dueDays !== null && (nextDueTenant.status === 'overdue' || dueDays <= 3) && (
          <ReminderBanner
            message={
              nextDueTenant.status === 'overdue'
                ? `Rent for ${nextDueTenant.month} ($${nextDueTenant.amount}) is overdue.`
                : dueDays <= 0
                ? `Rent for ${nextDueTenant.month} ($${nextDueTenant.amount}) is due today.`
                : `Rent for ${nextDueTenant.month} ($${nextDueTenant.amount}) is due in ${dueDays} days.`
            }
            cta="Pay now"
            onCta={() => {}}
            onDismiss={() => setReminderDismissed(true)}
            variant={nextDueTenant.status === 'overdue' ? 'error' : 'warning'}
          />
        )}
        <View style={[styles.card, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
          <Text style={[styles.cardTitle, { color: theme.colors.text }]}>🏡 My Rental</Text>
          <Text style={[styles.cardBody, { color: theme.colors.mutedText }]}>
            View your rental details and agreement in the Properties tab.
          </Text>
        </View>
        <View style={[styles.card, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
          <Text style={[styles.cardTitle, { color: theme.colors.text }]}>💳 Payments</Text>
          <Text style={[styles.cardBody, { color: theme.colors.mutedText }]}>
            Next due and payment history are in the Payments tab.
          </Text>
        </View>
        <View style={[styles.card, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
          <Text style={[styles.cardTitle, { color: theme.colors.text }]}>💬 Messages</Text>
          <Text style={[styles.cardBody, { color: theme.colors.mutedText }]}>
            Chat with your landlord or manager in the Messages tab.
          </Text>
        </View>
      </ScrollView>
    ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [theme, refreshing, onRefresh, user?.fullName, user?.phone, nextDueTenant?.id, reminderDismissed, dueDays]
  );

  if (user?.role === 'tenant') {
    return renderTenantDashboard;
  }

  if (dashboardMode === 'tenant' && canSwitchToTenantView) {
    return renderTenantDashboard;
  }

  if (loading && landlordId) {
    return (
      <View style={[styles.centered, { backgroundColor: theme.colors.background }]}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      contentContainerStyle={styles.scrollContent}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[theme.colors.primary]} />
      }
    >
      <Text style={[styles.welcome, { color: theme.colors.text }]}>
        Welcome, {user?.fullName || user?.phone}
      </Text>

      {user?.role === 'manager' && landlordIds.length > 1 && (
        <View style={styles.pickerRow}>
          <Text style={[styles.pickerLabel, { color: theme.colors.mutedText }]}>Landlord: </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {landlordIds.map((id) => (
              <TouchableOpacity
                key={id}
                style={[
                  styles.pickerChip,
                  selectedLandlordId === id
                    ? { backgroundColor: theme.colors.primary }
                    : { backgroundColor: theme.colors.card, borderColor: theme.colors.border },
                ]}
                onPress={() => setSelectedLandlordId(id)}
              >
                <Text
                  style={[
                    styles.pickerChipText,
                    { color: selectedLandlordId === id ? '#FFF' : theme.colors.text },
                  ]}
                  numberOfLines={1}
                >
                  {id.slice(0, 8)}…
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      <View style={[styles.card, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
        <Text style={[styles.cardTitle, { color: theme.colors.text }]}>🏠 My Properties</Text>
        <Text style={[styles.cardStat, { color: theme.colors.primary }]}>{properties.length}</Text>
        <Text style={[styles.cardBody, { color: theme.colors.mutedText }]}>
          View and manage in the Properties tab.
        </Text>
      </View>

      {hasMyRentalLink && (
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() =>
            navigation.navigate('Properties', { screen: 'TenantRental' })
          }
        >
          <View style={[styles.card, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
            <Text style={[styles.cardTitle, { color: theme.colors.text }]}>🏡 My Rental</Text>
            <Text style={[styles.cardBody, { color: theme.colors.mutedText }]}>
              You’re also linked as a tenant. Tap to view your rental details.
            </Text>
          </View>
        </TouchableOpacity>
      )}

      <View style={[styles.card, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
        <Text style={[styles.cardTitle, { color: theme.colors.text }]}>💳 Upcoming payments</Text>
        {upcomingPayments.length === 0 ? (
          <Text style={[styles.cardBody, { color: theme.colors.mutedText }]}>No pending payments.</Text>
        ) : (
          upcomingPayments.map((p) => (
            <View key={p.id} style={styles.paymentRow}>
              <Text style={[styles.paymentMonth, { color: theme.colors.text }]}>{p.month}</Text>
              <Text style={[styles.paymentAmount, { color: theme.colors.text }]}>${p.amount}</Text>
              <View
                style={[
                  styles.badge,
                  p.status === 'overdue' ? { backgroundColor: theme.colors.error } : { backgroundColor: theme.colors.warning },
                ]}
              >
                <Text style={styles.badgeText}>{p.status}</Text>
              </View>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  scrollContent: { padding: 16, paddingBottom: 32 },
  welcome: { fontSize: 22, fontWeight: '600', marginBottom: 16 },
  pickerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  pickerLabel: { fontSize: 14 },
  pickerChip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, marginRight: 8, borderWidth: 1 },
  pickerChipText: { fontSize: 14 },
  card: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 12,
  },
  cardTitle: { fontSize: 16, fontWeight: '600', marginBottom: 4 },
  cardStat: { fontSize: 24, fontWeight: '700', marginBottom: 4 },
  cardBody: { fontSize: 14 },
  paymentRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  paymentMonth: { flex: 1, fontSize: 14 },
  paymentAmount: { fontSize: 14, fontWeight: '600', marginRight: 8 },
  badge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  badgeText: { color: '#FFF', fontSize: 12 },
});
