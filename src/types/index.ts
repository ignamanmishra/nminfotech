export * from './auth';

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
