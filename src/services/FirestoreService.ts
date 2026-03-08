import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db } from './firebaseConfig';
import type { Message, Payment, Property, Tenant, User } from '../types/models';

const landlordCollectionName = (landlordId: string, suffix: string) =>
  `landlord_${landlordId}_${suffix}`;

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

  // Payments
  async createPayment(landlordId: string, payment: Payment): Promise<void> {
    const col = collection(db, landlordCollectionName(landlordId, 'payments'));
    const ref = doc(col, payment.id);
    await setDoc(ref, {
      ...payment,
      datePaid: payment.datePaid ? payment.datePaid.toISOString() : null,
    });
  },

  async getPaymentsForTenant(landlordId: string, tenantId: string): Promise<Payment[]> {
    const col = collection(db, landlordCollectionName(landlordId, 'payments'));
    const q = query(col, where('tenantId', '==', tenantId));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => {
      const data = d.data() as any;
      return {
        ...data,
        datePaid: data.datePaid ? new Date(data.datePaid) : undefined,
      } as Payment;
    });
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
};

