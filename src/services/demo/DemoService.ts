import type { Agent } from '@/types/agent';
import type { Task } from '@/types/task';
import type { Message } from '@/types/message';
import { t } from '@/config/i18n';

export const DEMO_AGENT_ID = 'demo-atlas';
export const DEMO_CONVERSATION_ID = 'conv-demo-atlas';
export const DEMO_TASK_ID_1 = 'demo-task-1';
export const DEMO_TASK_ID_2 = 'demo-task-2';

export function isDemoAgent(agentId: string): boolean {
  return agentId === DEMO_AGENT_ID;
}

export function createDemoAgent(): Agent {
  return {
    id: DEMO_AGENT_ID,
    name: 'Atlas',
    avatar: '',
    predefinedAvatar: 'bot-nexus',
    role: t('demo.agent.role'),
    description: t('demo.agent.desc'),
    status: 'online',
    capabilities: ['text', 'voice', 'code', 'tasks', 'files'],
    skills: [t('demo.skill.rich'), t('demo.skill.tables'), t('demo.skill.forms'), t('demo.skill.progress')],
    quickTools: [],
    model: 'demo',
    personality: '',
    color: '#6366f1',
    unreadCount: 0,
    muted: false,
    blocked: false,
    installedPlugins: [],
    gatewaySession: 'demo-session',
    config: {
      temperature: 0.7,
      maxTokens: 2048,
      ttsProvider: 'web',
      sttProvider: 'web',
      autoVoiceReply: false,
      richResponses: true,
    },
  };
}

export function createDemoTasks(): Task[] {
  const now = new Date();
  return [
    {
      id: DEMO_TASK_ID_1,
      title: t('demo.task1.title'),
      description: t('demo.task1.desc'),
      agentId: DEMO_AGENT_ID,
      status: 'pending',
      priority: 'high',
      createdAt: now,
      updatedAt: now,
      tags: ['setup', 'gateway'],
      subtasks: [
        { id: 'sub-1', title: t('demo.task1.sub1'), completed: false },
        { id: 'sub-2', title: t('demo.task1.sub2'), completed: false },
        { id: 'sub-3', title: t('demo.task1.sub3'), completed: false },
      ],
    },
    {
      id: DEMO_TASK_ID_2,
      title: t('demo.task2.title'),
      description: t('demo.task2.desc'),
      agentId: DEMO_AGENT_ID,
      status: 'in_progress',
      priority: 'medium',
      createdAt: now,
      updatedAt: now,
      tags: ['demo', 'tutorial'],
      subtasks: [
        { id: 'sub-4', title: t('demo.task2.sub1'), completed: true },
        { id: 'sub-5', title: t('demo.task2.sub2'), completed: false },
        { id: 'sub-6', title: t('demo.task2.sub3'), completed: false },
        { id: 'sub-7', title: t('demo.task2.sub4'), completed: false },
      ],
    },
  ];
}

// ── Demo response engine ──

interface DemoResponse {
  delay: number;
  typingDuration: number;
  content: string;
}

type ResponseBuilder = () => DemoResponse;

