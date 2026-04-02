/**
 * Enterprise-grade encryption utilities using Web Crypto API.
 *
 * Security stack:
 * - PBKDF2 (100,000 iterations, SHA-256) for key derivation from PIN
 * - AES-256-GCM for authenticated encryption
 * - Random 16-byte salt per key derivation
 * - Random 12-byte IV per encryption operation
 * - HMAC-SHA256 for PIN verification (no plaintext PIN storage)
 */

const PBKDF2_ITERATIONS = 100_000;
const SALT_LENGTH = 16;
const IV_LENGTH = 12;

/** Convert ArrayBuffer to base64 string */
function bufToBase64(buf: ArrayBuffer): string {
  return btoa(String.fromCharCode(...new Uint8Array(buf)));
}

/** Convert base64 string to ArrayBuffer */
function base64ToBuf(b64: string): ArrayBuffer {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes.buffer;
}

/** Generate cryptographically secure random bytes */
function randomBytes(length: number): Uint8Array {
  return crypto.getRandomValues(new Uint8Array(length));
}

/** Derive an AES-256-GCM key from a PIN using PBKDF2 */
async function deriveKey(pin: string, salt: Uint8Array): Promise<CryptoKey> {
  const encoder = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(pin),
    'PBKDF2',
    false,
    ['deriveKey']
  );

  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: salt as unknown as BufferSource,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

/**
 * Hash a PIN for verification purposes.
 * Returns { hash, salt } — salt is needed to verify later.
 */
export async function hashPIN(pin: string): Promise<{ hash: string; salt: string }> {
  const salt = randomBytes(SALT_LENGTH);
  const encoder = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(pin),
    'PBKDF2',
    false,
    ['deriveBits']
  );

  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: salt as unknown as BufferSource,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  );

  return {
    hash: bufToBase64(bits),
    salt: bufToBase64(salt.buffer as ArrayBuffer),
  };
}

/** Verify a PIN against a stored hash + salt */
export async function verifyPIN(pin: string, storedHash: string, storedSalt: string): Promise<boolean> {
  const salt = new Uint8Array(base64ToBuf(storedSalt));
  const encoder = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(pin),
    'PBKDF2',
    false,
    ['deriveBits']
  );

  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: salt as unknown as BufferSource,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  );

  return bufToBase64(bits) === storedHash;
}

/**
 * Encrypt plaintext using AES-256-GCM with a PIN-derived key.
 * Returns a single string: base64(salt + iv + ciphertext)
 */
export async function encrypt(plaintext: string, pin: string): Promise<string> {
  const encoder = new TextEncoder();
  const salt = randomBytes(SALT_LENGTH);
  const iv = randomBytes(IV_LENGTH);
  const key = await deriveKey(pin, salt);

  const ciphertext = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv: iv as unknown as BufferSource },
    key,
    encoder.encode(plaintext)
  );

  // Concatenate salt + iv + ciphertext
  const combined = new Uint8Array(SALT_LENGTH + IV_LENGTH + ciphertext.byteLength);
  combined.set(salt, 0);
  combined.set(iv, SALT_LENGTH);
  combined.set(new Uint8Array(ciphertext), SALT_LENGTH + IV_LENGTH);

  return bufToBase64(combined.buffer);
}

/**
 * Decrypt a string encrypted with encrypt().
 * Throws if PIN is wrong or data is tampered.
 */
export async function decrypt(encrypted: string, pin: string): Promise<string> {
  const combined = new Uint8Array(base64ToBuf(encrypted));
  const salt = combined.slice(0, SALT_LENGTH);
  const iv = combined.slice(SALT_LENGTH, SALT_LENGTH + IV_LENGTH);
  const ciphertext = combined.slice(SALT_LENGTH + IV_LENGTH);

  const key = await deriveKey(pin, salt);

  const plaintext = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: iv as unknown as BufferSource },
    key,
    ciphertext
  );

  return new TextDecoder().decode(plaintext);
}

/** Generate a cryptographically secure session token */
export function generateSessionToken(): string {
  const bytes = randomBytes(32);
  return Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('');
}
