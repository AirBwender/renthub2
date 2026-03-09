import React, { createContext, useContext, useCallback, useState, useEffect } from 'react';
import { FirestoreService } from '../services/FirestoreService';
import { useCurrentUser } from './AuthContext';

interface ManagerLandlordContextValue {
  landlordIds: string[];
  selectedLandlordId: string | null;
  setSelectedLandlordId: (id: string | null) => void;
  refresh: () => Promise<void>;
}

const ManagerLandlordContext = createContext<ManagerLandlordContextValue | undefined>(undefined);

export const ManagerLandlordProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useCurrentUser();
  const [landlordIds, setLandlordIds] = useState<string[]>([]);
  const [selectedLandlordId, setSelectedLandlordId] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (user?.role !== 'manager' || !user?.id) {
      setLandlordIds([]);
      setSelectedLandlordId(null);
      return;
    }
    try {
      let ids = await FirestoreService.getLandlordIdsForManager(user.id);
      if (ids.length === 0 && user.email) {
        const invitations = await FirestoreService.getInvitationLinksByManagerEmail(user.email);
        for (const link of invitations) {
          if (!link.managerId) {
            await FirestoreService.setManagerIdOnLink(link.id, user.id);
          }
        }
        ids = await FirestoreService.getLandlordIdsForManager(user.id);
      }
      setLandlordIds(ids);
      setSelectedLandlordId((prev) =>
        ids.length === 0 ? null : (prev && ids.includes(prev) ? prev : ids[0])
      );
    } catch {
      setLandlordIds([]);
      setSelectedLandlordId(null);
    }
  }, [user?.id, user?.role, user?.email]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return (
    <ManagerLandlordContext.Provider
      value={{ landlordIds, selectedLandlordId, setSelectedLandlordId, refresh }}
    >
      {children}
    </ManagerLandlordContext.Provider>
  );
};

export const useManagerLandlord = (): ManagerLandlordContextValue => {
  const ctx = useContext(ManagerLandlordContext);
  if (!ctx) return {
    landlordIds: [],
    selectedLandlordId: null,
    setSelectedLandlordId: () => {},
    refresh: async () => {},
  };
  return ctx;
};
