import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Image,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useTheme } from '../../theme/ThemeProvider';
import { useCurrentUser } from '../../state/AuthContext';
import { FirestoreService } from '../../services/FirestoreService';
import { MessagingService } from '../../services/MessagingService';
import { StorageService } from '../../services/StorageService';
import { appStyles } from '../../components/AppStyles';
import type { Message } from '../../types/models';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from '../../services/firebaseConfig';

type Props = {
  threadId: string;
  otherParticipantId: string;
  landlordId: string;
  onBack: () => void;
};

export const ChatScreen: React.FC<Props> = ({
  threadId,
  otherParticipantId,
  landlordId,
  onBack,
}) => {
  const theme = useTheme();
  const { user } = useCurrentUser();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const flatRef = useRef<FlatList>(null);

  useEffect(() => {
    const unsub = FirestoreService.subscribeToThread(landlordId, threadId, setMessages);
    return unsub;
  }, [landlordId, threadId]);

  const send = async (content: string, imageUrl?: string) => {
    if (!user || (!content.trim() && !imageUrl)) return;
    setSending(true);
    try {
      await MessagingService.sendMessage(
        landlordId,
        user.id,
        otherParticipantId,
        threadId,
        content.trim() || '(image)',
        imageUrl
      );
      setInput('');
      setTimeout(() => flatRef.current?.scrollToEnd({ animated: true }), 100);
    } catch (_) {}
    setSending(false);
  };

  const sendImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') return;
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.7,
    });
    if (result.canceled) return;
    const asset = result.assets[0];
    setSending(true);
    try {
      const path = `landlords/${landlordId}/messages/${Date.now()}.jpg`;
      const storageRef = ref(storage, path);
      const response = await fetch(asset.uri);
      const blob = await response.blob();
      await uploadBytes(storageRef, blob, { contentType: 'image/jpeg' });
      const url = await getDownloadURL(storageRef);
      await send('', url);
    } catch (_) {
      setSending(false);
    }
  };

  const isFromMe = (m: Message) => m.fromId === user?.id;

  return (
    <KeyboardAvoidingView
      style={[appStyles.screen, { flex: 1 }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={80}
    >
      <TouchableOpacity style={[appStyles.ghostButton, { position: 'absolute', top: 8, left: 8, zIndex: 10 }]} onPress={onBack}>
        <Text style={appStyles.ghostButtonText}>← Back</Text>
      </TouchableOpacity>

      <FlatList
        ref={flatRef}
        data={messages}
        keyExtractor={(m) => m.id}
        contentContainerStyle={{ padding: 16, paddingTop: 48, paddingBottom: 16 }}
        onContentSizeChange={() => flatRef.current?.scrollToEnd({ animated: true })}
        renderItem={({ item }) => (
          <View
            style={{
              alignSelf: isFromMe(item) ? 'flex-end' : 'flex-start',
              maxWidth: '80%',
              marginBottom: 8,
            }}
          >
            <View
              style={{
                backgroundColor: isFromMe(item) ? theme.colors.primary : theme.colors.card,
                padding: 12,
                borderRadius: 16,
                borderBottomRightRadius: isFromMe(item) ? 4 : 16,
                borderBottomLeftRadius: isFromMe(item) ? 16 : 4,
              }}
            >
              {item.imageUrl ? (
                <Image
                  source={{ uri: item.imageUrl }}
                  style={{ width: 200, height: 150, borderRadius: 8, marginBottom: 4 }}
                  resizeMode="cover"
                />
              ) : null}
              <Text style={{ color: isFromMe(item) ? '#FFF' : theme.colors.text, fontSize: 15 }}>
                {item.content}
              </Text>
              <Text
                style={{
                  color: isFromMe(item) ? 'rgba(255,255,255,0.8)' : theme.colors.mutedText,
                  fontSize: 11,
                  marginTop: 4,
                }}
              >
                {item.timestamp.toLocaleTimeString()}
              </Text>
            </View>
          </View>
        )}
      />

      <View
        style={{
          flexDirection: 'row',
          padding: 12,
          borderTopWidth: 1,
          borderTopColor: theme.colors.border,
          alignItems: 'center',
          gap: 8,
        }}
      >
        <TouchableOpacity onPress={sendImage} disabled={sending}>
          <Text style={[appStyles.ghostButtonText, { fontSize: 24 }]}>📷</Text>
        </TouchableOpacity>
        <TextInput
          style={[
            appStyles.input,
            { flex: 1, marginBottom: 0, maxHeight: 100 },
          ]}
          placeholder="Message…"
          placeholderTextColor={theme.colors.mutedText}
          value={input}
          onChangeText={setInput}
          multiline
          onSubmitEditing={() => send(input)}
        />
        <TouchableOpacity
          style={[appStyles.primaryButton, { paddingVertical: 12, paddingHorizontal: 20 }]}
          onPress={() => input.trim() && send(input)}
          disabled={sending}
        >
          <Text style={appStyles.primaryButtonText}>Send</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};
