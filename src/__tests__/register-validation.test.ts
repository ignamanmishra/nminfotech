import { describe, it, expect } from 'vitest';
import { emptyForm, firstInvalidStep, monthlyPrice, passwordScore, planCodeFromParam, validateStep } from '@/modules/auth/register/validation';

const complete = {
  ...emptyForm(),
  companyName: 'Sunrise Clinic',
  industry: 'Healthcare & Clinics',
  ownerName: 'Test Owner',
  email: 'owner@example.com',
  password: 'Longer-Pass9',
  confirmPassword: 'Longer-Pass9',
  accepted: true,
};

describe('registration form rules', () => {
  it('accepts a complete form and points to the first unfinished step', () => {
    expect(firstInvalidStep(complete)).toBe(-1);
    expect(firstInvalidStep({ ...complete, password: '', confirmPassword: '' })).toBe(1);
    expect(firstInvalidStep({ ...complete, accepted: false })).toBe(3);
  });

  it('rejects bad email, short or mismatched password and odd phone numbers', () => {
    const errors = validateStep(1, { ...complete, email: 'nope', password: 'short', confirmPassword: 'other', phone: '12' });
    expect(Object.keys(errors).sort()).toEqual(['confirmPassword', 'email', 'password', 'phone']);
  });

  it('scores passwords and reads plan links', () => {
    expect(passwordScore('abc')).toBe(0);
    expect(passwordScore('abcdefgh')).toBe(1);
    expect(passwordScore('Longer-Pass9')).toBe(4);
    expect(planCodeFromParam('plan-starter')).toBe('STARTER');
    expect(planCodeFromParam('unknown')).toBe('PROFESSIONAL');
    expect(monthlyPrice('STARTER', 'YEARLY')).toBe(500);
  });
});
