import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { HospitalFooter } from '@/components/common/HospitalFooter';

export const MainLayout: React.FC = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#f4f5fa] text-slate-900">
      {/* Collapsible/Responsive Sidebar */}
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col overflow-y-auto">
        <Topbar onOpenSidebar={() => setIsSidebarOpen(true)} />
        {/* Main Content with bottom padding so fixed HospitalFooter never overlaps */}
        <main className="flex-1 pb-12">
          <Outlet />
        </main>
        {/* Pinned Enterprise Hospital Footer */}
        <HospitalFooter />
      </div>
    </div>
  );
};
