import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { HospitalFooter } from '@/components/common/HospitalFooter';
import {
  NavigationLoadingProvider,
  useNavigationLoading,
} from '@/contexts/NavigationLoadingContext';

const MainLayoutShell: React.FC = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { loadingHref, isPageDataLoading, isRouteTransitioning } = useNavigationLoading();

  const showPageLoader = isRouteTransitioning || Boolean(loadingHref) || isPageDataLoading;

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#f8fafc] text-slate-900 font-sans">
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      <div className="flex flex-1 flex-col overflow-hidden relative">
        {showPageLoader && (
          <div className="fixed top-0 left-0 right-0 z-50 h-1 bg-gradient-to-r from-emerald-500 via-teal-400 to-orange-500 animate-pulse" />
        )}
        <Topbar onOpenSidebar={() => setIsSidebarOpen(true)} />

        <div className="flex-1 relative overflow-hidden flex flex-col">
          {showPageLoader && (
            <div className="absolute inset-0 z-40 bg-white flex items-center justify-center p-6">
              <div className="flex flex-col items-center gap-4">
                {/* Stylized Dual-Ring Pulse Loader */}
                <div className="relative flex items-center justify-center w-20 h-20">
                  <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-emerald-500 via-teal-400 to-orange-500 opacity-20 animate-ping" />
                  <div className="absolute inset-1 rounded-full border-4 border-slate-200" />
                  <div className="absolute inset-1 rounded-full border-4 border-transparent border-t-emerald-600 border-r-orange-500 animate-spin" />
                  <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-600 text-white flex items-center justify-center shadow-md">
                    <Loader2 className="w-5 h-5 animate-spin" />
                  </div>
                </div>

                <div className="text-sm font-black tracking-wide text-slate-800">Loading...</div>
              </div>
            </div>
          )}

          <div className="flex-1 overflow-y-auto">
            <main className="p-4 md:p-6 space-y-5 animate-in">
              <Outlet />
            </main>

            <HospitalFooter />
          </div>
        </div>
      </div>
    </div>
  );
};

export const MainLayout: React.FC = () => (
  <NavigationLoadingProvider>
    <MainLayoutShell />
  </NavigationLoadingProvider>
);
