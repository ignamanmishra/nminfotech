import React, { useState } from 'react';
import { useBusiness } from '@/contexts/BusinessContext';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Filter,
  Megaphone,
  Share2,
  Tent,
  FileText,
  Clock,
} from 'lucide-react';

interface CalendarEvent {
  id: string;
  title: string;
  category: 'social' | 'ad' | 'camp' | 'print' | 'hoarding';
  businessId: string;
  date: string; // YYYY-MM-DD
  time?: string;
  status: 'SCHEDULED' | 'ACTIVE' | 'COMPLETED';
}

export const CalendarModule: React.FC = () => {
  const { currentBusiness, isAllBusinesses } = useBusiness() as unknown as {
    currentBusiness: { id: string; name: string };
    isAllBusinesses: boolean;
  };

  const [filterCategory, setFilterCategory] = useState<string>('all');
  const currentMonth = 'November 2026';

  const events: CalendarEvent[] = [
    {
      id: 'ev-1',
      title: 'Free Cataract Eye Checkup Camp — Gorakhpur Rural',
      category: 'camp',
      businessId: 'sbh-eye',
      date: '2026-11-29',
      time: '09:00 AM - 04:00 PM',
      status: 'SCHEDULED',
    },
    {
      id: 'ev-2',
      title: 'Instagram Reel: Safe Motherhood & Painless Delivery',
      category: 'social',
      businessId: 'sbh-women',
      date: '2026-11-29',
      time: '06:30 PM',
      status: 'SCHEDULED',
    },
    {
      id: 'ev-3',
      title: 'Dainik Jagran Front Page Quarter Insertion',
      category: 'print',
      businessId: 'sbh-women',
      date: '2026-11-30',
      time: 'Morning Edition',
      status: 'SCHEDULED',
    },
    {
      id: 'ev-4',
      title: 'Civil Lines Prime Unipole Hoarding Renewal Due',
      category: 'hoarding',
      businessId: 'sbh-eye',
      date: '2026-12-01',
      time: 'Contract Expiry',
      status: 'SCHEDULED',
    },
    {
      id: 'ev-5',
      title: 'Meta Ads: Contoura Lasik Winter Promotion Flight Ends',
      category: 'ad',
      businessId: 'sbh-eye',
      date: '2026-12-02',
      time: 'Auto-Optimized',
      status: 'ACTIVE',
    },
    {
      id: 'ev-6',
      title: 'Facebook Post: Winter Skin Care Tips by Dr. Neha Sharma',
      category: 'social',
      businessId: 'sbh-skin',
      date: '2026-12-03',
      time: '04:00 PM',
      status: 'SCHEDULED',
    },
  ];

  const filteredEvents = events.filter((ev) => {
    const matchesUnit = isAllBusinesses || ev.businessId === currentBusiness?.id;
    const matchesCat = filterCategory === 'all' || ev.category === filterCategory;
    return matchesUnit && matchesCat;
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-2xl bg-indigo-50/80 border border-indigo-100">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-[#7065f0] text-white flex items-center justify-center shadow-md">
            <CalendarIcon size={24} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-black text-slate-900 tracking-tight">
                Publishing & Activations Calendar
              </h1>
              <span className="text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-lg bg-[#eff0fe] text-[#7065f0] border border-indigo-200">
                TIMELINE ENGINE
              </span>
            </div>
            <p className="text-xs font-semibold text-slate-500 mt-0.5">
              Unified cross-channel schedule of social posts, ad campaigns, medical camps, print ads, and hoardings.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center bg-white border border-slate-200 rounded-xl p-1 shadow-xs">
            <button className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-600">
              <ChevronLeft size={16} />
            </button>
            <span className="px-3 text-xs font-black text-slate-900">{currentMonth}</span>
            <button className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-600">
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="fluent-card p-3 flex items-center gap-2 overflow-x-auto">
        <Filter size={14} className="text-slate-400 ml-2" />
        {[
          { id: 'all', label: 'All Activations' },
          { id: 'social', label: 'Social Posts' },
          { id: 'ad', label: 'Meta Ads' },
          { id: 'camp', label: 'Medical Camps' },
          { id: 'print', label: 'Newspaper Ads' },
          { id: 'hoarding', label: 'Hoardings' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilterCategory(tab.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
              filterCategory === tab.id
                ? 'bg-[#eff0fe] text-[#7065f0]'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Upcoming Timeline Feed */}
      <div className="fluent-card p-6 space-y-4">
        <h2 className="text-sm font-black text-slate-900 tracking-tight">
          Upcoming Schedule ({filteredEvents.length} Events Scheduled)
        </h2>

        <div className="space-y-3">
          {filteredEvents.map((ev) => (
            <div
              key={ev.id}
              className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-white hover:border-[#7065f0] transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-2xs"
            >
              <div className="flex items-start gap-3">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    ev.category === 'social'
                      ? 'bg-blue-50 text-blue-600'
                      : ev.category === 'ad'
                      ? 'bg-indigo-50 text-[#7065f0]'
                      : ev.category === 'camp'
                      ? 'bg-emerald-50 text-emerald-600'
                      : ev.category === 'print'
                      ? 'bg-amber-50 text-amber-600'
                      : 'bg-rose-50 text-rose-600'
                  }`}
                >
                  {ev.category === 'social' && <Share2 size={18} />}
                  {ev.category === 'ad' && <Megaphone size={18} />}
                  {ev.category === 'camp' && <Tent size={18} />}
                  {ev.category === 'print' && <FileText size={18} />}
                  {ev.category === 'hoarding' && <Clock size={18} />}
                </div>

                <div>
                  <h3 className="text-sm font-bold text-slate-900">{ev.title}</h3>
                  <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-500 font-semibold">
                    <span>Date: {ev.date}</span>
                    <span>•</span>
                    <span>{ev.time}</span>
                    <span>•</span>
                    <span className="capitalize">{ev.businessId.replace('sbh-', 'SBH ')}</span>
                  </div>
                </div>
              </div>

              <span
                className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full ${
                  ev.status === 'ACTIVE'
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-indigo-50 text-[#7065f0] border border-indigo-200'
                }`}
              >
                {ev.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
