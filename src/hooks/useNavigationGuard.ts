import { useEffect } from 'react';

// Locks accidental browser back-navigation and warns on tab close during active secret matches.
export function useNavigationGuard(active: boolean): void {
  useEffect(() => {
    if (!active || typeof window === 'undefined') return;

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };

    const pushTrap = () => {
      try {
        window.history.pushState({ wolfhostLock: true }, '', window.location.href);
      } catch {
        // Ignore history state restrictions
      }
    };

    const handlePopState = () => {
      pushTrap();
    };

    pushTrap();
    window.addEventListener('beforeunload', handleBeforeUnload);
    window.addEventListener('popstate', handlePopState);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      window.removeEventListener('popstate', handlePopState);
    };
  }, [active]);
}
