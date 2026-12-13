import { supabase } from '@/services/supabase/client';
import { Plan, Subscription, Invoice } from '@/types/saas';

export const DEFAULT_SAAS_PLANS: Plan[] = [
  {
    id: 'plan-starter',
    name: 'Starter Pro',
    code: 'STARTER',
    description: 'Essential GMB automation, social scheduling and review growth for single locations.',
    priceMonthly: 599,
    priceAnnual: 6000,
    currency: 'INR',
    isActive: true,
    isPopular: false,
    badgeLabel: undefined,
    features: [
      '1 GMB Profile Connection',
      'Unlimited Daily Rank Scans',
      'Full Competitor Analysis',
      'AI Review Generator & QR Standee',
      'Automatic Positive Review Response',
      'AI Post & Image Generation (60 Posts/mo)',
      'Single User Access',
      'Standard Support',
    ],
    entitlements: {
      maxUsers: 2,
      maxSocialAccounts: 3,
      maxPostsPerMonth: 60,
      maxWorkflows: 3,
      maxAiCredits: 10000,
      featuresEnabled: ['gmb_automation', 'social_publishing', 'ai_review_generator'],
    },
  },
  {
    id: 'plan-pro',
    name: 'Basic Business',
    code: 'PROFESSIONAL',
    description: 'Advanced reputation management, multi-platform publishing, Meta Ads and analytics.',
    priceMonthly: 999,
    priceAnnual: 10000,
    currency: 'INR',
    isActive: true,
    isPopular: true,
    badgeLabel: 'POPULAR CHOICE',
    features: [
      '3 GMB Profile Connections',
      '10 Social & Ad Accounts (Meta, IG, YT)',
      'Unlimited Review Gating QR Portals',
      'AI Review Responder with Removal Shield',
      'Meta Ads & Spend Tracking Hub',
      '15 Visual Automation Workflows',
      '300 Scheduled Posts / Month',
      'Team Roles & Permissions (5 Seats)',
      'Priority Support',
    ],
    entitlements: {
      maxUsers: 5,
      maxSocialAccounts: 10,
      maxPostsPerMonth: 300,
      maxWorkflows: 15,
      maxAiCredits: 50000,
      featuresEnabled: ['gmb_automation', 'social_publishing', 'meta_ads', 'workflows', 'team_roles'],
    },
  },
  {
    id: 'plan-business',
    name: 'Enterprise Suite',
    code: 'BUSINESS',
    description: 'Complete Automation Cloud: Unlimited GMB locations, Make/Zapier visual workflows & API.',
    priceMonthly: 2999,
    priceAnnual: 29999,
    currency: 'INR',
    isActive: true,
    isPopular: false,
    badgeLabel: 'BEST VALUE',
    features: [
      'Unlimited GMB Profile Connections',
      'All Social & Video Platforms (FB, IG, YT, LinkedIn)',
      'Unlimited Visual Automation Workflows',
      'REST API Access & Webhook Integrations',
      'Custom Brand Voice & Google Gemini AI Studio',
      '1,000 Posts / Month',
      'Cross-Platform Unified Inbox & Realtime CRM',
      '15 Team Members & Dedicated Account Manager',
      'Enterprise SLA & 24/7 Phone Support',
    ],
    entitlements: {
      maxUsers: 15,
      maxSocialAccounts: 25,
      maxPostsPerMonth: 1000,
      maxWorkflows: 50,
      maxAiCredits: 200000,
      featuresEnabled: ['gmb_automation', 'social_publishing', 'meta_ads', 'workflows', 'api_webhooks', 'claude_ai'],
    },
  },
];

const STORAGE_KEY_SUB = 'sbh_active_saas_subscription';
const STORAGE_KEY_INVOICES = 'sbh_saas_invoices_list';

interface EntitlementRow {
  max_users?: number;
  max_social_accounts?: number;
  max_posts_per_month?: number;
  max_workflows?: number;
  max_ai_credits?: number;
  features_enabled?: string[];
}

/** Database columns are snake_case; the app reads camelCase. */
export function toEntitlements(row: EntitlementRow | null | undefined, fallback: Plan['entitlements']): Plan['entitlements'] {
  return {
    ...fallback,
    maxUsers: row?.max_users ?? fallback.maxUsers,
    maxSocialAccounts: row?.max_social_accounts ?? fallback.maxSocialAccounts,
    maxPostsPerMonth: row?.max_posts_per_month ?? fallback.maxPostsPerMonth,
    maxWorkflows: row?.max_workflows ?? fallback.maxWorkflows,
    maxAiCredits: row?.max_ai_credits ?? fallback.maxAiCredits,
  };
}

