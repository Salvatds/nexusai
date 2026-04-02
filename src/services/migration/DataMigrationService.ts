/**
 * DataMigrationService — runs once on app startup to migrate
 * persisted data when the app schema evolves across updates.
 *
 * How it works:
 * 1. Reads the stored "nexus-data-version" from localStorage.
 * 2. Compares it with APP_DATA_VERSION (the current code version).
 * 3. Runs every pending migration in order (v1→v2, v2→v3, …).
 * 4. Writes the new version so the migration won't run again.
 *
 * To add a new migration:
 *   - Increment APP_DATA_VERSION in BackupService.ts
 *   - Add a new entry to the `migrations` map below.
 */

import { APP_DATA_VERSION } from '@/services/backup/BackupService';

const VERSION_KEY = 'nexus-data-version';

type MigrationFn = () => void | Promise<void>;

/**
 * Map of migrations keyed by TARGET version.
 * Migration 2 runs when upgrading from v1 → v2.
 */
const migrations: Record<number, MigrationFn> = {
  /**
   * v1 → v2:  Ensure agents have muted, blocked, installedPlugins fields.
   *           Previously done in a useEffect in App.tsx — now runs once here.
   */
  2: () => {
    const raw = localStorage.getItem('nexus-agents');
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw);
      const agents = parsed?.state?.agents;
      if (!Array.isArray(agents)) return;

      let changed = false;
      for (const agent of agents) {
        if (agent.muted === undefined) { agent.muted = false; changed = true; }
        if (agent.blocked === undefined) { agent.blocked = false; changed = true; }
        if (agent.installedPlugins === undefined) { agent.installedPlugins = []; changed = true; }
      }

      if (changed) {
        localStorage.setItem('nexus-agents', JSON.stringify(parsed));
      }
    } catch { /* corrupt data — skip gracefully */ }
  },
};

export class DataMigrationService {
  /**
   * Run all pending migrations. Safe to call on every app start.
   */
  static async runMigrations(): Promise<void> {
    const stored = this.getStoredVersion();

    if (stored >= APP_DATA_VERSION) return; // already up to date

    console.log(`[Migration] Upgrading data from v${stored} → v${APP_DATA_VERSION}`);

    for (let v = stored + 1; v <= APP_DATA_VERSION; v++) {
      const fn = migrations[v];
      if (fn) {
        console.log(`[Migration] Running migration v${v}…`);
        try {
          await fn();
          console.log(`[Migration] v${v} completed`);
        } catch (err) {
          console.error(`[Migration] v${v} FAILED — skipping`, err);
        }
      }
    }

    this.setStoredVersion(APP_DATA_VERSION);
  }

  /** Read the currently stored data version (defaults to 1 for existing installs). */
  static getStoredVersion(): number {
    const raw = localStorage.getItem(VERSION_KEY);
    if (raw === null) {
      // First time: if the user already has data, they're on v1.
      // If no data at all, jump straight to the latest version.
      const hasData = localStorage.getItem('nexus-agents') !== null
        || localStorage.getItem('nexus-settings') !== null;
      return hasData ? 1 : APP_DATA_VERSION;
    }
    return parseInt(raw, 10) || 1;
  }

  /** Persist the current data version. */
  private static setStoredVersion(version: number): void {
    localStorage.setItem(VERSION_KEY, String(version));
  }
}
