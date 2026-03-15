/**
 * Backend-agnostic API for RentHub.
 * Implement this interface to plug in Firebase, Prisma+PostgreSQL REST API, or any other backend.
 */
import type {
  LandlordManagerLink,
  Message,
  Payment,
  Property,
  Tenant,
  User,
  UserRole,
} from '../types/models';

export interface IRentHubApi {
  // Auth (OTP, session)
  sendOTP(phone: string): Promise<void>;
  verifyOTP(phone: string, otp: string): Promise<boolean>;
  signInWithPhone(phone: string, role: UserRole): Promise<User>;
  finalizeOnboarding(
    phone: string,
    fullName: string,
    email: string,
    role: UserRole
  ): Promise<User>;
  getCurrentUser(): Promise<User | null>;
  getToken(): Promise<string | null>;
  signOut(): Promise<void>;

  // Users
  getUser(userId: string): Promise<User | null>;
  upsertUser(user: User): Promise<void>;

  // Properties
  createProperty(property: Property): Promise<void>;
  getPropertiesForLandlord(landlordId: string): Promise<Property[]>;
  getPropertiesForManagersLandlords(landlordIds: string[]): Promise<Property[]>;
  updateProperty(
    landlordId: string,
    propertyId: string,
    updates: Partial<Property>
  ): Promise<void>;

  // Landlord–Manager links
  addManagerLink(link: LandlordManagerLink): Promise<void>;
  getManagerLinksForLandlord(landlordId: string): Promise<LandlordManagerLink[]>;
  getLandlordIdsForManager(managerId: string): Promise<string[]>;
  getInvitationLinksByManagerEmail(
    managerEmail: string
  ): Promise<LandlordManagerLink[]>;
  setManagerIdOnLink(linkId: string, managerId: string): Promise<void>;

  // Tenants
  createTenant(landlordId: string, tenant: Tenant): Promise<void>;
  getTenantsForProperty(
    landlordId: string,
    propertyId: string
  ): Promise<Tenant[]>;
  getTenantsForLandlord(landlordId: string): Promise<Tenant[]>;
  updateTenant(
    landlordId: string,
    tenantId: string,
    updates: Partial<Tenant>
  ): Promise<void>;
  getTenantById(
    landlordId: string,
    tenantId: string
  ): Promise<Tenant | null>;

  // Payments
  createPayment(landlordId: string, payment: Payment): Promise<void>;
  getPaymentsForTenant(
    landlordId: string,
    tenantId: string
  ): Promise<Payment[]>;
  getPaymentsForLandlord(landlordId: string): Promise<Payment[]>;
  getPaymentById(
    landlordId: string,
    paymentId: string
  ): Promise<Payment | null>;
  updatePayment(
    landlordId: string,
    paymentId: string,
    updates: Partial<Payment>
  ): Promise<void>;

  // Messages
  sendMessage(landlordId: string, message: Message): Promise<void>;
  getMessagesByThread(
    landlordId: string,
    threadId: string
  ): Promise<Message[]>;
  getAllMessagesForLandlord(landlordId: string): Promise<Message[]>;
  subscribeToThread(
    landlordId: string,
    threadId: string,
    onMessages: (messages: Message[]) => void
  ): () => void;

  // Storage (agreements, receipts)
  uploadAgreement(
    landlordId: string,
    tenantId: string,
    uri: string,
    mimeType: string,
    fileName: string
  ): Promise<string>;
  uploadReceipt(
    landlordId: string,
    paymentId: string,
    uri: string,
    mimeType: string
  ): Promise<string>;
}
