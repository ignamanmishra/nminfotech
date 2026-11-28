import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile, PermissionKey, ROLE_PERMISSIONS } from '@/types/auth';
import { DEMO_PROFILES } from '@/constants/profiles';

interface AuthContextType {
  user: UserProfile | null;
  isAuthenticated: boolean;
  login: (email: string, pass?: string) => Promise<boolean>;
  logout: () => void;
  switchUser: (profile: UserProfile) => void;
  hasPermission: (permission: PermissionKey) => boolean;
  hasBusinessAccess: (businessId: string) => boolean;
  availableProfiles: UserProfile[];
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AUTH_STORAGE_KEY = 'sbh_auth_user_id';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(() => {
    const savedId = localStorage.getItem(AUTH_STORAGE_KEY);
    const found = DEMO_PROFILES.find((p) => p.id === savedId);
    return found || DEMO_PROFILES[0]; // Default to Director
  });

  const isAuthenticated = Boolean(user);

  useEffect(() => {
    if (user) {
      localStorage.setItem(AUTH_STORAGE_KEY, user.id);
    } else {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    }
  }, [user]);

  const login = async (email: string): Promise<boolean> => {
    const matched = DEMO_PROFILES.find(
      (p) => p.email.toLowerCase() === email.trim().toLowerCase()
    );
    if (matched) {
      setUser(matched);
      return true;
    }
    // Allow custom login defaulting to viewer/executive
    const customUser: UserProfile = {
      id: `user-${Date.now()}`,
      email,
      fullName: email.split('@')[0].toUpperCase(),
      title: 'Marketing Specialist',
      role: 'marketing_executive',
      assignedBusinessIds: ['all'],
    };
    setUser(customUser);
    return true;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(AUTH_STORAGE_KEY);
  };

  const switchUser = (profile: UserProfile) => {
    setUser(profile);
  };

  const hasPermission = (permission: PermissionKey): boolean => {
    if (!user) return false;
    const permissions = ROLE_PERMISSIONS[user.role] || [];
    return permissions.includes(permission);
  };

  const hasBusinessAccess = (businessId: string): boolean => {
    if (!user) return false;
    if (user.assignedBusinessIds.includes('all')) return true;
    return user.assignedBusinessIds.includes(businessId);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        login,
        logout,
        switchUser,
        hasPermission,
        hasBusinessAccess,
        availableProfiles: DEMO_PROFILES,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
