import React, { useEffect, useState } from 'react';
import { PageContainer } from '@/layouts/PageContainer';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { History } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { AuditLogRecord, fetchOrgAuditLogs } from '@/services/saas/opsGovernanceService';

export const AuditLogsModule: React.FC = () => {
  const { user } = useAuth();
  const [events, setEvents] = useState<AuditLogRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetchOrgAuditLogs(user?.organizationId).then((rows) => {
      setEvents(rows);
      setLoading(false);
    });
  }, [user?.organizationId]);

  return (
    <PageContainer
      title="Security & Operational Audit Trails"
      subtitle="Immutable Timestamped Record of Sensitive Actions, Budget Changes, and Approvals"
    >
      {loading ? (
        <div className="p-8 rounded-2xl bg-white border border-slate-200 text-xs text-slate-500">
          Loading audit trail...
        </div>
      ) : events.length === 0 ? (
        <div className="p-12 rounded-2xl bg-white border border-dashed border-slate-300 text-center text-xs text-slate-500">
          No audit log events recorded for your organization yet.
        </div>
      ) : (
        <div className="space-y-4">
          {events.map((item) => (
            <Card key={item.id} hover className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                  <History className="w-4 h-4" />
                </div>
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-xs text-[#5B5BF6]">{item.action}</span>
                    <Badge variant="success" size="sm">
                      {item.status}
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-700 leading-snug">{item.details}</p>
                  <div className="flex items-center gap-2 text-[11px] text-slate-400 pt-1 font-mono">
                    <span>Operator: {item.operator}</span>
                    <span>•</span>
                    <span>{new Date(item.timestamp).toLocaleString('en-IN')}</span>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </PageContainer>
  );
};
