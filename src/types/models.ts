export type UserRole = 'landlord' | 'manager' | 'tenant';

export interface User {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  role: UserRole;
  /** Set when role is tenant: links to Tenant id for "My Rental" */
  tenantId?: string;
  /** Set when role is tenant: links to Property id */
  propertyId?: string;
  /** Set when role is tenant: landlord who owns the property (for data access) */
  landlordId?: string;
}

export interface LandlordManagerLink {
  id: string;
  landlordId: string;
  managerId?: string;
  managerEmail: string;
}

export interface Property {
  id: string;
  landlordId: string;
  managerId?: string;
  address: string;
  /** Optional image URL (remote) or local URI (placeholder/dev) */
  imageUrl?: string;
  rentAmount: number;
  dueDate: Date;
}

export interface Tenant {
  id: string;
  propertyId: string;
  fullName: string;
  phone: string;
  agreementUrl?: string;
}

export type PaymentStatus = 'pending' | 'paid' | 'overdue';

export interface Payment {
  id: string;
  tenantId: string;
  month: string;
  amount: number;
  dueDate?: Date;
  datePaid?: Date;
  transactionId?: string;
  status: PaymentStatus;
  confirmedBy?: string;
  /** Receipt image URL when tenant uploads for manual confirmation */
  receiptUrl?: string;
}

export interface Message {
  id: string;
  fromId: string;
  toId: string;
  content: string;
  imageUrl?: string;
  timestamp: Date;
  threadId: string;
}

