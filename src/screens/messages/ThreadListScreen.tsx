import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider';
import { useCurrentUser } from '../../state/AuthContext';
import { useManagerLandlord } from '../../state/ManagerLandlordContext';
import { MessagingService, ThreadSummary } from '../../services/MessagingService';
import { appStyles } from '../../components/AppStyles';

type Props = {
  onThreadPress: (threadId: string, otherId: string, landlordId: string) => void;
};

export const ThreadListScreen: React.FC<Props> = ({ onThreadPress }) => {
  const theme = useTheme();
  const { user } = useCurrentUser();
  const { landlordIds, selectedLandlordId } = useManagerLandlord();
  const [threads, setThreads] = useState<ThreadSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const landlordId = user?.role === 'landlord' ? user.id : user?.role === 'manager' ? selectedLandlordId : user?.landlordId;

  const load = useCallback(async () => {
    if (!user || !landlordId) {
      setThreads([]);
      setLoading(false);
      setRefreshing(false);
      return;
    }
    try {
      if (user.role === 'landlord') {
        setThreads(await MessagingService.getThreadsForLandlord(landlordId));
      } else if (user.role === 'tenant' && user.tenantId) {
        setThreads(await MessagingService.getThreadsForTenant(landlordId, user.tenantId));
      } else if (user.role === 'manager') {
        setThreads(await MessagingService.getThreadsForManager(landlordIds, user.id));
      } else {
        setThreads([]);
      }
    } catch {
      setThreads([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user?.id, user?.role, user?.tenantId, landlordId, landlordIds.length]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <View style={appStyles.screen}>
      <FlatList
        data={threads}
        keyExtractor={(t) => t.threadId}
        contentContainerStyle={[appStyles.screenContent, { paddingBottom: 80 }]}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} colors={[theme.colors.primary]} />
        }
        ListEmptyComponent={
          !loading ? (
            <View style={appStyles.emptyState}>
              <Text style={[appStyles.emptyStateText, { color: theme.colors.mutedText }]}>
                No conversations yet.
              </Text>
            </View>
          ) : null
        }
        renderItem={({ item }) => {
          const preview = item.lastMessage.content.slice(0, 50);
          const lid = item.landlordId ?? landlordId;
          if (!lid) return null;
          return (
            <TouchableOpacity
              style={appStyles.card}
              onPress={() => onThreadPress(item.threadId, item.otherParticipantId, lid)}
              activeOpacity={0.7}
            >
              <Text style={[appStyles.cardTitle, { color: theme.colors.text }]}>
                Conversation
              </Text>
              <Text style={[appStyles.cardSubtext, { color: theme.colors.mutedText }]} numberOfLines={2}>
                {preview}{preview.length >= 50 ? '…' : ''}
              </Text>
              <Text style={[appStyles.cardSubtext, { color: theme.colors.mutedText, fontSize: 12, marginTop: 4 }]}>
                {item.lastMessage.timestamp.toLocaleString()}
              </Text>
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
};
