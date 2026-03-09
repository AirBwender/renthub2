import * as FileSystem from 'expo-file-system';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from './firebaseConfig';

const MAX_AGREEMENT_BYTES = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];

function base64ToBlob(base64: string, mimeType: string): Blob {
  const byteChars = atob(base64);
  const byteNumbers = new Array(byteChars.length);
  for (let i = 0; i < byteChars.length; i++) {
    byteNumbers[i] = byteChars.charCodeAt(i);
  }
  const byteArray = new Uint8Array(byteNumbers);
  return new Blob([byteArray], { type: mimeType });
}

export const StorageService = {
  async uploadAgreement(
    landlordId: string,
    tenantId: string,
    uri: string,
    mimeType: string,
    fileName: string
  ): Promise<string> {
    if (!ALLOWED_TYPES.includes(mimeType)) {
      throw new Error('Invalid file type. Use PDF, JPG, or PNG.');
    }

    const fileInfo = await FileSystem.getInfoAsync(uri);
    if (fileInfo.exists && 'size' in fileInfo && typeof fileInfo.size === 'number' && fileInfo.size > MAX_AGREEMENT_BYTES) {
      throw new Error('File too large. Maximum size is 5MB.');
    }

    const base64 = await FileSystem.readAsStringAsync(uri, {
      encoding: 'base64',
    });
    const blob = base64ToBlob(base64, mimeType);

    const ext = fileName.split('.').pop() || (mimeType.includes('pdf') ? 'pdf' : 'jpg');
    const path = `landlords/${landlordId}/agreements/${tenantId}.${ext}`;
    const storageRef = ref(storage, path);
    await uploadBytes(storageRef, blob, { contentType: mimeType });
    return getDownloadURL(storageRef);
  },

  async uploadReceipt(
    landlordId: string,
    paymentId: string,
    uri: string,
    mimeType: string
  ): Promise<string> {
    const fileInfo = await FileSystem.getInfoAsync(uri);
    if (fileInfo.exists && 'size' in fileInfo && typeof fileInfo.size === 'number' && fileInfo.size > MAX_AGREEMENT_BYTES) {
      throw new Error('Image too large. Maximum 5MB.');
    }
    const base64 = await FileSystem.readAsStringAsync(uri, {
      encoding: 'base64',
    });
    const blob = base64ToBlob(base64, mimeType);
    const path = `landlords/${landlordId}/receipts/${paymentId}.jpg`;
    const storageRef = ref(storage, path);
    await uploadBytes(storageRef, blob, { contentType: mimeType });
    return getDownloadURL(storageRef);
  },
};
