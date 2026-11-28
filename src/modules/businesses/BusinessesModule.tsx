import React, { useState, useEffect } from 'react';
import { PageContainer } from '@/layouts/PageContainer';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useBusiness } from '@/hooks/useBusiness';
import { supabase } from '@/services/supabase/client';
import { Plus, Shield, Trash2 } from 'lucide-react';
import { Business } from '@/types';

export const BusinessesModule: React.FC = () => {
  const { allSystemBusinesses } = useBusiness();
  const [businesses, setBusinesses] = useState<Business[]>(allSystemBusinesses);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const [formBusiness, setFormBusiness] = useState({
    name: '',
    code: '',
    slug: '',
    description: '',
    color: '#7065f0',
  });

  const loadBusinesses = async () => {
    try {
      const { data, error } = await supabase
        .from('businesses')
        .select('*')
        .order('name');

      if (!error && data && data.length > 0) {
        setBusinesses(
          data.map((b) => ({
            id: b.slug || b.id,
            name: b.name,
            code: b.code || b.slug.toUpperCase(),
            description: b.description || '',
            color: b.color || '#7065f0',
            badgeBg: b.badge_bg || 'bg-[#eff0fe]',
            badgeText: b.badge_text || 'text-[#7065f0]',
            isActive: b.is_active,
          }))
        );
      }
    } catch {
      // Fallback
    }
  };

  useEffect(() => {
    loadBusinesses();
  }, []);

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formBusiness.name || !formBusiness.code) return;

    const slug =
      formBusiness.slug ||
      formBusiness.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');

    try {
      const { data, error } = await supabase
        .from('businesses')
        .insert({
          name: formBusiness.name,
          code: formBusiness.code.toUpperCase(),
          slug,
          business_type: 'hospital',
          description: formBusiness.description,
          color: formBusiness.color,
          is_active: true,
        })
        .select()
        .single();

      if (!error && data) {
        const created: Business = {
          id: data.slug || data.id,
          name: data.name,
          code: data.code,
          description: data.description || '',
          color: data.color || '#7065f0',
          badgeBg: 'bg-[#eff0fe]',
          badgeText: 'text-[#7065f0]',
          isActive: true,
        };
        setBusinesses((prev) => [...prev, created]);
      } else {
        // Optimistic addition
        const created: Business = {
          id: slug,
          name: formBusiness.name,
          code: formBusiness.code.toUpperCase(),
          description: formBusiness.description,
          color: formBusiness.color,
          badgeBg: 'bg-[#eff0fe]',
          badgeText: 'text-[#7065f0]',
          isActive: true,
        };
        setBusinesses((prev) => [...prev, created]);
      }

      setIsCreateModalOpen(false);
      setFormBusiness({ name: '', code: '', slug: '', description: '', color: '#7065f0' });
    } catch (err) {
      console.error('Error creating business unit:', err);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Delete this operating business unit from the system?')) {
      await supabase.from('businesses').delete().or(`slug.eq.${id},id.eq.${id}`);
      setBusinesses((prev) => prev.filter((b) => b.id !== id));
    }
  };

  return (
    <PageContainer
      title="Hospital Operating Units & Branches"
      subtitle="Enterprise Multi-Business Multi-Tenant Organization Registry"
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
                  onClick={() => handleDelete(b.id)}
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
              <h3 className="text-sm font-black text-slate-900">Add New Business / Hospital Unit</h3>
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
                  placeholder="e.g. SBH Dental & Maxillofacial Centre"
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
