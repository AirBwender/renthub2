import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider';
import { FirestoreService } from '../../services/FirestoreService';
import type { Property } from '../../types/models';
import { v4 as uuidv4 } from 'uuid';

type Props = {
  landlordId: string;
  onSaved: () => void;
  onCancel: () => void;
};

export const AddPropertyScreen: React.FC<Props> = ({ landlordId, onSaved, onCancel }) => {
  const theme = useTheme();
  const [address, setAddress] = useState('');
  const [rentAmount, setRentAmount] = useState('');
  const [dueDay, setDueDay] = useState('1');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    const amount = parseFloat(rentAmount);
    const day = Math.min(31, Math.max(1, parseInt(dueDay, 10) || 1));
    if (!address.trim()) {
      Alert.alert('Missing address', 'Please enter the property address.');
      return;
    }
    if (isNaN(amount) || amount <= 0) {
      Alert.alert('Invalid rent', 'Please enter a valid monthly rent amount.');
      return;
    }

    setSaving(true);
    try {
      const now = new Date();
      const dueDate = new Date(now.getFullYear(), now.getMonth(), day);
      const property: Property = {
        id: uuidv4(),
        landlordId,
        address: address.trim(),
        rentAmount: amount,
        dueDate,
      };
      await FirestoreService.createProperty(property);
      onSaved();
    } catch {
      Alert.alert('Error', 'Could not add property. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Text style={[styles.label, { color: theme.colors.text }]}>Address</Text>
      <TextInput
        style={[styles.input, { borderColor: theme.colors.border, color: theme.colors.text }]}
        placeholder="e.g. 123 Main St"
        placeholderTextColor={theme.colors.mutedText}
        value={address}
        onChangeText={setAddress}
      />
      <Text style={[styles.label, { color: theme.colors.text }]}>Monthly rent ($)</Text>
      <TextInput
        style={[styles.input, { borderColor: theme.colors.border, color: theme.colors.text }]}
        placeholder="0"
        placeholderTextColor={theme.colors.mutedText}
        keyboardType="decimal-pad"
        value={rentAmount}
        onChangeText={setRentAmount}
      />
      <Text style={[styles.label, { color: theme.colors.text }]}>Rent due day (1–31)</Text>
      <TextInput
        style={[styles.input, { borderColor: theme.colors.border, color: theme.colors.text }]}
        placeholder="1"
        placeholderTextColor={theme.colors.mutedText}
        keyboardType="number-pad"
        value={dueDay}
        onChangeText={setDueDay}
      />
      <View style={styles.row}>
        <TouchableOpacity style={[styles.button, styles.cancel, { borderColor: theme.colors.border }]} onPress={onCancel}>
          <Text style={[styles.cancelText, { color: theme.colors.text }]}>Cancel</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, { backgroundColor: theme.colors.primary }]}
          onPress={handleSave}
          disabled={saving}
        >
          <Text style={styles.primaryText}>{saving ? 'Saving...' : 'Add Property'}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24 },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 8, marginTop: 16 },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
  },
  row: { flexDirection: 'row', marginTop: 32, gap: 12 },
  button: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancel: { borderWidth: 1 },
  primaryText: { color: '#FFF', fontSize: 16, fontWeight: '600' },
  cancelText: { fontSize: 16, fontWeight: '600' },
});
