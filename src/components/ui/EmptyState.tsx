import React from 'react';
import { Inbox } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ title, description, icon, action }) => (
  <div className="rounded-2xl bg-white border border-dashed border-slate-300 p-10 text-center space-y-3">
    <div className="w-11 h-11 mx-auto rounded-2xl bg-[#EEF0FF] text-[#5B5BF6] flex items-center justify-center">
      {icon || <Inbox className="w-5 h-5" />}
    </div>
    <h3 className="text-sm font-bold text-slate-900">{title}</h3>
    <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">{description}</p>
    {action && <div className="pt-1">{action}</div>}
  </div>
);
