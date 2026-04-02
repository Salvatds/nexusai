import type { WSOutbound, WSInbound, WSInboundType } from '@/types/gateway';
import type { RichContent } from '@/types/message';

const VALID_INBOUND_TYPES: WSInboundType[] = [
  'chat.message',
  'chat.stream',
  'chat.status',
  'agent.status',
  'task.update',
];

const RICH_CONTENT_TYPES = [
  'action_buttons',
  'quick_replies',
  'multi_select',
  'card_carousel',
  'info_card',
  'progress_tracker',
  'data_table',
  'form_widget',
  'code_block',
  'poll',
  'confirm_dialog',
  'step_wizard',
] as const;

export function serializeMessage(msg: WSOutbound): string {
  return JSON.stringify(msg);
}

export function deserializeMessage(data: string): WSInbound {
  let parsed: unknown;

  try {
    parsed = JSON.parse(data);
  } catch {
    throw new Error(`[protocols] Failed to parse WebSocket message: ${data.slice(0, 200)}`);
  }

  if (
    typeof parsed !== 'object' ||
    parsed === null ||
    !('type' in parsed) ||
    !('session' in parsed) ||
    !('payload' in parsed)
  ) {
    throw new Error('[protocols] Invalid WSInbound structure: missing type, session, or payload');
  }

  const msg = parsed as Record<string, unknown>;

  if (!VALID_INBOUND_TYPES.includes(msg.type as WSInboundType)) {
    throw new Error(`[protocols] Unknown inbound message type: ${msg.type}`);
  }

  return parsed as WSInbound;
}

const NEXUS_BLOCK_REGEX = /```nexus:(\w+)\s*\n([\s\S]*?)```/g;

export function parseRichContent(text: string): { text: string; richBlocks: RichContent[] } {
  const richBlocks: RichContent[] = [];
  let cleanText = text;

  const matches = [...text.matchAll(NEXUS_BLOCK_REGEX)];

  for (const match of matches) {
    const [fullMatch, blockType, jsonContent] = match;

    if (!RICH_CONTENT_TYPES.includes(blockType as (typeof RICH_CONTENT_TYPES)[number])) {
      continue;
    }

    try {
      const parsed = JSON.parse(jsonContent.trim());
      const block: RichContent = { ...parsed, type: blockType } as RichContent;
      richBlocks.push(block);
      cleanText = cleanText.replace(fullMatch, '');
    } catch (err) {
      console.warn(`[protocols] Failed to parse nexus:${blockType} block:`, err);
    }
  }

  cleanText = cleanText.replace(/\n{3,}/g, '\n\n').trim();

  return { text: cleanText, richBlocks };
}
