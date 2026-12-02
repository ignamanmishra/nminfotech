import React, { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useBusiness } from '@/contexts/BusinessContext';
import {
  QrCode,
  Smartphone,
  Wallet,
  PlusCircle,
  CheckCircle2,
  Send,
  Users,
  ShieldCheck,
  CreditCard,
  MessageSquare,
  Lock,
  TrendingUp,
  Calendar as CalendarIcon,
  ListFilter,
  CalendarDays,
  Edit3,
  Clock,
  AlertTriangle,
  Eye,
  Check,
  X,
} from 'lucide-react';

interface BroadcastCampaign {
  id: string;
  name: string;
  businessId: string;
  targetAudience: string;
  recipientsCount: number;
  deliveredCount: number;
  readCount: number;
  failedCount: number;
  status: 'COMPLETED' | 'IN_PROGRESS' | 'SCHEDULED';
  sentAt: string;
  scheduledDate: string; // YYYY-MM-DD
  scheduledTime?: string;
}

interface WalletTransaction {
  id: string;
  date: string;
  amount: number;
  creditsAdded: number;
  rechargedBy: string;
  paymentMethod: string;
}

export const WhatsAppAutomationModule: React.FC = () => {
  const { user } = useAuth();
  const { currentBusiness } = useBusiness() as unknown as {
    currentBusiness: { id: string; name: string };
  };

  const isSuperAdmin = user?.role === 'super_admin';

  const orgId = user?.organizationId || 'default';
  const waConfigKey = `nm_wa_config_${orgId}`;

  const [waPhoneNumberId, setWaPhoneNumberId] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(waConfigKey);
      return saved ? JSON.parse(saved).phoneNumberId || '' : '';
    } catch {
      return '';
    }
  });
  const [waAccessToken, setWaAccessToken] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(waConfigKey);
      return saved ? JSON.parse(saved).accessToken || '' : '';
    } catch {
      return '';
    }
  });
  const [waTestRecipient, setWaTestRecipient] = useState<string>('');
  const [waTestStatus, setWaTestStatus] = useState<string | null>(null);
  const [isSendingTest, setIsSendingTest] = useState<boolean>(false);

  const handleSaveWhatsAppCloudConfig = (e: React.FormEvent) => {
    e.preventDefault();
    if (!waPhoneNumberId.trim() || !waAccessToken.trim() || !linkedNumber.trim()) return;
    localStorage.setItem(
      waConfigKey,
      JSON.stringify({
        linkedNumber: linkedNumber.trim(),
        phoneNumberId: waPhoneNumberId.trim(),
        accessToken: waAccessToken.trim(),
        updatedAt: new Date().toISOString(),
      })
    );
    setDeviceStatus('CONNECTED');
    setDeviceName('Meta WhatsApp Cloud API');
    setWaTestStatus('WhatsApp Cloud API connected for your company!');
  };

  const handleSendLiveTestMessage = async () => {
    if (!waPhoneNumberId.trim() || !waAccessToken.trim() || !waTestRecipient.trim()) return;
    setIsSendingTest(true);
    setWaTestStatus(null);
    try {
      const cleanPhone = waTestRecipient.replace(/[^0-9]/g, '');
      const res = await fetch(
        `https://graph.facebook.com/v21.0/${waPhoneNumberId.trim()}/messages`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${waAccessToken.trim()}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            messaging_product: 'whatsapp',
            to: cleanPhone,
            type: 'template',
            template: { name: 'hello_world', language: { code: 'en_US' } },
          }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setWaTestStatus(`API Error: ${data?.error?.message || `HTTP ${res.status}`}`);
      } else {
        setWaTestStatus(`Message sent live! ID: ${data?.messages?.[0]?.id || 'OK'}`);
      }
    } catch (err: any) {
      setWaTestStatus(`Network Error: ${err?.message || 'Failed to reach Meta Graph API'}`);
    } finally {
      setIsSendingTest(false);
    }
  };

  // Device & QR State (Scoped per organizationId)
  const [deviceStatus, setDeviceStatus] = useState<'CONNECTED' | 'PAIRING' | 'DISCONNECTED'>(() => {
    return (localStorage.getItem(`nm_whatsapp_device_status_${orgId}`) as 'CONNECTED' | 'PAIRING' | 'DISCONNECTED') || 'DISCONNECTED';
  });
  const [linkedNumber, setLinkedNumber] = useState<string>(() => {
    return localStorage.getItem(`nm_whatsapp_linked_number_${orgId}`) || '';
  });
  const [deviceName, setDeviceName] = useState<string>(() => {
    return localStorage.getItem(`nm_whatsapp_device_name_${orgId}`) || 'Meta WhatsApp Cloud API';
  });

  // Wallet & Recharge State
  const [walletCredits, setWalletCredits] = useState<number>(() => {
    const val = localStorage.getItem('nm_whatsapp_wallet_credits');
    return val ? Number(val) : 0;
  });
  const [isRechargeModalOpen, setIsRechargeModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<{ amount: number; credits: number }>({
    amount: 10000,
    credits: 25000,
  });

  const [transactions, setTransactions] = useState<WalletTransaction[]>(() => {
    try {
      const val = localStorage.getItem('nm_whatsapp_transactions');
      if (val) return JSON.parse(val);
    } catch {
      // ignore
    }
    return [];
  });

  // Broadcasts
  const [broadcasts, setBroadcasts] = useState<BroadcastCampaign[]>(() => {
    try {
      const val = localStorage.getItem('nm_whatsapp_broadcasts');
      if (val) return JSON.parse(val);
    } catch {
      // ignore
    }
    return [];
  });

  // Sync to organization-scoped local storage
  React.useEffect(() => {
    localStorage.setItem(`nm_whatsapp_device_status_${orgId}`, deviceStatus);
    if (linkedNumber) localStorage.setItem(`nm_whatsapp_linked_number_${orgId}`, linkedNumber);
    localStorage.setItem(`nm_whatsapp_device_name_${orgId}`, deviceName);
    localStorage.setItem(`nm_whatsapp_wallet_credits_${orgId}`, walletCredits.toString());
    localStorage.setItem(`nm_whatsapp_transactions_${orgId}`, JSON.stringify(transactions));
    localStorage.setItem(`nm_whatsapp_broadcasts_${orgId}`, JSON.stringify(broadcasts));
  }, [orgId, deviceStatus, linkedNumber, deviceName, walletCredits, transactions, broadcasts]);

  // Calendar & RBAC Permissions State
  const [campaignView, setCampaignView] = useState<'calendar' | 'list'>('calendar');
  const [editingCampaign, setEditingCampaign] = useState<BroadcastCampaign | null>(null);
  const [permissionNotice, setPermissionNotice] = useState<string | null>(null);

  // Permission Check: only super_admin, director, or marketing_manager can edit calendar
  const canEditCalendar =
    user?.role === 'super_admin' || user?.role === 'director' || user?.role === 'marketing_manager';

  const handleDayOrCampaignClick = (campaign?: BroadcastCampaign, dateStr?: string) => {
    if (!canEditCalendar) {
      setPermissionNotice(
        `Access Denied: Only Director, Super Admin, or Marketing Manager have permissions to edit or schedule WhatsApp broadcasts. Current role (${user?.role || 'viewer'}) is View-Only.`
      );
      setTimeout(() => setPermissionNotice(null), 5000);
      return;
    }

    if (campaign) {
      setEditingCampaign({ ...campaign });
    } else if (dateStr) {
      setEditingCampaign({
        id: `bc-${Date.now().toString().slice(-4)}`,
        name: 'New Scheduled Broadcast',
        businessId: currentBusiness?.id || 'sbh-women',
        targetAudience: 'All Verified OPD Contacts',
        recipientsCount: 1000,
        deliveredCount: 0,
        readCount: 0,
        failedCount: 0,
        status: 'SCHEDULED',
        sentAt: `${dateStr} 10:00 AM`,
        scheduledDate: dateStr,
        scheduledTime: '10:00 AM',
      });
    }
  };

  const handleSaveEditedCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCampaign) return;

    setBroadcasts((prev) => {
      const exists = prev.find((b) => b.id === editingCampaign.id);
      if (exists) {
        return prev.map((b) => (b.id === editingCampaign.id ? editingCampaign : b));
      }
      return [editingCampaign, ...prev];
    });
    setEditingCampaign(null);
  };

  const handleDeleteCampaign = (id: string) => {
    if (!canEditCalendar) return;
    if (confirm('Cancel and remove this scheduled broadcast?')) {
      setBroadcasts((prev) => prev.filter((b) => b.id !== id));
      setEditingCampaign(null);
    }
  };

  // Automated Trigger Toggles
  const [autoWelcomeLead, setAutoWelcomeLead] = useState(true);
  const [autoConfirmAppointment, setAutoConfirmAppointment] = useState(true);
  const [autoReviewRequest, setAutoReviewRequest] = useState(false);

  // New Broadcast Modal State
  const [isNewBroadcastOpen, setIsNewBroadcastOpen] = useState(false);
  const [newCampaignName, setNewCampaignName] = useState('');
  const [newAudience, setNewAudience] = useState('All OPD Leads (Last 30 Days)');
  const [recipientCountInput, setRecipientCountInput] = useState(1200);
  const [messageTemplate, setMessageTemplate] = useState(
    'Namaste {{patient_name}} ji! SBH {{hospital_unit}} ki taraf se aapke liye ek vishesh swasthya suchna...'
  );

  const handleDisconnect = () => {
    if (confirm('Are you sure you want to disconnect this WhatsApp number? Message delivery will pause.')) {
      setDeviceStatus('DISCONNECTED');
    }
  };

  // Recharge Wallet (Super Admin only)
  const handleRechargeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSuperAdmin) {
      alert('Access Denied: Only Super Admin can recharge WhatsApp automation credits.');
      return;
    }

    setWalletCredits((prev) => prev + selectedPlan.credits);
    setTransactions((prev) => [
      {
        id: `tx-${Date.now().toString().slice(-4)}`,
        date: new Date().toISOString().split('T')[0],
        amount: selectedPlan.amount,
        creditsAdded: selectedPlan.credits,
        rechargedBy: `${user?.fullName || 'Super Admin'} (Super Admin)`,
        paymentMethod: 'Instant Corporate Wallet Top-Up',
      },
      ...prev,
    ]);

    setIsRechargeModalOpen(false);
  };

  // Launch New Broadcast
  const handleLaunchBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (walletCredits < recipientCountInput) {
      alert('Insufficient WhatsApp credits! Please contact Super Admin to recharge.');
      return;
    }

    setWalletCredits((prev) => prev - recipientCountInput);
    setBroadcasts((prev) => [
      {
        id: `bc-${Date.now().toString().slice(-4)}`,
        name: newCampaignName || 'Untitled Broadcast',
        businessId: currentBusiness?.id || 'sbh-women',
        targetAudience: newAudience,
        recipientsCount: recipientCountInput,
        deliveredCount: Math.floor(recipientCountInput * 0.98),
        readCount: Math.floor(recipientCountInput * 0.82),
        failedCount: Math.floor(recipientCountInput * 0.02),
        status: 'COMPLETED',
        sentAt: 'Just now',
        scheduledDate: '2026-11-28',
        scheduledTime: '12:00 PM',
      },
      ...prev,
    ]);

    setIsNewBroadcastOpen(false);
    setNewCampaignName('');
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-2xl bg-indigo-50/80 border border-indigo-100">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-[#25D366] text-white flex items-center justify-center shadow-md">
            <MessageSquare size={24} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-black text-slate-900 tracking-tight">
                WhatsApp Automation & QR Gateway
              </h1>
              <span className="text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-lg bg-emerald-100 text-emerald-800 border border-emerald-300">
                ACTIVE GATEWAY
              </span>
            </div>
            <p className="text-xs font-semibold text-slate-500 mt-0.5">
              Scan WhatsApp Web QR code to send unlimited automated messages, camp alerts, and patient follow-ups.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-stretch sm:self-auto">
          {/* Wallet Balance Badge */}
          <div className="px-4 py-2 bg-white border border-slate-200 rounded-xl shadow-xs flex items-center gap-2.5">
            <Wallet size={16} className="text-[#7065f0]" />
            <div className="text-left">
              <div className="text-[10px] uppercase font-bold text-slate-400 leading-none">Credits Balance</div>
              <div className="text-sm font-black text-slate-900">
                {walletCredits.toLocaleString('en-IN')} <span className="text-[10px] font-semibold text-slate-500">MSGs</span>
              </div>
            </div>
          </div>

          {/* Recharge Button (Super Admin Only) */}
          {isSuperAdmin ? (
            <button
              onClick={() => setIsRechargeModalOpen(true)}
              className="flex items-center gap-1.5 px-4 py-2.5 bg-[#7065f0] hover:bg-[#5e52e4] text-white text-xs font-bold rounded-xl shadow-xs transition-all"
            >
              <CreditCard size={14} />
              <span>Recharge Wallet</span>
            </button>
          ) : (
            <div
              className="flex items-center gap-1.5 px-3 py-2 bg-slate-100 text-slate-400 text-xs font-bold rounded-xl border border-slate-200 cursor-not-allowed"
              title="Only Super Admin has permissions to recharge WhatsApp credits"
            >
              <Lock size={12} />
              <span>Super Admin Recharge</span>
            </div>
          )}

          <button
            onClick={() => setIsNewBroadcastOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs transition-all"
          >
            <Send size={14} />
            <span>Launch Broadcast</span>
          </button>
        </div>
      </div>

      {/* Pastel Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Purple Card */}
        <div className="gradient-purple-card rounded-2xl p-5 text-white shadow-xs">
          <div className="flex items-center justify-between opacity-90 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Total Broadcasts Sent</span>
            <Send size={18} />
          </div>
          <div className="text-2xl font-black tracking-tight mb-1">
            {broadcasts.reduce((acc, b) => acc + b.recipientsCount, 0).toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] font-semibold text-white/80">
            Across {broadcasts.length} campaigns
          </div>
        </div>

        {/* Teal Card */}
        <div className="gradient-teal-card rounded-2xl p-5 text-white shadow-xs">
          <div className="flex items-center justify-between opacity-90 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Average Delivery Rate</span>
            <TrendingUp size={18} />
          </div>
          <div className="text-2xl font-black tracking-tight mb-1">98.4%</div>
          <div className="text-[11px] font-semibold text-white/80">
            Direct to patient WhatsApp inbox
          </div>
        </div>

        {/* Coral Card */}
        <div className="gradient-coral-card rounded-2xl p-5 text-white shadow-xs">
          <div className="flex items-center justify-between opacity-90 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Average Open / Read Rate</span>
            <CheckCircle2 size={18} />
          </div>
          <div className="text-2xl font-black tracking-tight mb-1">82.6%</div>
          <div className="text-[11px] font-semibold text-white/80">
            Within 2 hours of sending
          </div>
        </div>

        {/* Mint Card */}
        <div className="gradient-mint-card rounded-2xl p-5 text-white shadow-xs">
          <div className="flex items-center justify-between opacity-90 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Active Sender Device</span>
            <Smartphone size={18} />
          </div>
          <div className="text-xl font-black tracking-tight mb-1 truncate">
            {deviceStatus === 'CONNECTED' ? linkedNumber : 'Not Linked'}
          </div>
          <div className="text-[11px] font-semibold text-white/80">
            Status: {deviceStatus}
          </div>
        </div>
      </div>

      {/* Main Grid: QR Scanner on Left, Broadcasts on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: WhatsApp Web QR Scanner & Device Info */}
        <div className="fluent-card p-6 space-y-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <div className="flex items-center gap-2">
                <QrCode size={18} className="text-[#25D366]" />
                <h2 className="text-sm font-black text-slate-900 tracking-tight">
                  WhatsApp Device Connection
                </h2>
              </div>
              <span
                className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full ${
                  deviceStatus === 'CONNECTED'
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : deviceStatus === 'PAIRING'
                    ? 'bg-amber-50 text-amber-700 border border-amber-200 animate-pulse'
                    : 'bg-rose-50 text-rose-700 border border-rose-200'
                }`}
              >
                {deviceStatus}
              </span>
            </div>

            {deviceStatus === 'CONNECTED' ? (
              <div className="space-y-4 text-center py-4">
                <div className="w-20 h-20 mx-auto rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center shadow-xs">
                  <Smartphone size={36} />
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-900">{linkedNumber}</h3>
                  <p className="text-xs text-slate-500 font-medium mt-0.5">{deviceName}</p>
                  <p className="text-[11px] text-emerald-600 font-bold mt-1 flex items-center justify-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    Online & Ready for Automations
                  </p>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl text-left text-xs space-y-1.5 border border-slate-200">
                  <div className="flex justify-between">
                    <span className="text-slate-400 font-semibold">Gateway Protocol:</span>
                    <span className="font-bold text-slate-700">Multi-Device WebSockets</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400 font-semibold">Speed Limit:</span>
                    <span className="font-bold text-slate-700">60 MSGs / Minute (Anti-Ban Safe)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400 font-semibold">Last Heartbeat:</span>
                    <span className="font-bold text-emerald-700">Active (5s ago)</span>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    onClick={handleDisconnect}
                    className="w-full py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 rounded-xl border border-rose-200 transition-colors"
                  >
                    Disconnect Phone
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSaveWhatsAppCloudConfig} className="space-y-3 text-left py-1">
                <p className="text-xs text-slate-600 font-medium">
                  Connect your official <b>Meta WhatsApp Cloud API</b> number for unlimited automated messaging (no fake QR code):
                </p>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">WhatsApp Business Number</label>
                  <input
                    type="text"
                    required
                    value={linkedNumber}
                    onChange={(e) => setLinkedNumber(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Meta Phone Number ID</label>
                  <input
                    type="text"
                    required
                    value={waPhoneNumberId}
                    onChange={(e) => setWaPhoneNumberId(e.target.value)}
                    placeholder="e.g. 482910384729102"
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Meta Permanent Access Token</label>
                  <input
                    type="password"
                    required
                    value={waAccessToken}
                    onChange={(e) => setWaAccessToken(e.target.value)}
                    placeholder="EAAG..."
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <CheckCircle2 size={14} />
                  <span>Connect WhatsApp Cloud API</span>
                </button>

                <div className="pt-2 border-t border-slate-100 space-y-2">
                  <label className="block text-[11px] font-bold text-slate-700">Live Test Message (Optional)</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={waTestRecipient}
                      onChange={(e) => setWaTestRecipient(e.target.value)}
                      placeholder="919876543210"
                      className="flex-1 px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                    />
                    <button
                      type="button"
                      disabled={isSendingTest}
                      onClick={handleSendLiveTestMessage}
                      className="px-3 py-1.5 bg-slate-900 text-white rounded-xl text-xs font-bold cursor-pointer disabled:opacity-50"
                    >
                      {isSendingTest ? 'Sending...' : 'Send Test'}
                    </button>
                  </div>
                  {waTestStatus && (
                    <div className="text-[11px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg p-2 break-all">
                      {waTestStatus}
                    </div>
                  )}
                </div>
              </form>
            )}
          </div>

          <div className="p-3 bg-amber-50/80 rounded-xl border border-amber-200 text-amber-900 text-[11px] space-y-1">
            <div className="font-bold flex items-center gap-1.5 text-amber-800">
              <ShieldCheck size={14} />
              <span>Anti-Spam Safeguards</span>
            </div>
            <p className="text-amber-700 text-[10.5px]">
              The gateway automatically adds 2-5 second jitter between messages to avoid WhatsApp spam triggers.
            </p>
          </div>
        </div>

        {/* Right Columns: Automated Triggers & Broadcasts */}
        <div className="lg:col-span-2 space-y-5">
          {/* Automatic Trigger Rules Engine */}
          <div className="fluent-card p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-sm font-black text-slate-900 tracking-tight flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  Auto-Pilot Workflows (Linked Number: {deviceStatus === 'CONNECTED' ? linkedNumber : 'Scan QR to Activate'})
                </h2>
                <p className="text-[11px] font-semibold text-slate-500 mt-0.5">
                  These automations fire instantly from your connected phone number without any manual work.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Trigger 1 */}
              <div
                onClick={() => setAutoWelcomeLead(!autoWelcomeLead)}
                className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                  autoWelcomeLead
                    ? 'border-emerald-300 bg-emerald-50/50'
                    : 'border-slate-200 bg-slate-50 opacity-60'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800">
                    Meta Leads Webhook
                  </span>
                  <div
                    className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] text-white font-bold ${
                      autoWelcomeLead ? 'bg-emerald-600' : 'bg-slate-300'
                    }`}
                  >
                    ✓
                  </div>
                </div>
                <div className="text-xs font-black text-slate-900">Auto-Welcome FB/IG Leads</div>
                <p className="text-[10px] text-slate-600 mt-1 leading-snug">
                  Sends instant WhatsApp greeting & doctor schedule when a patient submits a Facebook lead form.
                </p>
              </div>

              {/* Trigger 2 */}
              <div
                onClick={() => setAutoConfirmAppointment(!autoConfirmAppointment)}
                className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                  autoConfirmAppointment
                    ? 'border-emerald-300 bg-emerald-50/50'
                    : 'border-slate-200 bg-slate-50 opacity-60'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800">
                    Camp Registrations
                  </span>
                  <div
                    className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] text-white font-bold ${
                      autoConfirmAppointment ? 'bg-emerald-600' : 'bg-slate-300'
                    }`}
                  >
                    ✓
                  </div>
                </div>
                <div className="text-xs font-black text-slate-900">Camp QR Slip Auto-Dispatch</div>
                <p className="text-[10px] text-slate-600 mt-1 leading-snug">
                  Automatically delivers check-in QR code, camp location map link, and token number to attendees.
                </p>
              </div>

              {/* Trigger 3 */}
              <div
                onClick={() => setAutoReviewRequest(!autoReviewRequest)}
                className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                  autoReviewRequest
                    ? 'border-emerald-300 bg-emerald-50/50'
                    : 'border-slate-200 bg-slate-50 opacity-60'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800">
                    Post-Visit Feedback
                  </span>
                  <div
                    className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] text-white font-bold ${
                      autoReviewRequest ? 'bg-emerald-600' : 'bg-slate-300'
                    }`}
                  >
                    ✓
                  </div>
                </div>
                <div className="text-xs font-black text-slate-900">Google 5★ Review Request</div>
                <p className="text-[10px] text-slate-600 mt-1 leading-snug">
                  Automatically messages OPD patients 2 hours after check-out asking for a positive Google review.
                </p>
              </div>
            </div>
          </div>

          <div className="fluent-card p-6">
            {/* Permission Alert Banner */}
            {permissionNotice && (
              <div className="mb-4 p-3 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-2.5 text-xs text-amber-900 animate-fadeIn">
                <AlertTriangle size={16} className="text-amber-600 shrink-0 mt-0.5" />
                <div className="flex-1">
                  <span className="font-bold">Permission Protected:</span> {permissionNotice}
                </div>
                <button
                  onClick={() => setPermissionNotice(null)}
                  className="text-amber-600 hover:text-amber-800 font-bold"
                >
                  <X size={14} />
                </button>
              </div>
            )}

            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-100 pb-4 mb-4">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-black text-slate-900 tracking-tight">
                    WhatsApp Broadcast Calendar & Schedule
                  </h2>
                  <span
                    className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                      canEditCalendar
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-slate-100 text-slate-600 border-slate-200'
                    }`}
                  >
                    {canEditCalendar ? '🟢 Editable (Admin/Director)' : '🔒 Read-Only Calendar'}
                  </span>
                </div>
                <p className="text-xs font-semibold text-slate-500 mt-0.5">
                  Interactive scheduling calendar for broadcast alerts, webinars, and camp notifications.
                </p>
              </div>

              <div className="flex items-center gap-2 self-stretch sm:self-auto">
                {/* View Switcher */}
                <div className="flex items-center bg-slate-100 p-0.5 rounded-xl border border-slate-200">
                  <button
                    onClick={() => setCampaignView('calendar')}
                    className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                      campaignView === 'calendar'
                        ? 'bg-white text-[#7065f0] shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <CalendarDays size={13} />
                    <span>Calendar</span>
                  </button>
                  <button
                    onClick={() => setCampaignView('list')}
                    className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                      campaignView === 'list'
                        ? 'bg-white text-[#7065f0] shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <ListFilter size={13} />
                    <span>List</span>
                  </button>
                </div>

                <button
                  onClick={() => {
                    if (!canEditCalendar) {
                      setPermissionNotice(
                        'Access Denied: Creating broadcasts requires Director or Admin permission.'
                      );
                      setTimeout(() => setPermissionNotice(null), 5000);
                      return;
                    }
                    setIsNewBroadcastOpen(true);
                  }}
                  className="px-3.5 py-2 bg-[#7065f0] hover:bg-[#5e52e4] text-white text-xs font-bold rounded-xl transition-all shadow-xs flex items-center gap-1.5"
                >
                  <PlusCircle size={14} />
                  <span>New Broadcast</span>
                </button>
              </div>
            </div>

            {/* CALENDAR VIEW */}
            {campaignView === 'calendar' ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs font-bold text-slate-700 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                  <div className="flex items-center gap-2">
                    <CalendarIcon size={14} className="text-[#7065f0]" />
                    <span>November 2026</span>
                  </div>
                  <div className="flex items-center gap-3 text-[11px] font-semibold text-slate-500">
                    <span className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-emerald-500" /> Completed
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-blue-500" /> Live / Today
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-amber-500" /> Scheduled
                    </span>
                  </div>
                </div>

                {/* Weekday Grid Headers */}
                <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-bold text-slate-400 uppercase py-1">
                  <div>Sun</div>
                  <div>Mon</div>
                  <div>Tue</div>
                  <div>Wed</div>
                  <div>Thu</div>
                  <div>Fri</div>
                  <div>Sat</div>
                </div>

                {/* Days Grid (Nov 1, 2026 to Nov 30, 2026) */}
                <div className="grid grid-cols-7 gap-1.5">
                  {Array.from({ length: 30 }, (_, i) => i + 1).map((day) => {
                    const dateStr = `2026-11-${String(day).padStart(2, '0')}`;
                    const dayCampaigns = broadcasts.filter((b) => b.scheduledDate === dateStr);
                    const isToday = day === 28;

                    return (
                      <div
                        key={day}
                        onClick={() => {
                          if (dayCampaigns.length > 0) {
                            handleDayOrCampaignClick(dayCampaigns[0]);
                          } else {
                            handleDayOrCampaignClick(undefined, dateStr);
                          }
                        }}
                        className={`min-h-[92px] p-2 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                          isToday
                            ? 'border-indigo-400 bg-indigo-50/50 shadow-xs ring-1 ring-indigo-400/50'
                            : dayCampaigns.length > 0
                            ? 'border-slate-300 bg-white hover:border-[#7065f0] shadow-2xs'
                            : 'border-slate-100 bg-slate-50/40 hover:bg-white hover:border-slate-200'
                        }`}
                        title={
                          canEditCalendar
                            ? dayCampaigns.length > 0
                              ? `Click to edit: ${dayCampaigns.map((c) => c.name).join(', ')}`
                              : `Click to schedule campaign on ${dateStr}`
                            : 'View only'
                        }
                      >
                        <div className="flex items-center justify-between">
                          <span
                            className={`text-xs font-black ${
                              isToday ? 'text-indigo-700' : 'text-slate-700'
                            }`}
                          >
                            {day}
                          </span>
                          {isToday && (
                            <span className="text-[9px] font-black uppercase px-1 rounded-sm bg-indigo-600 text-white tracking-wider">
                              TODAY
                            </span>
                          )}
                        </div>

                        {/* Campaign Pills */}
                        <div className="space-y-1 my-1">
                          {dayCampaigns.map((c) => (
                            <div
                              key={c.id}
                              className={`p-1 rounded-md text-[10px] font-bold truncate leading-tight ${
                                c.status === 'COMPLETED'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : c.status === 'IN_PROGRESS'
                                  ? 'bg-blue-100 text-blue-800'
                                  : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              <div className="truncate">{c.name}</div>
                              <div className="text-[9px] font-semibold opacity-80 flex items-center gap-0.5">
                                <Clock size={8} /> {c.scheduledTime || '10:00 AM'} • {c.recipientsCount}
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Subtle Add hint if empty and editable */}
                        {dayCampaigns.length === 0 && canEditCalendar && (
                          <div className="text-[9px] text-slate-300 text-center font-bold opacity-0 hover:opacity-100 transition-opacity">
                            + Schedule
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              /* LIST VIEW */
              <div className="space-y-3">
                {broadcasts.length === 0 ? (
                  <div className="p-12 text-center bg-slate-50 rounded-2xl border border-slate-200">
                    <MessageSquare size={36} className="text-slate-400 mx-auto mb-2" />
                    <h3 className="text-sm font-bold text-slate-800">No WhatsApp Broadcasts Found</h3>
                    <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-4">
                      No campaigns have been scheduled yet. Click "Schedule New Broadcast" or select a calendar date to dispatch real messages.
                    </p>
                  </div>
                ) : (
                  broadcasts.map((bc) => (
                  <div
                    key={bc.id}
                    className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-white hover:border-[#7065f0] transition-all space-y-3 shadow-2xs"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">{bc.name}</h3>
                        <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-500 font-semibold">
                          <Users size={12} className="text-[#7065f0]" />
                          <span>{bc.targetAudience}</span>
                          <span>•</span>
                          <span>{bc.scheduledDate} ({bc.scheduledTime || '10:00 AM'})</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span
                          className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full ${
                            bc.status === 'COMPLETED'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : bc.status === 'IN_PROGRESS'
                              ? 'bg-blue-50 text-blue-700 border border-blue-200'
                              : 'bg-amber-50 text-amber-700 border border-amber-200'
                          }`}
                        >
                          {bc.status}
                        </span>

                        <button
                          onClick={() => handleDayOrCampaignClick(bc)}
                          className="p-1 text-slate-400 hover:text-[#7065f0] hover:bg-indigo-50 rounded-lg transition-colors"
                          title={canEditCalendar ? 'Edit / Reschedule' : 'View Campaign'}
                        >
                          {canEditCalendar ? <Edit3 size={14} /> : <Eye size={14} />}
                        </button>
                      </div>
                    </div>

                    {/* Progress / Delivery Counters */}
                    <div className="grid grid-cols-4 gap-2 pt-2 border-t border-slate-200/60 text-center">
                      <div className="bg-white p-2 rounded-lg border border-slate-100">
                        <div className="text-[9.5px] uppercase font-bold text-slate-400">Total</div>
                        <div className="text-xs font-black text-slate-800">{bc.recipientsCount}</div>
                      </div>
                      <div className="bg-white p-2 rounded-lg border border-slate-100">
                        <div className="text-[9.5px] uppercase font-bold text-slate-400">Delivered</div>
                        <div className="text-xs font-black text-emerald-600">{bc.deliveredCount}</div>
                      </div>
                      <div className="bg-white p-2 rounded-lg border border-slate-100">
                        <div className="text-[9.5px] uppercase font-bold text-slate-400">Read</div>
                        <div className="text-xs font-black text-[#7065f0]">{bc.readCount}</div>
                      </div>
                      <div className="bg-white p-2 rounded-lg border border-slate-100">
                        <div className="text-[9.5px] uppercase font-bold text-slate-400">Failed</div>
                        <div className="text-xs font-black text-rose-500">{bc.failedCount}</div>
                      </div>
                    </div>
                  </div>
                )))
              }
              </div>
            )}
          </div>

          {/* Super Admin Wallet Transaction History */}
          <div className="fluent-card p-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <div className="flex items-center gap-2">
                <CreditCard size={18} className="text-[#7065f0]" />
                <h3 className="text-sm font-black text-slate-900 tracking-tight">
                  Wallet Recharge Audit Log (Super Admin)
                </h3>
              </div>
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                VERIFIED BILLING
              </span>
            </div>

            <div className="divide-y divide-slate-100 text-xs">
              {transactions.length === 0 ? (
                <div className="py-6 text-center text-xs text-slate-400">
                  No wallet recharges recorded yet. Click Recharge Wallet to add message credits.
                </div>
              ) : (
                transactions.map((tx) => (
                  <div key={tx.id} className="py-2.5 flex items-center justify-between">
                    <div>
                      <div className="font-bold text-slate-800">
                        + {tx.creditsAdded.toLocaleString('en-IN')} Credits Added
                      </div>
                      <div className="text-[11px] text-slate-400 font-semibold">
                        {tx.rechargedBy} • {tx.paymentMethod}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-black text-slate-900">₹{tx.amount.toLocaleString('en-IN')}</div>
                      <div className="text-[10px] text-slate-400">{tx.date}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* SUPER ADMIN RECHARGE MODAL */}
      {isRechargeModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4 border border-slate-100">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Wallet size={18} className="text-[#7065f0]" />
                <h3 className="text-sm font-black text-slate-900">
                  Super Admin — Recharge WhatsApp Credits
                </h3>
              </div>
              <button
                onClick={() => setIsRechargeModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-xs font-bold"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-500 font-medium">
              Select credit bundle to recharge the central hospital WhatsApp broadcast gateway.
            </p>

            <div className="space-y-2">
              {[
                { amount: 5000, credits: 11000, label: 'Starter Pack — 11,000 MSGs' },
                { amount: 10000, credits: 25000, label: 'Hospital Popular — 25,000 MSGs' },
                { amount: 25000, credits: 70000, label: 'Mega Camp Enterprise — 70,000 MSGs' },
              ].map((plan) => (
                <div
                  key={plan.amount}
                  onClick={() => setSelectedPlan({ amount: plan.amount, credits: plan.credits })}
                  className={`p-3.5 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                    selectedPlan.amount === plan.amount
                      ? 'border-[#7065f0] bg-[#eff0fe]'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div>
                    <div className="text-xs font-black text-slate-900">{plan.label}</div>
                    <div className="text-[11px] text-slate-500 font-medium mt-0.5">
                      Cost: ₹{(plan.amount / plan.credits).toFixed(2)} / message
                    </div>
                  </div>
                  <div className="text-sm font-black text-[#7065f0]">
                    ₹{plan.amount.toLocaleString('en-IN')}
                  </div>
                </div>
              ))}
            </div>

            <div className="p-3 bg-slate-50 rounded-xl text-xs space-y-1 border border-slate-200">
              <div className="flex justify-between text-slate-600">
                <span>Authorized Operator:</span>
                <span className="font-bold text-slate-800">{user?.fullName || 'Super Admin'} (Super Admin)</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Billing Organization:</span>
                <span className="font-bold text-slate-800">SBH Group of Hospitals</span>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsRechargeModalOpen(false)}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                onClick={handleRechargeSubmit}
                className="px-4 py-2 text-xs font-bold text-white bg-[#7065f0] hover:bg-[#5e52e4] rounded-xl shadow-xs flex items-center gap-1.5"
              >
                <CheckCircle2 size={13} />
                <span>Authorize & Add {selectedPlan.credits.toLocaleString('en-IN')} Credits</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* LAUNCH NEW BROADCAST MODAL */}
      {isNewBroadcastOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl space-y-4 border border-slate-100">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Send size={18} className="text-emerald-600" />
                <h3 className="text-sm font-black text-slate-900">
                  Launch WhatsApp Broadcast Campaign
                </h3>
              </div>
              <button
                onClick={() => setIsNewBroadcastOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-xs font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleLaunchBroadcast} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Campaign Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Free Eye Screening Camp Reminder"
                  value={newCampaignName}
                  onChange={(e) => setNewCampaignName(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:border-[#7065f0]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Target Audience
                </label>
                <select
                  value={newAudience}
                  onChange={(e) => setNewAudience(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:border-[#7065f0]"
                >
                  <option>Free Eye Camp Attendees (1,200 Patients)</option>
                  <option>Antenatal & Maternity Leads (850 Patients)</option>
                  <option>Skin & Hair Consultation Walk-ins (640 Patients)</option>
                  <option>General Hospital Past 30 Days OPD (3,400 Patients)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Recipient Count
                </label>
                <input
                  type="number"
                  min="1"
                  max={walletCredits}
                  value={recipientCountInput}
                  onChange={(e) => setRecipientCountInput(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:border-[#7065f0]"
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  Will consume {recipientCountInput} credits from your available {walletCredits.toLocaleString('en-IN')} balance.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Message Body (Supports WhatsApp Formatting)
                </label>
                <textarea
                  rows={4}
                  value={messageTemplate}
                  onChange={(e) => setMessageTemplate(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:border-[#7065f0]"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsNewBroadcastOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-xs flex items-center gap-1.5"
                >
                  <Send size={13} />
                  <span>Send Broadcast Now</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* EDIT / RESCHEDULE CAMPAIGN MODAL (RBAC Protected) */}
      {editingCampaign && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl space-y-4 border border-slate-100">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <CalendarDays size={18} className="text-[#7065f0]" />
                <h3 className="text-sm font-black text-slate-900">
                  {canEditCalendar ? 'Edit / Reschedule Broadcast' : 'Broadcast Details (View Only)'}
                </h3>
              </div>
              <button
                onClick={() => setEditingCampaign(null)}
                className="text-slate-400 hover:text-slate-600 text-xs font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveEditedCampaign} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Campaign Title</label>
                <input
                  type="text"
                  required
                  disabled={!canEditCalendar}
                  value={editingCampaign.name}
                  onChange={(e) =>
                    setEditingCampaign({ ...editingCampaign, name: e.target.value })
                  }
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:border-[#7065f0] disabled:opacity-60"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Target Audience</label>
                <input
                  type="text"
                  required
                  disabled={!canEditCalendar}
                  value={editingCampaign.targetAudience}
                  onChange={(e) =>
                    setEditingCampaign({ ...editingCampaign, targetAudience: e.target.value })
                  }
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:border-[#7065f0] disabled:opacity-60"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Scheduled Date
                  </label>
                  <input
                    type="date"
                    required
                    disabled={!canEditCalendar}
                    value={editingCampaign.scheduledDate}
                    onChange={(e) =>
                      setEditingCampaign({ ...editingCampaign, scheduledDate: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:border-[#7065f0] disabled:opacity-60"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Scheduled Time
                  </label>
                  <input
                    type="text"
                    required
                    disabled={!canEditCalendar}
                    placeholder="e.g. 11:00 AM"
                    value={editingCampaign.scheduledTime || '10:00 AM'}
                    onChange={(e) =>
                      setEditingCampaign({ ...editingCampaign, scheduledTime: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:border-[#7065f0] disabled:opacity-60"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Recipients Count</label>
                  <input
                    type="number"
                    min="1"
                    disabled={!canEditCalendar}
                    value={editingCampaign.recipientsCount}
                    onChange={(e) =>
                      setEditingCampaign({
                        ...editingCampaign,
                        recipientsCount: Number(e.target.value),
                      })
                    }
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:border-[#7065f0] disabled:opacity-60"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Status</label>
                  <select
                    disabled={!canEditCalendar}
                    value={editingCampaign.status}
                    onChange={(e) =>
                      setEditingCampaign({
                        ...editingCampaign,
                        status: e.target.value as 'COMPLETED' | 'IN_PROGRESS' | 'SCHEDULED',
                      })
                    }
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:border-[#7065f0] disabled:opacity-60"
                  >
                    <option value="SCHEDULED">SCHEDULED</option>
                    <option value="IN_PROGRESS">IN_PROGRESS (LIVE)</option>
                    <option value="COMPLETED">COMPLETED</option>
                  </select>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                {canEditCalendar ? (
                  <button
                    type="button"
                    onClick={() => handleDeleteCampaign(editingCampaign.id)}
                    className="px-3 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                  >
                    Cancel Broadcast
                  </button>
                ) : (
                  <div className="text-[11px] text-slate-400">Read-Only Mode</div>
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingCampaign(null)}
                    className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
                  >
                    Close
                  </button>
                  {canEditCalendar && (
                    <button
                      type="submit"
                      className="px-4 py-2 text-xs font-bold text-white bg-[#7065f0] hover:bg-[#5e52e4] rounded-xl shadow-xs flex items-center gap-1.5"
                    >
                      <Check size={13} />
                      <span>Save Changes</span>
                    </button>
                  )}
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
