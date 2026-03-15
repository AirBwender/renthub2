import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Image,
} from 'react-native';
import { useTheme } from '../../theme/ThemeProvider';
import { getApi } from '../../api/instance';
import type { Property } from '../../types/models';
import { useLandlordPropertiesStore, PropertiesStore } from '../../state/PropertiesStore';

type Props = {
  landlordId: string;
  onPropertyPress: (property: Property) => void;
  onAddProperty: () => void;
};

export const PropertyListScreen: React.FC<Props> = ({
  landlordId,
  onPropertyPress,
  onAddProperty,
}) => {
  const theme = useTheme();
  const store = useLandlordPropertiesStore(landlordId);
  const properties = store.properties;
  const pendingIds = store.pendingPropertyIds;
  const loaded = store.loaded;
  const lastError = store.lastError;
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const list = await getApi().getPropertiesForLandlord(landlordId);
      PropertiesStore.setProperties(landlordId, list);
    } catch {
      PropertiesStore.setError(landlordId, 'Failed to load properties. Pull to refresh.');
      PropertiesStore.setLoaded(landlordId, true);
    } finally {
      setRefreshing(false);
    }
  }, [landlordId]);

  useEffect(() => {
    if (!loaded) load();
  }, [load, loaded]);

  const onRefresh = () => {
    setRefreshing(true);
    load();
  };

  const showBlockingLoader = !loaded && properties.length === 0;
  if (showBlockingLoader) {
    return (
      <View style={[styles.centered, { backgroundColor: theme.colors.background }]}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  const renderPropertyImage = useCallback(
    (p: Property) => {
      if (p.imageUrl) {
        return (
          <Image
            source={{ uri: p.imageUrl }}
            style={styles.image}
            resizeMode="cover"
          />
        );
      }
      return (
        <View style={[styles.image, styles.imagePlaceholder, { borderColor: theme.colors.border }]}>
          <Text style={styles.imagePlaceholderText}>🏠</Text>
        </View>
      );
    },
    [theme.colors.border]
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {!!lastError && (
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => PropertiesStore.clearError(landlordId)}
          style={[
            styles.errorBanner,
            { backgroundColor: '#FFF3F3', borderColor: theme.colors.border },
          ]}
        >
          <Text style={[styles.errorText, { color: theme.colors.text }]}>{lastError}</Text>
          <Text style={[styles.errorHint, { color: theme.colors.mutedText }]}>Tap to dismiss</Text>
        </TouchableOpacity>
      )}
      <FlatList
        data={properties}
        keyExtractor={(p) => p.id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[theme.colors.primary]} />
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.card, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}
            onPress={() => onPropertyPress(item)}
            activeOpacity={0.7}
          >
            <View style={styles.row}>
              {renderPropertyImage(item)}
              <View style={styles.cardBody}>
                <View style={styles.titleRow}>
                  <Text style={[styles.cardTitle, { color: theme.colors.text }]} numberOfLines={1}>
                    {item.address}
                  </Text>
                  {!!pendingIds[item.id] && (
                    <Text style={[styles.pending, { color: theme.colors.mutedText }]}>Saving…</Text>
                  )}
                </View>
                <Text style={[styles.cardSubtext, { color: theme.colors.mutedText }]}>
                  Rent: ${item.rentAmount}/mo · Due day {new Date(item.dueDate).getDate()}
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <Text style={[styles.empty, { color: theme.colors.mutedText }]}>No properties yet. Add one below.</Text>
        }
      />
      <TouchableOpacity
        style={[styles.fab, { backgroundColor: theme.colors.primary }]}
        onPress={onAddProperty}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  listContent: { padding: 16, paddingBottom: 88 },
  errorBanner: {
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 4,
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
  },
  errorText: { fontSize: 14, fontWeight: '600' },
  errorHint: { fontSize: 12, marginTop: 2 },
  card: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 12,
  },
  row: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  image: { width: 56, height: 56, borderRadius: 12, backgroundColor: '#EEE' },
  imagePlaceholder: { justifyContent: 'center', alignItems: 'center', borderWidth: 1, backgroundColor: '#FFF' },
  imagePlaceholderText: { fontSize: 22 },
  cardBody: { flex: 1 },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  cardTitle: { flex: 1, fontSize: 16, fontWeight: '600', marginBottom: 4 },
  pending: { fontSize: 12, fontWeight: '600' },
  cardSubtext: { fontSize: 14 },
  empty: { textAlign: 'center', marginTop: 24, fontSize: 14 },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fabText: { color: '#FFF', fontSize: 28, fontWeight: '300' },
});
