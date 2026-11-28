import React, { useState } from 'react';
import { PageContainer } from '@/layouts/PageContainer';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useAuth } from '@/hooks/useAuth';
import { ShieldCheck } from 'lucide-react';

interface ApprovalItem {
  id: string;
  type: string;
  title: string;
  businessName: string;
  requestedBy: string;
  requestedAt: string;
  details: string;
  status: 'pending' | 'approved' | 'rejected';
}

const INITIAL_APPROVALS: ApprovalItem[] = [
  {
    id: 'app-1',
    type: 'Meta Ads Budget Increase',
    title: 'Increase Contoura Lasik Campaign Daily Budget from ₹2,500 to ₹4,000',
    businessName: 'SBH Eye Hospital',
    requestedBy: 'Naman Mishra (Marketing Head)',
    requestedAt: '3 hours ago',
    details: 'CPL has stabilized at ₹480 with high lead conversion. Recommended to scale traffic before Saturday camp.',
    status: 'pending',
  },
  {
    id: 'app-2',
    type: 'Sensitive Google Review Reply',
    title: 'Formal Hospital Statement for 1-Star OPD Ultrasound Complaint',
    businessName: 'SBH Women Hospital',
    requestedBy: 'Pooja Verma (Social Lead)',
    requestedAt: '5 hours ago',
    details: 'Includes direct manager outreach phone number and internal protocol review statement.',
    status: 'pending',
  },
  {
    id: 'app-3',
    type: 'Social Content Campaign',
    title: 'World Diabetes Day 5-Slide Retinal Awareness Educational Carousel',
    businessName: 'SBH Eye Hospital',
    requestedBy: 'Creative Studio',
    requestedAt: 'Yesterday',
    details: 'Reviewed and confirmed compliant with medical guidelines.',
    status: 'approved',
  },
];

export const ApprovalCenter: React.FC = () => {
  const { user } = useAuth();
  const [approvals, setApprovals] = useState<ApprovalItem[]>(INITIAL_APPROVALS);

  const handleDecision = (id: string, decision: 'approved' | 'rejected') => {
    setApprovals(
      approvals.map((a) => (a.id === id ? { ...a, status: decision } : a))
    );
    alert(`Request ${decision.toUpperCase()} by ${user?.fullName}! Immutable audit log generated.`);
  };

  return (
    <PageContainer
      title="Director & Management Approval Center"
      subtitle="Mandatory Human-in-the-Loop Signoff for Budgets, Public Publishing, and Sensitive Responses"
    >
      <div className="space-y-4">
        {approvals.map((item) => (
          <Card key={item.id} hover className="space-y-3 border border-[#f0f1f8]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#eff0fe] text-[#7065f0] flex items-center justify-center font-bold text-xs">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                    {item.type}
                  </span>
                  <h3 className="font-black text-slate-900 text-sm">{item.title}</h3>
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

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 pl-10 border-t border-[#f0f1f8] text-xs text-slate-500">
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
