import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useTheme } from '../../theme/ThemeProvider';
import { FirestoreService } from '../../services/FirestoreService';
import type { Property, Tenant } from '../../types/models';

type Props = {
  landlordId: string;
  property: Property;
  onAddTenant: () => void;
  onTenantPress: (tenant: Tenant) => void;
  onBack: () => void;
  onAssignManager?: () => void;
  onMessageTenant?: (tenant: Tenant) => void;
};

export const PropertyDetailScreen: React.FC<Props> = ({
  landlordId,
  property,
  onAddTenant,
  onTenantPress,
  onBack,
  onAssignManager,
  onMessageTenant,
}) => {
  const theme = useTheme();
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const list = await FirestoreService.getTenantsForProperty(landlordId, property.id);
      setTenants(list);
    } catch {
      setTenants([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [landlordId, property.id]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={[styles.headerCard, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
        <Text style={[styles.address, { color: theme.colors.text }]}>{property.address}</Text>
        <Text style={[styles.meta, { color: theme.colors.mutedText }]}>
          ${property.rentAmount}/mo · Due day {new Date(property.dueDate).getDate()}
        </Text>
      </View>

      <View style={styles.sectionRow}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Tenants ({tenants.length})</Text>
        <TouchableOpacity onPress={onAddTenant}>
          <Text style={[styles.link, { color: theme.colors.primary }]}>+ Add Tenant</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator size="small" color={theme.colors.primary} style={styles.loader} />
      ) : (
        <FlatList
          data={tenants}
          keyExtractor={(t) => t.id}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} colors={[theme.colors.primary]} />
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.tenantCard, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}
              onPress={() => onTenantPress(item)}
            >
              <Text style={[styles.tenantName, { color: theme.colors.text }]}>{item.fullName}</Text>
              <Text style={[styles.tenantPhone, { color: theme.colors.mutedText }]}>{item.phone}</Text>
              {item.agreementUrl ? (
                <Text style={[styles.badge, { color: theme.colors.success }]}>Agreement on file</Text>
              ) : null}
              {onMessageTenant && (
                <TouchableOpacity
                  style={{ marginTop: 8 }}
                  onPress={() => onMessageTenant(item)}
                >
                  <Text style={[styles.link, { color: theme.colors.primary }]}>Message</Text>
                </TouchableOpacity>
              )}
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <Text style={[styles.empty, { color: theme.colors.mutedText }]}>No tenants. Tap "Add Tenant" to add one.</Text>
          }
        />
      )}

      {onAssignManager && (
        <TouchableOpacity
          style={[styles.assignBtn, { borderColor: theme.colors.primary }]}
          onPress={onAssignManager}
        >
          <Text style={[styles.assignBtnText, { color: theme.colors.primary }]}>Assign Manager</Text>
        </TouchableOpacity>
      )}

      <TouchableOpacity style={[styles.backBtn, { borderColor: theme.colors.border }]} onPress={onBack}>
        <Text style={[styles.backBtnText, { color: theme.colors.text }]}>Back to list</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  headerCard: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 20,
  },
  address: { fontSize: 18, fontWeight: '600', marginBottom: 4 },
  meta: { fontSize: 14 },
  sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 16, fontWeight: '600' },
  link: { fontSize: 14, fontWeight: '600' },
  loader: { marginTop: 24 },
  listContent: { paddingBottom: 24 },
  tenantCard: {
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 10,
  },
  tenantName: { fontSize: 16, fontWeight: '600', marginBottom: 2 },
  tenantPhone: { fontSize: 14 },
  badge: { fontSize: 12, marginTop: 4 },
  empty: { textAlign: 'center', marginTop: 16, fontSize: 14 },
  assignBtn: {
    borderWidth: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  assignBtnText: { fontSize: 16, fontWeight: '600' },
  backBtn: {
    borderWidth: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 16,
  },
  backBtnText: { fontSize: 16 },
});
