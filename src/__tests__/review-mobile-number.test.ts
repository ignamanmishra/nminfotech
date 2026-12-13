import { describe, it, expect } from 'vitest';
import { findMobile } from '../../supabase/functions/_shared/phone';

describe('mobile number in a review', () => {
  it('finds numbers however they are written', () => {
    expect(findMobile('call me 9876543210')).toBe('9876543210');
    expect(findMobile('mera number +91 98765-43210 hai')).toBe('9876543210');
    expect(findMobile('09876543210.')).toBe('9876543210');
    expect(findMobile('98 765 43210')).toBe('9876543210');
  });

  it('ignores other numbers', () => {
    expect(findMobile('waited 4 hours, paid 25000 on 12-12-2026')).toBeNull();
    expect(findMobile('bill no 1234567890')).toBeNull();
    expect(findMobile('id 98765432109876')).toBeNull();
    expect(findMobile(null)).toBeNull();
  });
});
