import { Routes, Route } from 'react-router-dom';
import { useEffect, lazy, Suspense } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';
import { LockScreen } from '@/components/auth/LockScreen';
import { useSettingsStore } from '@/stores/useSettingsStore';
import { useAuthStore } from '@/stores/useAuthStore';
import { applyTheme } from '@/config/themes';
import { useKeyboard } from '@/hooks/useKeyboard';
import { useGateway } from '@/hooks/useGateway';
import { useAutoLock } from '@/hooks/useAutoLock';
import { DataMigrationService } from '@/services/migration/DataMigrationService';
import { useAgentStore } from '@/stores/useAgentStore';
import { useTaskStore } from '@/stores/useTaskStore';
import { useProviderStore } from '@/stores/useProviderStore';
import { createDemoAgent, createDemoTasks, DEMO_AGENT_ID } from '@/services/demo/DemoService';
import { PROVIDER_REGISTRY, type AIProviderType } from '@/types/provider';
import { initCryptoCache } from '@/utils/crypto';
import { useToastStore } from '@/stores/useToastStore';
import { ToastContainer } from '@/components/common/Toast';

// Lazy-loaded pages for code splitting
const HomePage = lazy(() => import('@/pages/HomePage'));
const AgentPage = lazy(() => import('@/pages/AgentPage').then(m => ({ default: m.AgentPage })));
const GroupPage = lazy(() => import('@/pages/GroupPage').then(m => ({ default: m.GroupPage })));
const TasksPage = lazy(() => import('@/pages/TasksPage').then(m => ({ default: m.TasksPage })));
const SettingsPage = lazy(() => import('@/pages/SettingsPage').then(m => ({ default: m.SettingsPage })));

const OnboardingPage = lazy(() => import('@/pages/OnboardingPage').then(m => ({ default: m.OnboardingPage })));
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage').then(m => ({ default: m.NotFoundPage })));
const CommandPalette = lazy(() => import('@/components/layout/CommandPalette'));

function PageLoader() {
  return (
    <div className="flex items-center justify-center h-full w-full">
      <div className="w-6 h-6 border-2 border-[var(--accent-primary)] border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

export default function App() {
  const theme = useSettingsStore((s) => s.theme);
  const onboarded = useSettingsStore((s) => s.onboarded);
  const fontSize = useSettingsStore((s) => s.fontSize);

  // Auth state
  const hasPIN = useAuthStore((s) => s.hasPIN);
  const isLocked = useAuthStore((s) => s.isLocked);

  // Global toast notifications
  const toasts = useToastStore((s) => s.toasts);
  const dismissToast = useToastStore((s) => s.dismissToast);

  useKeyboard();
  useGateway();
  useAutoLock();

  // Initialize crypto cache + run data migrations on startup
  useEffect(() => {
    initCryptoCache()
      .then(() => DataMigrationService.runMigrations())
      .catch((err) => console.error('[App] Startup failed:', err));
  }, []);

  // Ensure Atlas always exists as the native app assistant
  useEffect(() => {
    const agentStore = useAgentStore.getState();
    if (!agentStore.agents.some((a) => a.id === DEMO_AGENT_ID)) {
      agentStore.addAgent(createDemoAgent());
      const tasks = createDemoTasks();
      const taskStore = useTaskStore.getState();
      tasks.forEach((t) => taskStore.addTask(t));
    }
  }, []);

  // Auto-assign provider to Atlas when a provider key becomes available
  useEffect(() => {
    const PRIORITY: AIProviderType[] = ['groq', 'openrouter', 'openai'];

    function syncAtlasProvider() {
      const atlas = useAgentStore.getState().getAgent(DEMO_AGENT_ID);
      if (!atlas) return;

      const providerState = useProviderStore.getState();

      // If Atlas already has a valid provider with a key, keep it
      if (atlas.provider && providerState.hasKey(atlas.provider)) return;

      // Find the first provider with a key (prioritize free tiers)
      for (const id of PRIORITY) {
        if (providerState.hasKey(id)) {
          const firstModel = PROVIDER_REGISTRY[id].models[0];
          useAgentStore.getState().updateAgent(DEMO_AGENT_ID, {
            provider: id,
            providerModel: firstModel.id,
            model: firstModel.id,
          });
          return;
        }
      }

      // No provider keys — revert to demo mode
      if (atlas.provider) {
        useAgentStore.getState().updateAgent(DEMO_AGENT_ID, {
          provider: undefined,
          providerModel: undefined,
          model: 'demo',
        });
      }
    }

    // Run once on mount and subscribe to provider changes
    syncAtlasProvider();
    const unsubscribe = useProviderStore.subscribe(syncAtlasProvider);
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  const fontFamily = useSettingsStore((s) => s.fontFamily);
  const customColors = useSettingsStore((s) => s.customColors);

  useEffect(() => {
    const sizeMap = { small: '13px', medium: '15px', large: '17px' };
    document.documentElement.style.setProperty('--font-size-body', sizeMap[fontSize]);
  }, [fontSize]);

  // Apply custom font family
  useEffect(() => {
    const fontMap: Record<string, string> = {
      system: 'system-ui, -apple-system, sans-serif',
      geist: "'Geist', system-ui, -apple-system, sans-serif",
      inter: "'Inter', system-ui, -apple-system, sans-serif",
      roboto: "'Roboto', system-ui, -apple-system, sans-serif",
      mono: "'JetBrains Mono', 'Geist Mono', monospace",
    };
    document.documentElement.style.setProperty('--font-sans', fontMap[fontFamily] || fontMap.geist);
  }, [fontFamily]);

  // Apply custom color overrides
  useEffect(() => {
    const el = document.documentElement;
    const map: Record<string, string> = {
      accentPrimary: '--accent-primary',
      textPrimary: '--text-primary',
      textSecondary: '--text-secondary',
      bgPrimary: '--bg-primary',
      bgSecondary: '--bg-secondary',
      userBubble: '--surface-user',
      agentBubble: '--surface-agent',
    };
    for (const [key, cssVar] of Object.entries(map)) {
      const val = customColors[key as keyof typeof customColors];
      if (val) {
        el.style.setProperty(cssVar, val);
      } else {
        el.style.removeProperty(cssVar);
      }
    }
  }, [customColors]);

  // Apply chat background
  const chatBackground = useSettingsStore((s) => s.chatBackground);
  useEffect(() => {
    document.documentElement.style.setProperty('--chat-background', chatBackground.value);
  }, [chatBackground]);

  // Show onboarding first
  if (!onboarded) {
    return (
      <ErrorBoundary>
        <Suspense fallback={<PageLoader />}>
          <OnboardingPage />
        </Suspense>
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </ErrorBoundary>
    );
  }

  // Show lock screen if PIN is set and app is locked
  if (hasPIN() && isLocked) {
    return (
      <ErrorBoundary>
        <LockScreen />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
      <AppShell>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/chat/:agentId" element={<AgentPage />} />
            <Route path="/group/:groupId" element={<GroupPage />} />
            <Route path="/tasks" element={<TasksPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </AppShell>
      <Suspense fallback={null}>
        <CommandPalette />
      </Suspense>
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </ErrorBoundary>
  );
}
