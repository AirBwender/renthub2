import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity, Linking } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider';
import { useCurrentUser } from '../../state/AuthContext';
import { FirestoreService } from '../../services/FirestoreService';
import { appStyles } from '../../components/AppStyles';
import type { Property, Tenant } from '../../types/models';

export const TenantRentalScreen: React.FC = () => {
  const theme = useTheme();
  const { user } = useCurrentUser();
  const [property, setProperty] = useState<Property | null>(null);
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [loading, setLoading] = useState(true);

  const landlordId = user?.landlordId;

  useEffect(() => {
    if (!user?.propertyId || !user?.tenantId || !landlordId) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const [propList, t] = await Promise.all([
          FirestoreService.getPropertiesForLandlord(landlordId),
          FirestoreService.getTenantById(landlordId, user.tenantId!),
        ]);
        if (cancelled) return;
        const prop = propList.find((p) => p.id === user.propertyId) ?? null;
        setProperty(prop ?? null);
        setTenant(t ?? null);
      } catch {
        if (!cancelled) setProperty(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [user?.propertyId, user?.tenantId, landlordId]);

  if (loading) {
    return (
      <View style={[styles.centered, { backgroundColor: theme.colors.background }]}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  if (!user?.propertyId || !property) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <View style={[styles.card, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
          <Text style={[styles.title, { color: theme.colors.text }]}>My Rental</Text>
          <Text style={[styles.body, { color: theme.colors.mutedText }]}>
            Your rental details will appear here once your landlord adds you to a property.
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={[styles.card, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
        <Text style={[styles.label, { color: theme.colors.mutedText }]}>Address</Text>
        <Text style={[styles.value, { color: theme.colors.text }]}>{property.address}</Text>
        <Text style={[styles.label, { color: theme.colors.mutedText }]}>Rent due</Text>
        <Text style={[styles.value, { color: theme.colors.text }]}>
          ${property.rentAmount}/month · Day {new Date(property.dueDate).getDate()}
        </Text>
        {tenant?.agreementUrl ? (
          <>
            <Text style={[styles.label, { color: theme.colors.mutedText }]}>Agreement</Text>
            <Text style={[styles.value, { color: theme.colors.success }]}>On file</Text>
            <TouchableOpacity
              style={[appStyles.outlineButton, { marginTop: 12 }]}
              onPress={() => Linking.openURL(tenant.agreementUrl!).catch(() => {})}
            >
              <Text style={appStyles.outlineButtonText}>View agreement</Text>
            </TouchableOpacity>
          </>
        ) : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  card: { padding: 16, borderRadius: 12, borderWidth: 1 },
  title: { fontSize: 20, fontWeight: '600', marginBottom: 8 },
  label: { fontSize: 12, marginTop: 12, marginBottom: 2 },
  value: { fontSize: 16 },
  body: { fontSize: 14 },
});
