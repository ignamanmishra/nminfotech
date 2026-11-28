import React, { useState } from 'react';
import { PageContainer } from '@/layouts/PageContainer';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useBusiness } from '@/hooks/useBusiness';
import {
  Instagram,
  Facebook,
  Youtube,
  Star,
  Bot,
  Send,
} from 'lucide-react';

interface InboxMessage {
  id: string;
  platform: 'instagram' | 'facebook' | 'youtube' | 'google_review';
  author: string;
  businessId: string;
  businessName: string;
  text: string;
  receivedAt: string;
  sentiment: 'positive' | 'neutral' | 'negative' | 'critical';
  intent: 'appointment' | 'pricing' | 'complaint' | 'medical' | 'appreciation';
  priority: 'low' | 'normal' | 'high' | 'critical';
  status: 'unanswered' | 'drafted' | 'approved' | 'resolved';
  aiDraftReply?: string;
  finalReply?: string;
}

const INITIAL_MESSAGES: InboxMessage[] = [
  {
    id: 'msg-1',
    platform: 'google_review',
    author: 'Rajesh Malviya',
    businessId: 'sbh-women',
    businessName: 'SBH Women Hospital',
    text: 'Visited OPD yesterday for ultrasound. Had to wait 45 minutes past my appointment time without clear communication.',
    receivedAt: '2 hours ago',
    sentiment: 'negative',
    intent: 'complaint',
    priority: 'high',
    status: 'unanswered',
    aiDraftReply:
      'Dear Rajesh Ji, we sincerely regret the delay experienced during your visit yesterday. Patient comfort and timely care are our highest priorities. Our patient relations desk has escalated this to our OPD coordinator to review scheduling on that shift. Please allow our manager to contact you directly at your convenience.',
  },
  {
    id: 'msg-2',
    platform: 'instagram',
    author: '@priya_sharma_92',
    businessId: 'sbh-eye',
    businessName: 'SBH Eye Hospital',
    text: 'What is the recovery time after Contoura Lasik? Can I resume laptop work in 2 days?',
    receivedAt: '4 hours ago',
    sentiment: 'neutral',
    intent: 'appointment',
    priority: 'normal',
    status: 'drafted',
    aiDraftReply:
      'Hello Priya! Most patients resume normal screen work within 24 to 48 hours following blade-free Contoura Lasik. We invite you for a 30-minute pre-procedure corneal topography scan at SBH Eye Hospital. Call our direct helpline +91 98765 43210 to book your slot!',
  },
  {
    id: 'msg-3',
    platform: 'facebook',
    author: 'Sunita Jain',
    businessId: 'sbh-skin',
    businessName: 'SBH Skin Clinic',
    text: 'Do you have laser treatments for acne scars? What is the package price?',
    receivedAt: '6 hours ago',
    sentiment: 'neutral',
    intent: 'pricing',
    priority: 'normal',
    status: 'unanswered',
    aiDraftReply:
      'Hello Sunita Ji! Yes, SBH Skin Clinic provides US-FDA approved Fractional CO2 & Pico Laser therapies for acne scar resurfacing. Exact treatment sessions are customized following clinical consultation. Our current festive package starts from ₹3,500/session. Please DM your contact number for booking.',
  },
  {
    id: 'msg-4',
    platform: 'youtube',
    author: 'Deepak Verma',
    businessId: 'sbh-eye',
    businessName: 'SBH Eye Hospital',
    text: 'Very informative video by Dr. Sharma! My mother had cataract surgery here last month, excellent care.',
    receivedAt: '1 day ago',
    sentiment: 'positive',
    intent: 'appreciation',
    priority: 'low',
    status: 'resolved',
    finalReply: 'Thank you Deepak Ji! Wishing your mother continued good health and clear vision.',
  },
];

