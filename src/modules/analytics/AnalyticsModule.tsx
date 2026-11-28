import React from 'react';
import {
  BarChart3,
  DollarSign,
  Users,
  Star,
  ArrowUpRight,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from 'recharts';

const PERFORMANCE_DATA = [
  { month: 'Jun', spend: 32000, leads: 140, footfall: 310 },
  { month: 'Jul', spend: 45000, leads: 210, footfall: 420 },
  { month: 'Aug', spend: 41000, leads: 195, footfall: 390 },
  { month: 'Sep', spend: 58000, leads: 290, footfall: 510 },
  { month: 'Oct', spend: 64000, leads: 340, footfall: 630 },
  { month: 'Nov', spend: 99800, leads: 402, footfall: 780 },
];

export const AnalyticsModule: React.FC = () => {

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-2xl bg-indigo-50/80 border border-indigo-100">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-[#7065f0] text-white flex items-center justify-center shadow-md">
            <BarChart3 size={24} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-black text-slate-900 tracking-tight">
                Cross-Channel Marketing Analytics
              </h1>
              <span className="text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-lg bg-[#eff0fe] text-[#7065f0] border border-indigo-200">
                EXECUTIVE BI
              </span>
            </div>
            <p className="text-xs font-semibold text-slate-500 mt-0.5">
              Comprehensive ROI analysis across digital ads, WhatsApp broadcasts, print media, and hospital footfall.
            </p>
          </div>
        </div>
      </div>

      {/* Pastel Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="gradient-purple-card rounded-2xl p-5 text-white shadow-xs">
          <div className="flex items-center justify-between opacity-90 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Total Marketing Investment</span>
            <DollarSign size={18} />
          </div>
          <div className="text-2xl font-black tracking-tight mb-1">₹3,39,800</div>
          <div className="text-[11px] font-semibold text-white/80">Digital + Offline channels</div>
        </div>

        <div className="gradient-teal-card rounded-2xl p-5 text-white shadow-xs">
          <div className="flex items-center justify-between opacity-90 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Total Patient Inquiries</span>
            <Users size={18} />
          </div>
          <div className="text-2xl font-black tracking-tight mb-1">1,577 Leads</div>
          <div className="text-[11px] font-semibold text-white/80">Avg CPL: ₹215 per inquiry</div>
        </div>

        <div className="gradient-coral-card rounded-2xl p-5 text-white shadow-xs">
          <div className="flex items-center justify-between opacity-90 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Camp Direct Walk-ins</span>
            <ArrowUpRight size={18} />
          </div>
          <div className="text-2xl font-black tracking-tight mb-1">3,040 Patients</div>
          <div className="text-[11px] font-semibold text-white/80">Across 8 Medical Camps</div>
        </div>

        <div className="gradient-mint-card rounded-2xl p-5 text-white shadow-xs">
          <div className="flex items-center justify-between opacity-90 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Google Reputation Score</span>
            <Star size={18} />
          </div>
          <div className="text-2xl font-black tracking-tight mb-1">4.85 ★</div>
          <div className="text-[11px] font-semibold text-white/80">2,130 Total Patient Reviews</div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Trend Area Chart */}
        <div className="fluent-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-black text-slate-900 tracking-tight">
                Spend vs Patient Inquiries Trend (Last 6 Months)
              </h2>
              <p className="text-xs font-semibold text-slate-500 mt-0.5">
                Shows scaling efficiency as campaign volume increases.
              </p>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={PERFORMANCE_DATA}>
                <defs>
                  <linearGradient id="colorSpend" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7065f0" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#7065f0" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f1f8" />
                <XAxis dataKey="month" stroke="#8a92a6" fontSize={11} />
                <YAxis stroke="#8a92a6" fontSize={11} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="spend"
                  stroke="#7065f0"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#colorSpend)"
                  name="Spend (₹)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Channel Footfall Bar Chart */}
        <div className="fluent-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-black text-slate-900 tracking-tight">
                Monthly Patient Footfall Attributed to Marketing
              </h2>
              <p className="text-xs font-semibold text-slate-500 mt-0.5">
                Verified hospital visits resulting from marketing campaigns.
              </p>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={PERFORMANCE_DATA}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f1f8" />
                <XAxis dataKey="month" stroke="#8a92a6" fontSize={11} />
                <YAxis stroke="#8a92a6" fontSize={11} />
                <Tooltip />
                <Bar dataKey="footfall" fill="#3bb7b8" radius={[6, 6, 0, 0]} name="Footfall" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
