'use client';

import { useEffect } from 'react';
import { toast } from 'sonner';

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}

declare global {
  interface Window {
    deferredPrompt: BeforeInstallPromptEvent | null;
  }
}

export function InstallPromptObserver() {
  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      // Prevent default browser prompt
      e.preventDefault();
      const promptEvent = e as BeforeInstallPromptEvent;
      // Store event and show a custom toast or button in UI if desired
      window.deferredPrompt = promptEvent;
      toast.info('Add Atmosphere to Home Screen for the best experience!', {
         duration: 10000,
         action: {
            label: 'Install',
            onClick: () => {
              const event = window.deferredPrompt;
              if (event) {
                event.prompt();
                event.userChoice.then(() => {
                   window.deferredPrompt = null;
                });
              }
            }
         }
      });
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  }, []);

  return null;
}
