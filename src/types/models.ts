export type UserRole = 'landlord' | 'manager' | 'tenant';

export interface User {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  role: UserRole;
}

export interface Property {
  id: string;
  landlordId: string;
  managerId?: string;
  address: string;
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
  datePaid?: Date;
  transactionId?: string;
  status: PaymentStatus;
  confirmedBy?: string;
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

