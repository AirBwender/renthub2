import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider';
import { FirestoreService } from '../../services/FirestoreService';
import type { Property, Tenant } from '../../types/models';
import { v4 as uuidv4 } from 'uuid';

type Props = {
  landlordId: string;
  property: Property;
  onSaved: () => void;
  onCancel: () => void;
};

export const AddTenantScreen: React.FC<Props> = ({ landlordId, property, onSaved, onCancel }) => {
  const theme = useTheme();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!fullName.trim()) {
      Alert.alert('Missing name', 'Please enter the tenant\'s full name.');
      return;
    }
    if (!phone.trim()) {
      Alert.alert('Missing phone', 'Please enter the tenant\'s phone number.');
      return;
    }

    setSaving(true);
    try {
      const tenantId = uuidv4();
      const tenant: Tenant = {
        id: tenantId,
        propertyId: property.id,
        fullName: fullName.trim(),
        phone: phone.trim(),
      };
      await FirestoreService.createTenant(landlordId, tenant);

      const now = new Date();
      const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
      const dueDate = new Date(property.dueDate);
      dueDate.setFullYear(now.getFullYear());
      dueDate.setMonth(now.getMonth());
      await FirestoreService.createPayment(landlordId, {
        id: uuidv4(),
        tenantId,
        month,
        amount: property.rentAmount,
        dueDate,
        status: 'pending',
      });
      onSaved();
    } catch {
      Alert.alert('Error', 'Could not add tenant. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Text style={[styles.subtitle, { color: theme.colors.mutedText }]}>{property.address}</Text>
      <Text style={[styles.label, { color: theme.colors.text }]}>Full name</Text>
      <TextInput
        style={[styles.input, { borderColor: theme.colors.border, color: theme.colors.text }]}
        placeholder="Tenant full name"
        placeholderTextColor={theme.colors.mutedText}
        value={fullName}
        onChangeText={setFullName}
      />
      <Text style={[styles.label, { color: theme.colors.text }]}>Phone</Text>
      <TextInput
        style={[styles.input, { borderColor: theme.colors.border, color: theme.colors.text }]}
        placeholder="+1 555 000 0000"
        placeholderTextColor={theme.colors.mutedText}
        keyboardType="phone-pad"
        value={phone}
        onChangeText={setPhone}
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
          <Text style={styles.primaryText}>{saving ? 'Saving...' : 'Add Tenant'}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24 },
  subtitle: { fontSize: 14, marginBottom: 16 },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 8, marginTop: 16 },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
  },
  row: { flexDirection: 'row', marginTop: 32, gap: 12 },
  button: { flex: 1, paddingVertical: 14, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  cancel: { borderWidth: 1 },
  primaryText: { color: '#FFF', fontSize: 16, fontWeight: '600' },
  cancelText: { fontSize: 16, fontWeight: '600' },
});
