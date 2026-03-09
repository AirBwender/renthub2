import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Linking,
} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { useTheme } from '../../theme/ThemeProvider';
import { appStyles } from '../../components/AppStyles';
import { FirestoreService } from '../../services/FirestoreService';
import { StorageService } from '../../services/StorageService';
import type { Tenant } from '../../types/models';

type Props = {
  tenant: Tenant;
  landlordId: string;
  onBack: () => void;
};

export const TenantDetailScreen: React.FC<Props> = ({ tenant, landlordId, onBack }) => {
  const theme = useTheme();
  const [uploading, setUploading] = useState(false);

  const handleUploadAgreement = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'image/jpeg', 'image/png'],
        copyToCacheDirectory: true,
      });
      if (result.canceled) return;
      const file = result.assets[0];
      setUploading(true);
      const url = await StorageService.uploadAgreement(
        landlordId,
        tenant.id,
        file.uri,
        file.mimeType || 'application/pdf',
        file.name
      );
      await FirestoreService.updateTenant(landlordId, tenant.id, { agreementUrl: url });
      Alert.alert('Done', 'Agreement uploaded successfully.');
    } catch (e: any) {
      Alert.alert('Upload failed', e?.message || 'Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleViewAgreement = () => {
    if (!tenant.agreementUrl) return;
    Linking.openURL(tenant.agreementUrl).catch(() =>
      Alert.alert('Error', 'Could not open the agreement.')
    );
  };

  return (
    <View style={[appStyles.screen, appStyles.screenContent]}>
      <View style={appStyles.card}>
        <Text style={[appStyles.label, { color: theme.colors.mutedText }]}>Name</Text>
        <Text style={[appStyles.cardTitle, { color: theme.colors.text }]}>{tenant.fullName}</Text>
        <Text style={[appStyles.label, { color: theme.colors.mutedText }]}>Phone</Text>
        <Text style={[appStyles.cardSubtext, { color: theme.colors.text }]}>{tenant.phone}</Text>
        <Text style={[appStyles.label, { color: theme.colors.mutedText }]}>Agreement</Text>
        <Text style={[appStyles.cardSubtext, { color: theme.colors.text }]}>
          {tenant.agreementUrl ? 'On file' : 'Not uploaded'}
        </Text>
      </View>

      {tenant.agreementUrl ? (
        <TouchableOpacity
          style={[appStyles.outlineButton, { marginBottom: 12 }]}
          onPress={handleViewAgreement}
        >
          <Text style={appStyles.outlineButtonText}>View / Download agreement</Text>
        </TouchableOpacity>
      ) : null}

      <TouchableOpacity
        style={appStyles.primaryButton}
        onPress={handleUploadAgreement}
        disabled={uploading}
      >
        {uploading ? (
          <ActivityIndicator color="#FFF" />
        ) : (
          <Text style={appStyles.primaryButtonText}>
            {tenant.agreementUrl ? 'Replace agreement' : 'Upload agreement'}
          </Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity style={[appStyles.ghostButton, { marginTop: 24 }]} onPress={onBack}>
        <Text style={appStyles.ghostButtonText}>Back</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({});