export async function fetchPlans(): Promise<Plan[]> {
  try {
    const { data, error } = await supabase.from('plans').select('*, plan_entitlements(*)');
    if (!error && data && data.length > 0) {
      return data.map((d) => ({
        id: d.id,
        name: d.name,
        code: d.code,
        description: d.description || '',
        priceMonthly: Number(d.price_monthly),
        priceAnnual: Number(d.price_annual),
        currency: d.currency,
        isActive: d.is_active,
        isPopular: d.is_popular,
        badgeLabel: d.badge_label,
        features: DEFAULT_SAAS_PLANS.find((p) => p.code === d.code)?.features || [],
        entitlements: toEntitlements(
          Array.isArray(d.plan_entitlements) ? d.plan_entitlements[0] : d.plan_entitlements,
          (DEFAULT_SAAS_PLANS.find((p) => p.code === d.code) || DEFAULT_SAAS_PLANS[0]).entitlements
        ),
      }));
    }
  } catch {
    // fallback
  }
  return DEFAULT_SAAS_PLANS;
}

export function getCurrentSubscription(): Subscription {
  try {
    const saved = localStorage.getItem(STORAGE_KEY_SUB);
    if (saved) return JSON.parse(saved);
  } catch {
    // ignore
  }

  // Default active subscription (Enterprise Suite for Master Admin)
  const defaultSub: Subscription = {
    id: 'sub-active-enterprise',
    organizationId: 'org-sbh-master',
    planId: 'plan-business',
    plan: DEFAULT_SAAS_PLANS[2],
    billingCycle: 'YEARLY',
    currentPeriodStart: '2026-01-01T00:00:00.000Z',
    currentPeriodEnd: '2027-01-01T00:00:00.000Z',
    status: 'ACTIVE',
    cancelAtPeriodEnd: false,
  };
  return defaultSub;
}

export function validateCoupon(code: string, subtotal: number): { isValid: boolean; discountAmount: number; message: string } {
  const clean = code.trim().toUpperCase();
  if (clean === 'WELCOME') {
    const discount = Math.round(subtotal * 0.05 * 100) / 100;
    return {
      isValid: true,
      discountAmount: discount,
      message: 'Coupon WELCOME applied successfully! 5% discount credited.',
    };
  }
  if (clean === 'GROWW50') {
    const discount = Math.round(subtotal * 0.10 * 100) / 100;
    return {
      isValid: true,
      discountAmount: discount,
      message: 'Coupon GROWW50 applied successfully! 10% special festive discount.',
    };
  }
  return {
    isValid: false,
    discountAmount: 0,
    message: 'Invalid coupon code. Try WELCOME for 5% off.',
  };
}

export async function processCheckoutPayment(params: {
  plan: Plan;
  billingCycle: 'MONTHLY' | 'YEARLY';
  billingName: string;
  billingEmail: string;
  billingPhone: string;
  billingAddress: string;
  couponCode?: string;
}): Promise<{ success: boolean; invoice: Invoice; message: string }> {
  const rate = params.billingCycle === 'YEARLY' ? params.plan.priceAnnual : params.plan.priceMonthly;
  const couponResult = params.couponCode ? validateCoupon(params.couponCode, rate) : { discountAmount: 0 };
  const subtotal = rate;
  const discount = couponResult.discountAmount;
  const grandTotal = Math.max(0, subtotal - discount);

  const invoiceNumber = `INV-${Date.now().toString().slice(-6)}`;
  const newInvoice: Invoice = {
    id: `inv-${Date.now()}`,
    invoiceNumber,
    organizationId: 'org-sbh-master',
    billingName: params.billingName,
    billingEmail: params.billingEmail,
    billingPhone: params.billingPhone,
    billingAddress: params.billingAddress || 'Noida, Uttar Pradesh, India - 201301',
    placeOfSupply: 'Other Territory (97)',
    items: [
      {
        name: `NM Infotech Automation Cloud — ${params.plan.name} (${params.billingCycle})`,
        sku: `${params.plan.code}_${params.billingCycle}`,
        qty: 1,
        rate: subtotal,
        discount: discount,
        amount: grandTotal,
      },
    ],
    subtotal,
    discount,
    taxAmount: 0, // SGST + CGST (0% exempt / inclusive)
    grandTotal,
    status: 'PAID',
    createdAt: new Date().toISOString(),
  };

  // Update persistent storage
  const updatedSub: Subscription = {
    id: `sub-${Date.now()}`,
    organizationId: 'org-sbh-master',
    planId: params.plan.id,
    plan: params.plan,
    billingCycle: params.billingCycle,
    currentPeriodStart: new Date().toISOString(),
    currentPeriodEnd: new Date(Date.now() + (params.billingCycle === 'YEARLY' ? 365 : 30) * 86400000).toISOString(),
    status: 'ACTIVE',
    cancelAtPeriodEnd: false,
  };

  try {
    localStorage.setItem(STORAGE_KEY_SUB, JSON.stringify(updatedSub));
    const savedInvoices = getInvoices();
    localStorage.setItem(STORAGE_KEY_INVOICES, JSON.stringify([newInvoice, ...savedInvoices]));
  } catch {
    // ignore
  }

  // Also push to Supabase if table is ready
  try {
    await supabase.from('invoices').insert({
      invoice_number: invoiceNumber,
      billing_name: params.billingName,
      billing_email: params.billingEmail,
      billing_phone: params.billingPhone,
      billing_address: params.billingAddress,
      items: newInvoice.items,
      subtotal,
      discount,
      tax_amount: 0,
      grand_total: grandTotal,
      status: 'PAID',
    });
  } catch {
    // ignore
  }

  return {
    success: true,
    invoice: newInvoice,
    message: `Payment of ₹${grandTotal.toLocaleString('en-IN')} confirmed! ${params.plan.name} is now active.`,
  };
}

