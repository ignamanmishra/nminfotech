import React, { createContext, useContext, useState, useEffect } from 'react';
import { Business } from '@/types';
import { INITIAL_BUSINESSES } from '@/constants/businesses';

interface BusinessContextType {
  businesses: Business[];
  selectedBusinessId: string; // 'all' or specific business id
  selectedBusiness: Business | null;
  setSelectedBusinessId: (id: string) => void;
  isAllBusinesses: boolean;
}

const BusinessContext = createContext<BusinessContextType | undefined>(undefined);

const STORAGE_KEY = 'sbh_selected_business_id';

export const BusinessProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [businesses] = useState<Business[]>(INITIAL_BUSINESSES);
  const [selectedBusinessId, setSelectedBusinessIdState] = useState<string>(() => {
    return localStorage.getItem(STORAGE_KEY) || 'all';
  });

  const setSelectedBusinessId = (id: string) => {
    setSelectedBusinessIdState(id);
    localStorage.setItem(STORAGE_KEY, id);
  };

  const selectedBusiness =
    selectedBusinessId === 'all'
      ? null
      : businesses.find((b) => b.id === selectedBusinessId) || null;

  const isAllBusinesses = selectedBusinessId === 'all';

  useEffect(() => {
    if (selectedBusinessId !== 'all' && !businesses.some((b) => b.id === selectedBusinessId)) {
      setSelectedBusinessId('all');
    }
  }, [selectedBusinessId, businesses]);

  return (
    <BusinessContext.Provider
      value={{
        businesses,
        selectedBusinessId,
        selectedBusiness,
        setSelectedBusinessId,
        isAllBusinesses,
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
