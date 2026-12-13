import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, AlertCircle, Building2 } from 'lucide-react';
import { registerNewOrganization } from '@/services/saas/superAdminService';

interface CompanyRegistrationModalProps {
  open: boolean;
  onClose: () => void;
}

export const CompanyRegistrationModal: React.FC<CompanyRegistrationModalProps> = ({ open, onClose }) => {
  const navigate = useNavigate();
  const [companyName, setCompanyName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [ownerEmail, setOwnerEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [country, setCountry] = useState('India');
  const [timezone, setTimezone] = useState('Asia/Kolkata');
  const [industry, setIndustry] = useState('Marketing & Agencies');
  const [website, setWebsite] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!companyName.trim() || !ownerEmail.trim()) {
      setErrorMsg('Company name and work email are required.');
      return;
    }
    if (password.length < 8) {
      setErrorMsg('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }
    if (!termsAccepted) {
      setErrorMsg('Please accept the Terms of Service and Privacy Policy.');
      return;
    }

    setSubmitting(true);
    const cleanEmail = ownerEmail.trim().toLowerCase();
    const res = await registerNewOrganization({
      companyName: companyName.trim(),
      industry: `${industry} (${country}, ${timezone})`,
      ownerName: ownerName.trim() || companyName.trim(),
      ownerEmail: cleanEmail,
      password,
      planId: 'plan-pro',
      billingCycle: 'MONTHLY',
      initialWorkspaceName: `${companyName.trim()} Primary`,
      status: 'PENDING_APPROVAL',
    });
    setSubmitting(false);

    if (!res.success) {
      setErrorMsg(res.error || 'Could not submit registration.');
      return;
    }

    onClose();
    navigate(`/verify-email?email=${encodeURIComponent(cleanEmail)}`);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#EEF0FF] text-[#5B5BF6] flex items-center justify-center">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Create Organization Account</h2>
              <p className="text-[11px] text-[#5B647A]">Start your RIAVRA Automation Cloud workspace</p>
            </div>
          </div>
          <button type="button" onClick={onClose} aria-label="Close registration modal" className="p-1.5 text-slate-400 hover:text-slate-600 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input type="text" required value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="Company Name *" className="h-10 px-3 rounded-xl border border-slate-200 text-xs" />
            <input type="text" value={ownerName} onChange={(e) => setOwnerName(e.target.value)} placeholder="Your Full Name" className="h-10 px-3 rounded-xl border border-slate-200 text-xs" />
          </div>

          <input type="email" required value={ownerEmail} onChange={(e) => setOwnerEmail(e.target.value)} placeholder="Work Email *" className="w-full h-10 px-3 rounded-xl border border-slate-200 text-xs" />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password (8+ chars) *" className="h-10 px-3 rounded-xl border border-slate-200 text-xs" />
            <input type="password" required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Confirm Password *" className="h-10 px-3 rounded-xl border border-slate-200 text-xs" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input type="text" value={country} onChange={(e) => setCountry(e.target.value)} placeholder="Country" className="h-10 px-3 rounded-xl border border-slate-200 text-xs" />
            <input type="text" value={timezone} onChange={(e) => setTimezone(e.target.value)} placeholder="Timezone" className="h-10 px-3 rounded-xl border border-slate-200 text-xs" />
            <input type="text" value={industry} onChange={(e) => setIndustry(e.target.value)} placeholder="Industry" className="h-10 px-3 rounded-xl border border-slate-200 text-xs" />
          </div>

          <input type="url" value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="Company Website (optional)" className="w-full h-10 px-3 rounded-xl border border-slate-200 text-xs" />

          <label className="flex items-start gap-2 text-xs text-slate-600 cursor-pointer">
            <input type="checkbox" checked={termsAccepted} onChange={(e) => setTermsAccepted(e.target.checked)} className="mt-0.5" />
            <span>I agree to the Terms of Service and Privacy Policy *</span>
          </label>
          <label className="flex items-start gap-2 text-xs text-slate-500 cursor-pointer">
            <input type="checkbox" checked={marketingConsent} onChange={(e) => setMarketingConsent(e.target.checked)} className="mt-0.5" />
            <span>Send product updates and release notes (optional)</span>
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="w-full h-11 rounded-xl bg-[#5B5BF6] hover:bg-[#4A47E0] text-white text-xs font-bold cursor-pointer disabled:opacity-60"
          >
            {submitting ? 'Creating Organization...' : 'Create Organization & Verify Email'}
          </button>
        </form>
      </div>
    </div>
  );
};
