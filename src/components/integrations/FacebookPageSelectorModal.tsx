import React, { useState, useMemo } from 'react';
import { DiscoveredFacebookPage } from '@/services/integrations/facebookOAuthService';
import {
  CheckCircle2,
  X,
  Search,
  Instagram,
  Lock,
} from 'lucide-react';
import { useBusiness } from '@/hooks/useBusiness';

interface FacebookPageSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: {
    id: string;
    name: string;
    email?: string;
  };
  pages: DiscoveredFacebookPage[];
  onConfirmSelection: (selectedPagesWithUnits: Array<{
    page: DiscoveredFacebookPage;
    assignedBusinessId: string;
    permissions: string[];
  }>) => void;
}

export const FacebookPageSelectorModal: React.FC<FacebookPageSelectorModalProps> = ({
  isOpen,
  onClose,
  user,
  pages,
  onConfirmSelection,
}) => {
  const { businesses, selectedBusinessId } = useBusiness();

  // Search & Filter
  const [searchTerm, setSearchTerm] = useState('');

  // Selected Page IDs
  const [selectedPageIds, setSelectedPageIds] = useState<string[]>(() => {
    // Default to first page or all
    return pages.length > 0 ? [pages[0].id] : [];
  });

  // Unit mapping per Page
  const [unitMapping, setUnitMapping] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    pages.forEach((p) => {
      // Intelligent auto-match based on name keywords
      const lower = p.name.toLowerCase();
      if (lower.includes('eye')) map[p.id] = 'sbh-eye';
      else if (lower.includes('skin') || lower.includes('beauty')) map[p.id] = 'sbh-skin';
      else if (lower.includes('digikhoj') || lower.includes('growth')) map[p.id] = 'sbh-digikhoj';
      else map[p.id] = selectedBusinessId === 'all' ? 'sbh-women' : selectedBusinessId;
    });
    return map;
  });

  // Granular permissions toggles
  const [permReadPosts, setPermReadPosts] = useState(true);
  const [permManageComments, setPermManageComments] = useState(true);
  const [permAiAutoReply, setPermAiAutoReply] = useState(true);
  const [permAdMetrics, setPermAdMetrics] = useState(true);

  const filteredPages = useMemo(() => {
    return pages.filter(
      (p) =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.id.includes(searchTerm) ||
        p.category.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [pages, searchTerm]);

  if (!isOpen) return null;

  const togglePageSelection = (pageId: string) => {
    setSelectedPageIds((prev) =>
      prev.includes(pageId) ? prev.filter((id) => id !== pageId) : [...prev, pageId]
    );
  };

  const handleSelectAll = () => {
    setSelectedPageIds(pages.map((p) => p.id));
  };

  const handleDeselectAll = () => {
    setSelectedPageIds([]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedPageIds.length === 0) {
      alert('Please select at least one Facebook Page to activate in your Command Center.');
      return;
    }

    const selectedPermissions: string[] = [];
    if (permReadPosts) selectedPermissions.push('pages_read_engagement');
    if (permManageComments) selectedPermissions.push('pages_manage_posts');
    if (permAiAutoReply) selectedPermissions.push('pages_messaging');
    if (permAdMetrics) selectedPermissions.push('ads_read');

    const result = selectedPageIds.map((id) => {
      const page = pages.find((p) => p.id === id)!;
      return {
        page,
        assignedBusinessId: unitMapping[id] || 'sbh-women',
        permissions: selectedPermissions,
      };
    });

    onConfirmSelection(result);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl border border-slate-100 space-y-4 max-h-[92vh] overflow-y-auto">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-600 text-white flex items-center justify-center font-black text-xl shadow-md">
              f
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900 tracking-tight">
                Select Facebook Pages & Connected Assets
              </h3>
              <p className="text-[11px] text-slate-500 font-semibold">
                Only the selected Pages will be added to your active dashboard and synced.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-600 text-sm font-bold transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Connected Identity Banner */}
        <div className="p-3.5 bg-blue-50/80 rounded-2xl border border-blue-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs shadow-xs">
              f
            </div>
            <div>
              <div className="text-xs font-black text-blue-950 flex items-center gap-2">
                <span>{user.name}</span>
                <span className="text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-md bg-emerald-100 text-emerald-800">
                  Authorized Identity
                </span>
              </div>
              <div className="text-[10px] text-blue-800 font-medium font-mono">
                User ID: {user.id} {user.email ? `• ${user.email}` : ''}
              </div>
            </div>
          </div>
          <div className="text-right">
            <span className="text-xs font-bold text-blue-900">
              {pages.length} Pages Available
            </span>
          </div>
        </div>

        {/* Search & Bulk Select Controls */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search available pages by name or ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:border-[#7065f0]"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSelectAll}
              className="px-2.5 py-1 text-[11px] font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors cursor-pointer"
            >
              Select All ({pages.length})
            </button>
            <button
              type="button"
              onClick={handleDeselectAll}
              className="px-2.5 py-1 text-[11px] font-bold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            >
              Deselect All
            </button>
          </div>
        </div>

        {/* Available Pages List */}
        <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
          {filteredPages.length === 0 ? (
            <div className="p-8 text-center text-slate-400 bg-slate-50 rounded-2xl border border-slate-200">
              <p className="text-xs font-bold">No Pages matched your search.</p>
            </div>
          ) : (
            filteredPages.map((page) => {
              const isSelected = selectedPageIds.includes(page.id);
              const assignedUnit = unitMapping[page.id] || 'sbh-women';

              return (
                <div
                  key={page.id}
                  className={`p-3.5 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    isSelected
                      ? 'bg-indigo-50/60 border-[#7065f0] shadow-2xs'
                      : 'bg-slate-50/60 border-slate-200 opacity-80 hover:opacity-100'
                  }`}
                >
                  {/* Left: Checkbox & Page Metadata */}
                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => togglePageSelection(page.id)}
                      className="mt-1 rounded text-[#7065f0] focus:ring-[#7065f0] cursor-pointer"
                    />
                    <div>
                      <div className="text-xs font-black text-slate-900 flex items-center gap-2">
                        <span>{page.name}</span>
                        {page.igAccount && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#E1306C] bg-pink-50 px-1.5 py-0.5 rounded-md border border-pink-200">
                            <Instagram size={10} />
                            <span>@{page.igAccount.username}</span>
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                        Page ID: {page.id} • Category: {page.category}
                      </div>
                    </div>
                  </div>

                  {/* Right: Workspace / Unit Assignment Dropdown */}
                  <div className="flex items-center gap-2 pl-6 sm:pl-0">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Assign to:
                    </span>
                    <select
                      value={assignedUnit}
                      disabled={!isSelected}
                      onChange={(e) =>
                        setUnitMapping((prev) => ({ ...prev, [page.id]: e.target.value }))
                      }
                      className="px-2.5 py-1 text-xs font-bold text-slate-800 bg-white border border-slate-200 rounded-lg focus:outline-hidden focus:border-[#7065f0] disabled:opacity-50 cursor-pointer"
                    >
                      {businesses.map((b) => (
                        <option key={b.id} value={b.id}>
                          🏥 {b.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Permissions & Scopes Checkbox Section */}
        <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
          <div className="text-[11px] font-black uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
            <Lock size={13} className="text-[#7065f0]" />
            <span>Permissions Granted for Selected Pages</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            <label className="flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={permReadPosts}
                onChange={(e) => setPermReadPosts(e.target.checked)}
                className="rounded text-[#7065f0] focus:ring-[#7065f0]"
              />
              <span>Read Published Posts & Reach Metrics</span>
            </label>
            <label className="flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={permManageComments}
                onChange={(e) => setPermManageComments(e.target.checked)}
                className="rounded text-[#7065f0] focus:ring-[#7065f0]"
              />
              <span>Manage & Reply to Patient Comments</span>
            </label>
            <label className="flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={permAiAutoReply}
                onChange={(e) => setPermAiAutoReply(e.target.checked)}
                className="rounded text-[#7065f0] focus:ring-[#7065f0]"
              />
              <span>AI Auto-Reply Bot for Common Queries</span>
            </label>
            <label className="flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={permAdMetrics}
                onChange={(e) => setPermAdMetrics(e.target.checked)}
                className="rounded text-[#7065f0] focus:ring-[#7065f0]"
              />
              <span>Read Linked Meta Ad Spend & Leads</span>
            </label>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="pt-2 flex items-center justify-between border-t border-slate-100">
          <div className="text-xs font-bold text-slate-500">
            Selected: <strong className="text-[#7065f0]">{selectedPageIds.length}</strong> of{' '}
            {pages.length} Pages
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              className="px-5 py-2.5 text-xs font-black text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 rounded-xl shadow-md shadow-blue-500/20 transition-all cursor-pointer flex items-center gap-1.5"
            >
              <CheckCircle2 size={14} />
              <span>Confirm & Activate Selected Pages</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