const DEMO_RESPONSES: Array<{ match: RegExp; build: ResponseBuilder }> = [
  {
    match: /hola|hey|buenas|hi|hello|saludos/i,
    build: () => ({
      delay: 300,
      typingDuration: 1200,
      content: t('demo.resp.hello') + `

\`\`\`nexus:quick_replies
{
  "options": [
    { "id": "qr1", "label": "${t('demo.qr.capabilities')}", "emoji": "🤖", "value": "capacidades" },
    { "id": "qr2", "label": "${t('demo.qr.table')}", "emoji": "📊", "value": "tabla" },
    { "id": "qr3", "label": "${t('demo.qr.connect')}", "emoji": "🔗", "value": "conectar" }
  ],
  "allowMultiple": false
}
\`\`\``,
    }),
  },
  {
    match: /capacidad|puedes hacer|funciones|features|what can you|abilities/i,
    build: () => ({
      delay: 400,
      typingDuration: 1800,
      content: t('demo.resp.capabilities') + `

\`\`\`nexus:info_card
{
  "title": "${t('demo.card.features.title')}",
  "content": "${t('demo.card.features.content')}",
  "variant": "info",
  "stats": [
    { "label": "${t('demo.card.features.languages')}", "value": "30" },
    { "label": "${t('demo.card.features.themes')}", "value": "3" },
    { "label": "${t('demo.card.features.richTypes')}", "value": "14" },
    { "label": "${t('demo.card.features.security')}", "value": "AES-256" }
  ]
}
\`\`\`

${t('demo.resp.capabilities.list')}`,
    }),
  },
  {
    match: /tabla|table|datos|data|estadísticas|statistics/i,
    build: () => ({
      delay: 300,
      typingDuration: 1500,
      content: t('demo.resp.table') + `

\`\`\`nexus:data_table
{
  "columns": [
    { "key": "feature", "label": "${t('demo.table.col.feature')}" },
    { "key": "status", "label": "${t('demo.table.col.status')}" },
    { "key": "version", "label": "${t('demo.table.col.version')}" }
  ],
  "rows": [
    { "feature": "${t('demo.table.row.chat')}", "status": "✅", "version": "1.0" },
    { "feature": "${t('demo.table.row.rich')}", "status": "✅", "version": "1.0" },
    { "feature": "${t('demo.table.row.voice')}", "status": "✅", "version": "1.0" },
    { "feature": "${t('demo.table.row.groups')}", "status": "✅", "version": "1.0" },
    { "feature": "${t('demo.table.row.tasks')}", "status": "✅", "version": "1.0" },
    { "feature": "${t('demo.table.row.backup')}", "status": "✅", "version": "1.0" }
  ],
  "sortable": true
}
\`\`\`

${t('demo.resp.table.hint')}`,
    }),
  },
  {
    match: /conectar|connect|gateway|servidor|server|agente real|real agent/i,
    build: () => ({
      delay: 400,
      typingDuration: 1600,
      content: t('demo.resp.connect') + `

\`\`\`nexus:progress_tracker
{
  "steps": [
    { "label": "${t('demo.steps.gateway')}", "description": "${t('demo.steps.gateway.desc')}", "status": "pending" },
    { "label": "${t('demo.steps.settings')}", "description": "${t('demo.steps.settings.desc')}", "status": "pending" },
    { "label": "${t('demo.steps.create')}", "description": "${t('demo.steps.create.desc')}", "status": "pending" },
    { "label": "${t('demo.steps.chat')}", "description": "${t('demo.steps.chat.desc')}", "status": "pending" }
  ],
  "currentStep": 0
}
\`\`\`

\`\`\`nexus:action_buttons
{
  "buttons": [
    { "id": "go-settings", "label": "${t('demo.btn.goSettings')}", "action": "navigate_settings", "variant": "primary", "icon": "settings" },
    { "id": "learn-more", "label": "${t('demo.btn.learnMore')}", "action": "learn_more", "variant": "secondary" }
  ],
  "layout": "horizontal"
}
\`\`\``,
    }),
  },
  {
    match: /ayuda|help|cómo|how|uso|tutorial|guide/i,
    build: () => ({
      delay: 300,
      typingDuration: 1400,
      content: t('demo.resp.help') + `

\`\`\`nexus:quick_replies
{
  "options": [
    { "id": "qr-feat", "label": "${t('demo.qr.capabilities')}", "emoji": "⚡", "value": "capacidades" },
    { "id": "qr-table", "label": "${t('demo.qr.table')}", "emoji": "📊", "value": "tabla" },
    { "id": "qr-connect", "label": "${t('demo.qr.connect')}", "emoji": "🔗", "value": "conectar" }
  ],
  "allowMultiple": false
}
\`\`\``,
    }),
  },
  {
    match: /gracias|thanks|genial|perfecto|great|ok|awesome/i,
    build: () => ({
      delay: 200,
      typingDuration: 800,
      content: t('demo.resp.thanks'),
    }),
  },
  {
    match: /código|code|programar|python|javascript|program/i,
    build: () => ({
      delay: 300,
      typingDuration: 1500,
      content: t('demo.resp.code') + `

\`\`\`nexus:code_block
{
  "language": "python",
  "code": "def fibonacci(n):\\n    if n <= 1:\\n        return n\\n    return fibonacci(n-1) + fibonacci(n-2)\\n\\n# Example\\nfor i in range(10):\\n    print(f'F({i}) = {fibonacci(i)}')",
  "filename": "fibonacci.py",
  "highlightLines": [2, 3],
  "runnable": false
}
\`\`\`

${t('demo.resp.code.hint')}`,
    }),
  },
];

function buildDefaultResponse(): DemoResponse {
  return {
    delay: 300,
    typingDuration: 1200,
    content: t('demo.resp.default') + `

\`\`\`nexus:quick_replies
{
  "options": [
    { "id": "qr-d1", "label": "${t('demo.qr.capabilities')}", "emoji": "⚡", "value": "capacidades" },
    { "id": "qr-d2", "label": "${t('demo.qr.table')}", "emoji": "📊", "value": "tabla" },
    { "id": "qr-d3", "label": "${t('demo.qr.connect')}", "emoji": "🔗", "value": "conectar" }
  ],
  "allowMultiple": false
}
\`\`\``,
  };
}

export function getDemoResponse(input: string): DemoResponse {
  for (const { match, build } of DEMO_RESPONSES) {
    if (match.test(input)) return build();
  }
  return buildDefaultResponse();
}

export function createDemoWelcomeMessage(conversationId: string): Message {
  return {
    id: `demo-welcome-${Date.now()}`,
    conversationId,
    role: 'agent',
    content: t('demo.welcome') + `

\`\`\`nexus:action_buttons
{
  "buttons": [
    { "id": "demo-start", "label": "${t('demo.qr.capabilities')}", "action": "show_capabilities", "variant": "primary" },
    { "id": "demo-connect", "label": "${t('demo.qr.connect')}", "action": "navigate_settings", "variant": "secondary" }
  ],
  "layout": "horizontal"
}
\`\`\``,
    timestamp: new Date(),
    status: 'delivered',
  };
}
