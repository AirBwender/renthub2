import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, Image } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useTheme } from '../../theme/ThemeProvider';
import { getApi } from '../../api/instance';
import type { Property } from '../../types/models';
import { v4 as uuidv4 } from 'uuid';
import { PropertiesStore } from '../../state/PropertiesStore';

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
  const [imageUri, setImageUri] = useState<string | null>(null);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please allow photo access to choose an image.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.8,
    });
    if (result.canceled) return;
    setImageUri(result.assets[0]?.uri || null);
  };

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

    const now = new Date();
    const dueDate = new Date(now.getFullYear(), now.getMonth(), day);
    const propertyId = uuidv4();
    const property: Property = {
      id: propertyId,
      landlordId,
      address: address.trim(),
      rentAmount: amount,
      dueDate,
      // Placeholder/dev: store local image URI; can be upgraded to upload URL later
      imageUrl: imageUri || undefined,
    };

    // Optimistic UI: show immediately, save in background
    PropertiesStore.addOptimistic(landlordId, property);
    onSaved();

    void (async () => {
      try {
        await getApi().createProperty(property);
        PropertiesStore.markSynced(landlordId, propertyId);
      } catch (e: any) {
        PropertiesStore.remove(landlordId, propertyId);
        PropertiesStore.setError(
          landlordId,
          e?.message || 'Could not add property. Please try again.'
        );
      }
    })();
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

      <Text style={[styles.label, { color: theme.colors.text }]}>Property image</Text>
      <TouchableOpacity
        style={[styles.imagePicker, { borderColor: theme.colors.border }]}
        onPress={pickImage}
        disabled={saving}
        activeOpacity={0.8}
      >
        {imageUri ? (
          <Image source={{ uri: imageUri }} style={styles.imagePreview} />
        ) : (
          <Text style={{ color: theme.colors.mutedText }}>Tap to choose (optional)</Text>
        )}
      </TouchableOpacity>

      <View style={styles.row}>
        <TouchableOpacity style={[styles.button, styles.cancel, { borderColor: theme.colors.border }]} onPress={onCancel}>
          <Text style={[styles.cancelText, { color: theme.colors.text }]}>Cancel</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, { backgroundColor: theme.colors.primary }]}
          onPress={handleSave}
          disabled={saving}
        >
          <Text style={styles.primaryText}>{saving ? 'Adding…' : 'Add Property'}</Text>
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
  imagePicker: {
    borderWidth: 1,
    borderRadius: 12,
    height: 92,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  imagePreview: { width: '100%', height: '100%' },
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
