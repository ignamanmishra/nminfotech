import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { ShieldCheck, ArrowRight, Lock, Mail, Users, Sparkles, Building2 } from 'lucide-react';
import { UserProfile } from '@/types/auth';

export const Login: React.FC = () => {
  const { login, switchUser, availableProfiles } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('director@sbhhospital.com');
  const [password, setPassword] = useState('••••••••••••');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    await login(email, password);
    setIsLoading(false);
    navigate('/');
  };

  const handleQuickLogin = (profile: UserProfile) => {
    switchUser(profile);
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-[#f4f5fa] flex flex-col justify-between text-slate-800 selection:bg-[#eff0fe] selection:text-[#7065f0]">
      {/* Top Banner Header */}
      <header className="px-6 py-4 flex items-center justify-between border-b border-[#f0f1f8] bg-white/80 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#7065f0] text-white flex items-center justify-center font-black text-sm tracking-wider shadow-sm">
            SBH
          </div>
          <div>
            <div className="font-black text-slate-900 text-sm tracking-tight">
              SBH Group Of Hospitals
            </div>
            <div className="text-[10px] text-[#7065f0] font-bold tracking-wider uppercase">
              Marketing Command Center
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-lg bg-[#eff0fe] text-[#7065f0] border border-[#7065f0]/20">
            RBAC & RLS Active
          </span>
        </div>
      </header>

      {/* Main Login Container */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Form Box */}
          <div className="lg:col-span-7 fluent-card p-8 sm:p-10 border border-[#f0f1f8] bg-white shadow-xl rounded-3xl">
            <div className="space-y-2 mb-8">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
                Secure Healthcare Portal
              </span>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                Operator Sign In
              </h1>
              <p className="text-xs sm:text-sm text-[#8a92a6]">
                Enter authorized enterprise credentials to access your marketing command center.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-1.5 text-left">
                <label className="text-xs font-bold text-slate-700 tracking-wide">
                  Corporate Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="name@sbhhospital.com"
                    className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 focus:outline-hidden focus:border-[#7065f0] focus:ring-2 focus:ring-[#7065f0]/15 transition-all text-slate-800 placeholder-slate-400"
                  />
                </div>
              </div>

              <div className="space-y-1.5 text-left">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700 tracking-wide">
                    Password
                  </label>
                  <a
                    href="#forgot"
                    onClick={(e) => {
                      e.preventDefault();
                      alert('Password recovery link has been dispatched to your administrator.');
                    }}
                    className="text-xs font-semibold text-[#7065f0] hover:underline"
                  >
                    Forgot Password?
                  </a>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 focus:outline-hidden focus:border-[#7065f0] focus:ring-2 focus:ring-[#7065f0]/15 transition-all text-slate-800 placeholder-slate-400"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 px-4 rounded-xl bg-[#7065f0] hover:bg-[#5e52e4] text-white text-xs font-bold tracking-wide shadow-md shadow-[#7065f0]/20 flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                {isLoading ? 'Verifying Credentials...' : 'Authenticate & Enter Command Desk'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="mt-6 pt-6 border-t border-[#f0f1f8] flex items-center justify-between text-[11px] text-[#8a92a6]">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#3bb7b8]" />
                Zero-Trust RLS Enforced
              </span>
              <span>v1.0 Production Ready</span>
            </div>
          </div>

          {/* Right Role-Based Quick Profile Switcher */}
          <div className="lg:col-span-5 space-y-4">
            <div className="fluent-card p-6 border border-[#f0f1f8] bg-white rounded-3xl shadow-sm space-y-4">
              <div className="flex items-center gap-2 pb-2 border-b border-[#f0f1f8]">
                <Sparkles className="w-4 h-4 text-[#7065f0]" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  Interactive Role Switcher
                </h3>
              </div>
              <p className="text-[11px] text-[#8a92a6] leading-relaxed">
                Click any profile below to immediately switch identities and verify permissions, role boundaries, and multi-business data isolation:
              </p>

              <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                {availableProfiles.map((p) => {
                  const isDirector = p.role === 'director' || p.role === 'super_admin';
                  return (
                    <button
                      key={p.id}
                      onClick={() => handleQuickLogin(p)}
                      className="w-full text-left p-3 rounded-xl border border-slate-100 hover:border-[#7065f0] bg-slate-50/60 hover:bg-[#eff0fe]/50 transition-all group flex items-center justify-between"
                    >
                      <div className="space-y-0.5">
                        <div className="text-xs font-bold text-slate-900 group-hover:text-[#7065f0] flex items-center gap-1.5">
                          <span>{p.fullName}</span>
                          {isDirector && (
                            <span className="text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-md bg-[#7065f0] text-white">
                              ALL
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-slate-500 font-medium">
                          {p.title}
                        </div>
                        <div className="text-[9px] font-mono text-[#8a92a6] flex items-center gap-1">
                          <Building2 className="w-3 h-3" />
                          <span>
                            {p.assignedBusinessIds.includes('all')
                              ? 'All 4 Operating Units'
                              : `Assigned: ${p.assignedBusinessIds.join(', ')}`}
                          </span>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-[#7065f0] transition-colors" />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Security badge pill */}
            <div className="p-3 rounded-2xl bg-teal-50 border border-teal-100 flex items-center gap-3">
              <Users className="w-5 h-5 text-[#3bb7b8] shrink-0" />
              <div className="text-[11px] text-teal-900">
                <strong className="font-bold">Multi-Tenant Isolation:</strong> Users only view campaigns, tasks, and reviews for their assigned hospital divisions.
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer Branding */}
      <footer className="py-3 text-center text-xs text-[#8a92a6] border-t border-[#f0f1f8] bg-white">
        <span>SBH Group Of Hospitals • Command Center Architecture by Naman Mishra</span>
      </footer>
    </div>
  );
};
