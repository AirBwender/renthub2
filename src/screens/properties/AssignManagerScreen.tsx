import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider';
import { FirestoreService } from '../../services/FirestoreService';
import { v4 as uuidv4 } from 'uuid';

type Props = {
  landlordId: string;
  onDone: () => void;
};

export const AssignManagerScreen: React.FC<Props> = ({ landlordId, onDone }) => {
  const theme = useTheme();
  const [email, setEmail] = useState('');
  const [saving, setSaving] = useState(false);

  const handleAssign = async () => {
    const trimmed = email.trim().toLowerCase();
    if (!trimmed) {
      Alert.alert('Missing email', 'Please enter the manager\'s email.');
      return;
    }

    setSaving(true);
    try {
      await FirestoreService.addManagerLink({
        id: uuidv4(),
        landlordId,
        managerEmail: trimmed,
      });
      Alert.alert('Invitation sent', 'The manager will see your properties once they accept the invitation.');
      onDone();
    } catch {
      Alert.alert('Error', 'Could not send invitation. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Text style={[styles.title, { color: theme.colors.text }]}>Assign manager</Text>
      <Text style={[styles.subtitle, { color: theme.colors.mutedText }]}>
        Enter the property manager\'s email. They will be able to manage your properties once they accept.
      </Text>
      <TextInput
        style={[styles.input, { borderColor: theme.colors.border, color: theme.colors.text }]}
        placeholder="manager@example.com"
        placeholderTextColor={theme.colors.mutedText}
        keyboardType="email-address"
        autoCapitalize="none"
        value={email}
        onChangeText={setEmail}
      />
      <TouchableOpacity
        style={[styles.button, { backgroundColor: theme.colors.primary }]}
        onPress={handleAssign}
        disabled={saving}
      >
        <Text style={styles.buttonText}>{saving ? 'Sending...' : 'Send invitation'}</Text>
      </TouchableOpacity>
      <TouchableOpacity style={[styles.cancelBtn, { borderColor: theme.colors.border }]} onPress={onDone}>
        <Text style={[styles.cancelText, { color: theme.colors.text }]}>Cancel</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24 },
  title: { fontSize: 22, fontWeight: '600', marginBottom: 8 },
  subtitle: { fontSize: 14, marginBottom: 24 },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    marginBottom: 24,
  },
  button: { paddingVertical: 14, borderRadius: 12, alignItems: 'center' },
  buttonText: { color: '#FFF', fontSize: 16, fontWeight: '600' },
  cancelBtn: { marginTop: 12, borderWidth: 1, paddingVertical: 12, borderRadius: 12, alignItems: 'center' },
  cancelText: { fontSize: 16 },
});
