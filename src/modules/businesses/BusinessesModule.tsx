import React from 'react';
import { PageContainer } from '@/layouts/PageContainer';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useBusiness } from '@/hooks/useBusiness';
import { Plus, Shield } from 'lucide-react';

export const BusinessesModule: React.FC = () => {
  const { allSystemBusinesses } = useBusiness();

  return (
    <PageContainer
      title="SBH Hospital Operating Units Master"
      subtitle="Enterprise Multi-Business Multi-Tenant Organization Registry"
      actions={
        <Button variant="primary" size="md" onClick={() => alert('Add New Hospital Branch / Clinic Unit')}>
          <Plus className="w-4 h-4 mr-1.5" />
          Add Business Unit
        </Button>
      }
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {allSystemBusinesses.map((b) => (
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
                  <div className="text-[10px] text-slate-400 font-mono">Code: {b.code} • Slug: {b.id}</div>
                </div>
              </div>
              <Badge variant="success" size="sm">ACTIVE UNIT</Badge>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed font-medium">
              {b.description}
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
    </PageContainer>
  );
};
