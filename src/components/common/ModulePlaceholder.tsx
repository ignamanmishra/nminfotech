import React from 'react';
import { PageContainer } from '@/layouts/PageContainer';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Construction, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

interface ModulePlaceholderProps {
  title: string;
  moduleName: string;
  description: string;
  targetPhase: string;
}

export const ModulePlaceholder: React.FC<ModulePlaceholderProps> = ({
  title,
  moduleName,
  description,
  targetPhase,
}) => {
  return (
    <PageContainer
      title={title}
      subtitle={`SBH Marketing Command Center — ${moduleName}`}
      actions={
        <Badge variant="demo" size="md">
          {targetPhase}
        </Badge>
      }
    >
      <Card className="flex flex-col items-center justify-center py-16 px-6 text-center border-dashed border-slate-800">
        <div className="w-14 h-14 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 mb-4">
          <Construction className="w-7 h-7" />
        </div>
        <h2 className="text-xl font-bold text-white mb-2">{title} Module</h2>
        <p className="text-sm text-slate-400 max-w-lg mb-6 leading-relaxed">
          {description}
        </p>
        <div className="flex items-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Director Dashboard
          </Link>
          <div className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-400">
            <span>Scheduled for {targetPhase}</span>
          </div>
        </div>
      </Card>
    </PageContainer>
  );
};
