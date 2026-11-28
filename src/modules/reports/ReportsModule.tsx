import React, { useState } from 'react';
import {
  FileSpreadsheet,
  Download,
  FileText,
} from 'lucide-react';

interface ReportItem {
  id: string;
  name: string;
  period: string;
  format: 'PDF' | 'EXCEL' | 'CSV';
  generatedAt: string;
  fileSize: string;
  type: string;
}

export const ReportsModule: React.FC = () => {
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const reports: ReportItem[] = [
    {
      id: 'rep-1',
      name: 'Director Monthly Marketing Operations Brief',
      period: 'November 2026',
      format: 'PDF',
      generatedAt: '2026-11-28 09:00 AM',
      fileSize: '2.4 MB',
      type: 'Executive Board Summary',
    },
    {
      id: 'rep-2',
      name: 'Meta Ads & Lead Costing (CPL) Breakdown Report',
      period: '01 Nov - 28 Nov 2026',
      format: 'EXCEL',
      generatedAt: '2026-11-28 08:30 AM',
      fileSize: '840 KB',
      type: 'Paid Media Audit',
    },
    {
      id: 'rep-3',
      name: 'Rural Medical Camps & Patient Footfall Registry',
      period: 'Q3 2026',
      format: 'PDF',
      generatedAt: '2026-11-25 04:00 PM',
      fileSize: '4.8 MB',
      type: 'Field Operations',
    },
    {
      id: 'rep-4',
      name: 'Google My Business Reputation & Star Rating Audit',
      period: 'Last 90 Days',
      format: 'CSV',
      generatedAt: '2026-11-20 11:15 AM',
      fileSize: '320 KB',
      type: 'Reputation Management',
    },
  ];

  const handleDownload = (id: string, name: string) => {
    setDownloadingId(id);
    setTimeout(() => {
      setDownloadingId(null);
      // Simulate file download
      const blob = new Blob([`SBH Command Center Export: ${name}\nGenerated: ${new Date().toISOString()}`], {
        type: 'text/plain',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${name.replace(/\s+/g, '_')}.txt`;
      a.click();
    }, 800);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-2xl bg-indigo-50/80 border border-indigo-100">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-[#7065f0] text-white flex items-center justify-center shadow-md">
            <FileSpreadsheet size={24} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-black text-slate-900 tracking-tight">
                Reporting & Data Exports Center
              </h1>
              <span className="text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-lg bg-[#eff0fe] text-[#7065f0] border border-indigo-200">
                AUDITED EXPORTS
              </span>
            </div>
            <p className="text-xs font-semibold text-slate-500 mt-0.5">
              1-click certified executive reporting for the Director and SBH Hospital Board of Directors.
            </p>
          </div>
        </div>
      </div>

      {/* Reports Table */}
      <div className="fluent-card p-6 space-y-4">
        <h2 className="text-sm font-black text-slate-900 tracking-tight">
          Ready-to-Download Monthly & Quarterly Reports
        </h2>

        <div className="space-y-3">
          {reports.map((rep) => (
            <div
              key={rep.id}
              className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-white hover:border-[#7065f0] transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-2xs"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 text-[#7065f0] flex items-center justify-center shrink-0">
                  <FileText size={20} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{rep.name}</h3>
                  <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-500 font-semibold">
                    <span>{rep.type}</span>
                    <span>•</span>
                    <span>{rep.period}</span>
                    <span>•</span>
                    <span>Size: {rep.fileSize}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 self-end sm:self-center">
                <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-slate-200 text-slate-700">
                  {rep.format}
                </span>

                <button
                  onClick={() => handleDownload(rep.id, rep.name)}
                  disabled={downloadingId === rep.id}
                  className="px-3.5 py-1.5 bg-[#7065f0] hover:bg-[#5e52e4] text-white text-xs font-bold rounded-xl shadow-xs transition-all flex items-center gap-1.5"
                >
                  <Download size={13} className={downloadingId === rep.id ? 'animate-bounce' : ''} />
                  <span>{downloadingId === rep.id ? 'Exporting...' : 'Download Export'}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
