import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Pencil, Trash2, ChevronDown, ChevronUp, AlertTriangle, Check, VolumeX, Volume2, Ban, Shield, Camera, Plug, ToggleLeft, ToggleRight, Cpu } from 'lucide-react';
import type { Agent, QuickTool } from '@/types/agent';
import { AgentIcon } from './AgentIcon';
import { Button } from '@/components/common/Button';
import { useAgentStore } from '@/stores/useAgentStore';
import { useTranslation } from '@/config/i18n';
import { PROVIDER_REGISTRY } from '@/types/provider';

interface AgentProfileProps {
  agent: Agent;
  onClose?: () => void;
}

const COLORS = [
  '#6366f1', '#8b5cf6', '#a855f7', '#d946ef',
  '#ec4899', '#f43f5e', '#ef4444', '#f97316',
  '#f59e0b', '#eab308', '#84cc16', '#22c55e',
  '#06b6d4', '#3b82f6',
];

const PERMISSION_LABELS: Record<string, string> = {
  'read_messages': '📖 Read Messages',
  'send_messages': '📤 Send Messages',
  'access_files': '📁 Access Files',
  'web_access': '🌐 Web Access',
  'execute_tools': '⚙️ Execute Tools',
};

export function AgentProfile({ agent, onClose }: AgentProfileProps) {
  const t = useTranslation();
  const { updateAgent, removeAgent, toggleMute, toggleBlock, setProfileImage, togglePlugin } = useAgentStore();
  const [editingName, setEditingName] = useState(false);
  const [nameValue, setNameValue] = useState(agent.name);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showPlugins, setShowPlugins] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const saveName = () => {
    const trimmed = nameValue.trim();
    if (trimmed && trimmed !== agent.name) {
      updateAgent(agent.id, { name: trimmed });
    }
    setEditingName(false);
  };

  const handleColorChange = (color: string) => {
    updateAgent(agent.id, { color });
  };

  const handleQuickTool = (tool: QuickTool) => {
    console.log('Quick tool:', tool.action, tool);
  };

  const handleDelete = () => {
    if (confirmDelete) {
      removeAgent(agent.id);
      onClose?.();
    } else {
      setConfirmDelete(true);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setProfileImage(agent.id, reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const plugins = agent.installedPlugins || [];

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="h-full flex flex-col overflow-y-auto"
      style={{ background: 'var(--shell-sidebar)' }}
    >
      {/* Close button */}
      {onClose && (
        <div className="flex justify-end p-3">
          <button
            onClick={onClose}
            aria-label={t('common.close')}
            className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)] transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* Avatar + Name + Actions */}
      <div className="flex flex-col items-center px-6 pb-4 pt-2">
        {/* Profile Image with upload overlay */}
        <div className="relative group">
          <AgentIcon
            name={agent.name}
            color={agent.color}
            size={96}
            profileImage={agent.profileImage}
          />
          <button
            onClick={() => setShowAvatarPicker(!showAvatarPicker)}
            aria-label={t('agent.profileImage')}
            className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
          >
            <Camera size={24} className="text-white" />
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            className="hidden"
          />
          {/* Blocked badge */}
          {agent.blocked && (
            <div className="absolute -bottom-1 -right-1 bg-red-500 rounded-full p-1">
              <Ban size={12} className="text-white" />
            </div>
          )}
          {/* Muted badge */}
          {agent.muted && !agent.blocked && (
            <div className="absolute -bottom-1 -right-1 bg-amber-500 rounded-full p-1">
              <VolumeX size={12} className="text-white" />
            </div>
          )}
        </div>

        {/* Avatar Picker */}
        <AnimatePresence>
          {showAvatarPicker && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden w-full"
            >
              <div className="mt-3 p-3 rounded-xl bg-[var(--bg-tertiary)] border border-[var(--border-subtle)]">
                <p className="text-[10px] font-medium text-[var(--text-muted)] uppercase tracking-wider mb-2">
                  {t('agent.predefinedAvatars')}
                </p>
                <div className="grid grid-cols-6 gap-2 mb-3">
                  {['🤖', '🧠', '🎯', '📊', '💡', '🔬', '🛡️', '📝', '🎨', '🌐', '⚡', '🔧'].map((emoji) => (
                    <button
                      key={emoji}
                      onClick={() => {
                        const canvas = document.createElement('canvas');
                        canvas.width = 128; canvas.height = 128;
                        const ctx = canvas.getContext('2d')!;
                        ctx.fillStyle = agent.color || '#6366f1';
                        ctx.fillRect(0, 0, 128, 128);
                        ctx.font = '64px serif';
                        ctx.textAlign = 'center';
                        ctx.textBaseline = 'middle';
                        ctx.fillText(emoji, 64, 68);
                        setProfileImage(agent.id, canvas.toDataURL());
                        setShowAvatarPicker(false);
                      }}
                      className="w-10 h-10 rounded-lg bg-[var(--surface-hover)] hover:bg-[var(--surface-active)] flex items-center justify-center text-xl cursor-pointer transition-all hover:scale-110"
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => { fileInputRef.current?.click(); setShowAvatarPicker(false); }}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-[var(--surface-hover)] hover:bg-[var(--surface-active)] text-xs text-[var(--text-secondary)] cursor-pointer transition-colors"
                >
                  <Camera size={14} />
                  {t('agent.customImage')}
                </button>
                {agent.profileImage && (
                  <button
                    onClick={() => { setProfileImage(agent.id, undefined); setShowAvatarPicker(false); }}
                    className="w-full mt-2 flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs text-red-400 hover:bg-red-500/10 cursor-pointer transition-colors"
                  >
                    <Trash2 size={14} />
                    {t('common.delete')}
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-4 text-center">
          {editingName ? (
            <div className="flex items-center gap-2">
              <input
                autoFocus
                value={nameValue}
                onChange={(e) => setNameValue(e.target.value)}
                onBlur={saveName}
                onKeyDown={(e) => e.key === 'Enter' && saveName()}
                className="bg-[var(--surface-hover)] border border-[var(--border-default)] rounded-lg px-3 py-1 text-lg font-bold text-[var(--text-primary)] uppercase tracking-wide text-center focus:outline-none focus:ring-1 focus:ring-[var(--accent-primary)]"
              />
              <button onClick={saveName} aria-label={t('common.save')} className="p-1 text-emerald-400 cursor-pointer">
                <Check size={16} />
              </button>
            </div>
          ) : (
            <button
              onClick={() => { setNameValue(agent.name); setEditingName(true); }}
              className="flex items-center gap-2 cursor-pointer group"
            >
              <h2 className="text-xl font-bold text-[var(--text-primary)] uppercase tracking-wide">
                {agent.name}
              </h2>
              <Pencil size={14} className="text-[var(--text-muted)] opacity-0 group-hover:opacity-100 transition-opacity" />
            </button>
          )}

          {agent.role && (
            <p className="text-sm text-[var(--text-secondary)] mt-1">{agent.role}</p>
          )}
          {agent.provider && PROVIDER_REGISTRY[agent.provider] ? (
            <div className="flex items-center gap-1.5 mt-1">
              <Cpu size={11} className="text-[var(--accent-primary)]" />
              <span className="text-[10px] text-[var(--text-muted)]">
                {PROVIDER_REGISTRY[agent.provider].name}
              </span>
              <span className="text-[10px] text-[var(--text-muted)] opacity-40">·</span>
              <span className="text-[10px] text-[var(--text-muted)] font-mono opacity-60">
                {PROVIDER_REGISTRY[agent.provider].models.find((m) => m.id === agent.providerModel)?.name || agent.providerModel}
              </span>
            </div>
          ) : agent.endpoint ? (
            <p className="text-[10px] text-[var(--text-muted)] mt-1 font-mono opacity-60 truncate max-w-[260px]">
              {agent.endpoint}
            </p>
          ) : null}
          {agent.description && (
            <p className="text-xs text-[var(--text-muted)] mt-2 max-w-[280px]">{agent.description}</p>
          )}
        </div>

        {/* Mute / Block buttons */}
        <div className="flex gap-2 mt-4">
          <button
            onClick={() => toggleMute(agent.id)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${agent.muted
                ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                : 'bg-[var(--surface-hover)] text-[var(--text-muted)] border border-[var(--border-subtle)] hover:bg-[var(--surface-active)]'
              }`}
          >
            {agent.muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
            {agent.muted ? t('agent.muted') : t('agent.mute')}
          </button>
          <button
            onClick={() => toggleBlock(agent.id)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${agent.blocked
                ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                : 'bg-[var(--surface-hover)] text-[var(--text-muted)] border border-[var(--border-subtle)] hover:bg-[var(--surface-active)]'
              }`}
          >
            {agent.blocked ? <Ban size={14} /> : <Shield size={14} />}
            {agent.blocked ? t('agent.blocked') : t('agent.block')}
          </button>
        </div>
      </div>

      {/* Skills */}
      {agent.skills && agent.skills.length > 0 && (
        <div className="px-6 pb-5">
          <h3 className="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-3">
            {t('agent.skills')}
          </h3>
          <div className="flex flex-wrap gap-2">
            {agent.skills.map((skill) => (
              <span key={skill} className="pill-badge">
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Agent Workspace: System Prompt, Memory, Language */}
      <div className="px-6 pb-5 space-y-4">
        <div>
          <label className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-wider block mb-2">
            {t('agent.systemPrompt')}
          </label>
          <textarea
            value={agent.systemPrompt || ''}
            onChange={(e) => updateAgent(agent.id, { systemPrompt: e.target.value })}
            placeholder={t('agent.systemPrompt.placeholder')}
            rows={3}
            className="w-full px-3 py-2.5 text-xs bg-[var(--bg-tertiary)] text-[var(--text-primary)] placeholder-[var(--text-muted)] border border-[var(--border-default)] rounded-xl focus:outline-none focus:border-[var(--accent-primary)] focus:shadow-[0_0_0_3px_color-mix(in_srgb,var(--accent-primary)_15%,transparent)] transition-all resize-none"
          />
        </div>
        <div>
          <label className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-wider block mb-2">
            {t('agent.memory')}
          </label>
          <textarea
            value={agent.memory || ''}
            onChange={(e) => updateAgent(agent.id, { memory: e.target.value })}
            placeholder={t('agent.memory.placeholder')}
            rows={2}
            className="w-full px-3 py-2.5 text-xs bg-[var(--bg-tertiary)] text-[var(--text-primary)] placeholder-[var(--text-muted)] border border-[var(--border-default)] rounded-xl focus:outline-none focus:border-[var(--accent-primary)] focus:shadow-[0_0_0_3px_color-mix(in_srgb,var(--accent-primary)_15%,transparent)] transition-all resize-none"
          />
        </div>
        {/* Provider model selector (only for provider-based agents) */}
        {agent.provider && PROVIDER_REGISTRY[agent.provider] && (
          <div>
            <label className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-wider block mb-2">
              {t('agents.connect.selectModel')}
            </label>
            <select
              value={agent.providerModel || ''}
              onChange={(e) => updateAgent(agent.id, { providerModel: e.target.value, model: e.target.value })}
              className="w-full px-3 py-2 text-xs bg-[var(--bg-tertiary)] text-[var(--text-primary)] border border-[var(--border-default)] rounded-xl focus:outline-none focus:border-[var(--accent-primary)] transition-all cursor-pointer"
            >
              {PROVIDER_REGISTRY[agent.provider].models.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}{m.free ? ` (${t('agents.connect.freeModel')})` : ''}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="flex gap-3">
          <div className="flex-1">
            <label className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-wider block mb-2">
              {t('agent.responseLanguage')}
            </label>
            <select
              value={agent.responseLanguage || ''}
              onChange={(e) => updateAgent(agent.id, { responseLanguage: e.target.value || undefined })}
              className="w-full px-3 py-2 text-xs bg-[var(--bg-tertiary)] text-[var(--text-primary)] border border-[var(--border-default)] rounded-xl focus:outline-none focus:border-[var(--accent-primary)] transition-all cursor-pointer"
            >
              <option value="">Auto</option>
              <option value="es">Español</option>
              <option value="en">English</option>
              <option value="fr">Français</option>
              <option value="de">Deutsch</option>
              <option value="pt">Português</option>
              <option value="ja">日本語</option>
              <option value="zh">中文</option>
            </select>
          </div>
          <div className="flex-1">
            <label className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-wider block mb-2">
              {t('agent.maxContext')}
            </label>
            <select
              value={agent.maxContextMessages || 50}
              onChange={(e) => updateAgent(agent.id, { maxContextMessages: parseInt(e.target.value) })}
              className="w-full px-3 py-2 text-xs bg-[var(--bg-tertiary)] text-[var(--text-primary)] border border-[var(--border-default)] rounded-xl focus:outline-none focus:border-[var(--accent-primary)] transition-all cursor-pointer"
            >
              <option value="10">10</option>
              <option value="25">25</option>
              <option value="50">50</option>
              <option value="100">100</option>
              <option value="200">200</option>
            </select>
          </div>
        </div>
      </div>

      {/* Quick Tools */}
      {agent.quickTools && agent.quickTools.length > 0 && (
        <div className="px-6 pb-5">
          <h3 className="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-3">
            {t('agent.quickTools')}
          </h3>
          <div className="flex flex-col gap-2">
            {agent.quickTools.map((tool) => (
              <button
                key={tool.id}
                onClick={() => handleQuickTool(tool)}
                className="btn-outline"
                disabled={agent.blocked}
              >
                {tool.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Plugins */}
      {plugins.length > 0 && (
        <div className="px-6 pb-5">
          <button
            onClick={() => setShowPlugins(!showPlugins)}
            className="flex items-center gap-2 text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wider cursor-pointer hover:text-[var(--text-primary)] transition-colors w-full"
          >
            <Plug size={14} />
            Plugins ({plugins.length})
            {showPlugins ? <ChevronUp size={14} className="ml-auto" /> : <ChevronDown size={14} className="ml-auto" />}
          </button>

          <AnimatePresence>
            {showPlugins && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="pt-3 space-y-2">
                  {plugins.map((plugin) => (
                    <div
                      key={plugin.id}
                      className={`p-3 rounded-lg border transition-all ${plugin.enabled
                          ? 'bg-[var(--surface-hover)] border-[var(--border-default)]'
                          : 'bg-transparent border-[var(--border-subtle)] opacity-60'
                        }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-[var(--text-primary)]">
                              {plugin.name}
                            </span>
                            <span className="text-[10px] text-[var(--text-muted)] font-mono">
                              v{plugin.version}
                            </span>
                          </div>
                          <p className="text-[11px] text-[var(--text-muted)] mt-0.5 truncate">
                            {plugin.description}
                          </p>
                        </div>
                        <button
                          onClick={() => togglePlugin(agent.id, plugin.id)}
                          className="shrink-0 cursor-pointer ml-2"
                        >
                          {plugin.enabled ? (
                            <ToggleRight size={24} className="text-emerald-400" />
                          ) : (
                            <ToggleLeft size={24} className="text-[var(--text-muted)]" />
                          )}
                        </button>
                      </div>
                      {/* Permissions */}
                      <div className="flex flex-wrap gap-1 mt-2">
                        {plugin.permissions.map((perm) => (
                          <span
                            key={perm}
                            className="text-[9px] px-1.5 py-0.5 rounded bg-[var(--surface-hover)] text-[var(--text-muted)]"
                          >
                            {PERMISSION_LABELS[perm] || perm}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Advanced Section */}
      <div className="px-6 pb-5">
        <button
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="flex items-center gap-2 text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wider cursor-pointer hover:text-[var(--text-primary)] transition-colors w-full"
        >
          {t('settings.advanced')}
          {showAdvanced ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>

        <AnimatePresence>
          {showAdvanced && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="pt-4 space-y-4">
                <div>
                  <label className="text-xs text-[var(--text-muted)] block mb-2">{t('agent.color')}</label>
                  <div className="flex flex-wrap gap-2">
                    {COLORS.map((c) => (
                      <button
                        key={c}
                        onClick={() => handleColorChange(c)}
                        aria-label={`${t('agent.color')}: ${c}`}
                        className={`w-7 h-7 rounded-full cursor-pointer transition-transform hover:scale-110 ${agent.color === c ? 'ring-2 ring-white ring-offset-2 ring-offset-[var(--bg-primary)]' : ''
                          }`}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Delete */}
      <div className="px-6 pb-6 mt-auto">
        <Button
          variant={confirmDelete ? 'danger' : 'ghost'}
          className="w-full"
          onClick={handleDelete}
        >
          {confirmDelete ? (
            <span className="flex items-center justify-center gap-2">
              <AlertTriangle size={14} />
              {t('common.confirmDelete')}
            </span>
          ) : (
            <span className="flex items-center justify-center gap-2">
              <Trash2 size={14} />
              {t('common.delete')}
            </span>
          )}
        </Button>
      </div>
    </motion.div>
  );
}
