import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db } from './firebaseConfig';
import type { LandlordManagerLink, Message, Payment, Property, Tenant, User } from '../types/models';

const landlordCollectionName = (landlordId: string, suffix: string) =>
  `landlord_${landlordId}_${suffix}`;

function parsePaymentDoc(data: any): Payment {
  return {
    ...data,
    dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
    datePaid: data.datePaid ? new Date(data.datePaid) : undefined,
  } as Payment;
}

export const FirestoreService = {
  // Users
  async getUser(userId: string): Promise<User | null> {
    const userRef = doc(db, 'users', userId);
    const snap = await getDoc(userRef);
    if (!snap.exists()) return null;
    return snap.data() as User;
  },

  async upsertUser(user: User): Promise<void> {
    const userRef = doc(db, 'users', user.id);
    await setDoc(userRef, user, { merge: true });
  },

  // Properties
  async createProperty(property: Property): Promise<void> {
    const col = collection(db, landlordCollectionName(property.landlordId, 'properties'));
    const ref = doc(col, property.id);
    await setDoc(ref, {
      ...property,
      dueDate: property.dueDate.toISOString(),
    });
  },

  async getPropertiesForLandlord(landlordId: string): Promise<Property[]> {
    const col = collection(db, landlordCollectionName(landlordId, 'properties'));
    const snapshot = await getDocs(col);
    return snapshot.docs.map((d) => {
      const data = d.data() as any;
      return {
        ...data,
        dueDate: new Date(data.dueDate),
      } as Property;
    });
  },

  async getPropertiesForManagersLandlords(landlordIds: string[]): Promise<Property[]> {
    if (landlordIds.length === 0) return [];
    const all: Property[] = [];
    for (const lid of landlordIds) {
      const list = await this.getPropertiesForLandlord(lid);
      all.push(...list);
    }
    return all;
  },

  async updateProperty(landlordId: string, propertyId: string, updates: Partial<Property>): Promise<void> {
    const ref = doc(db, landlordCollectionName(landlordId, 'properties'), propertyId);
    const payload: any = { ...updates };
    if (payload.dueDate instanceof Date) payload.dueDate = payload.dueDate.toISOString();
    await updateDoc(ref, payload);
  },

  // Landlord–Manager links
  async addManagerLink(link: LandlordManagerLink): Promise<void> {
    const ref = doc(db, 'landlord_manager_links', link.id);
    await setDoc(ref, link);
  },

  async getManagerLinksForLandlord(landlordId: string): Promise<LandlordManagerLink[]> {
    const col = collection(db, 'landlord_manager_links');
    const q = query(col, where('landlordId', '==', landlordId));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => d.data() as LandlordManagerLink);
  },

  async getLandlordIdsForManager(managerId: string): Promise<string[]> {
    const col = collection(db, 'landlord_manager_links');
    const q = query(col, where('managerId', '==', managerId));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => (d.data() as LandlordManagerLink).landlordId);
  },

  async getInvitationLinksByManagerEmail(managerEmail: string): Promise<LandlordManagerLink[]> {
    const col = collection(db, 'landlord_manager_links');
    const q = query(col, where('managerEmail', '==', managerEmail.toLowerCase().trim()));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => ({ ...d.data(), id: d.id } as LandlordManagerLink));
  },

  async setManagerIdOnLink(linkId: string, managerId: string): Promise<void> {
    const ref = doc(db, 'landlord_manager_links', linkId);
    await updateDoc(ref, { managerId });
  },

  // Tenants
  async createTenant(landlordId: string, tenant: Tenant): Promise<void> {
    const col = collection(db, landlordCollectionName(landlordId, 'tenants'));
    const ref = doc(col, tenant.id);
    await setDoc(ref, tenant);
  },

  async getTenantsForProperty(landlordId: string, propertyId: string): Promise<Tenant[]> {
    const col = collection(db, landlordCollectionName(landlordId, 'tenants'));
    const q = query(col, where('propertyId', '==', propertyId));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => d.data() as Tenant);
  },

  async getTenantsForLandlord(landlordId: string): Promise<Tenant[]> {
    const col = collection(db, landlordCollectionName(landlordId, 'tenants'));
    const snapshot = await getDocs(col);
    return snapshot.docs.map((d) => d.data() as Tenant);
  },

  async updateTenant(landlordId: string, tenantId: string, updates: Partial<Tenant>): Promise<void> {
    const ref = doc(db, landlordCollectionName(landlordId, 'tenants'), tenantId);
    await updateDoc(ref, updates);
  },

  async getTenantById(landlordId: string, tenantId: string): Promise<Tenant | null> {
    const ref = doc(db, landlordCollectionName(landlordId, 'tenants'), tenantId);
    const snap = await getDoc(ref);
    return snap.exists() ? (snap.data() as Tenant) : null;
  },

  // Payments
  async createPayment(landlordId: string, payment: Payment): Promise<void> {
    const col = collection(db, landlordCollectionName(landlordId, 'payments'));
    const ref = doc(col, payment.id);
    await setDoc(ref, {
      ...payment,
      dueDate: payment.dueDate ? payment.dueDate.toISOString() : null,
      datePaid: payment.datePaid ? payment.datePaid.toISOString() : null,
    });
  },

  async getPaymentsForTenant(landlordId: string, tenantId: string): Promise<Payment[]> {
    const col = collection(db, landlordCollectionName(landlordId, 'payments'));
    const q = query(col, where('tenantId', '==', tenantId));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => parsePaymentDoc(d.data()));
  },

  async getPaymentsForLandlord(landlordId: string): Promise<Payment[]> {
    const col = collection(db, landlordCollectionName(landlordId, 'payments'));
    const snapshot = await getDocs(col);
    return snapshot.docs.map((d) => parsePaymentDoc(d.data()));
  },

  async getPaymentById(landlordId: string, paymentId: string): Promise<Payment | null> {
    const ref = doc(db, landlordCollectionName(landlordId, 'payments'), paymentId);
    const snap = await getDoc(ref);
    return snap.exists() ? parsePaymentDoc(snap.data()!) : null;
  },

  async updatePayment(landlordId: string, paymentId: string, updates: Partial<Payment>): Promise<void> {
    const ref = doc(db, landlordCollectionName(landlordId, 'payments'), paymentId);
    const payload: any = { ...updates };
    if (payload.dueDate instanceof Date) payload.dueDate = payload.dueDate.toISOString();
    if (payload.datePaid instanceof Date) payload.datePaid = payload.datePaid.toISOString();
    await updateDoc(ref, payload);
  },

  // Messages
  async sendMessage(landlordId: string, message: Message): Promise<void> {
    const col = collection(db, landlordCollectionName(landlordId, 'messages'));
    const ref = doc(col, message.id);
    await setDoc(ref, {
      ...message,
      timestamp: message.timestamp.toISOString(),
    });
  },

  async getMessagesByThread(landlordId: string, threadId: string): Promise<Message[]> {
    const col = collection(db, landlordCollectionName(landlordId, 'messages'));
    const q = query(col, where('threadId', '==', threadId));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => {
      const data = d.data() as any;
      return {
        ...data,
        timestamp: new Date(data.timestamp),
      } as Message;
    });
  },

  async getAllMessagesForLandlord(landlordId: string): Promise<Message[]> {
    const col = collection(db, landlordCollectionName(landlordId, 'messages'));
    const snapshot = await getDocs(col);
    return snapshot.docs.map((d) => {
      const data = d.data() as any;
      return { ...data, timestamp: new Date(data.timestamp) } as Message;
    });
  },

  subscribeToThread(
    landlordId: string,
    threadId: string,
    onMessages: (messages: Message[]) => void
  ): () => void {
    const col = collection(db, landlordCollectionName(landlordId, 'messages'));
    const q = query(col, where('threadId', '==', threadId));
    return onSnapshot(q, (snapshot) => {
      const messages = snapshot.docs.map((d) => {
        const data = d.data() as any;
        return { ...data, timestamp: new Date(data.timestamp) } as Message;
      });
      messages.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
      onMessages(messages);
    });
  },
};

