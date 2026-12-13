import React, { useState, useEffect } from 'react';
import { PageContainer } from '@/layouts/PageContainer';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useAuth } from '@/hooks/useAuth';
import {
  ApprovalRecord,
  fetchApprovals,
  decideApproval,
} from '@/services/saas/publishingService';
import { ShieldCheck } from 'lucide-react';

export const ApprovalCenter: React.FC = () => {
  const { user } = useAuth();
  const [approvals, setApprovals] = useState<ApprovalRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchApprovals(user?.organizationId)
      .then((rows) => {
        if (!cancelled) {
          setApprovals(rows);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [user?.organizationId]);

  const handleDecision = async (id: string, decision: 'approved' | 'rejected') => {
    setErrorMsg('');
    const res = await decideApproval(id, decision, user?.fullName || user?.email || 'Reviewer');
    if (!res.success) {
      setErrorMsg(res.error || 'Could not update approval decision.');
      return;
    }
    setApprovals((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: decision } : a))
    );
  };

  return (
    <PageContainer
      title="Director & Management Approval Center"
      subtitle="Mandatory Human-in-the-Loop Signoff for Budgets, Public Publishing, and Sensitive Responses"
    >
      {errorMsg && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
          {errorMsg}
        </div>
      )}
      {loading && (
        <div className="p-8 rounded-2xl bg-white border border-slate-200 text-xs text-slate-500">
          Loading approval queue from Supabase...
        </div>
      )}
      <div className="space-y-4">
        {approvals.map((item) => (
          <Card key={item.id} hover className="space-y-3 border border-[#EFF1F7]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#EEF0FF] text-[#5B5BF6] flex items-center justify-center font-bold text-xs">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    {item.type}
                  </span>
                  <h3 className="font-bold text-slate-900 text-sm">{item.title}</h3>
                </div>
              </div>

              <Badge
                variant={
                  item.status === 'approved'
                    ? 'success'
                    : item.status === 'rejected'
                    ? 'danger'
                    : 'warning'
                }
                size="sm"
              >
                {item.status.toUpperCase()}
              </Badge>
            </div>

            <p className="text-xs text-slate-600 pl-10 leading-relaxed">
              {item.details}
            </p>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 pl-10 border-t border-[#EFF1F7] text-xs text-slate-500">
              <div className="flex items-center gap-3">
                <span className="font-bold text-slate-800">{item.businessName}</span>
                <span>•</span>
                <span>Requester: {item.requestedBy}</span>
                <span>•</span>
                <span>{item.requestedAt}</span>
              </div>

              {item.status === 'pending' && (
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDecision(item.id, 'rejected')}
                  >
                    Reject
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => handleDecision(item.id, 'approved')}
                  >
                    Authorize & Approve
                  </Button>
                </div>
              )}
            </div>
          </Card>
        ))}
      </div>
    </PageContainer>
  );
};
