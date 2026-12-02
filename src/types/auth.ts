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

export type PermissionKey =
  | 'dashboard.view'
  | 'businesses.view'
  | 'businesses.manage'
  | 'users.manage'
  | 'campaigns.view'
  | 'campaigns.create'
  | 'campaigns.manage'
  | 'social.view'
  | 'social.create'
  | 'social.edit'
  | 'social.publish'
  | 'social.approve'
  | 'inbox.view'
  | 'inbox.reply'
  | 'inbox.assign'
  | 'reviews.view'
  | 'reviews.reply'
  | 'reviews.approve'
  | 'ads.view'
  | 'ads.manage'
  | 'ads.budget.manage'
  | 'whatsapp.view'
  | 'whatsapp.create'
  | 'whatsapp.send'
  | 'camps.view'
  | 'camps.manage'
  | 'hoardings.view'
  | 'hoardings.manage'
  | 'newspaper.view'
  | 'newspaper.manage'
  | 'tasks.view'
  | 'tasks.create'
  | 'tasks.assign'
  | 'tasks.complete'
  | 'tasks.escalate'
  | 'approvals.view'
  | 'approvals.decide'
  | 'analytics.view'
  | 'reports.view'
  | 'reports.export'
  | 'ai.query'
  | 'automation.manage'
  | 'settings.manage'
  | 'audit.view';

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  title: string;
  role: UserRole;
  assignedBusinessIds: string[]; // ['all'] for global access or array of business IDs
  customPermissions?: PermissionKey[];
  avatarUrl?: string;
  phone?: string;
  organizationId?: string;
  isSuperAdmin?: boolean;
  isCompanyAdmin?: boolean;
}

export const ROLE_PERMISSIONS: Record<UserRole, PermissionKey[]> = {
  super_admin: [
    'dashboard.view',
    'businesses.view',
    'businesses.manage',
    'users.manage',
    'campaigns.view',
    'campaigns.create',
    'campaigns.manage',
    'social.view',
    'social.create',
    'social.edit',
    'social.publish',
    'social.approve',
    'inbox.view',
    'inbox.reply',
    'inbox.assign',
    'reviews.view',
    'reviews.reply',
    'reviews.approve',
    'ads.view',
    'ads.manage',
    'ads.budget.manage',
    'whatsapp.view',
    'whatsapp.create',
    'whatsapp.send',
    'camps.view',
    'camps.manage',
    'hoardings.view',
    'hoardings.manage',
    'newspaper.view',
    'newspaper.manage',
    'tasks.view',
    'tasks.create',
    'tasks.assign',
    'tasks.complete',
    'tasks.escalate',
    'approvals.view',
    'approvals.decide',
    'analytics.view',
    'reports.view',
    'reports.export',
    'ai.query',
    'automation.manage',
    'settings.manage',
    'audit.view',
  ],
  director: [
    'dashboard.view',
    'businesses.view',
    'campaigns.view',
    'campaigns.manage',
    'social.view',
    'social.approve',
    'inbox.view',
    'reviews.view',
    'reviews.approve',
    'ads.view',
    'ads.budget.manage',
    'whatsapp.view',
    'camps.view',
    'hoardings.view',
    'newspaper.view',
    'tasks.view',
    'tasks.create',
    'tasks.assign',
    'tasks.escalate',
    'approvals.view',
    'approvals.decide',
    'analytics.view',
    'reports.view',
    'reports.export',
    'ai.query',
    'audit.view',
  ],
  marketing_head: [
    'dashboard.view',
    'businesses.view',
    'campaigns.view',
    'campaigns.create',
    'campaigns.manage',
    'social.view',
    'social.create',
    'social.edit',
    'social.publish',
    'social.approve',
    'inbox.view',
    'inbox.reply',
    'inbox.assign',
    'reviews.view',
    'reviews.reply',
    'reviews.approve',
    'ads.view',
    'ads.manage',
    'whatsapp.view',
    'whatsapp.create',
    'whatsapp.send',
    'camps.view',
    'camps.manage',
    'hoardings.view',
    'hoardings.manage',
    'newspaper.view',
    'newspaper.manage',
    'tasks.view',
    'tasks.create',
    'tasks.assign',
    'tasks.complete',
    'tasks.escalate',
    'approvals.view',
    'approvals.decide',
    'analytics.view',
    'reports.view',
    'reports.export',
    'ai.query',
  ],
  marketing_manager: [
    'dashboard.view',
    'businesses.view',
    'campaigns.view',
    'campaigns.create',
    'social.view',
    'social.create',
    'social.edit',
    'inbox.view',
    'inbox.reply',
    'reviews.view',
    'reviews.reply',
    'ads.view',
    'whatsapp.view',
    'camps.view',
    'hoardings.view',
    'newspaper.view',
    'tasks.view',
    'tasks.create',
    'tasks.complete',
    'approvals.view',
    'analytics.view',
    'reports.view',
    'ai.query',
  ],
  marketing_executive: [
    'dashboard.view',
    'campaigns.view',
    'social.view',
    'social.create',
    'inbox.view',
    'inbox.reply',
    'tasks.view',
    'tasks.complete',
    'reports.view',
  ],
  social_media_manager: [
    'dashboard.view',
    'social.view',
    'social.create',
    'social.edit',
    'social.publish',
    'inbox.view',
    'inbox.reply',
    'reviews.view',
    'reviews.reply',
    'tasks.view',
    'tasks.complete',
    'analytics.view',
    'ai.query',
  ],
  camp_coordinator: [
    'dashboard.view',
    'camps.view',
    'camps.manage',
    'tasks.view',
    'tasks.complete',
    'reports.view',
  ],
  business_manager: [
    'dashboard.view',
    'businesses.view',
    'campaigns.view',
    'social.view',
    'inbox.view',
    'reviews.view',
    'reviews.reply',
    'tasks.view',
    'tasks.create',
    'tasks.complete',
    'analytics.view',
    'reports.view',
    'approvals.view',
  ],
  viewer: [
    'dashboard.view',
    'campaigns.view',
    'social.view',
    'reviews.view',
    'analytics.view',
    'reports.view',
  ],
};
