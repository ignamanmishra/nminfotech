import React, { useState } from 'react';
import { CreditCard, Tag, ShieldCheck, CheckCircle2, AlertCircle } from 'lucide-react';
import { PageContainer } from '@/layouts/PageContainer';
import { useAuth } from '@/contexts/AuthContext';
import {
  DEFAULT_SAAS_PLANS,
  validateCoupon,
  createRazorpayOrder,
} from '@/services/saas/plansService';

export const CheckoutPage: React.FC = () => {
  const { user } = useAuth();
  const [selectedPlanId, setSelectedPlanId] = useState('plan-pro');
  const [billingCycle, setBillingCycle] = useState<'MONTHLY' | 'YEARLY'>('MONTHLY');
  const [couponCode, setCouponCode] = useState('');
  const [couponFeedback, setCouponFeedback] = useState<{ valid: boolean; discount: number; msg: string } | null>(null);

  const [billingName, setBillingName] = useState(user?.fullName || '');
  const [billingEmail, setBillingEmail] = useState(user?.email || '');
  const [billingPhone, setBillingPhone] = useState('');
  const [billingAddress, setBillingAddress] = useState('');
  const [gstin, setGstin] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [orderNotice, setOrderNotice] = useState('');

  const plan = DEFAULT_SAAS_PLANS.find((p) => p.id === selectedPlanId) || DEFAULT_SAAS_PLANS[1];
  const baseAmount = billingCycle === 'YEARLY' ? plan.priceAnnual : plan.priceMonthly;
  const discount = couponFeedback?.valid ? couponFeedback.discount : 0;
  const taxable = Math.max(0, baseAmount - discount);
  const gstAmount = Math.round(taxable * 0.18 * 100) / 100;
  const grandTotal = Math.round((taxable + gstAmount) * 100) / 100;

  const handleApplyCoupon = () => {
    const res = validateCoupon(couponCode, baseAmount);
    setCouponFeedback({ valid: res.isValid, discount: res.discountAmount, msg: res.message });
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setOrderNotice('');

    if (!user?.organizationId) {
      setErrorMsg('Organization context is required before initiating Razorpay checkout.');
      return;
    }

    setSubmitting(true);
    const res = await createRazorpayOrder({
      organizationId: user.organizationId,
      planId: plan.id,
      billingCycle,
      couponCode: couponFeedback?.valid ? couponCode : undefined,
      billingName,
      billingEmail,
      billingPhone,
      billingAddress,
      gstin: gstin.trim() || undefined,
    });
    setSubmitting(false);

    if (!res.success || !res.orderId) {
      setErrorMsg(res.error || 'Could not initialize Razorpay order.');
      return;
    }

    setOrderNotice(`Razorpay Order ${res.orderId} initialized for ₹${grandTotal.toLocaleString('en-IN')}.`);
  };

  return (
    <PageContainer
      title="Razorpay Subscription Checkout"
      subtitle="GST-compliant commercial plan upgrade powered by Razorpay"
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form onSubmit={handleCheckout} className="lg:col-span-2 rounded-2xl bg-white border border-slate-200 p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Select Plan</label>
              <select
                value={selectedPlanId}
                onChange={(e) => setSelectedPlanId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50"
              >
                {DEFAULT_SAAS_PLANS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} (₹{p.priceMonthly}/mo)
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Billing Cycle</label>
              <select
                value={billingCycle}
                onChange={(e) => setBillingCycle(e.target.value as 'MONTHLY' | 'YEARLY')}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50"
              >
                <option value="MONTHLY">Monthly</option>
                <option value="YEARLY">Annual (Save ~17%)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Billing Name *</label>
              <input
                type="text"
                required
                value={billingName}
                onChange={(e) => setBillingName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Billing Email *</label>
              <input
                type="email"
                required
                value={billingEmail}
                onChange={(e) => setBillingEmail(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Phone *</label>
              <input
                type="tel"
                required
                value={billingPhone}
                onChange={(e) => setBillingPhone(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">GSTIN (Optional)</label>
              <input
                type="text"
                value={gstin}
                onChange={(e) => setGstin(e.target.value.toUpperCase())}
                placeholder="22AAAAA0000A1Z5"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Billing Address *</label>
            <input
              type="text"
              required
              value={billingAddress}
              onChange={(e) => setBillingAddress(e.target.value)}
              placeholder="Street, City, State, PIN"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {orderNotice && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{orderNotice}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl bg-[#5B5BF6] hover:bg-[#4A47E0] disabled:opacity-60 text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
          >
            <CreditCard className="w-4 h-4" />
            <span>{submitting ? 'Initializing Razorpay Order...' : `Pay ₹${grandTotal.toLocaleString('en-IN')} with Razorpay`}</span>
          </button>
        </form>

        <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4 h-fit">
          <h3 className="text-sm font-bold text-slate-900">Order Summary</h3>
          <div className="flex gap-2">
            <input
              type="text"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              placeholder="Promo code (e.g. WELCOME)"
              className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
            <button
              type="button"
              onClick={handleApplyCoupon}
              className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 inline-flex items-center gap-1 cursor-pointer"
            >
              <Tag className="w-3.5 h-3.5" /> Apply
            </button>
          </div>
          {couponFeedback && (
            <p className={`text-[11px] font-semibold ${couponFeedback.valid ? 'text-emerald-600' : 'text-rose-600'}`}>
              {couponFeedback.msg}
            </p>
          )}
          <div className="space-y-2 text-xs border-t border-slate-100 pt-3">
            <div className="flex justify-between text-slate-600">
              <span>{plan.name} ({billingCycle})</span>
              <span className="font-mono">₹{baseAmount.toLocaleString('en-IN')}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-emerald-600">
                <span>Coupon Discount</span>
                <span className="font-mono">-₹{discount.toLocaleString('en-IN')}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-600">
              <span>GST (18%)</span>
              <span className="font-mono">₹{gstAmount.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-sm font-bold text-slate-900 border-t border-slate-100 pt-2">
              <span>Total Payable</span>
              <span className="font-mono">₹{grandTotal.toLocaleString('en-IN')}</span>
            </div>
          </div>
          <p className="text-[11px] text-slate-400 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#5B5BF6]" />
            Verified via signed Razorpay server webhooks.
          </p>
        </div>
      </div>
    </PageContainer>
  );
};
