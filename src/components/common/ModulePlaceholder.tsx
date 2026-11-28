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
        <Badge variant="primary" size="md">
          {targetPhase}
        </Badge>
      }
    >
      <Card className="flex flex-col items-center justify-center py-16 px-6 text-center border border-[#f0f1f8]">
        <div className="w-14 h-14 rounded-2xl bg-[#eff0fe] text-[#7065f0] flex items-center justify-center mb-4 shadow-xs">
          <Construction className="w-7 h-7" />
        </div>
        <h2 className="text-xl font-black text-slate-900 tracking-tight mb-2">
          {title} Module
        </h2>
        <p className="text-xs sm:text-sm text-[#8a92a6] max-w-lg mb-6 leading-relaxed">
          {description}
        </p>
        <div className="flex items-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#7065f0] hover:bg-[#5e52e4] text-xs font-bold text-white transition-all shadow-xs"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Command Dashboard
          </Link>
          <div className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 text-xs font-bold text-slate-600">
            <span>Scheduled for {targetPhase}</span>
          </div>
        </div>
      </Card>
    </PageContainer>
  );
};
