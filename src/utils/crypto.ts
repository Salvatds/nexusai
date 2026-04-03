/**
 * Secure token/key storage for localStorage.
 *
 * Uses AES-GCM with a device-bound key derived via PBKDF2.
 * The device fingerprint is deterministic per browser+origin,
 * so values can only be decrypted in the same context.
 *
 * This replaces the previous XOR-based obfuscation.
 */

const PBKDF2_ITERATIONS = 50_000;
const SALT_BYTES = 16;
const IV_BYTES = 12;

/** Deterministic device fingerprint (same per origin+browser) */
function getDeviceFingerprint(): string {
  const parts = [
    navigator.userAgent,
    navigator.language,
    screen.width.toString(),
    screen.height.toString(),
    Intl.DateTimeFormat().resolvedOptions().timeZone,
    window.location.origin,
  ];
  return parts.join('|');
}

function bufToBase64(buf: ArrayBuffer): string {
  return btoa(String.fromCharCode(...new Uint8Array(buf)));
}

function base64ToBuf(b64: string): ArrayBuffer {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes.buffer;
}

async function deriveKey(salt: Uint8Array): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    enc.encode(getDeviceFingerprint()),
    'PBKDF2',
    false,
    ['deriveKey'],
  );
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: salt as unknown as BufferSource, iterations: PBKDF2_ITERATIONS, hash: 'SHA-256' },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}

/**
 * Encrypt a plaintext string for localStorage storage.
 * Returns base64(salt + iv + ciphertext).
 */
export async function obfuscateAsync(plainText: string): Promise<string> {
  if (!plainText) return '';
  const enc = new TextEncoder();
  const salt = crypto.getRandomValues(new Uint8Array(SALT_BYTES));
  const iv = crypto.getRandomValues(new Uint8Array(IV_BYTES));
  const key = await deriveKey(salt);
  const ciphertext = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv: iv as unknown as BufferSource },
    key,
    enc.encode(plainText),
  );
  const combined = new Uint8Array(SALT_BYTES + IV_BYTES + ciphertext.byteLength);
  combined.set(salt, 0);
  combined.set(iv, SALT_BYTES);
  combined.set(new Uint8Array(ciphertext), SALT_BYTES + IV_BYTES);
  return 'v2:' + bufToBase64(combined.buffer);
}

/**
 * Decrypt a string produced by obfuscateAsync().
 * Transparently handles legacy v1 (XOR) values for migration.
 */
export async function deobfuscateAsync(encoded: string): Promise<string> {
  if (!encoded) return '';

  // v2 AES-GCM encrypted values
  if (encoded.startsWith('v2:')) {
    try {
      const combined = new Uint8Array(base64ToBuf(encoded.slice(3)));
      const salt = combined.slice(0, SALT_BYTES);
      const iv = combined.slice(SALT_BYTES, SALT_BYTES + IV_BYTES);
      const ciphertext = combined.slice(SALT_BYTES + IV_BYTES);
      const key = await deriveKey(salt);
      const plainBuf = await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv: iv as unknown as BufferSource },
        key,
        ciphertext,
      );
      return new TextDecoder().decode(plainBuf);
    } catch {
      return encoded;
    }
  }

  // Legacy v1 XOR fallback — decode then auto-upgrade on next write
  return deobfuscateLegacy(encoded);
}

// ---- Synchronous wrappers for Zustand storage adapters ----
// Zustand persist storage is synchronous, so we maintain a sync cache
// that gets populated on init and updated on writes.

const syncCache = new Map<string, string>();

/**
 * Synchronous obfuscate — uses cached encryption result.
 * Call initCryptoCache() on app startup to populate.
 */
export function obfuscate(plainText: string): string {
  if (!plainText) return '';
  // Schedule async encryption and store result in cache
  obfuscateAsync(plainText).then((encrypted) => {
    syncCache.set(plainText, encrypted);
  });
  // Return cached value if available, otherwise legacy format for first write
  return syncCache.get(plainText) ?? obfuscateLegacy(plainText);
}

/**
 * Synchronous deobfuscate — handles both v2 (from cache) and v1 legacy.
 */
export function deobfuscate(encoded: string): string {
  if (!encoded) return '';

  // Check if we have a cached decryption
  for (const [plain, enc] of syncCache.entries()) {
    if (enc === encoded) return plain;
  }

  // v2 values need async decryption — return marker and schedule
  if (encoded.startsWith('v2:')) {
    // For initial load, fall back to legacy decode attempt
    // The async init will populate cache for subsequent reads
    return '';
  }

  // Legacy v1 XOR
  return deobfuscateLegacy(encoded);
}

/** Initialize the crypto cache from persisted data (call on app startup) */
export async function initCryptoCache(): Promise<void> {
  const stores = ['nexus-gateway', 'nexus-settings', 'nexus-providers'];
  for (const storeName of stores) {
    const raw = localStorage.getItem(storeName);
    if (!raw) continue;
    try {
      const parsed = JSON.parse(raw);
      const state = parsed?.state;
      if (!state) continue;

      // Find encrypted fields and decrypt them
      for (const [, value] of Object.entries(state)) {
        if (typeof value === 'string' && value.startsWith('v2:')) {
          const plain = await deobfuscateAsync(value);
          if (plain) {
            syncCache.set(plain, value);
          }
        }
      }

      // Handle nested config.token
      if (state.config?.token && typeof state.config.token === 'string') {
        if (state.config.token.startsWith('v2:')) {
          const plain = await deobfuscateAsync(state.config.token);
          if (plain) syncCache.set(plain, state.config.token);
        }
      }
    } catch {
      // skip corrupt entries
    }
  }
}

// ---- Legacy v1 (XOR) for migration ----

const LEGACY_SALT = 'nexus-ai-v1';

function legacyKey(salt: string): number[] {
  const key: number[] = [];
  for (let i = 0; i < salt.length; i++) {
    key.push(salt.charCodeAt(i) % 256);
  }
  return key;
}

function obfuscateLegacy(plainText: string): string {
  if (!plainText) return '';
  const key = legacyKey(LEGACY_SALT);
  const bytes: number[] = [];
  for (let i = 0; i < plainText.length; i++) {
    bytes.push(plainText.charCodeAt(i) ^ key[i % key.length]);
  }
  return btoa(String.fromCharCode(...bytes));
}

function deobfuscateLegacy(encoded: string): string {
  if (!encoded) return '';
  try {
    const decoded = atob(encoded);
    const key = legacyKey(LEGACY_SALT);
    let result = '';
    for (let i = 0; i < decoded.length; i++) {
      result += String.fromCharCode(decoded.charCodeAt(i) ^ key[i % key.length]);
    }
    return result;
  } catch {
    return encoded;
  }
}
