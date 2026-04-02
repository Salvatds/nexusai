import { useState, useEffect } from 'react';
import { UI } from '@/config/constants';

export function useIsMobile(): boolean {
  const [isMobile, setIsMobile] = useState(
    () => window.innerWidth < UI.mobileBreakpoint
  );

  useEffect(() => {
    const mq = window.matchMedia(`(max-width: ${UI.mobileBreakpoint - 1}px)`);
    const handler = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  return isMobile;
}