export const UnifiedInbox: React.FC = () => {
  const { selectedBusinessId, isAllBusinesses } = useBusiness();

  const [messages, setMessages] = useState<InboxMessage[]>(INITIAL_MESSAGES);
  const [selectedMessage, setSelectedMessage] = useState<InboxMessage | null>(INITIAL_MESSAGES[0]);
  const [filterSentiment, setFilterSentiment] = useState('all');
  const [replyText, setReplyText] = useState(INITIAL_MESSAGES[0]?.aiDraftReply || '');

  const filteredMessages = messages.filter((m) => {
    const matchesBusiness = isAllBusinesses || m.businessId === selectedBusinessId;
    const matchesSentiment = filterSentiment === 'all' || m.sentiment === filterSentiment;
    return matchesBusiness && matchesSentiment;
  });

  const handleSelectMessage = (msg: InboxMessage) => {
    setSelectedMessage(msg);
    setReplyText(msg.aiDraftReply || msg.finalReply || '');
  };

  const handleSendReply = () => {
    if (!selectedMessage || !replyText) return;
    setMessages(
      messages.map((m) =>
        m.id === selectedMessage.id
          ? { ...m, status: 'resolved', finalReply: replyText }
          : m
      )
    );
    alert('Reply published via platform API adapter! Audit log recorded.');
  };

  return (
    <PageContainer
      title="Unified Social & Reputation Inbox"
      subtitle="Omnichannel Message Aggregation, AI Sentiment Tagging & Approved Reply Desks"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[720px]">
        {/* Left Messages List */}
        <div className="lg:col-span-5 flex flex-col fluent-card p-4 space-y-3 overflow-hidden">
          {/* Filter Bar */}
          <div className="flex items-center justify-between pb-2 border-b border-[#f0f1f8]">
            <span className="text-xs font-black uppercase tracking-wider text-slate-800">
              Conversations ({filteredMessages.length})
            </span>
            <select
              value={filterSentiment}
              onChange={(e) => setFilterSentiment(e.target.value)}
              className="text-xs font-bold text-slate-600 bg-[#f8fafc] border border-slate-200 rounded-lg px-2 py-1"
            >
              <option value="all">All Sentiments</option>
              <option value="negative">Negative / Complaints</option>
              <option value="appointment">Appointments</option>
              <option value="positive">Positive Feedback</option>
            </select>
          </div>

          <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
            {filteredMessages.map((msg) => {
              const isSelected = selectedMessage?.id === msg.id;
              return (
                <div
                  key={msg.id}
                  onClick={() => handleSelectMessage(msg)}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer space-y-1.5 ${
                    isSelected
                      ? 'bg-[#eff0fe] border-[#7065f0]/40 shadow-xs'
                      : 'bg-white border-[#f0f1f8] hover:bg-[#f8fafc]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 font-bold text-xs text-slate-900">
                      {msg.platform === 'instagram' && <Instagram className="w-3.5 h-3.5 text-pink-600" />}
                      {msg.platform === 'facebook' && <Facebook className="w-3.5 h-3.5 text-blue-600" />}
                      {msg.platform === 'youtube' && <Youtube className="w-3.5 h-3.5 text-red-600" />}
                      {msg.platform === 'google_review' && <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />}
                      <span>{msg.author}</span>
                    </div>
                    <Badge
                      variant={
                        msg.sentiment === 'negative'
                          ? 'danger'
                          : msg.sentiment === 'positive'
                          ? 'success'
                          : 'default'
                      }
                      size="sm"
                    >
                      {msg.sentiment}
                    </Badge>
                  </div>
                  <div className="text-[10px] text-slate-400 font-medium">
                    {msg.businessName} • {msg.receivedAt}
                  </div>
                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {msg.text}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Active Message & Reply Desk */}
        <div className="lg:col-span-7 flex flex-col fluent-card p-6 justify-between space-y-4 overflow-y-auto">
          {selectedMessage ? (
            <>
              <div className="space-y-4">
                {/* Header */}
                <div className="flex items-center justify-between pb-3 border-b border-[#f0f1f8]">
                  <div>
                    <h3 className="text-sm font-black text-slate-900">
                      Inbound from {selectedMessage.author}
                    </h3>
                    <div className="text-xs text-slate-500">
                      Platform: <strong className="text-slate-800">{selectedMessage.platform}</strong> • Unit: <strong className="text-[#7065f0]">{selectedMessage.businessName}</strong>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="primary" size="sm">
                      Intent: {selectedMessage.intent}
                    </Badge>
                    <Badge
                      variant={selectedMessage.priority === 'high' ? 'danger' : 'default'}
                      size="sm"
                    >
                      Priority: {selectedMessage.priority}
                    </Badge>
                  </div>
                </div>

                {/* Original Message Box */}
                <div className="p-4 rounded-2xl bg-[#f8fafc] border border-[#f0f1f8] space-y-2">
                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                    Patient / User Comment
                  </span>
                  <p className="text-xs sm:text-sm text-slate-800 leading-relaxed font-medium">
                    "{selectedMessage.text}"
                  </p>
                </div>

                {/* AI Draft Suggestion */}
                <div className="p-4 rounded-2xl bg-teal-50/60 border border-teal-100 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-widest text-[#3bb7b8] flex items-center gap-1.5">
                      <Bot className="w-3.5 h-3.5" />
                      AI Guardrailed Response Draft
                    </span>
                    <button
                      onClick={() => setReplyText(selectedMessage.aiDraftReply || '')}
                      className="text-[10px] font-bold text-[#7065f0] hover:underline"
                    >
                      Insert Draft Into Editor
                    </button>
                  </div>
                  <p className="text-xs text-teal-950 leading-relaxed">
                    {selectedMessage.aiDraftReply}
                  </p>
                </div>

                {/* Reply Editor */}
                <div className="space-y-2 pt-2">
                  <label className="text-xs font-bold text-slate-700">
                    Official Hospital Response
                  </label>
                  <textarea
                    rows={5}
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Type official verified response..."
                    className="w-full p-3.5 rounded-xl border border-slate-200 focus:border-[#7065f0] text-xs text-slate-800 leading-relaxed"
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-4 border-t border-[#f0f1f8]">
                <span className="text-xs text-slate-500 font-medium">
                  {selectedMessage.sentiment === 'negative'
                    ? '⚠️ Negative review reply requires human approval'
                    : 'Ready to dispatch'}
                </span>
                <div className="flex items-center gap-3">
                  <Button
                    variant="outline"
                    size="md"
                    onClick={() => alert('Message assigned to OPD Manager.')}
                  >
                    Reassign Desk
                  </Button>
                  <Button
                    variant="primary"
                    size="md"
                    onClick={handleSendReply}
                    className="flex items-center gap-1.5"
                  >
                    <Send className="w-4 h-4" />
                    Approve & Publish Reply
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <div className="text-center py-20 text-slate-400 text-xs">
              Select a conversation to review details.
            </div>
          )}
        </div>
      </div>
    </PageContainer>
  );
};
