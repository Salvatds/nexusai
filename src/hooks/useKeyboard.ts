import { useEffect } from 'react';

/**
 * Global keyboard shortcuts.
 *
 * Shortcuts:
 *  Ctrl/Cmd+K  - toggle command palette
 *  Escape      - close modals / overlays
 *  Ctrl+Shift+V - toggle voice mode
 *  Ctrl+N      - new conversation
 *  Ctrl+,      - open settings
 */
export function useKeyboard(): void {
  useEffect(() => {
    function isTyping(): boolean {
      const el = document.activeElement;
      if (!el) return false;
      const tag = el.tagName.toLowerCase();
      if (tag === 'input' || tag === 'textarea') return true;
      if ((el as HTMLElement).isContentEditable) return true;
      return false;
    }

    function handler(e: KeyboardEvent) {
      const isMac = navigator.platform.toUpperCase().includes('MAC');
      const mod = isMac ? e.metaKey : e.ctrlKey;

      // Ctrl/Cmd + K  ->  command palette
      if (mod && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent('nexus:toggle-command-palette'));
        return;
      }

      // Escape  ->  close overlays
      if (e.key === 'Escape') {
        window.dispatchEvent(new CustomEvent('nexus:close-overlay'));
        return;
      }

      // Everything below requires we are NOT in a text field
      if (isTyping() && !mod) return;

      // Ctrl + Shift + V  ->  voice mode
      if (mod && e.shiftKey && e.key.toLowerCase() === 'v') {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent('nexus:toggle-voice'));
        return;
      }

      // Ctrl + N  ->  new conversation
      if (mod && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent('nexus:new-conversation'));
        return;
      }

      // Ctrl + ,  ->  settings
      if (mod && e.key === ',') {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent('nexus:open-settings'));
        return;
      }

      // Ctrl + Enter  ->  send message (dispatched for ChatInput to catch)
      if (mod && e.key === 'Enter') {
        window.dispatchEvent(new CustomEvent('nexus:send-message'));
        return;
      }
    }

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);
}
