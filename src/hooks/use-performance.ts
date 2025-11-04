/**
 * Performance monitoring hook
 * Tracks page load times, component render times, and user interactions
 */

import { useEffect, useCallback, useRef } from 'react';
import { analytics } from '@/lib/google-analytics';

interface PerformanceMetrics {
  pageLoadTime?: number;
  firstContentfulPaint?: number;
  largestContentfulPaint?: number;
  cumulativeLayoutShift?: number;
  firstInputDelay?: number;
}

export function usePerformance(pageName?: string) {
  const startTime = useRef<number>(Date.now());
  const metrics = useRef<PerformanceMetrics>({});

  // Measure page load performance
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const measurePageLoad = () => {
      try {
        const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
        const paint = performance.getEntriesByType('paint');
        
        metrics.current = {
          pageLoadTime: navigation.loadEventEnd - navigation.loadEventStart,
          firstContentfulPaint: paint.find(p => p.name === 'first-contentful-paint')?.startTime,
        };

        // Track in analytics if available
        if (pageName && metrics.current.pageLoadTime) {
          analytics.trackEvent('page_performance', {
            page_name: pageName,
            load_time: Math.round(metrics.current.pageLoadTime),
            fcp: Math.round(metrics.current.firstContentfulPaint || 0),
          });
        }
      } catch (error) {
        console.warn('Performance measurement failed:', error);
      }
    };

    // Measure after page load
    if (document.readyState === 'complete') {
      measurePageLoad();
    } else {
      window.addEventListener('load', measurePageLoad);
      return () => window.removeEventListener('load', measurePageLoad);
    }
  }, [pageName]);

  // Measure Web Vitals
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const observer = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        switch (entry.entryType) {
          case 'largest-contentful-paint':
            metrics.current.largestContentfulPaint = entry.startTime;
            break;
          case 'first-input':
            metrics.current.firstInputDelay = (entry as any).processingStart - entry.startTime;
            break;
          case 'layout-shift':
            if (!(entry as any).hadRecentInput) {
              metrics.current.cumulativeLayoutShift = 
                (metrics.current.cumulativeLayoutShift || 0) + (entry as any).value;
            }
            break;
        }
      }
    });

    try {
      observer.observe({ entryTypes: ['largest-contentful-paint', 'first-input', 'layout-shift'] });
    } catch (error) {
      console.warn('Performance observer failed:', error);
    }

    return () => observer.disconnect();
  }, []);

  // Track component render time
  const trackRender = useCallback((componentName: string) => {
    const renderTime = Date.now() - startTime.current;
    
    if (renderTime > 100) { // Only track slow renders
      analytics.trackEvent('component_performance', {
        component_name: componentName,
        render_time: renderTime,
      });
    }
  }, []);

  // Track user interaction performance
  const trackInteraction = useCallback((interactionType: string, duration?: number) => {
    analytics.trackEvent('interaction_performance', {
      interaction_type: interactionType,
      duration: duration || 0,
    });
  }, []);

  return {
    metrics: metrics.current,
    trackRender,
    trackInteraction,
  };
}

// Hook for measuring component performance
export function useComponentPerformance(componentName: string) {
  const renderStart = useRef<number>(Date.now());
  const { trackRender } = usePerformance();

  useEffect(() => {
    const renderTime = Date.now() - renderStart.current;
    trackRender(componentName);
  }, [componentName, trackRender]);

  return {
    measureInteraction: (interactionName: string, fn: () => void | Promise<void>) => {
      const start = Date.now();
      const result = fn();
      
      if (result instanceof Promise) {
        result.finally(() => {
          const duration = Date.now() - start;
          analytics.trackEvent('async_interaction', {
            component: componentName,
            interaction: interactionName,
            duration,
          });
        });
      } else {
        const duration = Date.now() - start;
        analytics.trackEvent('sync_interaction', {
          component: componentName,
          interaction: interactionName,
          duration,
        });
      }
      
      return result;
    },
  };
}

// Memory usage monitoring
export function useMemoryMonitoring() {
  useEffect(() => {
    if (typeof window === 'undefined' || !('memory' in performance)) return;

    const checkMemory = () => {
      const memory = (performance as any).memory;
      if (memory) {
        const memoryUsage = {
          used: Math.round(memory.usedJSHeapSize / 1048576), // MB
          total: Math.round(memory.totalJSHeapSize / 1048576), // MB
          limit: Math.round(memory.jsHeapSizeLimit / 1048576), // MB
        };

        // Warn if memory usage is high
        if (memoryUsage.used > 100) { // More than 100MB
          console.warn('High memory usage detected:', memoryUsage);
          analytics.trackEvent('memory_warning', memoryUsage);
        }
      }
    };

    const interval = setInterval(checkMemory, 30000); // Check every 30 seconds
    return () => clearInterval(interval);
  }, []);
}
