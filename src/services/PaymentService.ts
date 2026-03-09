import { FirestoreService } from './FirestoreService';
import type { Payment } from '../types/models';
import type { User } from '../types/models';

const GRACE_DAYS = 3;

export const PaymentService = {
  async getPaymentsForUser(user: User, managerLandlordIds: string[]): Promise<{ payment: Payment; landlordId: string }[]> {
    if (user.role === 'tenant' && user.landlordId && user.tenantId) {
      const list = await FirestoreService.getPaymentsForTenant(user.landlordId, user.tenantId);
      return list.map((payment) => ({ payment, landlordId: user.landlordId! }));
    }
    if (user.role === 'landlord') {
      const list = await FirestoreService.getPaymentsForLandlord(user.id);
      return list.map((payment) => ({ payment, landlordId: user.id }));
    }
    if (user.role === 'manager' && managerLandlordIds.length > 0) {
      const all: { payment: Payment; landlordId: string }[] = [];
      for (const lid of managerLandlordIds) {
        const list = await FirestoreService.getPaymentsForLandlord(lid);
        list.forEach((payment) => all.push({ payment, landlordId: lid }));
      }
      return all;
    }
    return [];
  },

  async markOverdueForLandlord(landlordId: string): Promise<void> {
    const payments = await FirestoreService.getPaymentsForLandlord(landlordId);
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    for (const p of payments) {
      if (p.status !== 'pending') continue;
      const due = p.dueDate ? new Date(p.dueDate) : null;
      if (!due) continue;
      due.setHours(0, 0, 0, 0);
      const grace = new Date(due);
      grace.setDate(grace.getDate() + GRACE_DAYS);
      if (now > grace) {
        await FirestoreService.updatePayment(landlordId, p.id, { status: 'overdue' });
      }
    }
  },
};
