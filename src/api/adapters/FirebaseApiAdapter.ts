import type { IRentHubApi } from '../IRentHubApi';
import { AuthService } from '../../services/AuthService';
import { FirestoreService } from '../../services/FirestoreService';
import { StorageService } from '../../services/StorageService';
import type {
  LandlordManagerLink,
  Message,
  Payment,
  Property,
  Tenant,
  User,
  UserRole,
} from '../../types/models';

export function createFirebaseApiAdapter(): IRentHubApi {
  return {
    sendOTP: (phone) => AuthService.sendOTP(phone),
    verifyOTP: (phone, otp) => AuthService.verifyOTP(phone, otp),
    signInWithPhone: (phone, role) => AuthService.signInWithPhone(phone, role),
    finalizeOnboarding: (phone, fullName, email, role) =>
      AuthService.finalizeOnboarding(phone, fullName, email, role),
    getCurrentUser: () => AuthService.getCurrentUser(),
    getToken: () => AuthService.getToken(),
    signOut: () => AuthService.signOut(),

    getUser: (id) => FirestoreService.getUser(id),
    upsertUser: (user) => FirestoreService.upsertUser(user),

    createProperty: (p) => FirestoreService.createProperty(p),
    getPropertiesForLandlord: (lid) => FirestoreService.getPropertiesForLandlord(lid),
    getPropertiesForManagersLandlords: (lids) =>
      FirestoreService.getPropertiesForManagersLandlords(lids),
    updateProperty: (lid, pid, u) => FirestoreService.updateProperty(lid, pid, u),

    addManagerLink: (link) => FirestoreService.addManagerLink(link),
    getManagerLinksForLandlord: (lid) => FirestoreService.getManagerLinksForLandlord(lid),
    getLandlordIdsForManager: (mid) => FirestoreService.getLandlordIdsForManager(mid),
    getInvitationLinksByManagerEmail: (email) =>
      FirestoreService.getInvitationLinksByManagerEmail(email),
    setManagerIdOnLink: (linkId, mid) => FirestoreService.setManagerIdOnLink(linkId, mid),

    createTenant: (lid, t) => FirestoreService.createTenant(lid, t),
    getTenantsForProperty: (lid, pid) => FirestoreService.getTenantsForProperty(lid, pid),
    getTenantsForLandlord: (lid) => FirestoreService.getTenantsForLandlord(lid),
    updateTenant: (lid, tid, u) => FirestoreService.updateTenant(lid, tid, u),
    getTenantById: (lid, tid) => FirestoreService.getTenantById(lid, tid),

    createPayment: (lid, p) => FirestoreService.createPayment(lid, p),
    getPaymentsForTenant: (lid, tid) => FirestoreService.getPaymentsForTenant(lid, tid),
    getPaymentsForLandlord: (lid) => FirestoreService.getPaymentsForLandlord(lid),
    getPaymentById: (lid, pid) => FirestoreService.getPaymentById(lid, pid),
    updatePayment: (lid, pid, u) => FirestoreService.updatePayment(lid, pid, u),

    sendMessage: (lid, m) => FirestoreService.sendMessage(lid, m),
    getMessagesByThread: (lid, tid) => FirestoreService.getMessagesByThread(lid, tid),
    getAllMessagesForLandlord: (lid) => FirestoreService.getAllMessagesForLandlord(lid),
    subscribeToThread: (lid, tid, cb) =>
      FirestoreService.subscribeToThread(lid, tid, cb),

    uploadAgreement: (lid, tid, uri, mime, name) =>
      StorageService.uploadAgreement(lid, tid, uri, mime, name),
    uploadReceipt: (lid, pid, uri, mime) =>
      StorageService.uploadReceipt(lid, pid, uri, mime),
  };
}
