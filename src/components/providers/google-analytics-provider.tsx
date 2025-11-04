'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { analytics, isGoogleAnalyticsAvailable } from '@/lib/google-analytics';

interface GoogleAnalyticsProviderProps {
  children: React.ReactNode;
}

export function GoogleAnalyticsProvider({ children }: GoogleAnalyticsProviderProps) {
  const pathname = usePathname();

  useEffect(() => {
    // Initialize Google Analytics on mount
    if (isGoogleAnalyticsAvailable()) {
      analytics.initialize();
    }
  }, []);

  useEffect(() => {
    // Track page views on route changes
    if (isGoogleAnalyticsAvailable() && pathname) {
      analytics.trackPageView(pathname);
    }
  }, [pathname]);

  return <>{children}</>;
}
