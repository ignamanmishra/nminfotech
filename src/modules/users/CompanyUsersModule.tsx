import React, { useState, useEffect } from 'react';
import {
  Users,
  UserPlus,
  Trash2,
  CheckCircle2,
  X,
  Search,
  Building2,
  KeyRound,
  SlidersHorizontal,
  Mail,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useBusiness } from '@/contexts/BusinessContext';
import {
  CompanySubUser,
  OrganizationInvitation,
  getCompanySubUsers,
  createCompanySubUser,
  deleteCompanySubUser,
  updateCompanySubUserPermissions,
  getOrganizationInvitations,
  createOrganizationInvitation,
  revokeOrganizationInvitation,
} from '@/services/saas/companyUserService';
import { UserRole, PermissionKey, ROLE_PERMISSIONS } from '@/types/auth';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { PageHero } from '@/components/ui/PageHero';

const ALL_AVAILABLE_PERMISSIONS: { key: PermissionKey; label: string; group: string }[] = [
  { key: 'dashboard.view', label: 'View Analytics Dashboard', group: 'Dashboard' },
  { key: 'social.view', label: 'View Social Channels & Feed', group: 'Omnichannel' },
  { key: 'social.create', label: 'Draft Social Posts', group: 'Omnichannel' },
  { key: 'social.publish', label: 'Direct Publish to Channels', group: 'Omnichannel' },
  { key: 'ads.view', label: 'View Meta Ads & Spend', group: 'Ads & Growth' },
  { key: 'ads.manage', label: 'Create & Modify Ad Budgets', group: 'Ads & Growth' },
  { key: 'reviews.view', label: 'View Google My Business Reviews', group: 'Reviews' },
  { key: 'reviews.reply', label: 'Publish Replies to Reviews', group: 'Reviews' },
  { key: 'whatsapp.view', label: 'View WhatsApp CRM & Broadcasts', group: 'WhatsApp' },
  { key: 'whatsapp.send', label: 'Send WhatsApp Messages', group: 'WhatsApp' },
  { key: 'inbox.view', label: 'View Unified Messages Inbox', group: 'Inbox' },
  { key: 'inbox.reply', label: 'Reply to Customer Messages', group: 'Inbox' },
  { key: 'tasks.view', label: 'View Assigned Tasks', group: 'Operations' },
  { key: 'tasks.create', label: 'Create & Assign Tasks', group: 'Operations' },
  { key: 'tasks.complete', label: 'Complete & Escalate Tasks', group: 'Operations' },
  { key: 'reports.view', label: 'View & Export Reports', group: 'Insights' },
  { key: 'analytics.view', label: 'View Performance Analytics', group: 'Insights' },
  { key: 'automation.manage', label: 'Configure Automations', group: 'Intelligence' },
];

