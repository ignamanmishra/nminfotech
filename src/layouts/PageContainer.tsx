import React from 'react';
import { cn } from '@/utils/cn';
import { Breadcrumbs, BreadcrumbItem } from '@/components/ui/Breadcrumbs';
import { PageHero } from '@/components/ui/PageHero';

interface PageContainerProps {
  title?: string;
  subtitle?: string;
  breadcrumbs?: BreadcrumbItem[];
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export const PageContainer: React.FC<PageContainerProps> = ({
  title,
  subtitle,
  breadcrumbs,
  actions,
  children,
  className,
}) => {
  return (
    <div className={cn('space-y-6 max-w-[1600px] mx-auto', className)}>
      {breadcrumbs && breadcrumbs.length > 0 && <Breadcrumbs items={breadcrumbs} />}
      {title ? (
        <PageHero title={title} subtitle={subtitle} actions={actions} />
      ) : (
        actions && <div className="flex items-center flex-wrap gap-2.5 justify-end">{actions}</div>
      )}
      {children}
    </div>
  );
};
