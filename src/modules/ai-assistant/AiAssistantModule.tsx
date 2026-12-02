import React, { useState, useMemo } from 'react';
import { PageContainer } from '@/layouts/PageContainer';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useAuth } from '@/hooks/useAuth';
import { useBusiness } from '@/hooks/useBusiness';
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

export const AiAssistantModule: React.FC = () => {
  const { user } = useAuth();
  const { businesses } = useBusiness();
  const orgId = user?.organizationId || 'default';

  const companyName = useMemo(() => {
    try {
      const orgsRaw = localStorage.getItem('nm_saas_organizations_list');
      if (orgsRaw) {
        const orgs = JSON.parse(orgsRaw);
        const found = orgs.find((o: any) => o.id === orgId);
        if (found?.name) return found.name;
      }
    } catch {
      // ignore
    }
    return user?.fullName || 'Your Company';
  }, [orgId, user?.fullName]);

  const PRESET_QUESTIONS = [
    `${companyName} ke connected units aur active channels ka status kya hai?`,
    'Kitne Google reviews unanswered hain aur average rating kya hai?',
    'Meta Ads spend aur leads performance summary dikhao',
    'Content calendar aur engagement improve karne ke suggestions do',
  ];

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'm1',
      sender: 'assistant',
      text: `Namaste! Main ${companyName} Marketing Intelligence Assistant hoon. Main aapke connected units, Meta Ads spend/leads, Google Reviews, YouTube & Social channels par live data ke basis par answers de sakta hoon.`,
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

      const gmbReviews = (() => {
        try {
          return JSON.parse(localStorage.getItem(`nm_gmb_reviews_${orgId}`) || '[]');
        } catch {
          return [];
        }
      })();
      const gmbLocs = (() => {
        try {
          return JSON.parse(localStorage.getItem(`nm_gmb_locations_${orgId}`) || '[]');
        } catch {
          return [];
        }
      })();
      const ytChannels = (() => {
        try {
          return JSON.parse(localStorage.getItem(`nm_youtube_channels_${orgId}`) || '[]');
        } catch {
          return [];
        }
      })();
      const fbPages = (() => {
        try {
          return JSON.parse(localStorage.getItem(`nm_facebook_pages_${orgId}`) || '[]');
        } catch {
          return [];
        }
      })();

      if (lower.includes('review') || lower.includes('unanswered') || lower.includes('rating')) {
        const unreplied = gmbReviews.filter((r: any) => r.replyStatus !== 'PUBLISHED').length;
        const avg = gmbReviews.length > 0
          ? (gmbReviews.reduce((s: number, r: any) => s + (r.starRating || 5), 0) / gmbReviews.length).toFixed(1)
          : '0.0';
        response = gmbReviews.length === 0
          ? `${companyName} me abhi koi Google Business reviews sync nahi hue hain. Google My Business page par jakar apna GMB account connect karein.`
          : `${companyName} ke ${gmbLocs.length} GMB location(s) par total ${gmbReviews.length} reviews synced hain (Average Rating: ${avg}★). Isme se ${unreplied} reviews abhi unreplied hain jinka human-like AI reply aap 1 click me generate kar sakte hain.`;
      } else if (lower.includes('unit') || lower.includes('channel') || lower.includes('status')) {
        response = `${companyName} ke paas abhi ${businesses.length} workspace unit(s) (${businesses.map((b) => b.name).join(', ') || 'None'}) hain. Connected channels: ${fbPages.length} Facebook Page(s), ${ytChannels.length} YouTube Channel(s), aur ${gmbLocs.length} Google Business Profile(s).`;
      } else if (lower.includes('spend') || lower.includes('ads') || lower.includes('lead')) {
        const hasMeta = Boolean(localStorage.getItem(`nm_meta_token_${orgId}`));
        response = hasMeta
          ? `${companyName} ka Meta Ads token connected hai. Live campaign spend aur leads breakdown dekhne ke liye Meta Ads & Spend ya Analytics & ROI tab open karein.`
          : `${companyName} me abhi koi Meta Ad Account connect nahi hai (Spend: ₹0, Leads: 0). Meta Ads & Spend page se apna Meta account connect karein.`;
      } else {
        response = `${companyName} Marketing Summary: ${businesses.length} active unit(s), ${gmbLocs.length} GMB profile(s) (${gmbReviews.length} reviews), ${fbPages.length} Facebook page(s), aur ${ytChannels.length} YouTube channel(s) connected hain. Koi bhi naya channel connect karne par live insights turant update ho jayenge.`;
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
    }, 500);
  };

  return (
    <PageContainer
      title={`${companyName} — AI Marketing Intelligence`}
      subtitle={`Context-Aware Decision Support Across ${businesses.length} Active Workspace Unit(s)`}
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
