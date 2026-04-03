import { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Loader2, AlertTriangle, RefreshCw, CheckCircle2, Plus, Compass, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { useAgentStore } from '@/stores/useAgentStore';
import { useProviderStore } from '@/stores/useProviderStore';
import { useTranslation } from '@/config/i18n';
import { useIsMobile } from '@/utils/responsive';
import { PROVIDER_REGISTRY, type AIProviderType } from '@/types/provider';
import type { Agent } from '@/types/agent';

/** Shape of each agent in the remote JSON catalog */
interface CatalogAgent {
  id: string;
  name: string;
  role: string;
  description: string;
  avatar: string;
  color: string;
  author?: string;
  provider?: AIProviderType;
  providerModel?: string;
  systemPrompt?: string;
  skills?: string[];
  capabilities?: string[];
  tags?: string[];
}

const CATALOG_URL_KEY = 'nexus-discover-catalog-url';
const DEFAULT_CATALOG_URL =
  'https://raw.githubusercontent.com/salvatds/nexusai-community/main/agents.json';

function getCatalogUrl(): string {
  return localStorage.getItem(CATALOG_URL_KEY) || DEFAULT_CATALOG_URL;
}

function catalogToAgent(entry: CatalogAgent): Agent {
  return {
    id: `community-${entry.id}-${Date.now()}`,
    name: entry.name,
    avatar: entry.avatar || '',
    role: entry.role || '',
    description: entry.description || '',
    status: 'offline',
    capabilities: (entry.capabilities as Agent['capabilities']) || ['text'],
    skills: entry.skills || [],
    quickTools: [],
    model: entry.providerModel || 'custom',
    personality: '',
    color: entry.color || '#6366f1',
    unreadCount: 0,
    muted: false,
    blocked: false,
    installedPlugins: [],
    gatewaySession: '',
    provider: entry.provider,
    providerModel: entry.providerModel,
    systemPrompt: entry.systemPrompt,
    config: {
      temperature: 0.7,
      maxTokens: 4096,
      ttsProvider: 'web',
      sttProvider: 'web',
      autoVoiceReply: false,
      richResponses: true,
    },
  };
}

type FetchState = 'idle' | 'loading' | 'success' | 'error';

export function DiscoverAgentsPage() {
  const t = useTranslation();
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const { agents, addAgent } = useAgentStore();
  const hasKey = useProviderStore((s) => s.hasKey);

  const [catalog, setCatalog] = useState<CatalogAgent[]>([]);
  const [fetchState, setFetchState] = useState<FetchState>('idle');
  const [fetchError, setFetchError] = useState('');
  const [query, setQuery] = useState('');
  const [addedIds, setAddedIds] = useState<Set<string>>(new Set());

  const fetchCatalog = useCallback(async () => {
    setFetchState('loading');
    setFetchError('');
    try {
      const res = await fetch(getCatalogUrl(), { cache: 'no-cache' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const list: CatalogAgent[] = Array.isArray(data) ? data : data.agents ?? [];
      setCatalog(list);
      setFetchState('success');
    } catch (err) {
      setFetchError(err instanceof Error ? err.message : 'Unknown error');
      setFetchState('error');
    }
  }, []);

  useEffect(() => { fetchCatalog(); }, [fetchCatalog]);

  // Filter by search query
  const filtered = useMemo(() => {
    if (!query.trim()) return catalog;
    const q = query.toLowerCase();
    return catalog.filter(
      (a) =>
        a.name.toLowerCase().includes(q) ||
        a.role?.toLowerCase().includes(q) ||
        a.description?.toLowerCase().includes(q) ||
        a.tags?.some((tag) => tag.toLowerCase().includes(q)),
    );
  }, [catalog, query]);

  // Check if an agent with this catalog ID already exists
  const isAlreadyAdded = useCallback(
    (catalogId: string) =>
      addedIds.has(catalogId) ||
      agents.some((a) => a.id.startsWith(`community-${catalogId}-`)),
    [addedIds, agents],
  );

  const handleAdd = useCallback(
    (entry: CatalogAgent) => {
      const agent = catalogToAgent(entry);
      addAgent(agent);
      setAddedIds((prev) => new Set(prev).add(entry.id));
    },
    [addAgent],
  );

  // ---- Render helpers ----

  const header = (
    <div className="flex items-center gap-3 mb-1">
      {isMobile && (
        <button
          onClick={() => navigate(-1)}
          className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)] transition-colors cursor-pointer"
        >
          <ArrowLeft size={20} />
        </button>
      )}
      <div className="w-10 h-10 rounded-[var(--radius-sm)] bg-[var(--accent-primary)]/10 flex items-center justify-center">
        <Compass size={20} className="text-[var(--accent-primary)]" />
      </div>
      <div>
        <h1 className="text-lg font-bold text-[var(--text-primary)]">
          {t('discover.title')}
        </h1>
        <p className="text-xs text-[var(--text-secondary)]">
          {t('discover.subtitle')}
        </p>
      </div>
    </div>
  );

  const searchBar = (
    <div className="relative">
      <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={t('discover.search')}
        className="w-full pl-9 pr-3 py-2.5 text-sm bg-[var(--bg-tertiary)] text-[var(--text-primary)] placeholder-[var(--text-muted)] border border-[var(--border-default)] rounded-xl focus:outline-none focus:border-[var(--accent-primary)] transition-colors"
      />
    </div>
  );

  const renderCard = (entry: CatalogAgent) => {
    const added = isAlreadyAdded(entry.id);
    const providerName = entry.provider ? PROVIDER_REGISTRY[entry.provider]?.name : null;
    const providerKeyOk = entry.provider ? hasKey(entry.provider) : true;

    return (
      <motion.div
        key={entry.id}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/50 overflow-hidden"
      >
        <div className="p-4 space-y-3">
          {/* Header row */}
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0"
              style={{ backgroundColor: entry.color + '22', color: entry.color }}
            >
              {entry.avatar || '🤖'}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-semibold text-[var(--text-primary)] truncate">
                {entry.name}
              </h3>
              <p className="text-[11px] text-[var(--text-muted)] truncate">
                {entry.role}
                {entry.author && (
                  <span className="opacity-60"> &middot; {t('discover.by')} {entry.author}</span>
                )}
              </p>
            </div>
          </div>

          {/* Description */}
          {entry.description && (
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed line-clamp-2">
              {entry.description}
            </p>
          )}

          {/* Tags */}
          <div className="flex flex-wrap gap-1">
            {providerName && (
              <span className="px-1.5 py-0.5 text-[9px] font-medium bg-[var(--accent-primary)]/10 text-[var(--accent-primary)] rounded-md">
                {providerName}
              </span>
            )}
            {entry.tags?.slice(0, 4).map((tag) => (
              <span
                key={tag}
                className="px-1.5 py-0.5 text-[9px] bg-[var(--bg-tertiary)] text-[var(--text-muted)] rounded-md"
              >
                {tag}
              </span>
            ))}
          </div>

          {/* Add button */}
          <Button
            onClick={() => handleAdd(entry)}
            disabled={added || (!providerKeyOk && Boolean(entry.provider))}
            variant={added ? 'ghost' : 'secondary'}
            className="w-full text-xs"
            icon={added ? <CheckCircle2 size={13} /> : <Plus size={13} />}
          >
            {added
              ? t('discover.added')
              : !providerKeyOk
                ? `${providerName} — ${t('agents.connect.noApiKey')}`
                : t('discover.add')}
          </Button>
        </div>
      </motion.div>
    );
  };

  // ---- Main content ----

  const content = (
    <>
      {fetchState === 'loading' && (
        <div className="flex flex-col items-center justify-center py-16 gap-3">
          <Loader2 size={24} className="animate-spin text-[var(--accent-primary)]" />
          <p className="text-sm text-[var(--text-muted)]">{t('discover.loading')}</p>
        </div>
      )}

      {fetchState === 'error' && (
        <div className="flex flex-col items-center justify-center py-16 gap-4">
          <AlertTriangle size={32} className="text-[var(--accent-warning)]" />
          <p className="text-sm text-[var(--text-secondary)]">{t('discover.error')}</p>
          <p className="text-xs text-[var(--text-muted)]">{fetchError}</p>
          <Button variant="secondary" size="sm" icon={<RefreshCw size={14} />} onClick={fetchCatalog}>
            {t('discover.retry')}
          </Button>
        </div>
      )}

      {fetchState === 'success' && filtered.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 gap-3">
          <Search size={28} className="text-[var(--text-muted)]" />
          <p className="text-sm text-[var(--text-muted)]">{t('discover.empty')}</p>
        </div>
      )}

      {fetchState === 'success' && filtered.length > 0 && (
        <AnimatePresence mode="popLayout">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map(renderCard)}
          </div>
        </AnimatePresence>
      )}
    </>
  );

  return (
    <div className="h-full overflow-y-auto">
      <div className={`mx-auto ${isMobile ? 'px-4 py-4' : 'max-w-4xl px-6 py-8'} space-y-5`}>
        {header}
        {searchBar}
        {content}
      </div>
    </div>
  );
}
