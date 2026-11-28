import React, { useState } from 'react';
import { PageContainer } from '@/layouts/PageContainer';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import {
  Bot,
  Send,
  Sparkles,
  ShieldCheck,
} from 'lucide-react';

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

const PRESET_QUESTIONS = [
  'November me SBH Eye ka total marketing spend aur CPL kaisa raha?',
  'Kaun se Meta Ads campaign ka CPL sabse zyada hai?',
  'Kitne Google reviews unanswered hain aur critical feedback kya hai?',
  'Bhopal Rural Eye Camp ke photo proofs upload hue ya pending hain?',
  'December content calendar suggestions for SBH Women Hospital',
];

export const AiAssistantModule: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'm1',
      sender: 'assistant',
      text: 'Namaste! Main SBH Marketing Intelligence Assistant hoon. Main aapke marketing campaigns, budgets, patient lead velocity, review triage, aur operational task SLAs par data-driven answers de sakta hoon. (Note: Clinical medical advice ya patient diagnostic information access karna strictly restricted hai).',
      timestamp: 'Just now',
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const handleSendMessage = (query?: string) => {
    const textToSend = query || inputText;
    if (!textToSend.trim()) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: textToSend,
      timestamp: 'Now',
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setIsTyping(true);

    setTimeout(() => {
      let response = '';
      const lower = textToSend.toLowerCase();

      if (lower.includes('eye') || lower.includes('spend')) {
        response =
          'SBH Eye Hospital ka November total spend ₹1,40,000 raha hai, jisme 260 leads capture hue at an optimized CPL of ₹538. Blade-Free Contoura Lasik campaign best performer raha hai. Halanki, Bhopal Rural Camp ke verified photo proofs abhi overdue hain.';
      } else if (lower.includes('review') || lower.includes('unanswered')) {
        response =
          'Currently across all 4 SBH units, 7 Google reviews unanswered hain. Sabse critical 1-star review SBH Women Hospital OPD ultrasound delay se related hai (posted 2 hours ago). Iska AI response draft approval queue me submit kiya gaya hai.';
      } else if (lower.includes('camp') || lower.includes('proof')) {
        response =
          'Bhopal Rural Mega Eye Camp (Nov 24) me 310 attendance aur 46 hospital leads capture hue the. Lekin verified photo proof abhi tak coordinator ne upload nahi kiya hai, jisse ye task Director SLA Breach escalation queue me active hai.';
      } else {
        response = `SBH Marketing Command Center data analysis: Current active campaigns across all units running within planned budgets. Total leads: 842. Average group-wide CPL: ₹308.70. Operational recommendation: Prioritize closing overdue SLA tasks before festive weekend.`;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          sender: 'assistant',
          text: response,
          timestamp: 'Just now',
        },
      ]);
      setIsTyping(false);
    }, 700);
  };

  return (
    <PageContainer
      title="Guardrailed AI Marketing Intelligence"
      subtitle="Context-Aware Natural Language Decision Support Across All 4 Operating Units"
      actions={
        <Badge variant="teal" size="md">
          Strict Healthcare Policy Enforced
        </Badge>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[680px]">
        {/* Left Chat Window */}
        <div className="lg:col-span-8 fluent-card p-6 flex flex-col justify-between overflow-hidden">
          {/* Messages Feed */}
          <div className="flex-1 overflow-y-auto space-y-4 pr-2">
            {messages.map((m) => {
              const isAssistant = m.sender === 'assistant';
              return (
                <div
                  key={m.id}
                  className={`flex items-start gap-3 ${
                    isAssistant ? '' : 'flex-row-reverse'
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 text-xs font-bold ${
                      isAssistant
                        ? 'bg-[#eff0fe] text-[#7065f0]'
                        : 'bg-[#7065f0] text-white'
                    }`}
                  >
                    {isAssistant ? <Bot className="w-4 h-4" /> : 'DR'}
                  </div>
                  <div
                    className={`p-4 rounded-2xl max-w-xl text-xs sm:text-sm leading-relaxed ${
                      isAssistant
                        ? 'bg-[#f8fafc] text-slate-800 border border-[#f0f1f8]'
                        : 'bg-[#7065f0] text-white shadow-xs'
                    }`}
                  >
                    {m.text}
                    <div
                      className={`text-[9px] mt-1 text-right ${
                        isAssistant ? 'text-slate-400' : 'text-white/70'
                      }`}
                    >
                      {m.timestamp}
                    </div>
                  </div>
                </div>
              );
            })}
            {isTyping && (
              <div className="flex items-center gap-2 text-xs text-slate-400 font-medium">
                <Sparkles className="w-4 h-4 text-[#7065f0] animate-spin" />
                <span>Analyzing marketing database & performance snapshots...</span>
              </div>
            )}
          </div>

          {/* Input Box */}
          <div className="pt-4 border-t border-[#f0f1f8]">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                placeholder="Ask about marketing spend, campaign performance, overdue tasks, or review triage..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                className="flex-1 px-4 py-3 rounded-xl border border-slate-200 focus:border-[#7065f0] text-xs font-medium text-slate-900"
              />
              <Button type="submit" variant="primary" size="md">
                <Send className="w-4 h-4" />
              </Button>
            </form>
          </div>
        </div>

        {/* Right Query Ideas & Guardrail Policy */}
        <div className="lg:col-span-4 space-y-4">
          <Card className="space-y-3">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#7065f0]" />
              Executive Query Prompts
            </h3>
            <div className="space-y-2">
              {PRESET_QUESTIONS.map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendMessage(q)}
                  className="w-full text-left p-3 rounded-xl bg-[#f8fafc] hover:bg-[#eff0fe] text-xs font-semibold text-slate-700 hover:text-[#7065f0] border border-[#f0f1f8] transition-all"
                >
                  "{q}"
                </button>
              ))}
            </div>
          </Card>

          <div className="p-4 rounded-2xl bg-teal-50 border border-teal-100 space-y-2 text-teal-950">
            <div className="text-xs font-black uppercase tracking-wider flex items-center gap-1.5 text-[#3bb7b8]">
              <ShieldCheck className="w-4 h-4" />
              AI Boundary Safeguards
            </div>
            <p className="text-[11px] leading-relaxed">
              AI cannot alter ad budgets, publicly post replies, or access clinical patient health records without human authorization.
            </p>
          </div>
        </div>
      </div>
    </PageContainer>
  );
};
