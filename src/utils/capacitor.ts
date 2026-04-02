/**
 * Capacitor native plugin initialization.
 * Only runs when the app is inside a Capacitor native shell.
 * Safe to import on web — all calls are no-ops if plugins are unavailable.
 */
export async function initCapacitor() {
  try {
    const { Capacitor } = await import('@capacitor/core');
    if (!Capacitor.isNativePlatform()) return;

    // Status bar — dark content, transparent background
    const { StatusBar, Style } = await import('@capacitor/status-bar');
    await StatusBar.setStyle({ style: Style.Dark });
    await StatusBar.setBackgroundColor({ color: '#0a0a0f' });

    // Keyboard — resize behavior
    const { Keyboard } = await import('@capacitor/keyboard');
    Keyboard.addListener('keyboardWillShow', () => {
      document.body.classList.add('keyboard-open');
    });
    Keyboard.addListener('keyboardWillHide', () => {
      document.body.classList.remove('keyboard-open');
    });

    // Back button handling
    const { App } = await import('@capacitor/app');
    App.addListener('backButton', ({ canGoBack }) => {
      if (canGoBack) {
        window.history.back();
      } else {
        App.minimizeApp();
      }
    });

    console.log('[NexusAI] Capacitor plugins initialized');
  } catch {
    // Not running in Capacitor — ignore silently
  }
}
