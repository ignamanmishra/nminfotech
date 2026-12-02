import React from 'react';
import { PageContainer } from '@/layouts/PageContainer';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { History } from 'lucide-react';

const AUDIT_EVENTS: Array<{
  id: string;
  action: string;
  operator: string;
  details: string;
  timestamp: string;
  status: string;
}> = [];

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