export const CompanyUsersModule: React.FC = () => {
  const { user } = useAuth();
  const { businesses } = useBusiness();

  const orgId = user?.organizationId || 'org-sbh-group';

  const [subUsers, setSubUsers] = useState<CompanySubUser[]>([]);
  const [invitations, setInvitations] = useState<OrganizationInvitation[]>([]);
  const [loading, setLoading] = useState(true);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showEmailInviteModal, setShowEmailInviteModal] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteFullName, setInviteFullName] = useState('');
  const [inviteRole, setInviteRole] = useState<UserRole>('marketing_manager');
  const [searchQuery, setSearchQuery] = useState('');

  // Form states for creating new user
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [title, setTitle] = useState('');
  const [role, setRole] = useState<UserRole>('marketing_manager');
  const [selectedWorkspaces, setSelectedWorkspaces] = useState<string[]>(['all']);

  // Permission edit modal
  const [editingUser, setEditingUser] = useState<CompanySubUser | null>(null);
  const [editPermissions, setEditPermissions] = useState<PermissionKey[]>([]);

  const [modalError, setModalError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successToast, setSuccessToast] = useState('');

  const loadUsers = async () => {
    setLoading(true);
    const [users, invites] = await Promise.all([
      getCompanySubUsers(orgId),
      getOrganizationInvitations(orgId),
    ]);
    setSubUsers(users);
    setInvitations(invites);
    setLoading(false);
  };

  useEffect(() => {
    loadUsers();
  }, [orgId]);

  const handleWorkspaceToggle = (wsId: string) => {
    if (wsId === 'all') {
      setSelectedWorkspaces(['all']);
      return;
    }

    let updated = selectedWorkspaces.filter((id) => id !== 'all');
    if (updated.includes(wsId)) {
      updated = updated.filter((id) => id !== wsId);
      if (updated.length === 0) updated = ['all'];
    } else {
      updated.push(wsId);
    }
    setSelectedWorkspaces(updated);
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError('');

    if (!fullName.trim() || !email.trim() || !password.trim()) {
      setModalError('Please complete all required fields.');
      return;
    }

    if (password.length < 6) {
      setModalError('Password must be at least 6 characters.');
      return;
    }

    setIsSubmitting(true);

    const res = await createCompanySubUser(orgId, {
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      password,
      title: title.trim() || 'Marketing Specialist',
      role,
      assignedBusinessIds: selectedWorkspaces,
    });

    setIsSubmitting(false);

    if (res.success && res.user) {
      setSuccessToast(`Team member ${res.user.fullName} created successfully.`);
      setShowInviteModal(false);
      setFullName('');
      setEmail('');
      setPassword('');
      setTitle('');
      setSelectedWorkspaces(['all']);
      loadUsers();
      setTimeout(() => setSuccessToast(''), 4000);
    } else {
      setModalError(res.error || 'Failed to create team member.');
    }
  };

  const handleDeleteUser = async (userId: string, name: string) => {
    if (!confirm(`Are you sure you want to remove ${name} from your company team?`)) {
      return;
    }

    const ok = await deleteCompanySubUser(orgId, userId);
    if (ok) {
      setSuccessToast(`Removed ${name} from company.`);
      loadUsers();
      setTimeout(() => setSuccessToast(''), 3000);
    }
  };

  const openPermissionModal = (u: CompanySubUser) => {
    setEditingUser(u);
    setEditPermissions(u.customPermissions || ROLE_PERMISSIONS[u.role] || []);
  };

  const handleTogglePermission = (pKey: PermissionKey) => {
    setEditPermissions((prev) =>
      prev.includes(pKey) ? prev.filter((k) => k !== pKey) : [...prev, pKey]
    );
  };

  const handleSavePermissions = async () => {
    if (!editingUser) return;
    const ok = await updateCompanySubUserPermissions(orgId, editingUser.id, editPermissions);
    if (ok) {
      setSuccessToast(`Updated permissions for ${editingUser.fullName}`);
      setEditingUser(null);
      loadUsers();
      setTimeout(() => setSuccessToast(''), 3000);
    } else {
      alert('Failed to update permissions.');
    }
  };

  const handleSendEmailInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError('');
    if (!inviteEmail.trim()) {
      setModalError('Email address is required.');
      return;
    }
    setIsSubmitting(true);
    const res = await createOrganizationInvitation(orgId, {
      email: inviteEmail.trim().toLowerCase(),
      fullName: inviteFullName.trim() || undefined,
      role: inviteRole,
      assignedBusinessIds: selectedWorkspaces,
    });
    setIsSubmitting(false);
    if (!res.success) {
      setModalError(res.error || 'Failed to send invitation.');
      return;
    }
    setShowEmailInviteModal(false);
    setInviteEmail('');
    setInviteFullName('');
    setSuccessToast(`Invitation recorded for ${inviteEmail.trim().toLowerCase()}`);
    loadUsers();
    setTimeout(() => setSuccessToast(''), 4000);
  };

  const handleRevokeInvite = async (id: string) => {
    const ok = await revokeOrganizationInvitation(id);
    if (ok) {
      setInvitations((prev) => prev.map((inv) => (inv.id === id ? { ...inv, status: 'REVOKED' } : inv)));
    }
  };

  const filteredUsers = subUsers.filter(
    (u) =>
      u.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Toast Notification */}
      {successToast && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-2 bg-emerald-600 text-white px-4 py-3 rounded-xl shadow-xl font-medium text-sm animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
          <span>{successToast}</span>
          <button onClick={() => setSuccessToast('')} className="ml-2 hover:opacity-80">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header Banner */}
      <PageHero
        eyebrow="Company administration"
        icon={<UserPlus className="w-7 h-7" />}
        title={<>Team Members & Seat Management</>}
        subtitle={<>Create operator accounts for your company, assign unit permissions, and restrict access per employee.</>}
        actions={
          <>
          <Button
            variant="secondary"
            onClick={() => {
              setModalError('');
              setShowEmailInviteModal(true);
            }}
            className="text-xs font-semibold flex items-center gap-1.5"
          >
            <Mail className="w-4 h-4 text-[#5B5BF6]" /> Send Invite
          </Button>
          <Button
            onClick={() => {
              setModalError('');
              setShowInviteModal(true);
            }}
            className="bg-[#5B5BF6] hover:bg-[#4A47E0] text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm"
          >
            <UserPlus className="w-4 h-4" /> Add Team Member
          </Button>
        
          </>
        }
      />

      {/* Overview Stats Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <div className="text-xs text-slate-400 font-medium mb-1">Active Team Seats</div>
          <div className="text-2xl font-bold text-slate-900">{subUsers.length}</div>
          <div className="text-[11px] text-slate-400 mt-1">Company-scoped operators</div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <div className="text-xs text-slate-400 font-medium mb-1">Workspace Units</div>
          <div className="text-2xl font-bold text-blue-600">{businesses.length}</div>
          <div className="text-[11px] text-slate-400 mt-1">Active business branches</div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <div className="text-xs text-slate-400 font-medium mb-1">Current User Role</div>
          <div className="text-2xl font-bold text-emerald-600 capitalize">
            {user?.role?.replace('_', ' ') || 'Admin'}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">{user?.email}</div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search team members by name, email or title..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-xs placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
          />
        </div>
        <span className="text-xs text-slate-500 font-medium hidden sm:inline">
          Showing {filteredUsers.length} member{filteredUsers.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Users List / Cards */}
      <div className="space-y-3">
        {loading ? (
          <div className="p-12 text-center text-xs text-slate-400 bg-white rounded-2xl border border-slate-200">
            Loading team members...
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="p-12 text-center bg-white rounded-2xl border border-dashed border-slate-200">
            <Users className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <div className="text-sm font-semibold text-slate-700">No team members found</div>
            <div className="text-xs text-slate-400 mt-1 max-w-sm mx-auto mb-4">
              Add marketing managers, content creators, or branch executives to grant them access to this workspace.
            </div>
            <Button
              onClick={() => setShowInviteModal(true)}
              size="sm"
              className="bg-blue-600 hover:bg-blue-700 text-white text-xs"
            >
              <UserPlus className="w-3.5 h-3.5 mr-1" /> Add First Team Member
            </Button>
          </div>
        ) : (
          filteredUsers.map((member) => {
            const assignedUnitNames = member.assignedBusinessIds.includes('all')
              ? 'All Units'
              : member.assignedBusinessIds
                  .map((id) => businesses.find((b) => b.id === id)?.name || id)
                  .join(', ');

            return (
              <div
                key={member.id}
                className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm hover:border-slate-300 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 font-bold text-sm flex items-center justify-center flex-shrink-0">
                    {member.fullName.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-sm text-slate-900">{member.fullName}</h4>
                      <Badge variant="default" className="text-[11px] capitalize">
                        {member.role.replace('_', ' ')}
                      </Badge>
                      {member.isCompanyAdmin && (
                        <span className="text-[11px] bg-blue-50 text-blue-700 border border-blue-200 px-1.5 py-0.2 rounded font-semibold">
                          Admin
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 mt-1">
                      <span className="flex items-center gap-1">
                        <Mail className="w-3 h-3 text-slate-400" /> {member.email}
                      </span>
                      <span>•</span>
                      <span>{member.title}</span>
                      <span>•</span>
                      <span className="flex items-center gap-1 text-slate-700 font-medium">
                        <Building2 className="w-3 h-3 text-slate-400" /> {assignedUnitNames}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end md:self-center">
                  <button
                    onClick={() => openPermissionModal(member)}
                    className="text-xs px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 font-medium flex items-center gap-1.5 transition-colors"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5 text-blue-600" />
                    Permissions ({member.customPermissions?.length || ROLE_PERMISSIONS[member.role]?.length || 0})
                  </button>

                  <button
                    onClick={() => handleDeleteUser(member.id, member.fullName)}
                    className="p-2 rounded-lg border border-rose-100 text-rose-500 hover:bg-rose-50 transition-colors"
                    title="Remove user"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Pending & Recent Invitations */}
      {invitations.length > 0 && (
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Mail className="w-4 h-4 text-[#5B5BF6]" />
              Organization Invitations ({invitations.length})
            </h2>
          </div>
          <div className="divide-y divide-slate-100">
            {invitations.map((inv) => (
              <div key={inv.id} className="py-2.5 flex items-center justify-between gap-4 text-xs">
                <div>
                  <span className="font-semibold text-slate-800">{inv.email}</span>
                  {inv.fullName && <span className="text-slate-500 ml-1.5">({inv.fullName})</span>}
                  <div className="text-[11px] text-slate-400">
                    Role: <span className="capitalize">{inv.role.replace('_', ' ')}</span> • Expires{' '}
                    {new Date(inv.expiresAt).toLocaleDateString()}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={inv.status === 'PENDING' ? 'warning' : inv.status === 'ACCEPTED' ? 'success' : 'default'}>
                    {inv.status}
                  </Badge>
                  {inv.status === 'PENDING' && (
                    <button
                      onClick={() => handleRevokeInvite(inv.id)}
                      className="text-[11px] font-semibold text-rose-600 hover:text-rose-700 px-2 py-1 rounded-lg hover:bg-rose-50"
                    >
                      Revoke
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Email Invite Modal */}
      {showEmailInviteModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-[#5B5BF6] text-white flex items-center justify-center">
                  <Mail className="w-4 h-4" />
                </div>
                <h3 className="text-base font-bold text-slate-900">Invite Team Member</h3>
              </div>
              <button onClick={() => setShowEmailInviteModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>
            {modalError && (
              <div className="mb-3 p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                {modalError}
              </div>
            )}
            <form onSubmit={handleSendEmailInvite} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Work Email *</label>
                <input
                  type="email"
                  required
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="teammate@company.com"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  value={inviteFullName}
                  onChange={(e) => setInviteFullName(e.target.value)}
                  placeholder="Optional"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Role</label>
                <select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value as UserRole)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                >
                  <option value="marketing_manager">Marketing Manager</option>
                  <option value="social_media_executive">Social Media Executive</option>
                  <option value="analyst">Analyst</option>
                  <option value="business_manager">Company / Business Manager</option>
                </select>
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <Button type="button" variant="secondary" onClick={() => setShowEmailInviteModal(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting} className="bg-[#5B5BF6] hover:bg-[#4A47E0] text-white">
                  {isSubmitting ? 'Sending...' : 'Create Invitation'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 1: Add Team Member */}
      {showInviteModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 animate-in fade-in">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold">
                  <UserPlus className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">Add Company Team Member</h3>
                  <p className="text-xs text-slate-500">Create employee login credentials</p>
                </div>
              </div>
              <button onClick={() => setShowInviteModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            {modalError && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                {modalError}
              </div>
            )}

            <form onSubmit={handleCreateUser} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Rahul Sharma"
                    className="w-full text-xs border border-slate-200 rounded-xl p-2.5 focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="rahul@company.com"
                    className="w-full text-xs border border-slate-200 rounded-xl p-2.5 focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min 6 characters"
                    className="w-full text-xs border border-slate-200 rounded-xl p-2.5 focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Job Title</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Digital Marketing Lead"
                    className="w-full text-xs border border-slate-200 rounded-xl p-2.5 focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Platform Role</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as UserRole)}
                  className="w-full text-xs border border-slate-200 rounded-xl p-2.5 bg-white font-medium text-slate-800 focus:ring-2 focus:ring-blue-500"
                >
                  <option value="marketing_manager">Marketing Manager (Full campaign & channel access)</option>
                  <option value="content_creator">Content Creator (Post drafting & creative publishing)</option>
                  <option value="field_executive">Field Executive (Offline camps & task management)</option>
                  <option value="tpa_coordinator">TPA / Desk Coordinator (Inquiries & approvals)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Assign Allowed Workspaces / Units
                </label>
                <div className="space-y-1.5 max-h-36 overflow-y-auto border border-slate-200 rounded-xl p-3 bg-slate-50/50">
                  <label className="flex items-center gap-2 text-xs font-medium text-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedWorkspaces.includes('all')}
                      onChange={() => handleWorkspaceToggle('all')}
                      className="rounded text-blue-600 focus:ring-blue-500 cursor-pointer"
                    />
                    All Workspaces (Unrestricted)
                  </label>
                  {businesses.map((b) => (
                    <label key={b.id} className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer ml-4">
                      <input
                        type="checkbox"
                        checked={selectedWorkspaces.includes(b.id)}
                        onChange={() => handleWorkspaceToggle(b.id)}
                        disabled={selectedWorkspaces.includes('all')}
                        className="rounded text-blue-600 focus:ring-blue-500 cursor-pointer"
                      />
                      {b.name}
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <Button variant="outline" size="sm" type="button" onClick={() => setShowInviteModal(false)}>
                  Cancel
                </Button>
                <Button
                  size="sm"
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-semibold"
                >
                  {isSubmitting ? 'Creating...' : 'Create Team Member'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 2: Manage User Permissions */}
      {editingUser && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-100 animate-in fade-in">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold">
                  <KeyRound className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">
                    Manage Permissions: {editingUser.fullName}
                  </h3>
                  <p className="text-xs text-slate-500">Configure feature access for {editingUser.email}</p>
                </div>
              </div>
              <button onClick={() => setEditingUser(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto space-y-4 pr-1 mb-5">
              {['Dashboard', 'Omnichannel', 'Ads & Growth', 'Reviews', 'WhatsApp', 'Inbox', 'Operations', 'Insights', 'Intelligence'].map(
                (grp) => {
                  const grpPerms = ALL_AVAILABLE_PERMISSIONS.filter((p) => p.group === grp);
                  if (grpPerms.length === 0) return null;

                  return (
                    <div key={grp} className="border border-slate-100 rounded-xl p-3 bg-slate-50/40">
                      <h5 className="font-bold text-[11px] text-slate-500 uppercase tracking-wider mb-2">
                        {grp}
                      </h5>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {grpPerms.map((perm) => {
                          const isChecked = editPermissions.includes(perm.key);
                          return (
                            <label
                              key={perm.key}
                              className={`flex items-center gap-2 p-2 rounded-lg border text-xs cursor-pointer transition-colors ${
                                isChecked
                                  ? 'bg-blue-50/60 border-blue-200 text-blue-900 font-medium'
                                  : 'bg-white border-slate-200 text-slate-600'
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => handleTogglePermission(perm.key)}
                                className="rounded text-blue-600 focus:ring-blue-500 cursor-pointer"
                              />
                              <span className="truncate">{perm.label}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  );
                }
              )}
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100">
              <span className="text-xs text-slate-500">
                {editPermissions.length} of {ALL_AVAILABLE_PERMISSIONS.length} permissions active
              </span>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={() => setEditingUser(null)}>
                  Cancel
                </Button>
                <Button size="sm" onClick={handleSavePermissions} className="bg-blue-600 hover:bg-blue-700 text-white font-semibold">
                  Save Permissions
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
