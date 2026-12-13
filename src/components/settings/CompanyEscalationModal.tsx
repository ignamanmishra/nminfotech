import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  CompanyEscalationConfig,
  DEFAULT_ESCALATION_CONFIG,
  getCompanyEscalationConfig,
  saveCompanyEscalationConfig,
} from '@/services/integrations/escalationService';
import { gmbApi } from '@/services/api/gmb';
import {
  BellRing,
  CheckCircle2,
  Mail,
  Plus,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';

interface CompanyEscalationModalProps {
  isOpen: boolean;
  onClose: () => void;
  organizationId: string;
  children?: React.ReactNode;
  title?: string;
}

export const CompanyEscalationModal: React.FC<CompanyEscalationModalProps> = ({
  isOpen,
  onClose,
  organizationId,
  children,
  title = 'Settings, Auto-Reply & Escalation Engine',
}) => {
  const [config, setConfig] = useState<CompanyEscalationConfig>(DEFAULT_ESCALATION_CONFIG);
  const [newEmail, setNewEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isVerifyingGmail, setIsVerifyingGmail] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [senderEmail, setSenderEmail] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    let mounted = true;
    setIsLoading(true);
    gmbApi
      .emailSender(organizationId)
      .then((res) => mounted && setSenderEmail(res.email))
      .catch(() => mounted && setSenderEmail(null));
    getCompanyEscalationConfig(organizationId)
      .then((cfg) => {
        if (mounted) setConfig(cfg);
      })
      .finally(() => {
        if (mounted) setIsLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [isOpen, organizationId]);

  if (!isOpen) return null;

  const handleAddEmail = () => {
    const clean = newEmail.trim().toLowerCase();
    if (!clean || !clean.includes('@')) return;
    if (config.recipientEmails.includes(clean)) {
      setNewEmail('');
      return;
    }
    setConfig((prev) => ({
      ...prev,
      recipientEmails: [...prev.recipientEmails, clean],
    }));
    setNewEmail('');
  };

  const handleRemoveEmail = (email: string) => {
    setConfig((prev) => ({
      ...prev,
      recipientEmails: prev.recipientEmails.filter((e) => e !== email),
    }));
  };

  // Full-page Google sign-in: the server keeps the permission, so alerts go out even when nobody is online.
  const handleVerifyGmailSender = async () => {
    setIsVerifyingGmail(true);
    setStatusMsg(null);
    try {
      await saveCompanyEscalationConfig(organizationId, config);
      const { authUrl } = await gmbApi.startSenderVerification(organizationId, `${window.location.origin}/accounts/gmb`);
      window.location.assign(authUrl);
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Could not start Google verification.');
      setIsVerifyingGmail(false);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    setStatusMsg(null);
    try {
      const ok = await saveCompanyEscalationConfig(organizationId, config);
      setStatusMsg(
        ok
          ? 'Escalation & Notification settings saved to Supabase!'
          : 'Saved locally (Supabase sync unavailable for current org).'
      );
    } finally {
      setIsSaving(false);
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[100] bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <BellRing className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">{title}</h3>
              <p className="text-xs text-slate-500">
                Sender email, who receives alerts, and when.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-slate-100 text-slate-500 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6">
          {/* Optional GMB QR / Auto-Reply Settings passed as children */}
          {children}

          {/* Company Escalation & Email Engine */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-5 space-y-5">
            <div
              className={`rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center gap-4 text-white bg-gradient-to-r ${
                senderEmail ? 'from-emerald-600 to-teal-500' : 'from-[#3730a3] to-[#8b5cf6]'
              }`}
            >
              <span className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center shrink-0">
                {senderEmail ? <ShieldCheck className="w-6 h-6" /> : <Mail className="w-6 h-6" />}
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-base font-bold break-words">
                  {senderEmail ? `Alerts are sent from ${senderEmail}` : 'Choose the email your alerts come from'}
                </p>
                <p className="text-sm text-white/85">
                  {senderEmail
                    ? 'Every contact below receives the alert from this address.'
                    : 'Verify your company Gmail once. Until then alerts come from the platform address.'}
                </p>
              </div>
              <button
                type="button"
                onClick={handleVerifyGmailSender}
                disabled={isVerifyingGmail}
                className="min-h-[44px] px-5 rounded-2xl bg-white text-slate-900 text-sm font-bold shrink-0 cursor-pointer disabled:opacity-60"
              >
                {isVerifyingGmail ? 'Opening Google…' : senderEmail ? 'Change email' : 'Verify with Google'}
              </button>
            </div>

            {statusMsg && (
              <div className="px-3.5 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{statusMsg}</span>
              </div>
            )}

            {/* Recipient Emails */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700">
                Who should receive alerts?
              </label>
              <div className="flex gap-2">
                <input
                  type="email"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddEmail();
                    }
                  }}
                  placeholder="director@company.com, manager@company.com"
                  className="flex-1 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                />
                <button
                  type="button"
                  onClick={handleAddEmail}
                  className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Email</span>
                </button>
              </div>

              {config.recipientEmails.length === 0 ? (
                <p className="text-[11px] text-slate-500">
                  No escalation emails added yet. Add company emails to receive instant 1★/2★ & inactivity alerts.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2 pt-1">
                  {config.recipientEmails.map((em) => (
                    <span
                      key={em}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-slate-200 text-xs font-semibold text-slate-700"
                    >
                      <span>{em}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveEmail(em)}
                        className="text-rose-500 hover:text-rose-700 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Escalation Trigger Toggles */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <label className="p-3 rounded-xl bg-white border border-slate-200 flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.escalateLowStarGmb}
                  onChange={(e) =>
                    setConfig((prev) => ({ ...prev, escalateLowStarGmb: e.target.checked }))
                  }
                  className="mt-0.5 w-4 h-4 rounded text-rose-600"
                />
                <div>
                  <div className="text-xs font-bold text-slate-900">1★ & 2★ GMB Escalation</div>
                  <div className="text-[11px] text-slate-500">
                    Immediate email with Reviewer Name, Rating & Comment.
                  </div>
                </div>
              </label>

              <label className="p-3 rounded-xl bg-white border border-slate-200 flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.escalateNegativeComments}
                  onChange={(e) =>
                    setConfig((prev) => ({ ...prev, escalateNegativeComments: e.target.checked }))
                  }
                  className="mt-0.5 w-4 h-4 rounded text-rose-600"
                />
                <div>
                  <div className="text-xs font-bold text-slate-900">Negative Comments Alert</div>
                  <div className="text-[11px] text-slate-500">
                    Trigger escalation on FB, IG, YouTube & GMB negative comments.
                  </div>
                </div>
              </label>

              <label className="p-3 rounded-xl bg-white border border-slate-200 flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.escalateInactivity2Days}
                  onChange={(e) =>
                    setConfig((prev) => ({ ...prev, escalateInactivity2Days: e.target.checked }))
                  }
                  className="mt-0.5 w-4 h-4 rounded text-rose-600"
                />
                <div>
                  <div className="text-xs font-bold text-slate-900">2-Day No-Upload Alert</div>
                  <div className="text-[11px] text-slate-500">
                    Alert if FB, Instagram, or YouTube has no post in 2+ days.
                  </div>
                </div>
              </label>
            </div>

            {isLoading && <div className="text-xs text-slate-400">Loading company escalation rules...</div>}

            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleSave}
                disabled={isSaving}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#5B5BF6] to-[#8B5CF6] text-white text-sm font-bold cursor-pointer min-h-[44px]"
              >
                {isSaving ? 'Saving...' : 'Save alert settings'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
