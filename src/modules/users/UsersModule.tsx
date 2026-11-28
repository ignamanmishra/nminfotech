import React, { useState, useEffect } from 'react';
import { PageContainer } from '@/layouts/PageContainer';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { DEMO_PROFILES } from '@/constants/profiles';
import { useBusiness } from '@/hooks/useBusiness';
import { UserProfile, UserRole } from '@/types/auth';
import { Plus, Mail, Phone, Trash2, Edit3, KeyRound, Check, X, Search, ShieldCheck } from 'lucide-react';

const STORAGE_KEY = 'sbh_users_cache';

export const UsersModule: React.FC = () => {
  const { businesses } = useBusiness();
  const [users, setUsers] = useState<UserProfile[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return DEMO_PROFILES;
      }
    }
    return DEMO_PROFILES;
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserProfile | null>(null);
  const [resetPasswordUser, setResetPasswordUser] = useState<UserProfile | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [actionSuccessMsg, setActionSuccessMsg] = useState<string | null>(null);

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
  }, [users]);

  // Form for Invite User
  const [formUser, setFormUser] = useState({
    fullName: '',
    email: '',
    phone: '',
    title: '',
    role: 'marketing_manager' as UserRole,
    assignedBusinessId: 'all',
  });

  const showNotification = (msg: string) => {
    setActionSuccessMsg(msg);
    setTimeout(() => setActionSuccessMsg(null), 4000);
  };

  const handleInviteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formUser.fullName || !formUser.email) return;

    const newUser: UserProfile = {
      id: `usr-${Date.now()}`,
      fullName: formUser.fullName,
      email: formUser.email,
      phone: formUser.phone || '+91 98765 00000',
      title: formUser.title || 'Marketing Staff',
      role: formUser.role,
      assignedBusinessIds: formUser.assignedBusinessId === 'all' ? ['all'] : [formUser.assignedBusinessId],
    };

    setUsers((prev) => [newUser, ...prev]);
    setIsInviteModalOpen(false);
    showNotification(`User ${newUser.fullName} added successfully.`);
    setFormUser({
      fullName: '',
      email: '',
      phone: '',
      title: '',
      role: 'marketing_manager',
      assignedBusinessId: 'all',
    });
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;

    setUsers((prev) =>
      prev.map((u) => (u.id === editingUser.id ? editingUser : u))
    );
    showNotification(`Profile & mobile number for ${editingUser.fullName} updated successfully.`);
    setEditingUser(null);
  };

  const handleResetPasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetPasswordUser) return;

    if (newPassword.length < 6) {
      alert('Password must be at least 6 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      alert('Passwords do not match. Please re-enter.');
      return;
    }

    showNotification(
      `Password for ${resetPasswordUser.fullName} (${resetPasswordUser.email}) reset successfully!`
    );
    setResetPasswordUser(null);
    setNewPassword('');
    setConfirmPassword('');
  };

  const handleDeleteUser = (id: string, name: string) => {
    if (confirm(`Are you sure you want to remove user "${name}" from the system?`)) {
      setUsers((prev) => prev.filter((u) => u.id !== id));
      showNotification(`User "${name}" has been removed.`);
    }
  };

  const filteredUsers = users.filter((u) => {
    const q = searchQuery.toLowerCase();
    return (
      u.fullName.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      (u.phone && u.phone.toLowerCase().includes(q)) ||
      u.role.toLowerCase().includes(q)
    );
  });

  return (
    <PageContainer
      title="Team Members & Access Control (RBAC)"
      subtitle="Operator Identity Management, Mobile Number Updates, Role Assignments & Password Security"
      actions={
        <Button
          variant="primary"
          size="md"
          onClick={() => setIsInviteModalOpen(true)}
          className="flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          Add / Invite User
        </Button>
      }
    >
      <div className="space-y-4">
        {/* Success Action Notification Banner */}
        {actionSuccessMsg && (
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800 flex items-center justify-between shadow-2xs animate-fadeIn">
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-600" />
              <span>{actionSuccessMsg}</span>
            </div>
            <button
              onClick={() => setActionSuccessMsg(null)}
              className="text-emerald-600 hover:text-emerald-800 font-bold"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Search & Stats Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by name, email, phone, role..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:border-[#7065f0]"
            />
          </div>

          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <span>Total Operators: <strong className="text-slate-800">{users.length}</strong></span>
            <span>•</span>
            <span className="flex items-center gap-1 text-[#3bb7b8]">
              <ShieldCheck className="w-3.5 h-3.5" /> Zero-Trust Active
            </span>
          </div>
        </div>

        {/* User Cards List */}
        <div className="space-y-3">
          {filteredUsers.map((u) => (
            <Card key={u.id} hover className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-[#eff0fe] text-[#7065f0] flex items-center justify-center font-black text-xs shadow-xs shrink-0">
                  {u.fullName
                    .split(' ')
                    .map((n) => n[0])
                    .join('')
                    .slice(0, 2)}
                </div>
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-black text-slate-900 text-sm tracking-tight">{u.fullName}</h3>
                    <Badge variant="primary" size="sm">{u.role.toUpperCase()}</Badge>
                  </div>
                  <div className="text-xs text-slate-500 font-medium">{u.title}</div>
                  <div className="flex items-center gap-3 text-[11px] text-[#8a92a6] pt-1 flex-wrap">
                    <span className="flex items-center gap-1 font-mono">
                      <Mail className="w-3 h-3 text-slate-400" /> {u.email}
                    </span>
                    <span className="flex items-center gap-1 font-mono text-slate-700 font-bold bg-slate-100 px-1.5 py-0.5 rounded">
                      <Phone className="w-3 h-3 text-[#7065f0]" /> {u.phone || 'No phone added'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-4 shrink-0 justify-between sm:justify-end border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-100">
                <div className="text-left sm:text-right text-xs">
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Assigned Scope</span>
                  <span className="font-bold text-slate-800">
                    {u.assignedBusinessIds.includes('all') ? 'All Operating Units' : u.assignedBusinessIds.join(', ')}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  {/* Edit User Button */}
                  <button
                    onClick={() => setEditingUser({ ...u })}
                    className="p-2 text-slate-500 hover:text-[#7065f0] hover:bg-indigo-50 rounded-xl transition-colors border border-slate-200"
                    title="Edit User & Mobile Number"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>

                  {/* Reset Password Button */}
                  <button
                    onClick={() => {
                      setResetPasswordUser(u);
                      setNewPassword('');
                      setConfirmPassword('');
                    }}
                    className="p-2 text-slate-500 hover:text-amber-600 hover:bg-amber-50 rounded-xl transition-colors border border-slate-200"
                    title="Change / Reset Password"
                  >
                    <KeyRound className="w-3.5 h-3.5" />
                  </button>

                  {/* Delete User Button */}
                  <button
                    onClick={() => handleDeleteUser(u.id, u.fullName)}
                    className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors border border-slate-200"
                    title="Delete User"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* INVITE / ADD USER MODAL */}
      {isInviteModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-black text-slate-900">Add New Operator</h3>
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

              <div>
                <label className="block mb-1">Mobile Number (WhatsApp & SMS)</label>
                <input
                  type="text"
                  placeholder="+91 98765 43210"
                  value={formUser.phone}
                  onChange={(e) => setFormUser({ ...formUser, phone: e.target.value })}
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
                  Add User
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT USER & CHANGE MOBILE NUMBER MODAL */}
      {editingUser && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Edit3 className="w-4 h-4 text-[#7065f0]" />
                <h3 className="text-sm font-black text-slate-900">
                  Edit User Profile & Mobile Number
                </h3>
              </div>
              <button
                onClick={() => setEditingUser(null)}
                className="text-slate-400 hover:text-slate-600 text-xs font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-3 text-xs font-semibold text-slate-700">
              <div>
                <label className="block mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={editingUser.fullName}
                  onChange={(e) => setEditingUser({ ...editingUser, fullName: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:border-[#7065f0]"
                />
              </div>

              <div>
                <label className="block mb-1">Mobile Number (Primary Contact)</label>
                <input
                  type="text"
                  required
                  placeholder="+91 98765 43210"
                  value={editingUser.phone || ''}
                  onChange={(e) => setEditingUser({ ...editingUser, phone: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:border-[#7065f0]"
                />
                <span className="text-[10px] text-slate-400 mt-1 block">
                  Used for OTP login, WhatsApp campaign verification, and emergency escalations.
                </span>
              </div>

              <div>
                <label className="block mb-1">Email (Login ID - Read Only)</label>
                <input
                  type="email"
                  disabled
                  value={editingUser.email}
                  className="w-full px-3 py-2 bg-slate-100 text-slate-500 border border-slate-200 rounded-xl cursor-not-allowed"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block mb-1">Role</label>
                  <select
                    value={editingUser.role}
                    onChange={(e) =>
                      setEditingUser({ ...editingUser, role: e.target.value as UserRole })
                    }
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  >
                    <option value="super_admin">Super Admin</option>
                    <option value="director">Director</option>
                    <option value="marketing_head">Marketing Head</option>
                    <option value="marketing_manager">Marketing Manager</option>
                    <option value="social_media_manager">Social Media Manager</option>
                    <option value="camp_coordinator">Camp Coordinator</option>
                    <option value="business_manager">Business Manager</option>
                    <option value="viewer">Viewer (Read Only)</option>
                  </select>
                </div>

                <div>
                  <label className="block mb-1">Assigned Scope</label>
                  <select
                    value={editingUser.assignedBusinessIds[0] || 'all'}
                    onChange={(e) =>
                      setEditingUser({
                        ...editingUser,
                        assignedBusinessIds: e.target.value === 'all' ? ['all'] : [e.target.value],
                      })
                    }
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
                  value={editingUser.title}
                  onChange={(e) => setEditingUser({ ...editingUser, title: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setEditingUser(null)}
                >
                  Cancel
                </Button>
                <Button type="submit" variant="primary" size="sm">
                  Save Changes
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CHANGE / RESET PASSWORD MODAL */}
      {resetPasswordUser && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-amber-600" />
                <h3 className="text-sm font-black text-slate-900">
                  Change Password: {resetPasswordUser.fullName}
                </h3>
              </div>
              <button
                onClick={() => setResetPasswordUser(null)}
                className="text-slate-400 hover:text-slate-600 text-xs font-bold"
              >
                ✕
              </button>
            </div>

            <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-800">
              You are resetting credentials for <strong>{resetPasswordUser.email}</strong>. The user will be required to authenticate with this new password on next login.
            </div>

            <form onSubmit={handleResetPasswordSubmit} className="space-y-3 text-xs font-semibold text-slate-700">
              <div>
                <label className="block mb-1">New Password</label>
                <input
                  type="password"
                  required
                  placeholder="Enter at least 6 characters"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:border-[#7065f0]"
                />
              </div>

              <div>
                <label className="block mb-1">Confirm New Password</label>
                <input
                  type="password"
                  required
                  placeholder="Re-enter new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:border-[#7065f0]"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setResetPasswordUser(null)}
                >
                  Cancel
                </Button>
                <Button type="submit" variant="primary" size="sm" className="bg-amber-600 hover:bg-amber-700 text-white">
                  Update Password
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </PageContainer>
  );
};
