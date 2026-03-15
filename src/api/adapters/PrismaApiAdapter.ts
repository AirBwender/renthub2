/**
 * Prisma + PostgreSQL REST API adapter.
 * Implement your backend (e.g. Express + Prisma) with the endpoints described in PRISMA_API.md,
 * then set BACKEND to 'prisma' and EXPO_PUBLIC_API_URL to your API base in config/backend.ts.
 */
import type { IRentHubApi } from '../IRentHubApi';
import { API_BASE_URL } from '../../config/backend';
import type {
  LandlordManagerLink,
  Message,
  Payment,
  Property,
  Tenant,
  User,
  UserRole,
} from '../../types/models';

function serializeDate(obj: any): any {
  if (!obj) return obj;
  const out: any = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v instanceof Date) (out as any)[k] = (v as Date).toISOString();
    else if (v && typeof v === 'object' && !Array.isArray(v)) (out as any)[k] = serializeDate(v);
    else (out as any)[k] = v;
  }
  return out;
}

function parseDates<T>(obj: any, dateKeys: string[]): T {
  if (!obj) return obj as T;
  const out = { ...obj };
  for (const k of dateKeys) {
    if (out[k]) out[k] = new Date(out[k]);
  }
  return out as T;
}

type RequestOptions = {
  method?: string;
  headers?: Record<string, string>;
  body?: any;
};

async function request<T>(path: string, options?: RequestOptions): Promise<T> {
  const { body, method = 'GET', headers = {} } = options || {};
  const url = `${API_BASE_URL.replace(/\/$/, '')}/${path.replace(/^\//, '')}`;
  const res = await fetch(url, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
    body: body !== undefined ? JSON.stringify(serializeDate(body)) : undefined,
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as any;
    throw new Error(err?.message || res.statusText || `HTTP ${res.status}`);
  }
  const data = await res.json().catch(() => null);
  return data as T;
}

const PAYMENT_DATE_KEYS = ['dueDate', 'datePaid'];
const MESSAGE_DATE_KEYS = ['timestamp'];

