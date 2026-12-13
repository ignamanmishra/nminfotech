import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { Business } from '@/types';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/services/supabase/client';

interface BusinessContextType {
  businesses: Business[];
  allSystemBusinesses: Business[];
  selectedBusinessId: string; // a unit id; 'all' only while the company has no units
  selectedBusiness: Business | null;
  setSelectedBusinessId: (id: string) => void;
  isAllBusinesses: boolean;
  canViewAllBusinesses: boolean;
  addWorkspace: (data: { name: string; description?: string; color?: string }) => void;
  deleteWorkspace: (id: string) => void;
}

const BusinessContext = createContext<BusinessContextType | undefined>(undefined);

const STORAGE_KEY = 'nm_selected_business_id';

export const BusinessProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();

  // Company-scoped workspaces state
  const [orgWorkspaces, setOrgWorkspaces] = useState<Business[]>([]);
  const [deskVersion, setDeskVersion] = useState(0);

  useEffect(() => {
    const onDeskChanged = () => setDeskVersion((v) => v + 1);
    window.addEventListener('nm-desk-org-changed', onDeskChanged);
    window.addEventListener('storage', onDeskChanged);
    return () => {
      window.removeEventListener('nm-desk-org-changed', onDeskChanged);
      window.removeEventListener('storage', onDeskChanged);
    };
  }, []);

  // Load and isolate workspaces strictly by effective organization (Supabase first, then local fallback; never auto-create fake NM Infotech unit)
  useEffect(() => {
    if (!user) {
      setOrgWorkspaces([]);
      return;
    }

    let cancelled = false;
    const activeDeskOrg = localStorage.getItem('nm_active_desk_org_id');
    const isSuper = Boolean(user.isSuperAdmin || user.role === 'super_admin');
    const effectiveOrgId =
      isSuper && activeDeskOrg && activeDeskOrg !== 'all'
        ? activeDeskOrg
        : user.organizationId || 'master-nm-infotech';

    const storageKey = `nm_workspaces_${effectiveOrgId}`;
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(effectiveOrgId);

    const loadWorkspaces = async () => {
      if (isUuid) {
        try {
          const { data, error } = await supabase
            .from('workspaces')
            .select('id,name,slug,is_default')
            .eq('organization_id', effectiveOrgId)
            .order('created_at', { ascending: true });
          if (!cancelled && !error && Array.isArray(data) && data.length > 0) {
            const mapped: Business[] = data.map((w: any) => ({
              id: w.id,
              name: w.name,
              code: (w.name || 'UNIT').slice(0, 3).toUpperCase(),
              description: w.is_default ? 'Primary Business Unit' : 'Business Unit',
              color: '#10B981',
              badgeBg: 'bg-emerald-500/10 border-emerald-500/20',
              badgeText: 'text-emerald-400',
              isActive: true,
            }));
            setOrgWorkspaces(mapped);
            localStorage.setItem(storageKey, JSON.stringify(mapped));
            return;
          }
        } catch {
          // fall back to local cache
        }
      }

      try {
        const saved = localStorage.getItem(storageKey);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (!cancelled && Array.isArray(parsed)) {
            setOrgWorkspaces(parsed);
            return;
          }
        }
      } catch {
        // ignore
      }

      if (!cancelled) {
        setOrgWorkspaces([]);
      }
    };

    loadWorkspaces();
    return () => {
      cancelled = true;
    };
  }, [user, deskVersion]);

  // Filter accessible businesses based on the current user's role and assigned unit IDs
  const accessibleBusinesses = useMemo(() => {
    if (!user) return orgWorkspaces;
    if (user.assignedBusinessIds.includes('all')) return orgWorkspaces;
    return orgWorkspaces.filter((b) => user.assignedBusinessIds.includes(b.id));
  }, [user, orgWorkspaces]);

  const activeDeskOrg = typeof window !== 'undefined' ? localStorage.getItem('nm_active_desk_org_id') : null;
  const isSuperUser = Boolean(user?.isSuperAdmin || user?.role === 'super_admin');
  const effectiveOrgId =
    isSuperUser && activeDeskOrg && activeDeskOrg !== 'all'
      ? activeDeskOrg
      : user?.organizationId || 'master-nm-infotech';

  const canViewAllBusinesses = Boolean(user?.assignedBusinessIds.includes('all'));

  // 'all' only ever means "this company has no units yet".
  const [selectedBusinessId, setSelectedBusinessIdState] = useState<string>('all');

  const setSelectedBusinessId = (id: string) => {
    setSelectedBusinessIdState(id);
    localStorage.setItem(`${STORAGE_KEY}_${effectiveOrgId}`, id);
  };

  // Always keep one specific unit selected; restore this company's saved choice first.
  useEffect(() => {
    if (accessibleBusinesses.length === 0) return;
    const has = (id: string | null) => Boolean(id) && accessibleBusinesses.some((b) => b.id === id);
    const saved = localStorage.getItem(`${STORAGE_KEY}_${effectiveOrgId}`);
    const next = has(saved) ? (saved as string) : has(selectedBusinessId) ? selectedBusinessId : accessibleBusinesses[0].id;
    if (next !== selectedBusinessId) setSelectedBusinessIdState(next);
    if (next !== saved) localStorage.setItem(`${STORAGE_KEY}_${effectiveOrgId}`, next);
  }, [effectiveOrgId, accessibleBusinesses, selectedBusinessId]);

  const addWorkspace = (data: { name: string; description?: string; color?: string }) => {
    if (!user) return;
    const activeDeskOrg = localStorage.getItem('nm_active_desk_org_id');
    const isSuper = Boolean(user.isSuperAdmin || user.role === 'super_admin');
    const orgId = (isSuper && activeDeskOrg && activeDeskOrg !== 'all') ? activeDeskOrg : (user.organizationId || 'master-nm-infotech');
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(orgId);
    const wsId =
      isUuid && typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `ws-${Date.now()}`;
    const newWs: Business = {
      id: wsId,
      name: data.name,
      code: data.name.slice(0, 3).toUpperCase(),
      description: data.description || 'Business Unit',
      color: data.color || '#3B82F6',
      badgeBg: 'bg-blue-500/10 border-blue-500/20',
      badgeText: 'text-blue-400',
      isActive: true,
    };
    const updated = [...orgWorkspaces, newWs];
    setOrgWorkspaces(updated);
    localStorage.setItem(`nm_workspaces_${orgId}`, JSON.stringify(updated));
    if (isUuid) {
      supabase
        .from('workspaces')
        .insert({
          id: wsId,
          organization_id: orgId,
          name: data.name,
          slug: `${data.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}-${Date.now().toString(36).slice(-4)}`,
          is_default: orgWorkspaces.length === 0,
        })
        .then(() => {});
    }
  };

  const deleteWorkspace = (id: string) => {
    if (!user) return;
    const activeDeskOrg = localStorage.getItem('nm_active_desk_org_id');
    const isSuper = Boolean(user.isSuperAdmin || user.role === 'super_admin');
    const orgId = (isSuper && activeDeskOrg && activeDeskOrg !== 'all') ? activeDeskOrg : (user.organizationId || 'master-nm-infotech');
    const updated = orgWorkspaces.filter((b) => b.id !== id);
    setOrgWorkspaces(updated);
    localStorage.setItem(`nm_workspaces_${orgId}`, JSON.stringify(updated));
    if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
      supabase.from('workspaces').delete().eq('id', id).then(() => {});
    }
  };

  const selectedBusiness =
    selectedBusinessId === 'all'
      ? null
      : accessibleBusinesses.find((b) => b.id === selectedBusinessId) || null;

  const isAllBusinesses = selectedBusinessId === 'all';

  return (
    <BusinessContext.Provider
      value={{
        businesses: accessibleBusinesses,
        allSystemBusinesses: orgWorkspaces,
        selectedBusinessId,
        selectedBusiness,
        setSelectedBusinessId,
        isAllBusinesses,
        canViewAllBusinesses,
        addWorkspace,
        deleteWorkspace,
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
