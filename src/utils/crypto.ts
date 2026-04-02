/**
 * Simple token obfuscation for localStorage storage.
 * This is NOT military-grade encryption — it prevents casual
 * reading of tokens from localStorage by XSS or shoulder-surfing.
 * For true security, use WSS + short-lived tokens from your server.
 */

const SALT = 'nexus-ai-v1';

function deriveKey(salt: string): number[] {
  const key: number[] = [];
  for (let i = 0; i < salt.length; i++) {
    key.push(salt.charCodeAt(i) % 256);
  }
  return key;
}

export function obfuscate(plainText: string): string {
  if (!plainText) return '';
  const key = deriveKey(SALT);
  const bytes: number[] = [];
  for (let i = 0; i < plainText.length; i++) {
    bytes.push(plainText.charCodeAt(i) ^ key[i % key.length]);
  }
  return btoa(String.fromCharCode(...bytes));
}

export function deobfuscate(encoded: string): string {
  if (!encoded) return '';
  try {
    const decoded = atob(encoded);
    const key = deriveKey(SALT);
    let result = '';
    for (let i = 0; i < decoded.length; i++) {
      result += String.fromCharCode(decoded.charCodeAt(i) ^ key[i % key.length]);
    }
    return result;
  } catch {
    // If decoding fails, assume it's already plain text (migration)
    return encoded;
  }
}
