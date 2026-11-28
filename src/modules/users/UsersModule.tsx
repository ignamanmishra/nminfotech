import React, { useState } from 'react';
import { PageContainer } from '@/layouts/PageContainer';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { DEMO_PROFILES } from '@/constants/profiles';
import { useBusiness } from '@/hooks/useBusiness';
import { UserProfile, UserRole } from '@/types/auth';
import { Plus, Mail, Phone, Trash2 } from 'lucide-react';

export const UsersModule: React.FC = () => {
  const { businesses } = useBusiness();
  const [users, setUsers] = useState<UserProfile[]>(DEMO_PROFILES);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);

  const [formUser, setFormUser] = useState({
    fullName: '',
    email: '',
    phone: '',
    title: '',
    role: 'marketing_manager' as UserRole,
    assignedBusinessId: 'all',
  });

  const handleInviteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formUser.fullName || !formUser.email) return;

    const newUser: UserProfile = {
      id: `usr-${Date.now()}`,
      fullName: formUser.fullName,
      email: formUser.email,
      phone: formUser.phone,
      title: formUser.title || 'Marketing Staff',
      role: formUser.role,
      assignedBusinessIds: formUser.assignedBusinessId === 'all' ? ['all'] : [formUser.assignedBusinessId],
    };

    setUsers((prev) => [newUser, ...prev]);
    setIsInviteModalOpen(false);
    setFormUser({
      fullName: '',
      email: '',
      phone: '',
      title: '',
      role: 'marketing_manager',
      assignedBusinessId: 'all',
    });
  };

  const handleDeleteUser = (id: string) => {
    if (confirm('Revoke access and remove this team member?')) {
      setUsers((prev) => prev.filter((u) => u.id !== id));
    }
  };

  return (
    <PageContainer
      title="Team Members & Access Control (RBAC)"
      subtitle="Operator Identity Management, Role Assignments & Multi-Business Scoping"
      actions={
        <Button
          variant="primary"
          size="md"
          onClick={() => setIsInviteModalOpen(true)}
          className="flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          Invite Team Member
        </Button>
      }
    >
      <div className="space-y-4">
        {users.map((u) => (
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
              <button
                onClick={() => handleDeleteUser(u.id)}
                className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"
                title="Revoke User"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </Card>
        ))}
      </div>

      {/* INVITE MODAL */}
      {isInviteModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-black text-slate-900">Invite New Operator</h3>
              <button
                onClick={() => setIsInviteModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-xs font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleInviteSubmit} className="space-y-3 text-xs font-semibold text-slate-700">
              <div>
                <label className="block mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Dr. Rajesh Verma"
                  value={formUser.fullName}
                  onChange={(e) => setFormUser({ ...formUser, fullName: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:border-[#7065f0]"
                />
              </div>

              <div>
                <label className="block mb-1">Email Address (Login ID)</label>
                <input
                  type="email"
                  required
                  placeholder="rajesh@sbhhospital.com"
                  value={formUser.email}
                  onChange={(e) => setFormUser({ ...formUser, email: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:border-[#7065f0]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block mb-1">Role & Permissions</label>
                  <select
                    value={formUser.role}
                    onChange={(e) => setFormUser({ ...formUser, role: e.target.value as UserRole })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  >
                    <option value="marketing_manager">Marketing Manager</option>
                    <option value="social_media_manager">Social Media Manager</option>
                    <option value="camp_coordinator">Camp Coordinator</option>
                    <option value="marketing_executive">Marketing Executive</option>
                    <option value="director">Director</option>
                    <option value="viewer">Viewer (Read Only)</option>
                  </select>
                </div>

                <div>
                  <label className="block mb-1">Assigned Business Scope</label>
                  <select
                    value={formUser.assignedBusinessId}
                    onChange={(e) => setFormUser({ ...formUser, assignedBusinessId: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  >
                    <option value="all">All Units (Director / Admin)</option>
                    {businesses.map((b) => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block mb-1">Designation / Title</label>
                <input
                  type="text"
                  placeholder="e.g. Senior Camp Coordinator"
                  value={formUser.title}
                  onChange={(e) => setFormUser({ ...formUser, title: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsInviteModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" variant="primary" size="sm">
                  Send Invite & Save
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </PageContainer>
  );
};
