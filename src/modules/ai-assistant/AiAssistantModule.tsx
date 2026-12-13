import React, { useState, useEffect } from 'react';
import { PageContainer } from '@/layouts/PageContainer';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useAuth } from '@/hooks/useAuth';
import { useBusiness } from '@/hooks/useBusiness';
import {
  runGeminiOrchestrator,
  fetchBrandProfile,
  saveBrandProfile,
  fetchAiUsageLedger,
  AiUsageEntry,
} from '@/services/saas/geminiStudioService';
import { Bot, Send, Sparkles, ShieldCheck, BookOpen, Coins } from 'lucide-react';

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

export const AiAssistantModule: React.FC = () => {
  const { user } = useAuth();
  const { businesses } = useBusiness();
  const orgId = user?.organizationId || '';

  const [activeTab, setActiveTab] = useState<'assistant' | 'brand' | 'usage'>('assistant');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'm1',
      sender: 'assistant',
      text: 'Hello! I am your Google Gemini AI Studio Assistant. Ask me to draft social campaigns, ad copy, review responses, or analyze your connected workspace units.',
      timestamp: 'Ready',
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const [brandName, setBrandName] = useState('');
  const [toneOfVoice, setToneOfVoice] = useState('Professional, empathetic, and clear');
  const [targetAudience, setTargetAudience] = useState('');
  const [complianceRules, setComplianceRules] = useState('');
  const [brandSavedMsg, setBrandSavedMsg] = useState('');

  const [usageEntries, setUsageEntries] = useState<AiUsageEntry[]>([]);

  useEffect(() => {
    if (!orgId) return;
    fetchBrandProfile(orgId).then((prof) => {
      if (prof) {
        setBrandName(prof.brandName);
        setToneOfVoice(prof.toneOfVoice);
        setTargetAudience(prof.targetAudience);
        setComplianceRules(prof.complianceRules);
      }
    });
    fetchAiUsageLedger(orgId).then(setUsageEntries);
  }, [orgId]);

  const PRESET_QUESTIONS = [
    'Draft 3 high-converting Instagram reel hooks for our top service unit',
    'Write a polite, compliant response to a 3-star Google review',
    'Suggest a 7-day omnichannel content plan for Meta and YouTube',
    'Generate 3 Meta Ad primary text + headline variations',
  ];

  const handleSendMessage = async (query?: string) => {
    const textToSend = (query || inputText).trim();
    if (!textToSend) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: textToSend,
      timestamp: 'Now',
    };
    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setIsTyping(true);

    const res = await runGeminiOrchestrator({
      organizationId: orgId,
      prompt: textToSend,
      taskType: 'assistant',
      context: {
        unitsCount: businesses.length,
        brandName,
        toneOfVoice,
      },
    });

    setIsTyping(false);
    setMessages((prev) => [
      ...prev,
      {
        id: `a-${Date.now()}`,
        sender: 'assistant',
        text: res.success && res.reply ? res.reply : `Gateway Notice: ${res.error || 'Unable to reach Gemini.'}`,
        timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
    if (res.success && orgId) {
      fetchAiUsageLedger(orgId).then(setUsageEntries);
    }
  };

  const handleSaveBrand = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orgId) return;
    const res = await saveBrandProfile(orgId, {
      brandName,
      toneOfVoice,
      targetAudience,
      complianceRules,
    });
    setBrandSavedMsg(res.success ? 'Brand voice profile saved to Supabase.' : res.error || 'Save failed.');
    setTimeout(() => setBrandSavedMsg(''), 3000);
  };

  return (
    <PageContainer
      title="Google Gemini AI Studio"
      subtitle="Server-side Gemini orchestration, brand voice guardrails, and credit usage ledger"
      actions={
        <div className="flex items-center gap-2">
          <Badge variant="info" className="bg-[#EEF0FF] text-[#5B5BF6] border-indigo-200">
            <Sparkles className="w-3 h-3 mr-1" /> Gemini 2.5 Gateway
          </Badge>
        </div>
      }
    >
      <div className="bg-white border border-slate-200 rounded-2xl p-2 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setActiveTab('assistant')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'assistant' ? 'bg-[#EEF0FF] text-[#5B5BF6]' : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Bot className="w-4 h-4" /> AI Assistant
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('brand')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'brand' ? 'bg-[#EEF0FF] text-[#5B5BF6]' : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <BookOpen className="w-4 h-4" /> Brand Voice Profile
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('usage')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'usage' ? 'bg-[#EEF0FF] text-[#5B5BF6]' : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Coins className="w-4 h-4" /> AI Credit Ledger ({usageEntries.length})
        </button>
      </div>

      {activeTab === 'assistant' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 rounded-2xl bg-white border border-slate-200 flex flex-col h-[540px] overflow-hidden">
            <div className="flex-1 p-5 overflow-y-auto space-y-4">
              {messages.map((m) => (
                <div key={m.id} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[82%] rounded-2xl px-4 py-3 text-xs leading-relaxed whitespace-pre-wrap ${
                      m.sender === 'user'
                        ? 'bg-[#5B5BF6] text-white'
                        : 'bg-slate-100 text-slate-800 border border-slate-200/60'
                    }`}
                  >
                    {m.text}
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="text-xs text-slate-400 font-semibold">Gemini is generating response...</div>
              )}
            </div>
            <div className="p-4 border-t border-slate-200 flex gap-2">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && void handleSendMessage()}
                placeholder="Ask Gemini AI Studio to draft copy, strategy, or replies..."
                className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
              />
              <Button
                type="button"
                variant="primary"
                onClick={() => void handleSendMessage()}
                disabled={isTyping}
                className="bg-[#5B5BF6] hover:bg-[#4A47E0] text-white"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3 h-fit">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#5B5BF6]" /> Quick Prompts
            </h3>
            <div className="space-y-2">
              {PRESET_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => void handleSendMessage(q)}
                  className="w-full text-left p-3 rounded-xl bg-slate-50 hover:bg-[#EEF0FF] hover:text-[#5B5BF6] border border-slate-200 text-xs font-medium transition-colors cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'brand' && (
        <form onSubmit={handleSaveBrand} className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4 max-w-2xl">
          <h3 className="text-sm font-bold text-slate-900">Brand Voice & Compliance Guardrails</h3>
          <input
            type="text"
            value={brandName}
            onChange={(e) => setBrandName(e.target.value)}
            placeholder="Brand / Company Name"
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
          />
          <input
            type="text"
            value={toneOfVoice}
            onChange={(e) => setToneOfVoice(e.target.value)}
            placeholder="Tone of Voice (e.g. Empathetic, Clinical, Authoritative)"
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
          />
          <input
            type="text"
            value={targetAudience}
            onChange={(e) => setTargetAudience(e.target.value)}
            placeholder="Target Audience"
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
          />
          <textarea
            rows={3}
            value={complianceRules}
            onChange={(e) => setComplianceRules(e.target.value)}
            placeholder="Compliance Rules (e.g. Never make unverified medical guarantees)"
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
          />
          {brandSavedMsg && <p className="text-xs font-semibold text-[#5B5BF6]">{brandSavedMsg}</p>}
          <Button type="submit" variant="primary" className="bg-[#5B5BF6] hover:bg-[#4A47E0] text-white">
            Save Brand Profile
          </Button>
        </form>
      )}

      {activeTab === 'usage' && (
        <div className="rounded-2xl bg-white border border-slate-200 p-6">
          {usageEntries.length === 0 ? (
            <p className="text-xs text-slate-500">No AI credit consumption recorded yet.</p>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 text-slate-500 uppercase text-[11px]">
                <tr>
                  <th className="py-2">Date</th>
                  <th className="py-2">Model</th>
                  <th className="py-2">Task</th>
                  <th className="py-2 text-right">Credits</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {usageEntries.map((u) => (
                  <tr key={u.id}>
                    <td className="py-2.5 text-slate-500">{new Date(u.createdAt).toLocaleString('en-IN')}</td>
                    <td className="py-2.5 font-mono text-slate-700">{u.model}</td>
                    <td className="py-2.5 capitalize text-slate-700">{u.taskType}</td>
                    <td className="py-2.5 text-right font-bold text-[#5B5BF6]">{u.creditsUsed}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </PageContainer>
  );
};
