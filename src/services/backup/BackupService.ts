/**
 * BackupService — Export / Import all user data as a single JSON file.
 *
 * The backup includes every persisted Zustand store + IndexedDB tables,
 * wrapped with metadata (version, timestamp) so we can detect and
 * migrate older backups in the future.
 */

import { StorageService } from '@/services/storage/StorageService';

/** Increment this when the backup format changes */
export const BACKUP_FORMAT_VERSION = 1;

/** Current app data schema version — bump when any store shape changes */
export const APP_DATA_VERSION = 2;

export interface BackupManifest {
  formatVersion: number;
  appDataVersion: number;
  createdAt: string;
  appVersion: string;
  platform: string;
}

export interface BackupPayload {
  manifest: BackupManifest;
  stores: Record<string, unknown>;
  indexedDB: {
    messages: unknown[];
    conversations: unknown[];
  };
}

/** All Zustand localStorage keys used by the app */
const STORE_KEYS = [
  'nexus-agents',
  'nexus-conversations',
  'nexus-messages',
  'nexus-groups',
  'nexus-settings',
  'nexus-auth',
  'nexus-gateway',
] as const;

export class BackupService {
  /**
   * Collect every persisted store + IndexedDB data into a BackupPayload.
   */
  static async exportAll(): Promise<BackupPayload> {
    // 1. Gather localStorage stores
    const stores: Record<string, unknown> = {};
    for (const key of STORE_KEYS) {
      const raw = localStorage.getItem(key);
      if (raw) {
        try {
          stores[key] = JSON.parse(raw);
        } catch {
          stores[key] = raw;
        }
      }
    }

    // 2. Gather IndexedDB data (raw, already serialised)
    const [messages, conversations] = await Promise.all([
      StorageService.getAllMessagesRaw(),
      StorageService.getAllConversationsRaw(),
    ]);

    return {
      manifest: {
        formatVersion: BACKUP_FORMAT_VERSION,
        appDataVersion: APP_DATA_VERSION,
        createdAt: new Date().toISOString(),
        appVersion: '1.0.0',
        platform: typeof navigator !== 'undefined' ? navigator.userAgent : 'unknown',
      },
      stores,
      indexedDB: { messages, conversations },
    };
  }

  /**
   * Download the backup as a .json file (browser).
   */
  static async downloadBackup(): Promise<void> {
    const payload = await this.exportAll();
    const json = JSON.stringify(payload, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nexus-ai-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  /**
   * Validate a backup payload before importing.
   */
  static validate(data: unknown): data is BackupPayload {
    if (!data || typeof data !== 'object') return false;
    const d = data as Record<string, unknown>;
    if (!d.manifest || typeof d.manifest !== 'object') return false;
    const m = d.manifest as Record<string, unknown>;
    if (typeof m.formatVersion !== 'number') return false;
    if (typeof m.appDataVersion !== 'number') return false;
    if (!d.stores || typeof d.stores !== 'object') return false;
    return true;
  }

  /**
   * Import a backup payload, overwriting current data.
   * Returns number of items restored.
   */
  static async importBackup(payload: BackupPayload): Promise<{ agents: number; conversations: number; messages: number }> {
    // 1. Restore localStorage stores
    for (const key of STORE_KEYS) {
      const data = payload.stores[key];
      if (data !== undefined) {
        localStorage.setItem(key, typeof data === 'string' ? data : JSON.stringify(data));
      }
    }

    // 2. Restore IndexedDB
    let messageCount = 0;
    let conversationCount = 0;

    if (payload.indexedDB) {
      if (payload.indexedDB.conversations && Array.isArray(payload.indexedDB.conversations)) {
        await StorageService.restoreConversationsRaw(payload.indexedDB.conversations);
        conversationCount = payload.indexedDB.conversations.length;
      }
      if (payload.indexedDB.messages && Array.isArray(payload.indexedDB.messages)) {
        await StorageService.restoreMessagesRaw(payload.indexedDB.messages);
        messageCount = payload.indexedDB.messages.length;
      }
    }

    // 3. Count agents from the restored store
    let agentCount = 0;
    try {
      const agentStore = payload.stores['nexus-agents'] as { state?: { agents?: unknown[] } } | undefined;
      agentCount = agentStore?.state?.agents?.length ?? 0;
    } catch { /* ignore */ }

    return { agents: agentCount, conversations: conversationCount, messages: messageCount };
  }

  /**
   * Read a File object from an <input> and parse + validate.
   */
  static readFile(file: File): Promise<BackupPayload> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const data = JSON.parse(reader.result as string);
          if (!this.validate(data)) {
            reject(new Error('Archivo de backup inválido o corrupto'));
            return;
          }
          resolve(data as BackupPayload);
        } catch {
          reject(new Error('No se pudo leer el archivo de backup'));
        }
      };
      reader.onerror = () => reject(new Error('Error leyendo el archivo'));
      reader.readAsText(file);
    });
  }
}
