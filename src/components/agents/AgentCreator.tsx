import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Link2, Shield, Plus, X, CheckCircle2, Loader2, XCircle } from 'lucide-react';
import { Modal } from '@/components/common/Modal';
import { Input } from '@/components/common/Input';
import { Button } from '@/components/common/Button';
import { Avatar } from '@/components/common/Avatar';
import { useAgentStore } from '@/stores/useAgentStore';
import { useTranslation } from '@/config/i18n';
import { testConnection, normalizeBaseUrl } from '@/services/openclaw';
import type { Agent, QuickTool } from '@/types/agent';

interface AgentConnectorProps {
  open: boolean;
  onClose: () => void;
}

const emojiOptions = [
  '🤖', '🧠', '💡', '🔮', '🦾', '🎯', '🚀', '💻',
  '🔬', '📊', '🎨', '📝', '🔍', '🌐', '⚡', '🎭',
];

const colorOptions = [
  '#6366f1', '#8b5cf6', '#a78bfa', '#34d399', '#10b981',
  '#06b6d4', '#3b82f6', '#f59e0b', '#f97316', '#ef4444',
  '#ec4899', '#d946ef', '#84cc16', '#14b8a6',
];

export function AgentCreator({ open, onClose }: AgentConnectorProps) {
  const t = useTranslation();
  const addAgent = useAgentStore((s) => s.addAgent);
  const [step, setStep] = useState(0);

  // Step 1: Connection
  const [endpoint, setEndpoint] = useState('');
  const [endpointToken, setEndpointToken] = useState('');
  const [testStatus, setTestStatus] = useState<'idle' | 'testing' | 'ok' | 'error'>('idle');
  const [testError, setTestError] = useState('');

  const handleTest = async () => {
    if (!endpoint.trim()) return;
    setTestStatus('testing');
    setTestError('');
    const baseUrl = normalizeBaseUrl(endpoint);
    const result = await testConnection({ baseUrl, token: endpointToken });
    if (result.ok) {
      setTestStatus('ok');
      setEndpoint(baseUrl); // save normalized
    } else {
      setTestStatus('error');
      setTestError(result.error || 'Connection failed');
    }
  };

  // Step 2: Identity
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [avatar, setAvatar] = useState('🤖');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState(colorOptions[0]);

  // Step 3: Skills & Tools
  const [skills, setSkills] = useState<string[]>([]);
  const [newSkill, setNewSkill] = useState('');
  const [quickTools, setQuickTools] = useState<QuickTool[]>([]);
  const [newToolLabel, setNewToolLabel] = useState('');

  const totalSteps = 3;

  const canProceed = () => {
    if (step === 0) return endpoint.trim().length > 0;
    if (step === 1) return name.trim().length > 0;
    if (step === 2) return true;
    return true;
  };

  const addSkill = () => {
    const s = newSkill.trim();
    if (s && !skills.includes(s)) {
      setSkills([...skills, s]);
      setNewSkill('');
    }
  };

  const removeSkill = (skill: string) => {
    setSkills(skills.filter((s) => s !== skill));
  };

  const addTool = () => {
    const label = newToolLabel.trim();
    if (label) {
      setQuickTools([...quickTools, { id: crypto.randomUUID(), label, action: label.toLowerCase().replace(/\s+/g, '_') }]);
      setNewToolLabel('');
    }
  };

  const removeTool = (id: string) => {
    setQuickTools(quickTools.filter((t) => t.id !== id));
  };

  const handleConnect = () => {
    const agent: Agent = {
      id: crypto.randomUUID(),
      name: name.trim(),
      role: role.trim() || t('agents.connect.defaultRole'),
      avatar,
      description: description.trim() || t('agents.connect.defaultDesc'),
      status: 'offline',
      capabilities: ['text'],
      skills,
      quickTools,
      model: 'custom',
      personality: '',
      color,
      unreadCount: 0,
      muted: false,
      blocked: false,
      installedPlugins: [],
      gatewaySession: '',
      endpoint: endpoint.trim(),
      endpointToken: endpointToken.trim() || undefined,
      config: {
        temperature: 0.7,
        maxTokens: 4096,
        ttsProvider: 'web',
        sttProvider: 'web',
        autoVoiceReply: false,
        richResponses: true,
      },
    };
    addAgent(agent);
    resetForm();
    onClose();
  };

  const resetForm = () => {
    setStep(0);
    setEndpoint('');
    setEndpointToken('');
    setName('');
    setRole('');
    setAvatar('🤖');
    setDescription('');
    setColor(colorOptions[0]);
    setSkills([]);
    setNewSkill('');
    setQuickTools([]);
    setNewToolLabel('');
  };

  return (
    <Modal open={open} onClose={onClose} title={t('agents.connect.title')} size="lg">
      <div className="flex flex-col gap-5">
        {/* Step indicator */}
        <div className="flex items-center gap-3">
          {[t('agents.connect.step1'), t('agents.connect.step2'), t('agents.connect.step3')].map((label, idx) => (
            <div key={idx} className="flex items-center gap-2 flex-1">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${idx <= step
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'bg-[var(--bg-elevated)] text-[var(--text-muted)]'
                  }`}
              >
                {idx + 1}
              </div>
              <span
                className={`text-xs font-medium ${idx <= step ? 'text-[var(--text-primary)]' : 'text-[var(--text-muted)]'
                  }`}
              >
                {label}
              </span>
              {idx < totalSteps - 1 && (
                <div
                  className={`flex-1 h-px ${idx < step ? 'bg-[var(--accent-primary)]' : 'bg-[var(--border-subtle)]'
                    }`}
                />
              )}
            </div>
          ))}
        </div>

        {/* Step content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.15 }}
          >
            {/* Step 1: Connection */}
            {step === 0 && (
              <div className="flex flex-col gap-4">
                <div className="p-3 bg-[var(--bg-tertiary)] rounded-[var(--radius-md)] text-xs text-[var(--text-secondary)] space-y-1.5">
                  <p><strong className="text-[var(--text-primary)]">{t('agents.connect.where')}</strong></p>
                  <p>{t('agents.connect.whereDesc')}</p>
                </div>
                <Input
                  label={t('agents.connect.url')}
                  placeholder="192.168.1.50:18789"
                  value={endpoint}
                  onChange={(e) => { setEndpoint(e.target.value); setTestStatus('idle'); }}
                  autoFocus
                />
                <Input
                  label={t('agents.connect.token')}
                  type="password"
                  placeholder={t('agents.connect.tokenPlaceholder')}
                  value={endpointToken}
                  onChange={(e) => { setEndpointToken(e.target.value); setTestStatus('idle'); }}
                />

                {/* Test connection button + status */}
                <Button
                  variant="secondary"
                  onClick={handleTest}
                  loading={testStatus === 'testing'}
                  disabled={!endpoint.trim() || testStatus === 'testing'}
                  className="w-full"
                >
                  {testStatus === 'ok' ? (
                    <span className="flex items-center gap-2 text-emerald-400"><CheckCircle2 size={16} /> {t('gateway.connect')} ✓</span>
                  ) : testStatus === 'error' ? (
                    <span className="flex items-center gap-2 text-red-400"><XCircle size={16} /> {t('gateway.connect')}</span>
                  ) : testStatus === 'testing' ? (
                    <span className="flex items-center gap-2"><Loader2 size={16} className="animate-spin" /> ...</span>
                  ) : (
                    t('settings.gateway.test')
                  )}
                </Button>

                {testStatus === 'ok' && (
                  <div className="text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-[var(--radius-sm)] px-3 py-2">
                    {t('gateway.success')}
                  </div>
                )}
                {testStatus === 'error' && (
                  <div className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-[var(--radius-sm)] px-3 py-2">
                    {testError}
                  </div>
                )}

                {endpoint && !endpoint.startsWith('https') && !endpoint.includes('localhost') && !endpoint.includes('127.0.0.1') && (
                  <div className="flex items-center gap-2 px-3 py-2 text-xs text-amber-400 bg-amber-500/10 border border-amber-500/20 rounded-[var(--radius-sm)]">
                    <Shield size={14} className="shrink-0" />
                    <span>{t('agents.connect.sslWarning')}</span>
                  </div>
                )}
              </div>
            )}

            {/* Step 2: Identity */}
            {step === 1 && (
              <div className="flex flex-col gap-4">
                <Input
                  label={t('agents.connect.name')}
                  placeholder={t('agents.connect.namePlaceholder')}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoFocus
                />

                <Input
                  label={t('agents.connect.role')}
                  placeholder={t('agents.connect.rolePlaceholder')}
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                />

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-[var(--text-secondary)]">
                    {t('agents.connect.avatar')}
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {emojiOptions.map((em) => (
                      <button
                        key={em}
                        onClick={() => setAvatar(em)}
                        className={`w-9 h-9 rounded-[var(--radius-sm)] text-lg flex items-center justify-center cursor-pointer transition-all ${avatar === em
                            ? 'bg-[var(--accent-primary)]/20 ring-2 ring-[var(--accent-primary)]'
                            : 'bg-[var(--bg-tertiary)] hover:bg-[var(--surface-hover)]'
                          }`}
                      >
                        {em}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-[var(--text-secondary)]">
                    {t('agents.connect.description')}
                  </label>
                  <textarea
                    className="w-full px-3 py-2 text-sm bg-[var(--bg-tertiary)] text-[var(--text-primary)] placeholder-[var(--text-muted)] border border-[var(--border-default)] rounded-[var(--radius-sm)] focus:outline-none focus:border-[var(--accent-primary)] transition-colors resize-none"
                    rows={2}
                    placeholder={t('agents.connect.descriptionPlaceholder')}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-[var(--text-secondary)]">
                    {t('agents.connect.color')}
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {colorOptions.map((c) => (
                      <button
                        key={c}
                        onClick={() => setColor(c)}
                        className={`w-7 h-7 rounded-full cursor-pointer transition-transform hover:scale-110 ${color === c ? 'ring-2 ring-offset-2 ring-offset-[var(--bg-secondary)]' : ''
                          }`}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                </div>

                {/* Preview card */}
                <div className="flex items-center gap-3 p-4 bg-[var(--bg-tertiary)] rounded-[var(--radius-md)] border border-[var(--border-subtle)]">
                  <Avatar
                    emoji={avatar}
                    name={name || 'Agent'}
                    color={color}
                    status="offline"
                    size="md"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-[var(--text-primary)] truncate">
                        {name || t('agents.connect.namePlaceholder')}
                      </span>
                      <Link2 size={12} className="text-[var(--accent-primary)]" />
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] truncate font-mono">
                      {endpoint}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Skills & Tools */}
            {step === 2 && (
              <div className="flex flex-col gap-4">
                {/* Skills */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-[var(--text-secondary)]">
                    {t('agents.connect.skills')}
                  </label>
                  <div className="flex flex-wrap gap-1.5 min-h-[32px]">
                    {skills.map((skill) => (
                      <span key={skill} className="flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-[var(--accent-primary)]/10 text-[var(--accent-primary)]">
                        {skill}
                        <button onClick={() => removeSkill(skill)} className="hover:text-[var(--accent-danger)] cursor-pointer"><X size={12} /></button>
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newSkill}
                      onChange={(e) => setNewSkill(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                      placeholder={t('agents.connect.skillsPlaceholder')}
                      className="flex-1 px-3 py-2 text-sm bg-[var(--bg-tertiary)] text-[var(--text-primary)] placeholder-[var(--text-muted)] border border-[var(--border-default)] rounded-[var(--radius-sm)] focus:outline-none focus:border-[var(--accent-primary)] transition-colors"
                    />
                    <Button variant="secondary" size="sm" icon={<Plus size={14} />} onClick={addSkill}>{t('common.add')}</Button>
                  </div>
                </div>

                {/* Quick Tools */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-[var(--text-secondary)]">
                    {t('agents.connect.quickTools')}
                  </label>
                  <p className="text-[10px] text-[var(--text-muted)]">{t('agents.connect.quickToolsDesc')}</p>
                  <div className="flex flex-col gap-1.5 min-h-[32px]">
                    {quickTools.map((tool) => (
                      <div key={tool.id} className="flex items-center justify-between px-3 py-2 bg-[var(--bg-tertiary)] rounded-[var(--radius-sm)] border border-[var(--border-subtle)]">
                        <span className="text-sm text-[var(--text-primary)]">{tool.label}</span>
                        <button onClick={() => removeTool(tool.id)} className="text-[var(--text-muted)] hover:text-[var(--accent-danger)] cursor-pointer"><X size={14} /></button>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newToolLabel}
                      onChange={(e) => setNewToolLabel(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTool())}
                      placeholder={t('agents.connect.quickToolsPlaceholder')}
                      className="flex-1 px-3 py-2 text-sm bg-[var(--bg-tertiary)] text-[var(--text-primary)] placeholder-[var(--text-muted)] border border-[var(--border-default)] rounded-[var(--radius-sm)] focus:outline-none focus:border-[var(--accent-primary)] transition-colors"
                    />
                    <Button variant="secondary" size="sm" icon={<Plus size={14} />} onClick={addTool}>{t('common.add')}</Button>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Navigation */}
        <div className="flex items-center justify-between pt-2 border-t border-[var(--border-subtle)]">
          <Button
            variant="ghost"
            size="sm"
            icon={<ChevronLeft size={14} />}
            onClick={() => step > 0 ? setStep(step - 1) : onClose()}
          >
            {step > 0 ? t('common.back') : t('common.cancel')}
          </Button>

          {step < totalSteps - 1 ? (
            <Button
              size="sm"
              icon={<ChevronRight size={14} />}
              onClick={() => setStep(step + 1)}
              disabled={!canProceed()}
            >
              {t('common.next')}
            </Button>
          ) : (
            <Button
              size="sm"
              icon={<Link2 size={14} />}
              onClick={handleConnect}
              disabled={!name.trim()}
            >
              {t('agents.connect.button')}
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
}