export interface UsageSummary {
  aiCreditsUsed: number;
  postsPublished: number;
  workflowsActive: number;
  usersCount: number;
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function fetchOrganizationSubscription(organizationId?: string): Promise<Subscription | null> {
  if (!organizationId || !UUID_REGEX.test(organizationId)) {
    return null;
  }
  try {
    const { data, error } = await supabase
      .from('subscriptions')
      .select('*')
      .eq('organization_id', organizationId)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error || !data) return null;
    const matchedPlan =
      DEFAULT_SAAS_PLANS.find((p) => p.id === data.plan_id || p.code === data.plan_code) ||
      DEFAULT_SAAS_PLANS[1];

    return {
      id: data.id,
      organizationId: data.organization_id,
      planId: data.plan_id || matchedPlan.id,
      plan: matchedPlan,
      billingCycle: (data.billing_cycle as 'MONTHLY' | 'YEARLY') || 'MONTHLY',
      currentPeriodStart: data.current_period_start || data.created_at,
      currentPeriodEnd: data.current_period_end || data.created_at,
      status: data.status || 'ACTIVE',
      cancelAtPeriodEnd: Boolean(data.cancel_at_period_end),
    };
  } catch {
    return null;
  }
}

export async function fetchOrganizationInvoices(organizationId?: string): Promise<Invoice[]> {
  if (!organizationId || !UUID_REGEX.test(organizationId)) {
    return [];
  }
  try {
    const { data, error } = await supabase
      .from('invoices')
      .select('*')
      .eq('organization_id', organizationId)
      .order('created_at', { ascending: false });

    if (error || !Array.isArray(data)) return [];
    return data.map((row: any) => ({
      id: row.id,
      invoiceNumber: row.invoice_number,
      organizationId: row.organization_id,
      billingName: row.billing_name || '',
      billingEmail: row.billing_email || '',
      billingPhone: row.billing_phone || '',
      billingAddress: row.billing_address || '',
      placeOfSupply: row.place_of_supply || 'India',
      items: Array.isArray(row.items) ? row.items : [],
      subtotal: Number(row.subtotal) || 0,
      discount: Number(row.discount) || 0,
      taxAmount: Number(row.tax_amount) || 0,
      grandTotal: Number(row.grand_total) || 0,
      status: row.status || 'PAID',
      createdAt: row.created_at,
    }));
  } catch {
    return [];
  }
}

export async function fetchUsageSummary(organizationId?: string): Promise<UsageSummary> {
  if (!organizationId || !UUID_REGEX.test(organizationId)) {
    return { aiCreditsUsed: 0, postsPublished: 0, workflowsActive: 0, usersCount: 0 };
  }
  try {
    const { data } = await supabase
      .from('usage_ledger')
      .select('metric_key, quantity')
      .eq('organization_id', organizationId);

    const rows = Array.isArray(data) ? data : [];
    const sumKey = (k: string) =>
      rows.filter((r: any) => r.metric_key === k).reduce((s: number, r: any) => s + (Number(r.quantity) || 0), 0);

    return {
      aiCreditsUsed: sumKey('ai_credits'),
      postsPublished: sumKey('posts_published'),
      workflowsActive: sumKey('workflows_active'),
      usersCount: sumKey('users_count'),
    };
  } catch {
    return { aiCreditsUsed: 0, postsPublished: 0, workflowsActive: 0, usersCount: 0 };
  }
}

export async function createRazorpayOrder(params: {
  organizationId: string;
  planId: string;
  billingCycle: 'MONTHLY' | 'YEARLY';
  couponCode?: string;
  billingName: string;
  billingEmail: string;
  billingPhone: string;
  billingAddress: string;
  gstin?: string;
}): Promise<{
  success: boolean;
  orderId?: string;
  amountPaise?: number;
  currency?: string;
  keyId?: string;
  error?: string;
}> {
  try {
    const { data, error } = await supabase.functions.invoke('razorpay-create-order', {
      body: params,
    });
    if (error) {
      return {
        success: false,
        error: error.message || 'Razorpay order service is not configured yet. Please deploy razorpay-create-order.',
      };
    }
    if (!data?.orderId) {
      return {
        success: false,
        error: data?.error || 'Could not initialize Razorpay order.',
      };
    }
    return {
      success: true,
      orderId: data.orderId,
      amountPaise: data.amountPaise,
      currency: data.currency || 'INR',
      keyId: data.keyId,
    };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Failed to reach Razorpay Edge Function.',
    };
  }
}

export function getInvoices(): Invoice[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY_INVOICES);
    if (saved) return JSON.parse(saved);
  } catch {
    // ignore
  }
  return [];
}
