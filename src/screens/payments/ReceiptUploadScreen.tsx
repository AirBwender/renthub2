import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useTheme } from '../../theme/ThemeProvider';
import { appStyles } from '../../components/AppStyles';
import { StorageService } from '../../services/StorageService';
import { FirestoreService } from '../../services/FirestoreService';
import type { Payment } from '../../types/models';

type PaymentItem = { payment: Payment; landlordId: string };

type Props = {
  item: PaymentItem;
  onDone: () => void;
};

export const ReceiptUploadScreen: React.FC<Props> = ({ item, onDone }) => {
  const theme = useTheme();
  const [uploading, setUploading] = useState(false);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Allow access to photos to upload a receipt.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.8,
    });
    if (result.canceled) return;
    const asset = result.assets[0];
    setUploading(true);
    try {
      const url = await StorageService.uploadReceipt(
        item.landlordId,
        item.payment.id,
        asset.uri,
        asset.mimeType || 'image/jpeg'
      );
      await FirestoreService.updatePayment(item.landlordId, item.payment.id, { receiptUrl: url });
      Alert.alert('Uploaded', 'Receipt uploaded. Your landlord can confirm the payment.');
      onDone();
    } catch (e: any) {
      Alert.alert('Upload failed', e?.message || 'Please try again.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <View style={[appStyles.screen, appStyles.screenContent]}>
      <Text style={[appStyles.sectionTitle, { color: theme.colors.text }]}>Upload receipt</Text>
      <Text style={[appStyles.sectionSubtitle, { color: theme.colors.mutedText }]}>
        {item.payment.month} · ${item.payment.amount}. Your landlord will confirm after review.
      </Text>
      <TouchableOpacity
        style={appStyles.primaryButton}
        onPress={pickImage}
        disabled={uploading}
      >
        {uploading ? (
          <ActivityIndicator color="#FFF" />
        ) : (
          <Text style={appStyles.primaryButtonText}>Choose photo</Text>
        )}
      </TouchableOpacity>
      <TouchableOpacity style={[appStyles.ghostButton, { marginTop: 24 }]} onPress={onDone}>
        <Text style={appStyles.ghostButtonText}>Cancel</Text>
      </TouchableOpacity>
    </View>
  );
};
