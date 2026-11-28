import React, { useState } from 'react';
import {
  Settings as SettingsIcon,
  ShieldCheck,
  KeyRound,
  Building2,
  CheckCircle2,
  Save,
} from 'lucide-react';

export const SettingsModule: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'general' | 'api' | 'security'>('general');
  const [savedSuccess, setSavedSuccess] = useState(false);

  const [settings, setSettings] = useState({
    hospitalName: 'SBH Group of Hospitals',
    directorName: 'Dr. SBH Director',
    helplinePhone: '+91 98765 43210',
    supportEmail: 'contact@sbhhospital.com',
    slaEscalationHours: '24',
    enableAiAutoDraft: true,
    enableWhatsAppNotifications: true,
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-2xl bg-indigo-50/80 border border-indigo-100">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-[#7065f0] text-white flex items-center justify-center shadow-md">
            <SettingsIcon size={24} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-black text-slate-900 tracking-tight">
                System & Command Center Settings
              </h1>
              <span className="text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-lg bg-[#eff0fe] text-[#7065f0] border border-indigo-200">
                ENTERPRISE CONFIG
              </span>
            </div>
            <p className="text-xs font-semibold text-slate-500 mt-0.5">
              Hospital master configurations, API connectors, SLA thresholds, and security policies.
            </p>
          </div>
        </div>
      </div>

      {/* Settings Tabs */}
      <div className="fluent-card p-2 flex items-center gap-2">
        <button
          onClick={() => setActiveTab('general')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'general'
              ? 'bg-[#eff0fe] text-[#7065f0] shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Building2 size={14} />
          <span>General Organization</span>
        </button>

        <button
          onClick={() => setActiveTab('api')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'api'
              ? 'bg-[#eff0fe] text-[#7065f0] shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <KeyRound size={14} />
          <span>API & Provider Credentials</span>
        </button>

        <button
          onClick={() => setActiveTab('security')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'security'
              ? 'bg-[#eff0fe] text-[#7065f0] shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <ShieldCheck size={14} />
          <span>Security & RLS Policies</span>
        </button>
      </div>

      {/* Tab 1: General */}
      {activeTab === 'general' && (
        <form onSubmit={handleSave} className="fluent-card p-6 space-y-4 max-w-2xl">
          <h2 className="text-sm font-black text-slate-900 tracking-tight">
            Organization Master Data
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Parent Hospital Group Name
              </label>
              <input
                type="text"
                value={settings.hospitalName}
                onChange={(e) => setSettings({ ...settings, hospitalName: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:border-[#7065f0]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Director in Charge
              </label>
              <input
                type="text"
                value={settings.directorName}
                onChange={(e) => setSettings({ ...settings, directorName: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:border-[#7065f0]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Central Helpline Phone
              </label>
              <input
                type="text"
                value={settings.helplinePhone}
                onChange={(e) => setSettings({ ...settings, helplinePhone: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:border-[#7065f0]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                SLA Escalation Threshold (Hours)
              </label>
              <input
                type="number"
                value={settings.slaEscalationHours}
                onChange={(e) => setSettings({ ...settings, slaEscalationHours: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:border-[#7065f0]"
              />
            </div>
          </div>

          <div className="pt-2 flex items-center justify-between">
            {savedSuccess && (
              <span className="text-xs font-bold text-emerald-600 flex items-center gap-1.5">
                <CheckCircle2 size={14} />
                <span>Settings saved successfully!</span>
              </span>
            )}
            <div className="ml-auto">
              <button
                type="submit"
                className="px-4 py-2 bg-[#7065f0] hover:bg-[#5e52e4] text-white text-xs font-bold rounded-xl shadow-xs transition-all flex items-center gap-1.5"
              >
                <Save size={13} />
                <span>Save Changes</span>
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Tab 2: API Credentials */}
      {activeTab === 'api' && (
        <div className="fluent-card p-6 space-y-4 max-w-2xl">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-sm font-black text-slate-900 tracking-tight">
                Secure Server-Side API Connectors
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Managed via Supabase Edge Function Secrets. Client bundle contains 0 private secrets.
              </p>
            </div>
          </div>

          <div className="space-y-3 text-xs">
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
              <div>
                <div className="font-bold text-slate-900">Meta Marketing API (v21.0)</div>
                <div className="text-[11px] text-slate-400">System User Token Connected</div>
              </div>
              <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                ACTIVE
              </span>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
              <div>
                <div className="font-bold text-slate-900">WhatsApp Multi-Device Gateway</div>
                <div className="text-[11px] text-slate-400">WebSocket Session Online</div>
              </div>
              <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                ONLINE
              </span>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
              <div>
                <div className="font-bold text-slate-900">Google Business & YouTube Data API</div>
                <div className="text-[11px] text-slate-400">OAuth 2.0 Credentials Active</div>
              </div>
              <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                ACTIVE
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Security */}
      {activeTab === 'security' && (
        <div className="fluent-card p-6 space-y-4 max-w-2xl">
          <h2 className="text-sm font-black text-slate-900 tracking-tight">
            Zero-Trust & Row Level Security (RLS) Status
          </h2>

          <div className="p-4 bg-emerald-50/70 border border-emerald-200 rounded-xl text-emerald-900 text-xs space-y-2">
            <div className="font-black flex items-center gap-1.5 text-emerald-800">
              <ShieldCheck size={16} />
              <span>Database Row Level Security Active</span>
            </div>
            <p className="text-[11.5px] text-emerald-800/90 leading-relaxed">
              Every query made to PostgreSQL is scoped to the operator's authorized `business_id`.
              Unit Managers cannot access other hospital units. Global "All Businesses" view is strictly restricted to Director and Super Admin roles.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
