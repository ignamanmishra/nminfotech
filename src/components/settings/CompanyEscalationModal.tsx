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
  subtitle?: string;
  /** Extra sections shown before the email alerts. */
  tabs?: Array<{ id: string; label: string; content: React.ReactNode }>;
}

export const CompanyEscalationModal: React.FC<CompanyEscalationModalProps> = ({
  isOpen,
  onClose,
  organizationId,
  children,
  title = 'Settings, Auto-Reply & Escalation Engine',
  subtitle = 'Sender email, who receives alerts, and when.',
  tabs = [],
}) => {
  const [tab, setTab] = useState('');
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

  const activeTab = tab || tabs[0]?.id || 'alerts';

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
      await saveCompanyEscalationConfig(organizationId, config);
      setConfig(await getCompanyEscalationConfig(organizationId));
      setStatusMsg('Alert settings saved.');
    } catch (err) {
      setStatusMsg(`Not saved: ${err instanceof Error ? err.message : 'please try again.'}`);
    } finally {
      setIsSaving(false);
    }
  };

  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={title} className="fixed inset-0 z-[100] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div className="bg-white max-w-3xl w-full max-h-[92vh] flex flex-col overflow-hidden">
        <div className="relative shrink-0 overflow-hidden bg-[#0B1026] text-white px-5 sm:px-7 pt-5 pb-4">
          <div className="absolute -top-20 -right-10 w-64 h-64 rounded-full bg-[#8B5CF6]/60 blur-[70px] pointer-events-none" />
          <div className="absolute -bottom-24 left-10 w-56 h-56 rounded-full bg-[#EC4899]/35 blur-[70px] pointer-events-none" />
          <div className="relative flex items-start gap-3">
            <span className="w-11 h-11 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
              <BellRing className="w-5 h-5" />
            </span>
            <div className="min-w-0 flex-1">
              <h3 className="text-lg font-bold leading-tight">{title}</h3>
              <p className="text-sm text-white/75 mt-0.5 break-words">{subtitle}</p>
            </div>
            <button type="button" onClick={onClose} aria-label="Close" className="p-2 rounded-xl bg-white/10 hover:bg-white/20 cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
          {tabs.length > 0 && (
            <div role="tablist" className="relative mt-4 flex gap-2 overflow-x-auto">
              {[...tabs, { id: 'alerts', label: 'Email alerts' }].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === item.id}
                  onClick={() => setTab(item.id)}
                  className={`shrink-0 min-h-[38px] px-4 rounded-full text-sm font-bold cursor-pointer ${activeTab === item.id ? 'bg-white text-[#0B1026]' : 'bg-white/10 text-white hover:bg-white/20'}`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="p-4 sm:p-6 overflow-y-auto space-y-6">
          {children}
          {tabs.find((item) => item.id === activeTab)?.content}

          {/* Company Escalation & Email Engine */}
          <div hidden={activeTab !== 'alerts'} className="rounded-2xl border border-slate-200 bg-slate-50/60 p-5 space-y-5">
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
              <div role="status" className={`px-3.5 py-2.5 rounded-xl border text-xs font-semibold flex items-center gap-2 ${statusMsg.endsWith('saved.') ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-rose-50 border-rose-200 text-rose-700'}`}>
                <CheckCircle2 className="w-4 h-4 shrink-0" />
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
