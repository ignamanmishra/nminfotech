import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import {
  Hospital,
  ShieldCheck,
  Mail,
  Lock,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  Sparkles,
  Bot,
  Share2,
  MessageSquare,
  TrendingUp,
  Eye,
  EyeOff,
  Cpu,
} from 'lucide-react';
import { UserProfile } from '@/types/auth';

export const Login: React.FC = () => {
  const { login, switchUser, availableProfiles } = useAuth();
  const navigate = useNavigate();

  // Initial loader effect state
  const [initialLoading, setInitialLoading] = useState(true);
  const [email, setEmail] = useState('director@sbhhospital.com');
  const [password, setPassword] = useState('••••••••••••');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Trigger high-tech AI initialization loader
  useEffect(() => {
    const timer = setTimeout(() => {
      setInitialLoading(false);
    }, 700);
    return () => clearTimeout(timer);
  }, []);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setErrorMsg('');
    setSubmitting(true);

    try {
      await login(email, password);
      setSubmitting(false);
      navigate('/');
    } catch {
      setSubmitting(false);
      setErrorMsg('Invalid credentials or unauthorized healthcare operator account.');
    }
  };

  const handleQuickLogin = (profile: UserProfile) => {
    setEmail(profile.email);
    setPassword('••••••••••••');
    setErrorMsg('');
    switchUser(profile);
    navigate('/');
  };

  // Initial Loader Screen
  if (initialLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4 text-white">
        <div className="relative flex items-center justify-center mb-6">
          <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-[#7065f0] to-[#3bb7b8] animate-spin opacity-40 blur-md" />
          <div className="w-16 h-16 rounded-2xl bg-slate-900 border border-indigo-500/30 flex items-center justify-center absolute shadow-2xl">
            <Cpu className="w-8 h-8 text-[#7065f0] animate-pulse" />
          </div>
        </div>
        <h2 className="text-base font-black tracking-tight text-slate-100 flex items-center gap-2">
          <span>SBH MARKETING AI COMMAND CENTER</span>
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
        </h2>
        <p className="text-xs text-slate-400 mt-1 font-mono">
          Initializing Neural Marketing Pipelines & Multi-Tenant Isolation...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col lg:flex-row overflow-hidden selection:bg-[#eff0fe] selection:text-[#7065f0]">
      {/* LEFT SHOWCASE PANEL: AI AUTOMATION THEME & VISUALS */}
      <div className="lg:w-7/12 relative p-8 lg:p-12 flex flex-col justify-between bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950/80 border-r border-slate-800/60 overflow-y-auto">
        {/* Glow ambient background elements */}
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#7065f0]/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-10 right-10 w-80 h-80 bg-[#3bb7b8]/10 rounded-full blur-3xl pointer-events-none" />

        {/* Brand Header */}
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-[#7065f0] to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-[#7065f0]/30 border border-white/10">
              <Hospital className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-base font-black tracking-tight text-white flex items-center gap-2">
                SBH GROUP OF HOSPITALS
                <span className="text-[9px] uppercase px-2 py-0.5 rounded-full bg-[#7065f0]/30 text-indigo-300 border border-indigo-400/30 font-mono">
                  v2.0 ACTIVE
                </span>
              </h1>
              <p className="text-xs text-indigo-300/80 font-medium">
                Central India's Premier Super-Speciality Healthcare Network • Raipur
              </p>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-2 px-3 py-1 bg-white/5 backdrop-blur-md rounded-full text-[11px] text-slate-300 border border-white/10">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Zero-Trust Enterprise RLS</span>
          </div>
        </div>

        {/* Hero Copy & AI Automation Proposition */}
        <div className="relative z-10 my-8 space-y-4 max-w-xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-[#7065f0] text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Healthcare Marketing & Autonomous Growth Engine</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight leading-tight">
            AI-Driven Patient Reach, Omni-Channel Automation & Real-Time Hospital Intelligence.
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            Centralized orchestration desk automating Facebook & Instagram Ads, WhatsApp patient broadcasts, doctor video calendars, and Google 5★ reputation triage across all hospital units.
          </p>
        </div>

        {/* Feature Cards Showcase */}
        <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-3.5 my-4">
          {/* Card 1: Meta Ads & Lead Automation */}
          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md hover:border-indigo-500/40 transition-all space-y-2">
            <div className="flex items-center justify-between">
              <div className="w-8 h-8 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center">
                <TrendingUp className="w-4 h-4" />
              </div>
              <span className="text-[10px] font-mono text-emerald-400 font-bold">₹229 Avg CPL</span>
            </div>
            <h3 className="text-xs font-bold text-white">Meta Ads & Lead Engine</h3>
            <p className="text-[11px] text-slate-400 leading-snug">
              Unit-wise ad spend tracking, lead form webhooks, and automated doctor consultation booking.
            </p>
          </div>

          {/* Card 2: WhatsApp Automation */}
          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md hover:border-emerald-500/40 transition-all space-y-2">
            <div className="flex items-center justify-between">
              <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                <MessageSquare className="w-4 h-4" />
              </div>
              <span className="text-[10px] font-mono text-emerald-400 font-bold">98.4% Delivered</span>
            </div>
            <h3 className="text-xs font-bold text-white">WhatsApp Broadcast Calendar</h3>
            <p className="text-[11px] text-slate-400 leading-snug">
              Automated camp alerts, OPD appointment confirmations, and instant post-visit review triggers.
            </p>
          </div>

          {/* Card 3: Omnichannel Publishing */}
          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md hover:border-pink-500/40 transition-all space-y-2">
            <div className="flex items-center justify-between">
              <div className="w-8 h-8 rounded-xl bg-pink-500/20 text-pink-400 flex items-center justify-center">
                <Share2 className="w-4 h-4" />
              </div>
              <span className="text-[10px] font-mono text-pink-300 font-bold">6 Channels Live</span>
            </div>
            <h3 className="text-xs font-bold text-white">Simultaneous Content Studio</h3>
            <p className="text-[11px] text-slate-400 leading-snug">
              1-Click publishing across Facebook, Instagram Reels, Threads, YouTube & Google My Business.
            </p>
          </div>

          {/* Card 4: Claude AI Strategy */}
          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md hover:border-amber-500/40 transition-all space-y-2">
            <div className="flex items-center justify-between">
              <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
                <Bot className="w-4 h-4" />
              </div>
              <span className="text-[10px] font-mono text-amber-300 font-bold">Claude 3.5 Active</span>
            </div>
            <h3 className="text-xs font-bold text-white">Claude AI Content Intelligence</h3>
            <p className="text-[11px] text-slate-400 leading-snug">
              Detects content gaps, extracts high-ranking healthcare SEO keywords, and creates 7-day plans.
            </p>
          </div>
        </div>

        {/* Footer info */}
        <div className="relative z-10 pt-4 border-t border-slate-800 text-[11px] text-slate-500 flex items-center justify-between">
          <span>SBH Group of Hospitals • Raipur • Bilaspur</span>
          <span className="font-mono">Command Center Architecture by Naman Mishra</span>
        </div>
      </div>

      {/* RIGHT SIDEBAR / SLIDE-IN LOGIN WINDOW */}
      <div className="lg:w-5/12 bg-white text-slate-900 p-8 sm:p-10 flex flex-col justify-between shadow-2xl overflow-y-auto animate-in slide-in-from-right duration-500">
        <div>
          {/* Header */}
          <div className="mb-6">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-indigo-50 text-[#7065f0] text-[11px] font-bold uppercase tracking-wider mb-2">
              <Lock className="w-3.5 h-3.5" />
              <span>Authorized Personnel Only</span>
            </div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">
              Welcome to SBH Command Desk
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Enter authorized hospital email and security credentials to access your marketing control center.
            </p>
          </div>

          {/* Error Banner */}
          {errorMsg && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2.5 animate-fadeIn">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Official Healthcare Email (Login ID)
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  placeholder="name@sbhhospital.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:bg-white focus:outline-hidden focus:border-[#7065f0] focus:ring-2 focus:ring-[#7065f0]/15 transition-all"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-bold text-slate-700">Security Password</label>
                <a
                  href="#forgot"
                  onClick={(e) => {
                    e.preventDefault();
                    alert('Password reset link has been dispatched to your Administrator.');
                  }}
                  className="text-[11px] font-bold text-[#7065f0] hover:underline"
                >
                  Forgot?
                </a>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:bg-white focus:outline-hidden focus:border-[#7065f0] focus:ring-2 focus:ring-[#7065f0]/15 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 px-4 bg-[#7065f0] hover:bg-[#5e52e4] text-white rounded-xl text-xs font-bold shadow-md shadow-[#7065f0]/25 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
            >
              {submitting ? 'Authenticating Operator...' : 'Sign In to Command Center'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick Select for Active Hospital Leaders in Database */}
          <div className="mt-6 pt-5 border-t border-slate-100">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                Authorized Hospital Leaders (1-Click Test):
              </span>
              <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-1">
                <CheckCircle2 size={11} /> Verified
              </span>
            </div>

            <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
              {availableProfiles.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => handleQuickLogin(l)}
                  className="w-full text-left p-2.5 rounded-xl hover:bg-indigo-50/60 border border-slate-200/80 flex items-center justify-between text-xs transition-all group"
                >
                  <div className="space-y-0.5">
                    <div className="font-bold text-slate-800 group-hover:text-[#7065f0] transition-colors flex items-center gap-1.5">
                      <span>{l.fullName}</span>
                      <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-md bg-slate-100 text-slate-600 uppercase font-mono">
                        {l.role}
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-500 font-medium">
                      {l.email} • {l.title}
                    </div>
                  </div>
                  <span className="text-[10px] bg-[#eff0fe] text-[#7065f0] font-black px-2 py-1 rounded-lg group-hover:bg-[#7065f0] group-hover:text-white transition-all">
                    Switch
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Security Footer */}
        <div className="pt-4 border-t border-slate-100 text-center text-[11px] text-slate-400 flex items-center justify-between">
          <span className="flex items-center gap-1 text-emerald-600 font-bold">
            <CheckCircle2 size={12} /> HIPAA & RLS Compliant
          </span>
          <span>SBH Group of Hospitals © 2026</span>
        </div>
      </div>
    </div>
  );
};
