import React, { useState } from 'react';
import { CheckCircle2, Mail, Send } from 'lucide-react';
import { PublicLayout } from './PublicLayout';

export const ContactPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSubmitted(true);
  };

  return (
    <PublicLayout>
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-3xl mx-auto space-y-8">
        <div className="space-y-3">
          <span className="text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-full bg-[#EEF0FF] text-[#5B5BF6]">
            Contact & Sales
          </span>
          <h1 className="text-3xl font-bold text-[#0F172A]">Get in touch with RIAVRA</h1>
          <p className="text-sm text-slate-600">
            Questions about enterprise onboarding, custom plans, or OAuth integrations? Send us a message.
          </p>
        </div>

        {submitted ? (
          <div className="p-8 rounded-2xl bg-white border border-emerald-200 text-center space-y-3">
            <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
            <h2 className="text-lg font-bold text-slate-900">Inquiry Received</h2>
            <p className="text-sm text-slate-600">
              Thank you, {name}. Our team will follow up at <span className="font-semibold">{email}</span>.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 sm:p-8 rounded-2xl bg-white border border-slate-200 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Work Email *</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Company / Organization</label>
              <input
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Message *</label>
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full p-3 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div className="flex items-center justify-between pt-2">
              <span className="text-xs text-slate-500 inline-flex items-center gap-1.5">
                <Mail className="w-4 h-4 text-[#5B5BF6]" /> support@riavra.com
              </span>
              <button
                type="submit"
                className="h-10 px-5 rounded-xl bg-[#5B5BF6] hover:bg-[#4A47E0] text-white text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Send className="w-4 h-4" /> Send Message
              </button>
            </div>
          </form>
        )}
      </section>
    </PublicLayout>
  );
};
