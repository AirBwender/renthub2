import { useSyncExternalStore } from 'react';
import type { Property } from '../types/models';

type LandlordPropertiesState = {
  properties: Property[];
  loaded: boolean;
  pendingPropertyIds: Record<string, true>;
  lastError: string | null;
};

const stateByLandlordId = new Map<string, LandlordPropertiesState>();
const subsByLandlordId = new Map<string, Set<() => void>>();

function ensureState(landlordId: string): LandlordPropertiesState {
  const existing = stateByLandlordId.get(landlordId);
  if (existing) return existing;
  const init: LandlordPropertiesState = {
    properties: [],
    loaded: false,
    pendingPropertyIds: {},
    lastError: null,
  };
  stateByLandlordId.set(landlordId, init);
  return init;
}

function notify(landlordId: string) {
  const subs = subsByLandlordId.get(landlordId);
  if (!subs) return;
  subs.forEach((cb) => cb());
}

export const PropertiesStore = {
  getSnapshot(landlordId: string): LandlordPropertiesState {
    return ensureState(landlordId);
  },

  subscribe(landlordId: string, cb: () => void): () => void {
    const set = subsByLandlordId.get(landlordId) || new Set<() => void>();
    set.add(cb);
    subsByLandlordId.set(landlordId, set);
    return () => {
      const s = subsByLandlordId.get(landlordId);
      if (!s) return;
      s.delete(cb);
      if (s.size === 0) subsByLandlordId.delete(landlordId);
    };
  },

  setLoaded(landlordId: string, loaded: boolean) {
    const st = ensureState(landlordId);
    st.loaded = loaded;
    notify(landlordId);
  },

  setProperties(landlordId: string, properties: Property[]) {
    const st = ensureState(landlordId);
    st.properties = properties;
    st.loaded = true;
    notify(landlordId);
  },

  addOptimistic(landlordId: string, property: Property) {
    const st = ensureState(landlordId);
    st.properties = [property, ...st.properties.filter((p) => p.id !== property.id)];
    // If user just added a property, consider the list loaded (avoid blocking spinners)
    st.loaded = true;
    st.pendingPropertyIds = { ...st.pendingPropertyIds, [property.id]: true };
    notify(landlordId);
  },

  markSynced(landlordId: string, propertyId: string) {
    const st = ensureState(landlordId);
    if (!st.pendingPropertyIds[propertyId]) return;
    const { [propertyId]: _, ...rest } = st.pendingPropertyIds;
    st.pendingPropertyIds = rest;
    notify(landlordId);
  },

  remove(landlordId: string, propertyId: string) {
    const st = ensureState(landlordId);
    st.properties = st.properties.filter((p) => p.id !== propertyId);
    if (st.pendingPropertyIds[propertyId]) {
      const { [propertyId]: _, ...rest } = st.pendingPropertyIds;
      st.pendingPropertyIds = rest;
    }
    notify(landlordId);
  },

  setError(landlordId: string, message: string) {
    const st = ensureState(landlordId);
    st.lastError = message;
    notify(landlordId);
  },

  clearError(landlordId: string) {
    const st = ensureState(landlordId);
    if (!st.lastError) return;
    st.lastError = null;
    notify(landlordId);
  },
};

export function useLandlordPropertiesStore(landlordId: string | null) {
  return useSyncExternalStore(
    (cb) => (landlordId ? PropertiesStore.subscribe(landlordId, cb) : () => {}),
    () => (landlordId ? PropertiesStore.getSnapshot(landlordId) : {
      properties: [],
      loaded: false,
      pendingPropertyIds: {},
      lastError: null,
    })
  );
}

