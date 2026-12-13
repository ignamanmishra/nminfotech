import { PRICE_SUMMARY } from '@/modules/public/content/site';

export type BillingCycle = 'MONTHLY' | 'YEARLY';

export interface RegisterForm {
  companyName: string;
  industry: string;
  unitName: string;
  city: string;
  ownerName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  planCode: string;
  billingCycle: BillingCycle;
  accepted: boolean;
}

export type RegisterErrors = Partial<Record<keyof RegisterForm, string>>;

export const STEP_TITLES = ['Company', 'Owner', 'Plan', 'Confirm'] as const;

export const emptyForm = (planCode = 'PROFESSIONAL', billingCycle: BillingCycle = 'MONTHLY'): RegisterForm => ({
  companyName: '',
  industry: '',
  unitName: '',
  city: '',
  ownerName: '',
  email: '',
  phone: '',
  password: '',
  confirmPassword: '',
  planCode,
  billingCycle,
  accepted: false,
});

const EMAIL = /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[a-z]{2,}$/i;

/** 0 = too short, 1–4 = weak to strong. */
export function passwordScore(password: string): number {
  if (password.length < 8) return 0;
  const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((r) => r.test(password)).length;
  return Math.max(1, Math.min(4, kinds + (password.length >= 12 ? 1 : 0) - 1));
}

export function validateStep(step: number, form: RegisterForm): RegisterErrors {
  const errors: RegisterErrors = {};
  if (step === 0) {
    if (form.companyName.trim().length < 2) errors.companyName = 'Enter your company name.';
    if (!form.industry) errors.industry = 'Choose the closest business type.';
  }
  if (step === 1) {
    if (form.ownerName.trim().length < 2) errors.ownerName = 'Enter your full name.';
    if (!EMAIL.test(form.email.trim())) errors.email = 'Enter a valid email address.';
    const digits = form.phone.replace(/\D/g, '');
    if (form.phone.trim() && (digits.length < 8 || digits.length > 15)) errors.phone = 'Check the phone number.';
    if (form.password.length < 8) errors.password = 'Use at least 8 characters.';
    if (form.confirmPassword !== form.password || !form.confirmPassword) errors.confirmPassword = 'Passwords do not match.';
  }
  if (step === 2 && !PRICE_SUMMARY.some((p) => p.code === form.planCode)) errors.planCode = 'Choose a plan.';
  if (step === 3 && !form.accepted) errors.accepted = 'Please accept the terms to continue.';
  return errors;
}

/** The first step that still has a mistake, or -1 when everything is complete. */
export const firstInvalidStep = (form: RegisterForm) =>
  STEP_TITLES.findIndex((_, step) => Object.keys(validateStep(step, form)).length > 0);

export const planFor = (code: string) => PRICE_SUMMARY.find((p) => p.code === code) ?? PRICE_SUMMARY[1];

export const monthlyPrice = (code: string, cycle: BillingCycle) => {
  const plan = planFor(code);
  return cycle === 'YEARLY' ? Math.round(plan.yearly / 12) : plan.monthly;
};

export const yearlySaving = (code: string) => {
  const plan = planFor(code);
  return plan.monthly * 12 - plan.yearly;
};

/** Accepts the plan id or code used in links such as /register?plan=plan-pro. */
export function planCodeFromParam(value: string | null): string {
  const byId: Record<string, string> = { 'plan-starter': 'STARTER', 'plan-pro': 'PROFESSIONAL', 'plan-business': 'BUSINESS' };
  const code = value ? byId[value] ?? value.toUpperCase() : '';
  return PRICE_SUMMARY.some((p) => p.code === code) ? code : 'PROFESSIONAL';
}

const DRAFT_KEY = 'riavra_register_draft';

/** Keeps typed details across a refresh, for this browser tab only. Passwords are never stored. */
export function saveDraft(form: RegisterForm): void {
  try {
    const { password: _p, confirmPassword: _c, accepted: _a, ...safe } = form;
    sessionStorage.setItem(DRAFT_KEY, JSON.stringify(safe));
  } catch {
    // storage can be unavailable in private mode
  }
}

export function loadDraft(): Partial<RegisterForm> {
  try {
    return JSON.parse(sessionStorage.getItem(DRAFT_KEY) || '{}') as Partial<RegisterForm>;
  } catch {
    return {};
  }
}

export function clearDraft(): void {
  try {
    sessionStorage.removeItem(DRAFT_KEY);
  } catch {
    // ignore
  }
}