export function createPrismaApiAdapter(): IRentHubApi {
  return {
    async sendOTP(phone) {
      await request('auth/otp/send', { method: 'POST', body: { phone } });
    },
    async verifyOTP(phone, otp) {
      const r = await request<{ valid: boolean }>('auth/otp/verify', {
        method: 'POST',
        body: { phone, otp },
      });
      return r.valid;
    },
    async signInWithPhone(phone, role) {
      const user = await request<User>('auth/sign-in', {
        method: 'POST',
        body: { phone, role },
      });
      return user;
    },
    async finalizeOnboarding(phone, fullName, email, role) {
      const user = await request<User>('auth/onboarding', {
        method: 'POST',
        body: { phone, fullName, email, role },
      });
      return user;
    },
    async getCurrentUser() {
      return request<User | null>('auth/me');
    },
    async getToken() {
      const r = await request<{ token: string | null }>('auth/token');
      return r.token;
    },
    async signOut() {
      await request('auth/sign-out', { method: 'POST' });
    },

    async getUser(userId) {
      return request<User | null>(`users/${userId}`);
    },
    async upsertUser(user) {
      await request(`users/${user.id}`, {
        method: 'PUT',
        body: user,
      });
    },

    async createProperty(property) {
      await request(`landlords/${property.landlordId}/properties`, {
        method: 'POST',
        body: property,
      });
    },
    async getPropertiesForLandlord(landlordId) {
      const list = await request<any[]>(`landlords/${landlordId}/properties`);
      return list.map((p) => parseDates(p, ['dueDate']) as Property);
    },
    async getPropertiesForManagersLandlords(landlordIds) {
      const all: Property[] = [];
      for (const lid of landlordIds) {
        const list = await request<any[]>(`landlords/${lid}/properties`);
        list.forEach((p) => all.push(parseDates(p, ['dueDate']) as Property));
      }
      return all;
    },
    async updateProperty(landlordId, propertyId, updates) {
      await request(`landlords/${landlordId}/properties/${propertyId}`, {
        method: 'PATCH',
        body: updates,
      });
    },

    async addManagerLink(link) {
      await request('landlord-manager-links', { method: 'POST', body: link });
    },
    async getManagerLinksForLandlord(landlordId) {
      return request<LandlordManagerLink[]>(
        `landlord-manager-links?landlordId=${encodeURIComponent(landlordId)}`
      );
    },
    async getLandlordIdsForManager(managerId) {
      const links = await request<LandlordManagerLink[]>(
        `landlord-manager-links?managerId=${encodeURIComponent(managerId)}`
      );
      return links.map((l) => l.landlordId);
    },
    async getInvitationLinksByManagerEmail(managerEmail) {
      return request<LandlordManagerLink[]>(
        `landlord-manager-links?managerEmail=${encodeURIComponent(managerEmail)}`
      );
    },
    async setManagerIdOnLink(linkId, managerId) {
      await request(`landlord-manager-links/${linkId}`, {
        method: 'PATCH',
        body: { managerId },
      });
    },

    async createTenant(landlordId, tenant) {
      await request(`landlords/${landlordId}/tenants`, {
        method: 'POST',
        body: tenant,
      });
    },
    async getTenantsForProperty(landlordId, propertyId) {
      return request<Tenant[]>(
        `landlords/${landlordId}/properties/${propertyId}/tenants`
      );
    },
    async getTenantsForLandlord(landlordId) {
      return request<Tenant[]>(`landlords/${landlordId}/tenants`);
    },
    async updateTenant(landlordId, tenantId, updates) {
      await request(`landlords/${landlordId}/tenants/${tenantId}`, {
        method: 'PATCH',
        body: updates,
      });
    },
    async getTenantById(landlordId, tenantId) {
      return request<Tenant | null>(
        `landlords/${landlordId}/tenants/${tenantId}`
      );
    },

    async createPayment(landlordId, payment) {
      await request(`landlords/${landlordId}/payments`, {
        method: 'POST',
        body: payment,
      });
    },
    async getPaymentsForTenant(landlordId, tenantId) {
      const list = await request<any[]>(
        `landlords/${landlordId}/payments?tenantId=${encodeURIComponent(tenantId)}`
      );
      return list.map((p) => parseDates(p, PAYMENT_DATE_KEYS) as Payment);
    },
    async getPaymentsForLandlord(landlordId) {
      const list = await request<any[]>(`landlords/${landlordId}/payments`);
      return list.map((p) => parseDates(p, PAYMENT_DATE_KEYS) as Payment);
    },
    async getPaymentById(landlordId, paymentId) {
      const p = await request<any | null>(
        `landlords/${landlordId}/payments/${paymentId}`
      );
      return p ? (parseDates(p, PAYMENT_DATE_KEYS) as Payment) : null;
    },
    async updatePayment(landlordId, paymentId, updates) {
      await request(`landlords/${landlordId}/payments/${paymentId}`, {
        method: 'PATCH',
        body: updates,
      });
    },

    async sendMessage(landlordId, message) {
      await request(`landlords/${landlordId}/messages`, {
        method: 'POST',
        body: message,
      });
    },
    async getMessagesByThread(landlordId, threadId) {
      const list = await request<any[]>(
        `landlords/${landlordId}/messages?threadId=${encodeURIComponent(threadId)}`
      );
      return list.map((m) => parseDates(m, MESSAGE_DATE_KEYS) as Message);
    },
    async getAllMessagesForLandlord(landlordId) {
      const list = await request<any[]>(`landlords/${landlordId}/messages`);
      return list.map((m) => parseDates(m, MESSAGE_DATE_KEYS) as Message);
    },
    subscribeToThread(_landlordId, _threadId, _onMessages) {
      // REST has no built-in real-time; use WebSocket or polling in your backend
      return () => {};
    },

    async uploadAgreement(landlordId, tenantId, uri, mimeType, fileName) {
      const form = new FormData();
      form.append('file', {
        uri,
        type: mimeType,
        name: fileName,
      } as any);
      const res = await fetch(
        `${API_BASE_URL}/landlords/${landlordId}/agreements/${tenantId}`,
        { method: 'POST', body: form }
      );
      if (!res.ok) throw new Error(await res.text());
      const r = await res.json();
      return r.url as string;
    },
    async uploadReceipt(landlordId, paymentId, uri, mimeType) {
      const form = new FormData();
      form.append('file', { uri, type: mimeType, name: 'receipt.jpg' } as any);
      const res = await fetch(
        `${API_BASE_URL}/landlords/${landlordId}/receipts/${paymentId}`,
        { method: 'POST', body: form }
      );
      if (!res.ok) throw new Error(await res.text());
      const r = await res.json();
      return r.url as string;
    },
  };
}
