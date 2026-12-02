import React, { useState } from 'react';
import { PageContainer } from '@/layouts/PageContainer';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useBusiness } from '@/hooks/useBusiness';
import { Plus, Shield, Trash2 } from 'lucide-react';

export const BusinessesModule: React.FC = () => {
  const { allSystemBusinesses, addWorkspace, deleteWorkspace } = useBusiness();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const [formBusiness, setFormBusiness] = useState({
    name: '',
    code: '',
    slug: '',
    description: '',
    color: '#10b981',
  });

  const businesses = allSystemBusinesses;

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formBusiness.name.trim()) return;

    addWorkspace({
      name: formBusiness.name.trim(),
      description: formBusiness.description.trim() || 'Business Operating Unit',
      color: formBusiness.color,
    });

    setIsCreateModalOpen(false);
    setFormBusiness({
      name: '',
      code: '',
      slug: '',
      description: '',
      color: '#10b981',
    });
  };

  const handleDeleteUnit = (id: string) => {
    if (!confirm('Remove this business unit from your organization?')) return;
    deleteWorkspace(id);
  };

  return (
    <PageContainer
      title="Business Units & Workspaces"
      subtitle="Multi-Tenant Isolated Organization Units"
      actions={
        <Button
          variant="primary"
          size="md"
          onClick={() => setIsCreateModalOpen(true)}
          className="flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          Add Business Unit
        </Button>
      }
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {businesses.map((b) => (
          <Card key={b.id} hover className="space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[#f0f1f8]">
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-2xl flex items-center justify-center font-black text-white text-xs shadow-xs"
                  style={{ backgroundColor: b.color }}
                >
                  {b.code}
                </div>
                <div>
                  <h3 className="font-black text-slate-900 text-sm tracking-tight">{b.name}</h3>
                  <div className="text-[10px] text-slate-400 font-mono">
                    Code: {b.code} • Slug: {b.id}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Badge variant="success" size="sm">ACTIVE</Badge>
                <button
                  onClick={() => handleDeleteUnit(b.id)}
                  className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"
                  title="Delete Business Unit"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed font-medium">
              {b.description || 'Dedicated multi-tenant unit with isolated marketing data and credentials.'}
            </p>

            <div className="p-3 rounded-2xl bg-[#f8fafc] border border-[#f0f1f8] flex items-center justify-between text-xs text-slate-500">
              <span className="flex items-center gap-1 font-semibold text-slate-700">
                <Shield className="w-3.5 h-3.5 text-[#7065f0]" />
                RLS Scoped Tenant
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: b.color }} />
                <span>Theme: {b.color}</span>
              </span>
            </div>
          </Card>
        ))}
      </div>

      {/* CREATE MODAL */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-black text-slate-900">Add New Business Unit</h3>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-xs font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-3 text-xs font-semibold text-slate-700">
              <div>
                <label className="block mb-1">Company / Unit Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. North Branch or Main Office"
                  value={formBusiness.name}
                  onChange={(e) => setFormBusiness({ ...formBusiness, name: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:border-[#7065f0]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block mb-1">Unit Code (Short)</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. SDC"
                    value={formBusiness.code}
                    onChange={(e) => setFormBusiness({ ...formBusiness, code: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl uppercase focus:outline-hidden focus:border-[#7065f0]"
                  />
                </div>

                <div>
                  <label className="block mb-1">Brand Accent Color</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={formBusiness.color}
                      onChange={(e) => setFormBusiness({ ...formBusiness, color: e.target.value })}
                      className="w-8 h-8 rounded-lg cursor-pointer border-0"
                    />
                    <input
                      type="text"
                      value={formBusiness.color}
                      onChange={(e) => setFormBusiness({ ...formBusiness, color: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block mb-1">Description / Services</label>
                <textarea
                  rows={3}
                  placeholder="Clinical specialities and location..."
                  value={formBusiness.description}
                  onChange={(e) => setFormBusiness({ ...formBusiness, description: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:border-[#7065f0]"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsCreateModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" variant="primary" size="sm">
                  Save Business Unit
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </PageContainer>
  );
};
