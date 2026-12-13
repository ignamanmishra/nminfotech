import React, { useState, useEffect, useCallback } from 'react';
import { Building2, Briefcase, Calendar, Plus } from 'lucide-react';
import { PageContainer } from '@/layouts/PageContainer';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { KpiCard } from '@/components/ui/KpiCard';
import { DataTable, ColumnDef } from '@/components/ui/DataTable';
import { Modal } from '@/components/ui/Modal';
import { Input, Select } from '@/components/ui/Input';
import { useAuth } from '@/hooks/useAuth';
import {
  CrmCompanyRecord,
  CrmDealRecord,
  DealStage,
  fetchCrmCompanies,
  createCrmCompany,
  fetchCrmDeals,
  createCrmDeal,
  updateCrmDealStage,
} from '@/services/saas/riavraModulesService';

interface CrmWorkspacePageProps {
  mode: 'companies' | 'pipeline' | 'follow-ups';
}

const STAGES: DealStage[] = ['NEW', 'QUALIFIED', 'PROPOSAL', 'NEGOTIATION', 'WON', 'LOST'];

export const CrmWorkspacePage: React.FC<CrmWorkspacePageProps> = ({ mode }) => {
  const { user } = useAuth();
  const effectiveOrgId =
    (user?.isSuperAdmin ? localStorage.getItem('nm_active_desk_org_id') : null) ||
    user?.organizationId ||
    '';

  const [companies, setCompanies] = useState<CrmCompanyRecord[]>([]);
  const [deals, setDeals] = useState<CrmDealRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Company form
  const [compName, setCompName] = useState('');
  const [compIndustry, setCompIndustry] = useState('');
  const [compEmail, setCompEmail] = useState('');
  const [compPhone, setCompPhone] = useState('');
  const [compCity, setCompCity] = useState('');

  // Deal form
  const [dealTitle, setDealTitle] = useState('');
  const [dealCompany, setDealCompany] = useState('');
  const [dealContact, setDealContact] = useState('');
  const [dealValue, setDealValue] = useState('25000');
  const [dealStage, setDealStage] = useState<DealStage>('NEW');
  const [dealFollowUp, setDealFollowUp] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [cRows, dRows] = await Promise.all([
        fetchCrmCompanies(effectiveOrgId),
        fetchCrmDeals(effectiveOrgId),
      ]);
      setCompanies(cRows);
      setDeals(dRows);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to load CRM workspace data.');
    } finally {
      setLoading(false);
    }
  }, [effectiveOrgId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (mode === 'companies') {
        const res = await createCrmCompany(effectiveOrgId, {
          name: compName.trim(),
          industry: compIndustry.trim(),
          website: '',
          phone: compPhone.trim(),
          email: compEmail.trim(),
          city: compCity.trim(),
          notes: '',
        });
        if (!res.success) {
          setError(res.error || 'Could not create company.');
          return;
        }
        setCompName('');
        setCompIndustry('');
        setCompEmail('');
        setCompPhone('');
        setCompCity('');
      } else {
        const res = await createCrmDeal(effectiveOrgId, {
          title: dealTitle.trim(),
          companyName: dealCompany.trim(),
          contactName: dealContact.trim(),
          stage: dealStage,
          valueInr: Number(dealValue || 0),
          ownerName: user?.fullName || 'Team Member',
          followUpAt: dealFollowUp ? new Date(dealFollowUp).toISOString() : null,
          notes: '',
        });
        if (!res.success) {
          setError(res.error || 'Could not create deal.');
          return;
        }
        setDealTitle('');
        setDealCompany('');
        setDealContact('');
        setDealValue('25000');
        setDealFollowUp('');
      }
      setIsModalOpen(false);
      await loadData();
    } finally {
      setSubmitting(false);
    }
  };

  const handleStageChange = async (dealId: string, nextStage: DealStage) => {
    await updateCrmDealStage(effectiveOrgId, dealId, nextStage);
    await loadData();
  };

  const companyColumns: ColumnDef<CrmCompanyRecord>[] = [
    {
      key: 'name',
      header: 'Company',
      render: (r) => (
        <div>
          <div className="font-bold text-[#0F172A]">{r.name}</div>
          <div className="text-[12px] text-[#5B647A]">{r.industry || 'General'}</div>
        </div>
      ),
    },
    { key: 'email', header: 'Email', render: (r) => r.email || '—' },
    { key: 'phone', header: 'Phone', render: (r) => r.phone || '—' },
    { key: 'city', header: 'City', render: (r) => r.city || '—' },
  ];

  const followUpDeals = deals.filter((d) => Boolean(d.followUpAt));
  const dealColumns: ColumnDef<CrmDealRecord>[] = [
    {
      key: 'title',
      header: 'Deal / Opportunity',
      render: (r) => (
        <div>
          <div className="font-bold text-[#0F172A]">{r.title}</div>
          <div className="text-[12px] text-[#5B647A]">
            {r.companyName || r.contactName || 'Unassigned'}
          </div>
        </div>
      ),
    },
    {
      key: 'stage',
      header: 'Stage',
      render: (r) => (
        <select
          value={r.stage}
          onChange={(e) => handleStageChange(r.id, e.target.value as DealStage)}
          className="px-2.5 py-1.5 rounded-lg border border-[#E6E8F0] bg-white text-[12px] font-bold text-[#0F172A]"
        >
          {STAGES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      ),
    },
    {
      key: 'value',
      header: 'Value',
      align: 'right',
      render: (r) => <span className="font-bold">₹{r.valueInr.toLocaleString('en-IN')}</span>,
    },
    {
      key: 'followUp',
      header: 'Follow-up',
      render: (r) =>
        r.followUpAt ? (
          <Badge variant="primary">
            {new Date(r.followUpAt).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })}
          </Badge>
        ) : (
          '—'
        ),
    },
  ];

  const titleMap = {
    companies: 'CRM Companies',
    pipeline: 'Sales Pipeline',
    'follow-ups': 'CRM Follow-ups',
  };

  return (
    <PageContainer
      title={titleMap[mode]}
      subtitle="Tenant-isolated B2B accounts, deal stages, and scheduled follow-up reminders."
      breadcrumbs={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'CRM & Sales', href: '/leads' },
        { label: titleMap[mode] },
      ]}
      actions={
        <Button onClick={() => setIsModalOpen(true)}>
          <Plus className="w-4 h-4" />
          {mode === 'companies' ? 'Add Company' : 'Add Deal'}
        </Button>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <KpiCard
          title="CRM Companies"
          value={companies.length}
          accent="blue"
          icon={<Building2 className="w-4 h-4" />}
          loading={loading}
        />
        <KpiCard
          title="Active Pipeline Value"
          value={`₹${deals
            .filter((d) => d.stage !== 'LOST')
            .reduce((s, d) => s + d.valueInr, 0)
            .toLocaleString('en-IN')}`}
          accent="violet"
          icon={<Briefcase className="w-4 h-4" />}
          loading={loading}
        />
        <KpiCard
          title="Scheduled Follow-ups"
          value={followUpDeals.length}
          accent="green"
          icon={<Calendar className="w-4 h-4" />}
          loading={loading}
        />
      </div>

      {mode === 'companies' ? (
        <DataTable
          columns={companyColumns}
          data={companies}
          rowKey={(r) => r.id}
          loading={loading}
          error={error}
          onRetry={loadData}
          emptyTitle="No CRM Companies Yet"
          emptyDescription="Add your first organization account to track contacts and deals."
          emptyAction={
            <Button onClick={() => setIsModalOpen(true)}>
              <Plus className="w-4 h-4" /> Add Company
            </Button>
          }
        />
      ) : (
        <DataTable
          columns={dealColumns}
          data={mode === 'follow-ups' ? followUpDeals : deals}
          rowKey={(r) => r.id}
          loading={loading}
          error={error}
          onRetry={loadData}
          emptyTitle={mode === 'follow-ups' ? 'No Scheduled Follow-ups' : 'No Pipeline Deals Yet'}
          emptyDescription="Create a deal with a follow-up date to track conversion progress."
          emptyAction={
            <Button onClick={() => setIsModalOpen(true)}>
              <Plus className="w-4 h-4" /> Add Deal
            </Button>
          }
        />
      )}

      <Modal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={mode === 'companies' ? 'Add CRM Company' : 'Create Pipeline Deal'}
      >
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          {mode === 'companies' ? (
            <>
              <Input
                label="Company Name"
                required
                value={compName}
                onChange={(e) => setCompName(e.target.value)}
                placeholder="Acme Healthcare Pvt Ltd"
              />
              <Input
                label="Industry"
                value={compIndustry}
                onChange={(e) => setCompIndustry(e.target.value)}
                placeholder="Healthcare / SaaS"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  label="Email"
                  type="email"
                  value={compEmail}
                  onChange={(e) => setCompEmail(e.target.value)}
                  placeholder="contact@company.com"
                />
                <Input
                  label="Phone"
                  value={compPhone}
                  onChange={(e) => setCompPhone(e.target.value)}
                  placeholder="+91 98..."
                />
              </div>
              <Input
                label="City"
                value={compCity}
                onChange={(e) => setCompCity(e.target.value)}
                placeholder="Mumbai"
              />
            </>
          ) : (
            <>
              <Input
                label="Deal Title"
                required
                value={dealTitle}
                onChange={(e) => setDealTitle(e.target.value)}
                placeholder="Annual Retainer Contract"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  label="Company Name"
                  value={dealCompany}
                  onChange={(e) => setDealCompany(e.target.value)}
                />
                <Input
                  label="Contact Name"
                  value={dealContact}
                  onChange={(e) => setDealContact(e.target.value)}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  label="Deal Value (INR)"
                  type="number"
                  value={dealValue}
                  onChange={(e) => setDealValue(e.target.value)}
                />
                <Select
                  label="Stage"
                  value={dealStage}
                  onChange={(e) => setDealStage(e.target.value as DealStage)}
                >
                  {STAGES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </Select>
              </div>
              <Input
                label="Follow-up Date"
                type="date"
                value={dealFollowUp}
                onChange={(e) => setDealFollowUp(e.target.value)}
              />
            </>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={submitting}>
              Save
            </Button>
          </div>
        </form>
      </Modal>
    </PageContainer>
  );
};
