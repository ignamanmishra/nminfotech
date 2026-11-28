export type UserRole =
  | 'super_admin'
  | 'director'
  | 'marketing_head'
  | 'marketing_manager'
  | 'marketing_executive'
  | 'social_media_manager'
  | 'camp_coordinator'
  | 'business_manager'
  | 'viewer';

export interface Business {
  id: string;
  name: string;
  code: string;
  description: string;
  color: string;
  badgeBg: string;
  badgeText: string;
  isActive: boolean;
}

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  assignedBusinesses: string[]; // Business IDs or ['all']
  avatarUrl?: string;
}

export interface MetricCardData {
  title: string;
  value: string | number;
  change?: string;
  isPositive?: boolean;
  subtext?: string;
  isDemo?: boolean;
}

export type ActivityStatus =
  | 'active'
  | 'scheduled'
  | 'draft'
  | 'pending_approval'
  | 'completed'
  | 'overdue'
  | 'failed';
