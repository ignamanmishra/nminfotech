import React from 'react';
import { PageContainer } from '@/layouts/PageContainer';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { History } from 'lucide-react';

const AUDIT_EVENTS = [
  {
    id: 'aud-1',
    action: 'META_ADS_BUDGET_CHANGED',
    operator: 'Naman Mishra (Marketing Head)',
    details: 'Increased daily budget on Contoura Lasik campaign from ₹2,500 to ₹4,000.',
    timestamp: 'Today, 2:15 PM',
    status: 'AUTHORIZED',
  },
  {
    id: 'aud-2',
    action: 'GOOGLE_REVIEW_REPLY_PUBLISHED',
    operator: 'Pooja Verma (Social Lead)',
    details: 'Published official hospital response to 5-Star delivery review.',
    timestamp: 'Today, 11:30 AM',
    status: 'RECORDED',
  },
  {
    id: 'aud-3',
    action: 'TASK_SLA_BREACH_ESCALATED',
    operator: 'System SLA Automation Engine',
    details: 'Triggered Director email escalation for overdue Bhopal Rural Eye Camp proof.',
    timestamp: 'Yesterday, 5:01 PM',
    status: 'CRITICAL_ALERT',
  },
  {
    id: 'aud-4',
    action: 'USER_ROLE_UPDATED',
    operator: 'Dr. SBH Director',
    details: 'Assigned Dr. Neha Sharma as Hospital Superintendent for SBH Eye unit.',
    timestamp: 'Nov 26, 2026',
    status: 'AUTHORIZED',
  },
];

export const AuditLogsModule: React.FC = () => {
  return (
    <PageContainer
      title="Security & Operational Audit Trails"
      subtitle="Immutable Timestamped Record of Sensitive Actions, Budget Changes, and Approvals"
    >
      <div className="space-y-4">
        {AUDIT_EVENTS.map((item) => (
          <Card key={item.id} hover className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                <History className="w-4 h-4" />
              </div>
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-xs text-[#7065f0]">{item.action}</span>
                  <Badge variant={item.status === 'CRITICAL_ALERT' ? 'danger' : 'success'} size="sm">
                    {item.status}
                  </Badge>
                </div>
                <p className="text-xs text-slate-700 leading-snug">{item.details}</p>
                <div className="flex items-center gap-2 text-[10px] text-slate-400 pt-1 font-mono">
                  <span>Operator: {item.operator}</span>
                  <span>•</span>
                  <span>{item.timestamp}</span>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </PageContainer>
  );
};
