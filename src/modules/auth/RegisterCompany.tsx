import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Building2,
  User,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { AuthShell } from '@/components/public/AuthShell';
import { DEFAULT_SAAS_PLANS } from '@/services/saas/plansService';
import { registerNewOrganization } from '@/services/saas/superAdminService';

export const RegisterCompany: React.FC = () => {
  const [searchParams] = useSearchParams();

  const initialPlanId = searchParams.get('plan') || 'plan-pro';
  const initialCycle = (searchParams.get('cycle') as 'MONTHLY' | 'YEARLY') || 'MONTHLY';

  const [companyName, setCompanyName] = useState('');
  const [industry, setIndustry] = useState('Healthcare & Clinics');
  const [initialWorkspaceName, setInitialWorkspaceName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [ownerEmail, setOwnerEmail] = useState('');
  const [ownerPhone, setOwnerPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [selectedPlanId, setSelectedPlanId] = useState(initialPlanId);
  const [billingCycle, setBillingCycle] = useState<'MONTHLY' | 'YEARLY'>(initialCycle);

  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  const selectedPlan = DEFAULT_SAAS_PLANS.find((p) => p.id === selectedPlanId) || DEFAULT_SAAS_PLANS[1];
  const displayPrice = billingCycle === 'YEARLY' ? Math.round(selectedPlan.priceAnnual / 12) : selectedPlan.priceMonthly;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!companyName.trim()) {
      setErrorMsg('Please enter your company or business name.');
      return;
    }
    if (!ownerName.trim()) {
      setErrorMsg('Please enter your full name as company owner.');
      return;
    }
    if (!ownerEmail.trim()) {
      setErrorMsg('Please provide a valid business email.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    setSubmitting(true);

    try {
      const res = await registerNewOrganization({
        companyName: companyName.trim(),
        industry,
        ownerName: ownerName.trim(),
        ownerEmail: ownerEmail.trim().toLowerCase(),
        ownerPhone: ownerPhone.trim() || undefined,
        password,
        planId: selectedPlanId,
        billingCycle,
        initialWorkspaceName: initialWorkspaceName.trim() || `${companyName.trim()} Main Unit`,
        status: 'PENDING_APPROVAL',
      });

      if (!res.success || !res.organization) {
        setErrorMsg(res.error || 'Failed to create organization account.');
        setSubmitting(false);
        return;
      }

      setSubmitting(false);
      setSuccessMsg(`Registration Submitted! Your company "${res.organization.name}" has been forwarded to Founder Naman Mishra for plan approval. Once approved, you can sign in with your email and password.`);
      setIsSubmitted(true);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Registration error occurred';
      setErrorMsg(msg);
      setSubmitting(false);
    }
  };

  return (
    <AuthShell wide>
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight mb-2">Register Your Company Account</h2>
            <p className="text-xs text-slate-500">
              Set up your isolated multi-tenant organization. As Company Admin, you can invite sub-users, connect social accounts, and configure workspaces.
            </p>
          </div>

          {errorMsg && (
            <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-3 font-medium">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-3 font-medium">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
              <span>{successMsg}</span>
            </div>
          )}

          {isSubmitted ? (
            <div className="py-8 text-center space-y-6">
              <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">Registration Submitted Successfully!</h3>
                <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
                  Your company organization has been registered and forwarded to <strong>Founder Naman Mishra</strong> for plan verification and activation.
                </p>
                <div className="mt-4 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-left max-w-md mx-auto space-y-2 text-xs">
                  <div className="flex justify-between text-slate-500">
                    <span>Company Name:</span> <span className="font-bold text-slate-900">{companyName}</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Administrator Email:</span> <span className="font-bold text-slate-900">{ownerEmail}</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Selected Tier:</span> <span className="font-bold text-emerald-700">{selectedPlan.name} (₹{displayPrice}/mo)</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Account Status:</span> <span className="font-bold text-orange-600">Pending Founder Approval</span>
                  </div>
                </div>
              </div>

              <div className="pt-4">
                <Link
                  to="/login"
                  className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl bg-gradient-to-r from-[#5B5BF6] to-[#8B5CF6] hover:brightness-110 text-white font-bold text-xs shadow-lg shadow-indigo-600/25 transition-all"
                >
                  <span>Go to Workspace Sign In</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
            {/* Step 1: Company Profile */}
            <div className="space-y-4">
              <div className="text-xs font-bold uppercase tracking-wider text-[#5B5BF6] flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5" /> 1. Company Information
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Company / Agency Name *</label>
                  <input
                    type="text"
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="e.g. Apex Health Group"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs placeholder:text-slate-400 focus:outline-none focus:border-[#5B5BF6] transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Industry Sector</label>
                  <select
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs focus:outline-none focus:border-[#5B5BF6] transition-colors"
                  >
                    <option value="Healthcare & Clinics">Healthcare, Hospitals & Clinics</option>
                    <option value="Marketing Agency">Digital & Marketing Agency</option>
                    <option value="Retail & E-commerce">Retail, Brands & E-commerce</option>
                    <option value="Real Estate">Real Estate & Construction</option>
                    <option value="Education & EdTech">Education & Institutions</option>
                    <option value="Hospitality & Restaurants">Hospitality & Restaurants</option>
                    <option value="Other Business">Other Commercial Business</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Initial Primary Unit / Workspace</label>
                <input
                  type="text"
                  value={initialWorkspaceName}
                  onChange={(e) => setInitialWorkspaceName(e.target.value)}
                  placeholder="e.g. Main Office or North Branch"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs placeholder:text-slate-400 focus:outline-none focus:border-[#5B5BF6] transition-colors"
                />
              </div>
            </div>

            {/* Step 2: Owner Credentials */}
            <div className="space-y-4 pt-4 border-t border-slate-100">
              <div className="text-xs font-bold uppercase tracking-wider text-[#5B5BF6] flex items-center gap-1.5">
                <User className="w-3.5 h-3.5" /> 2. Company Administrator Account
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Owner Full Name *</label>
                  <input
                    type="text"
                    required
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    placeholder="e.g. Rajesh Kumar"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs placeholder:text-slate-400 focus:outline-none focus:border-[#5B5BF6] transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Business Email Address *</label>
                  <input
                    type="email"
                    required
                    value={ownerEmail}
                    onChange={(e) => setOwnerEmail(e.target.value)}
                    placeholder="rajesh@company.com"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs placeholder:text-slate-400 focus:outline-none focus:border-[#5B5BF6] transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Phone Number (Optional)</label>
                <input
                  type="tel"
                  value={ownerPhone}
                  onChange={(e) => setOwnerPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs placeholder:text-slate-400 focus:outline-none focus:border-[#5B5BF6] transition-colors"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Admin Password *</label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs placeholder:text-slate-400 focus:outline-none focus:border-[#5B5BF6] transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Confirm Password *</label>
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat password"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs placeholder:text-slate-400 focus:outline-none focus:border-[#5B5BF6] transition-colors"
                  />
                </div>
              </div>
            </div>

            {/* Step 3: Plan Selection */}
            <div className="space-y-4 pt-4 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <div className="text-xs font-bold uppercase tracking-wider text-[#5B5BF6] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" /> 3. Select SaaS Plan
                </div>
                <div className="flex items-center gap-1 text-[11px] bg-slate-100 p-1 rounded-lg border border-slate-200">
                  <button
                    type="button"
                    onClick={() => setBillingCycle('MONTHLY')}
                    className={`px-2 py-0.5 rounded text-[11px] font-bold cursor-pointer ${
                      billingCycle === 'MONTHLY' ? 'bg-[#5B5BF6] text-white' : 'text-slate-600'
                    }`}
                  >
                    Monthly
                  </button>
                  <button
                    type="button"
                    onClick={() => setBillingCycle('YEARLY')}
                    className={`px-2 py-0.5 rounded text-[11px] font-bold cursor-pointer ${
                      billingCycle === 'YEARLY' ? 'bg-[#5B5BF6] text-white' : 'text-slate-600'
                    }`}
                  >
                    Annual (-17%)
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {DEFAULT_SAAS_PLANS.map((plan) => {
                  const isSelected = selectedPlanId === plan.id;
                  const price = billingCycle === 'YEARLY' ? Math.round(plan.priceAnnual / 12) : plan.priceMonthly;

                  return (
                    <div
                      key={plan.id}
                      onClick={() => setSelectedPlanId(plan.id)}
                      className={`cursor-pointer p-4 rounded-2xl border transition-all text-left ${
                        isSelected
                          ? 'bg-[#EEF0FF] border-[#5B5BF6] shadow-md ring-1 ring-[#5B5BF6]/30'
                          : 'bg-slate-50 border-slate-200 hover:border-[#5B5BF6]/50'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-xs text-slate-900">{plan.name}</span>
                        {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-[#5B5BF6]" />}
                      </div>
                      <div className="text-lg font-bold text-slate-900 mb-1">₹{price.toLocaleString()}<span className="text-[11px] font-normal text-slate-500">/mo</span></div>
                      <div className="text-[11px] text-slate-500">{plan.entitlements.maxUsers} Users • {plan.entitlements.maxSocialAccounts} Accounts</div>
                    </div>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-4 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-[#5B5BF6] via-[#8B5CF6] to-[#EC4899] hover:brightness-110 shadow-lg shadow-indigo-600/25 transition-all flex items-center justify-center gap-2 group disabled:opacity-50 cursor-pointer"
            >
              {submitting ? 'Creating Company Organization...' : `Register Company with ${selectedPlan.name} (₹${displayPrice}/mo)`}
              {!submitting && <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />}
            </button>
          </form>
          )}

          <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Already registered your company?</span>
            <Link to="/login" className="font-bold text-[#5B5BF6] hover:text-[#4A47E0]">
              Sign In to Your Workspace
            </Link>
          </div>
    </AuthShell>
  );
};
