import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

interface NavigationLoadingContextValue {
  loadingHref: string | null;
  isPageDataLoading: boolean;
  isRouteTransitioning: boolean;
  startNavigation: (href: string) => void;
  setPageDataLoading: (loading: boolean) => void;
}

const NavigationLoadingContext = createContext<NavigationLoadingContextValue>({
  loadingHref: null,
  isPageDataLoading: false,
  isRouteTransitioning: false,
  startNavigation: () => {},
  setPageDataLoading: () => {},
});

export const NavigationLoadingProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const location = useLocation();
  const [loadingHref, setLoadingHref] = useState<string | null>(null);
  const [isPageDataLoading, setIsPageDataLoading] = useState(false);
  const [isRouteTransitioning, setIsRouteTransitioning] = useState(false);
  const safetyTimerRef = useRef<number | null>(null);

  const startNavigation = useCallback(
    (href: string) => {
      if (href === location.pathname) return;
      setLoadingHref(href);
      setIsRouteTransitioning(true);
      if (safetyTimerRef.current) window.clearTimeout(safetyTimerRef.current);
      // Safety cap (15s) only for stuck network calls
      safetyTimerRef.current = window.setTimeout(() => {
        setLoadingHref(null);
        setIsRouteTransitioning(false);
        setIsPageDataLoading(false);
      }, 15000);
    },
    [location.pathname]
  );

  // Give newly mounted page 450ms to mount & trigger setPageDataLoading(true)
  useEffect(() => {
    setIsRouteTransitioning(true);
    const t = window.setTimeout(() => {
      setIsRouteTransitioning(false);
    }, 450);
    return () => window.clearTimeout(t);
  }, [location.pathname]);

  // Clear loadingHref ONLY after both route transition AND page data loading have finished
  useEffect(() => {
    if (!loadingHref) return;
    if (isRouteTransitioning || isPageDataLoading) return;
    setLoadingHref(null);
    if (safetyTimerRef.current) {
      window.clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = null;
    }
  }, [isRouteTransitioning, isPageDataLoading, loadingHref]);

  return (
    <NavigationLoadingContext.Provider
      value={{
        loadingHref,
        isPageDataLoading,
        isRouteTransitioning,
        startNavigation,
        setPageDataLoading: setIsPageDataLoading,
      }}
    >
      {children}
    </NavigationLoadingContext.Provider>
  );
};

export const useNavigationLoading = () => useContext(NavigationLoadingContext);
