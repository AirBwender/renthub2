/**
 * Unit tests for payment status logic.
 * Run with: npx jest (when Jest is configured for the project).
 */

import { PaymentService } from '../PaymentService';

describe('PaymentService', () => {
  describe('getPaymentsForUser', () => {
    it('returns empty array when user has no landlordId (tenant)', async () => {
      const user = {
        id: 't1',
        fullName: 'Tenant',
        phone: '+1',
        email: 't@t.com',
        role: 'tenant' as const,
      };
      const result = await PaymentService.getPaymentsForUser(user, []);
      expect(result).toEqual([]);
    });

    it('returns empty array when user is manager with no landlord ids', async () => {
      const user = {
        id: 'm1',
        fullName: 'Manager',
        phone: '+1',
        email: 'm@m.com',
        role: 'manager' as const,
      };
      const result = await PaymentService.getPaymentsForUser(user, []);
      expect(result).toEqual([]);
    });
  });
});
