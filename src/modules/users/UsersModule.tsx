import React from 'react';
import { PageContainer } from '@/layouts/PageContainer';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { DEMO_PROFILES } from '@/constants/profiles';
import { Plus, Mail, Phone } from 'lucide-react';

export const UsersModule: React.FC = () => {
  return (
    <PageContainer
      title="Users & Access Control (RBAC)"
      subtitle="Operator Identity Management, Role Assignments & Multi-Business Scoping"
      actions={
        <Button variant="primary" size="md" onClick={() => alert('Invite Operator')}>
          <Plus className="w-4 h-4 mr-1.5" />
          Invite Team Member
        </Button>
      }
    >
      <div className="space-y-4">
        {DEMO_PROFILES.map((u) => (
          <Card key={u.id} hover className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#eff0fe] text-[#7065f0] flex items-center justify-center font-black text-xs shadow-xs">
                {u.fullName.split(' ').map((n) => n[0]).join('').slice(0, 2)}
              </div>
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <h3 className="font-black text-slate-900 text-sm tracking-tight">{u.fullName}</h3>
                  <Badge variant="primary" size="sm">{u.role.toUpperCase()}</Badge>
                </div>
                <div className="text-xs text-slate-500 font-medium">{u.title}</div>
                <div className="flex items-center gap-3 text-[11px] text-[#8a92a6] pt-1">
                  <span className="flex items-center gap-1"><Mail className="w-3 h-3" /> {u.email}</span>
                  {u.phone && <span className="flex items-center gap-1"><Phone className="w-3 h-3" /> {u.phone}</span>}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4 shrink-0">
              <div className="text-left sm:text-right text-xs">
                <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Assigned Scope</span>
                <span className="font-bold text-slate-800">
                  {u.assignedBusinessIds.includes('all') ? 'All Operating Units' : u.assignedBusinessIds.join(', ')}
                </span>
              </div>
              <Button variant="outline" size="sm" onClick={() => alert(`Edit permissions for ${u.fullName}`)}>
                Edit Permissions
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </PageContainer>
  );
};
