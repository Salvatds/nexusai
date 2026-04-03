/**
 * Input validation and sanitization utilities.
 * Used for agent creation, group creation, and user-facing inputs.
 */

/** Strip HTML tags to prevent XSS from user inputs stored in state */
export function sanitizeText(input: string): string {
  return input
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}

/** Strip HTML but preserve the readable text (for display purposes) */
export function stripHtml(input: string): string {
  return input.replace(/<[^>]*>/g, '').trim();
}

/** Validate agent name: 1-50 chars, no HTML */
export function validateAgentName(name: string): { valid: boolean; error?: string } {
  const trimmed = name.trim();
  if (trimmed.length === 0) return { valid: false, error: 'validation.nameRequired' };
  if (trimmed.length > 50) return { valid: false, error: 'validation.nameTooLong' };
  if (/<script/i.test(trimmed)) return { valid: false, error: 'validation.invalidChars' };
  return { valid: true };
}

/** Validate agent description: max 500 chars */
export function validateDescription(desc: string): { valid: boolean; error?: string } {
  if (desc.length > 500) return { valid: false, error: 'validation.descTooLong' };
  return { valid: true };
}

/** Validate endpoint URL format */
export function validateEndpoint(url: string): { valid: boolean; error?: string } {
  const trimmed = url.trim();
  if (trimmed.length === 0) return { valid: false, error: 'validation.endpointRequired' };

  // Allow IP:port, hostname:port, or full URL
  const urlPattern = /^(https?:\/\/)?[\w.-]+(:\d{1,5})?(\/.*)?$/;
  if (!urlPattern.test(trimmed)) return { valid: false, error: 'validation.endpointInvalid' };

  return { valid: true };
}

/** Validate system prompt: max 10000 chars */
export function validateSystemPrompt(prompt: string): { valid: boolean; error?: string } {
  if (prompt.length > 10_000) return { valid: false, error: 'validation.promptTooLong' };
  return { valid: true };
}

/** Validate group name: 1-30 chars */
export function validateGroupName(name: string): { valid: boolean; error?: string } {
  const trimmed = name.trim();
  if (trimmed.length === 0) return { valid: false, error: 'validation.nameRequired' };
  if (trimmed.length > 30) return { valid: false, error: 'validation.nameTooLong' };
  return { valid: true };
}
