import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { Business } from '@/types';
import { INITIAL_BUSINESSES } from '@/constants/businesses';
import { useAuth } from '@/hooks/useAuth';

interface BusinessContextType {
  businesses: Business[];
  allSystemBusinesses: Business[];
  selectedBusinessId: string; // 'all' or specific business id
  selectedBusiness: Business | null;
  setSelectedBusinessId: (id: string) => void;
  isAllBusinesses: boolean;
  canViewAllBusinesses: boolean;
}

const BusinessContext = createContext<BusinessContextType | undefined>(undefined);

const STORAGE_KEY = 'sbh_selected_business_id';

export const BusinessProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();

  // Filter accessible businesses based on the current user's profile
  const accessibleBusinesses = useMemo(() => {
    if (!user) return INITIAL_BUSINESSES;
    if (user.assignedBusinessIds.includes('all')) return INITIAL_BUSINESSES;
    return INITIAL_BUSINESSES.filter((b) => user.assignedBusinessIds.includes(b.id));
  }, [user]);

  const canViewAllBusinesses = Boolean(user?.assignedBusinessIds.includes('all'));

  const [selectedBusinessId, setSelectedBusinessIdState] = useState<string>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved || 'all';
  });

  const setSelectedBusinessId = (id: string) => {
    setSelectedBusinessIdState(id);
    localStorage.setItem(STORAGE_KEY, id);
  };

  // Enforce access bounds: if user cannot view all, force their first assigned business
  useEffect(() => {
    if (!canViewAllBusinesses && selectedBusinessId === 'all') {
      if (accessibleBusinesses.length > 0) {
        setSelectedBusinessId(accessibleBusinesses[0].id);
      }
    } else if (
      selectedBusinessId !== 'all' &&
      !accessibleBusinesses.some((b) => b.id === selectedBusinessId)
    ) {
      if (canViewAllBusinesses) {
        setSelectedBusinessId('all');
      } else if (accessibleBusinesses.length > 0) {
        setSelectedBusinessId(accessibleBusinesses[0].id);
      }
    }
  }, [user, canViewAllBusinesses, accessibleBusinesses, selectedBusinessId]);

  const selectedBusiness =
    selectedBusinessId === 'all'
      ? null
      : accessibleBusinesses.find((b) => b.id === selectedBusinessId) || null;

  const isAllBusinesses = selectedBusinessId === 'all';

  return (
    <BusinessContext.Provider
      value={{
        businesses: accessibleBusinesses,
        allSystemBusinesses: INITIAL_BUSINESSES,
        selectedBusinessId,
        selectedBusiness,
        setSelectedBusinessId,
        isAllBusinesses,
        canViewAllBusinesses,
      }}
    >
      {children}
    </BusinessContext.Provider>
  );
};

export const useBusiness = (): BusinessContextType => {
  const context = useContext(BusinessContext);
  if (!context) {
    throw new Error('useBusiness must be used within a BusinessProvider');
  }
  return context;
};
