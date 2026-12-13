import React, { useEffect, useState } from 'react';
import { FileSpreadsheet, Download, FileText } from 'lucide-react';
import { PageContainer } from '@/layouts/PageContainer';
import { useAuth } from '@/contexts/AuthContext';
import {
  ReportRunRecord,
  fetchReportRuns,
  generateCsvReport,
} from '@/services/saas/opsGovernanceService';

export const ReportsModule: React.FC = () => {
  const { user } = useAuth();
  const orgId = user?.organizationId || '';
  const [runs, setRuns] = useState<ReportRunRecord[]>([]);
  const [exporting, setExporting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    fetchReportRuns(orgId).then(setRuns);
  }, [orgId]);

  const handleExportCsv = async (reportName: string) => {
    setExporting(true);
    setErrorMsg('');
    const res = await generateCsvReport(orgId, reportName);
    setExporting(false);
    if (!res.success || !res.csvContent) {
      setErrorMsg(res.error || 'Could not export CSV report.');
      return;
    }
    const blob = new Blob([res.csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${reportName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    fetchReportRuns(orgId).then(setRuns);
  };

  return (
    <PageContainer
      title="Reports & CSV/PDF Exports"
      subtitle="Export real organization leads, campaign ROI, and audit summaries"
      actions={
        <button
          type="button"
          onClick={() => void handleExportCsv('Organization Leads & ROI Export')}
          disabled={exporting}
          className="px-4 py-2 rounded-xl bg-[#5B5BF6] hover:bg-[#4A47E0] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" /> {exporting ? 'Exporting...' : 'Export Leads CSV'}
        </button>
      }
    >
      {errorMsg && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
          {errorMsg}
        </div>
      )}

      {runs.length === 0 ? (
        <div className="p-12 rounded-2xl bg-white border border-dashed border-slate-300 text-center space-y-2">
          <FileSpreadsheet className="w-9 h-9 text-slate-300 mx-auto" />
          <h3 className="text-sm font-bold text-slate-900">No Generated Reports Yet</h3>
          <p className="text-xs text-slate-500">
            Click "Export Leads CSV" above to generate and download a real CSV export from your organization data.
          </p>
        </div>
      ) : (
        <div className="rounded-2xl bg-white border border-slate-200 divide-y divide-slate-100">
          {runs.map((run) => (
            <div key={run.id} className="p-4 flex items-center justify-between text-xs">
              <div className="flex items-center gap-3">
                <FileText className="w-4 h-4 text-[#5B5BF6]" />
                <div>
                  <div className="font-bold text-slate-900">{run.name}</div>
                  <div className="text-[11px] text-slate-400">
                    {run.format} • {new Date(run.createdAt).toLocaleString('en-IN')}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => void handleExportCsv(run.name)}
                className="px-3 py-1.5 rounded-lg bg-[#EEF0FF] text-[#5B5BF6] font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> Re-download
              </button>
            </div>
          ))}
        </div>
      )}
    </PageContainer>
  );
};
