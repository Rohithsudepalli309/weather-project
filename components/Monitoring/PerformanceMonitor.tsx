'use client';

import { useFrame } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import { useWeatherStore } from '@/store/useWeatherStore';

export function PerformanceMonitor() {
  const frames = useRef(0);
  const lastTime = useRef(0);
  const lowFpsCount = useRef(0);
  const { settings, setSettings } = useWeatherStore();

  // Reset counters if fidelity changes manually or automatically
  useEffect(() => {
    lowFpsCount.current = 0;
  }, [settings.fidelity]);

  useEffect(() => {
    // Log user preference changes that affect UX
    if (!settings.animations) {
      console.log(JSON.stringify({
        type: 'METRIC',
        name: 'ux_degradation',
        value: 1,
        tags: { reason: 'animations_disabled' }
      }));
    }
  }, [settings.animations]);

  useFrame(() => {
    const time = performance.now();
    if (lastTime.current === 0) {
      lastTime.current = time;
      return;
    }

    frames.current++;
    
    if (time >= lastTime.current + 1000) {
      const fps = Math.round((frames.current * 1000) / (time - lastTime.current));
      
      // Check for low FPS (< 30)
      if (fps < 30) {
        lowFpsCount.current++;
        
        // If sustained low FPS for 5 seconds (increased from 3)
        if (lowFpsCount.current > 5) { 
           console.warn('Low FPS detected, checking optimization...');

           // Logic: High -> Medium -> Low
           if (settings.fidelity === 'high') {
              console.log('Downgrading fidelity to MEDIUM for performance');
              setSettings({ fidelity: 'medium' });
              // Reset counter to give "medium" time to stabilize
              lowFpsCount.current = -10; // 10 second grace period (increased from 5)
           } else if (settings.fidelity === 'medium') {
              console.log('Downgrading fidelity to LOW for performance');
              setSettings({ fidelity: 'low' });
              lowFpsCount.current = -15; // 15 second grace period (increased from 10)
           }
        }
      } else {
        // FPS is good, slowly decay the error count
        if (lowFpsCount.current > 0) lowFpsCount.current--; // Gradual decay instead of instant reset
      }
      
      // Reset
      frames.current = 0;
      lastTime.current = time;

      // Track Memory if available (Chrome only)
      const memory = (performance as any).memory;
      if (memory) {
         // Log periodically or on threshold? 
         // For now, logging high usage > 100MB usedJSHeapSize for detailed debug?
         // Actually, just log status every 10s or 60s is better, but doing it here might be too spammy.
         // Let's only log if heap > 200MB as a "Leak Warning"
         if (memory.usedJSHeapSize > 200 * 1024 * 1024) {
             console.log(JSON.stringify({
               type: 'METRIC',
               name: 'memory_usage_high',
               value: memory.usedJSHeapSize,
               tags: { limit: memory.jsHeapSizeLimit }
             }));
         }
      }
    }
  });

  return null;
}
