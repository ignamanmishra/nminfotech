export type SubscriptionBillingCycle = 'MONTHLY' | 'YEARLY';
export type SubscriptionStatus = 'TRIALING' | 'ACTIVE' | 'PAST_DUE' | 'CANCELLED' | 'EXPIRED';

export interface Plan {
  id: string;
  name: string;
  code: 'STARTER' | 'PROFESSIONAL' | 'BUSINESS' | 'ENTERPRISE';
  description: string;
  priceMonthly: number;
  priceAnnual: number;
  currency: string;
  isActive: boolean;
  isPopular?: boolean;
  badgeLabel?: string;
  features: string[];
  entitlements: PlanEntitlement;
}

export interface PlanEntitlement {
  maxUsers: number;
  maxSocialAccounts: number;
  maxPostsPerMonth: number;
  maxWorkflows: number;
  maxAiCredits: number;
  featuresEnabled: string[];
}

export interface Subscription {
  id: string;
  organizationId: string;
  planId: string;
  plan?: Plan;
  billingCycle: SubscriptionBillingCycle;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  status: SubscriptionStatus;
  gracePeriodUntil?: string;
  cancelAtPeriodEnd: boolean;
}

export interface InvoiceItem {
  name: string;
  sku: string;
  qty: number;
  rate: number;
  discount: number;
  amount: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  organizationId: string;
  subscriptionId?: string;
  billingName: string;
  billingEmail: string;
  billingPhone?: string;
  billingAddress: string;
  placeOfSupply: string;
  items: InvoiceItem[];
  subtotal: number;
  discount: number;
  taxAmount: number;
  grandTotal: number;
  status: 'PAID' | 'PENDING' | 'CANCELLED';
  createdAt: string;
  pdfUrl?: string;
}

export type ConnectedAccountStatus =
  | 'CONNECTED'
  | 'DISCONNECTED'
  | 'EXPIRED'
  | 'RECONNECT REQUIRED'
  | 'PERMISSION ERROR'
  | 'SYNC FAILED'
  | 'PENDING AUTHORIZATION';

export interface ConnectedAccount {
  id: string;
  organizationId: string;
  businessId?: string;
  platform: 'facebook' | 'instagram' | 'youtube' | 'linkedin' | 'google_business' | 'meta_ads';
  accountName: string;
  externalId: string;
  profilePictureUrl?: string;
  accountType: 'PAGE' | 'PROFILE' | 'CHANNEL' | 'AD_ACCOUNT' | 'LOCATION';
  status: ConnectedAccountStatus;
  permissionStatus: string;
  connectedBy?: string;
  connectedAt: string;
  lastSyncAt: string;
  details?: Record<string, unknown>;
}

export interface GmbLocation {
  id: string;
  externalLocationId: string;
  locationName: string;
  address: string;
  phone: string;
  websiteUrl?: string;
  category: string;
  isVerified: boolean;
  isLinked: boolean;
  settings: GmbSettings;
}

export interface GmbSettings {
  autoReplyPositive: boolean;
  autoReplyNegative: boolean;
  /** Publish replies to new reviews without a click. Off unless the company switches it on. */
  autoPublishPositive?: boolean;
  autoPublishNegative?: boolean;
  tone: 'Friendly' | 'Professional' | 'Formal';
  length: 'Short' | 'Medium' | 'Long';
  keywords: string[];
  products: string[];
  services: string[];
  serviceAreas: string[];
  reviewOptionsCount: number;
}

export interface GmbReview {
  id: string;
  locationId: string;
  locationName: string;
  externalReviewId: string;
  reviewerName: string;
  reviewerPhotoUrl?: string;
  starRating: number;
  comment: string;
  reviewDate: string;
  replyStatus: 'UNREPLIED' | 'AI_DRAFTED' | 'PUBLISHED' | 'ESCALATED';
  replyText?: string;
  repliedAt?: string;
  sentiment: 'POSITIVE' | 'NEUTRAL' | 'NEGATIVE';
}

export interface WorkflowNodeData {
  appId: string;
  appName: string;
  eventType: string;
  eventDescription: string;
  config: Record<string, unknown>;
}

export interface WorkflowNode {
  id: string;
  type: 'trigger' | 'condition' | 'action';
  label: string;
  position: { x: number; y: number };
  data: WorkflowNodeData;
}

export interface WorkflowEdge {
  id: string;
  source: string;
  target: string;
  label?: string;
}

export interface Workflow {
  id: string;
  organizationId: string;
  businessId?: string;
  name: string;
  description?: string;
  triggerType: string;
  isActive: boolean;
  version: number;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  lastExecutedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface WorkflowExecution {
  id: string;
  workflowId: string;
  workflowName: string;
  organizationId: string;
  triggerEvent: string;
  status: 'RUNNING' | 'SUCCESS' | 'FAILED';
  startedAt: string;
  completedAt?: string;
  durationMs?: number;
  errorDetails?: string;
  steps: Array<{
    nodeId: string;
    nodeLabel: string;
    status: 'SUCCESS' | 'FAILED' | 'SKIPPED';
    output: unknown;
  }>;
}

export interface SocialPostTarget {
  id: string;
  postId: string;
  accountId: string;
  platform: 'facebook' | 'instagram' | 'youtube' | 'linkedin';
  externalPostId?: string;
  permalinkUrl?: string;
  status: 'QUEUED' | 'PUBLISHING' | 'PUBLISHED' | 'FAILED';
  errorMessage?: string;
  publishedAt?: string;
}

export interface SocialPost {
  id: string;
  organizationId: string;
  businessId?: string;
  content: string;
  mediaUrls: string[];
  postType: 'FEED' | 'REEL' | 'STORY' | 'SHORT' | 'CAROUSEL';
  scheduledAt?: string;
  publishedAt?: string;
  status: 'DRAFT' | 'PENDING_APPROVAL' | 'SCHEDULED' | 'QUEUED' | 'PUBLISHING' | 'PUBLISHED' | 'PARTIALLY_PUBLISHED' | 'FAILED' | 'CANCELLED';
  targets: SocialPostTarget[];
  createdAt: string;
  updatedAt: string;
}
