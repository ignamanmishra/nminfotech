import React, { useState, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { HospitalFooter } from '@/components/common/HospitalFooter';

export const MainLayout: React.FC = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isRouteLoading, setIsRouteLoading] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setIsRouteLoading(true);
    const t = setTimeout(() => setIsRouteLoading(false), 180);
    return () => clearTimeout(t);
  }, [location.pathname]);

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#f8fafc] text-slate-900 font-sans">
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      <div className="flex flex-1 flex-col overflow-y-auto relative">
        {isRouteLoading && (
          <div className="fixed top-0 left-0 right-0 z-50 h-0.5 bg-gradient-to-r from-emerald-500 via-teal-400 to-orange-500 animate-pulse" />
        )}
        <Topbar onOpenSidebar={() => setIsSidebarOpen(true)} />

        <main className="flex-1 p-4 md:p-6 space-y-5 animate-in">
          <Outlet />
        </main>

        <HospitalFooter />
      </div>
    </div>
  );
};
