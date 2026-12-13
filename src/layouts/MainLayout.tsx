import React, { Suspense, useState } from 'react';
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
    <div className="flex h-screen w-full overflow-hidden bg-[#F6F7FB] text-[#0F172A] font-sans">
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      <div className="flex flex-1 flex-col min-w-0 overflow-hidden relative">
        {showPageLoader && (
          <div className="fixed top-0 left-0 right-0 z-50 h-1 bg-gradient-to-r from-[#5B5BF6] via-[#12BDEB] to-[#E83EBC] animate-pulse" />
        )}
        <Topbar onOpenSidebar={() => setIsSidebarOpen(true)} />

        <div className="flex-1 relative overflow-hidden flex flex-col">
          {showPageLoader && (
            <div className="absolute inset-0 z-10 bg-[#F6F7FB]/95 backdrop-blur-xs flex items-center justify-center p-6">
              <div className="flex flex-col items-center gap-4">
                <div className="relative flex items-center justify-center w-20 h-20">
                  <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-[#5B5BF6] via-[#12BDEB] to-[#4A47E0] opacity-20 animate-ping" />
                  <div className="absolute inset-1 rounded-full border-4 border-[#E6E8F0]" />
                  <div className="absolute inset-1 rounded-full border-4 border-transparent border-t-[#5B5BF6] border-r-[#4A47E0] animate-spin" />
                  <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#5B5BF6] to-[#7C3AED] text-white flex items-center justify-center shadow-md">
                    <Loader2 className="w-5 h-5 animate-spin" />
                  </div>
                </div>

                <div className="text-[14px] font-bold tracking-wide text-[#0F172A]">Loading RIAVRA...</div>
              </div>
            </div>
          )}

          <div className="flex-1 overflow-y-auto flex flex-col">
            <main className="flex-1 p-4 sm:p-5 lg:p-7 space-y-6 animate-in">
              <Suspense fallback={<p role="status" className="p-10 text-center text-sm font-semibold text-slate-500">Loading…</p>}>
                <Outlet />
              </Suspense>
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
