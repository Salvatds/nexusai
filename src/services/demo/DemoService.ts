import type { Agent } from '@/types/agent';
import type { Task } from '@/types/task';
import type { Message } from '@/types/message';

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
    role: 'Asistente General',
    description: 'Agente demo para explorar las funcionalidades de NexusAI',
    status: 'online',
    capabilities: ['text', 'voice', 'code', 'tasks', 'files'],
    skills: ['Respuestas ricas', 'Tablas', 'Formularios', 'Progreso'],
    quickTools: [],
    model: 'demo',
    personality: 'Amigable, profesional y demostrativo',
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
      title: 'Configurar gateway de produccion',
      description: 'Conectar NexusAI con el servidor de agentes para usar agentes reales.',
      agentId: DEMO_AGENT_ID,
      status: 'pending',
      priority: 'high',
      createdAt: now,
      updatedAt: now,
      tags: ['setup', 'gateway'],
      subtasks: [
        { id: 'sub-1', title: 'Obtener URL del gateway WebSocket', completed: false },
        { id: 'sub-2', title: 'Configurar token de autenticacion', completed: false },
        { id: 'sub-3', title: 'Verificar conexion', completed: false },
      ],
    },
    {
      id: DEMO_TASK_ID_2,
      title: 'Explorar funcionalidades de NexusAI',
      description: 'Probar las diferentes funciones disponibles en la aplicacion.',
      agentId: DEMO_AGENT_ID,
      status: 'in_progress',
      priority: 'medium',
      createdAt: now,
      updatedAt: now,
      tags: ['demo', 'tutorial'],
      subtasks: [
        { id: 'sub-4', title: 'Enviar un mensaje de texto', completed: true },
        { id: 'sub-5', title: 'Probar contenido interactivo', completed: false },
        { id: 'sub-6', title: 'Explorar ajustes y temas', completed: false },
        { id: 'sub-7', title: 'Revisar la seccion de tareas', completed: false },
      ],
    },
  ];
}

// ── Demo response engine ──

interface DemoResponse {
  delay: number;       // ms before "typing"
  typingDuration: number; // ms of typing indicator
  content: string;     // markdown content (may include nexus: blocks)
}

const DEMO_RESPONSES: Array<{ match: RegExp; response: DemoResponse }> = [
  {
    match: /hola|hey|buenas|hi|hello|saludos/i,
    response: {
      delay: 300,
      typingDuration: 1200,
      content: `¡Hola! 👋 Soy **Atlas**, tu agente demo en NexusAI.

Estoy aquí para mostrarte todo lo que puedes hacer con esta app. Prueba a enviarme cualquier mensaje o pregúntame:

\`\`\`nexus:quick_replies
{
  "options": [
    { "id": "qr1", "label": "¿Qué puedes hacer?", "emoji": "🤖", "value": "capacidades" },
    { "id": "qr2", "label": "Muéstrame una tabla", "emoji": "📊", "value": "tabla" },
    { "id": "qr3", "label": "¿Cómo conecto mi agente?", "emoji": "🔗", "value": "conectar" }
  ],
  "allowMultiple": false
}
\`\`\``,
    },
  },
  {
    match: /capacidad|puedes hacer|funciones|features|qué haces/i,
    response: {
      delay: 400,
      typingDuration: 1800,
      content: `NexusAI tiene muchas funcionalidades. Aquí tienes un resumen:

\`\`\`nexus:info_card
{
  "title": "Funcionalidades de NexusAI",
  "content": "Plataforma completa de comunicación con agentes de IA",
  "variant": "info",
  "stats": [
    { "label": "Idiomas", "value": "30" },
    { "label": "Temas", "value": "3" },
    { "label": "Tipos de contenido rico", "value": "14" },
    { "label": "Seguridad", "value": "AES-256" }
  ]
}
\`\`\`

- **Chat en tiempo real** con streaming de respuestas
- **Contenido interactivo**: botones, tablas, formularios, encuestas...
- **Voz**: dictado y lectura de mensajes (STT/TTS)
- **Grupos**: habla con varios agentes a la vez
- **Tareas**: gestiona tareas creadas por tus agentes
- **Seguridad**: PIN, cifrado AES-256-GCM, bloqueo automático
- **30 idiomas** con detección automática
- **Backup completo** de todos tus datos`,
    },
  },
  {
    match: /tabla|table|datos|data|estadísticas/i,
    response: {
      delay: 300,
      typingDuration: 1500,
      content: `Aquí tienes un ejemplo de tabla de datos interactiva:

\`\`\`nexus:data_table
{
  "columns": [
    { "key": "feature", "label": "Función" },
    { "key": "status", "label": "Estado" },
    { "key": "version", "label": "Versión" }
  ],
  "rows": [
    { "feature": "Chat en tiempo real", "status": "✅ Activo", "version": "1.0" },
    { "feature": "Contenido rico", "status": "✅ Activo", "version": "1.0" },
    { "feature": "Sistema de voz", "status": "✅ Activo", "version": "1.0" },
    { "feature": "Chats de grupo", "status": "✅ Activo", "version": "1.0" },
    { "feature": "Gestión de tareas", "status": "✅ Activo", "version": "1.0" },
    { "feature": "Backup y restauración", "status": "✅ Activo", "version": "1.0" }
  ],
  "sortable": true
}
\`\`\`

Las tablas se pueden ordenar por cualquier columna. ¡Haz clic en los encabezados!`,
    },
  },
  {
    match: /conectar|connect|gateway|servidor|agente real/i,
    response: {
      delay: 400,
      typingDuration: 1600,
      content: `Para conectar tus agentes reales, sigue estos pasos:

\`\`\`nexus:progress_tracker
{
  "steps": [
    { "label": "Tener un gateway WebSocket", "description": "Un servidor que conecta tus agentes", "status": "pending" },
    { "label": "Ir a Ajustes > Gateway", "description": "Introduce la URL y el token", "status": "pending" },
    { "label": "Crear un agente", "description": "Dale nombre, avatar y configúralo", "status": "pending" },
    { "label": "¡Empezar a chatear!", "description": "Tu agente real estará listo", "status": "pending" }
  ],
  "currentStep": 0
}
\`\`\`

\`\`\`nexus:action_buttons
{
  "buttons": [
    { "id": "go-settings", "label": "Ir a Ajustes", "action": "navigate_settings", "variant": "primary", "icon": "settings" },
    { "id": "learn-more", "label": "Más información", "action": "learn_more", "variant": "secondary" }
  ],
  "layout": "horizontal"
}
\`\`\``,
    },
  },
  {
    match: /ayuda|help|cómo|how|uso|tutorial/i,
    response: {
      delay: 300,
      typingDuration: 1400,
      content: `Estoy aquí para ayudarte. NexusAI es como **WhatsApp**, pero para hablar con tus agentes de IA.

**Cosas que puedes hacer ahora mismo:**
1. 💬 Envíame un mensaje y te responderé
2. 🎨 Ve a **Ajustes > Apariencia** para cambiar el tema
3. 🌍 Ve a **Ajustes > Idioma** para cambiar el idioma
4. 🔒 Ve a **Ajustes > Seguridad** para configurar un PIN
5. 📋 Ve a **Tareas** para ver tareas de ejemplo

**Para usar agentes reales:**
Necesitas un servidor gateway (WebSocket). Configúralo en **Ajustes > Gateway**.

\`\`\`nexus:quick_replies
{
  "options": [
    { "id": "qr-feat", "label": "Ver funcionalidades", "emoji": "⚡", "value": "capacidades" },
    { "id": "qr-table", "label": "Ver tabla demo", "emoji": "📊", "value": "tabla" },
    { "id": "qr-connect", "label": "Conectar agente real", "emoji": "🔗", "value": "conectar" }
  ],
  "allowMultiple": false
}
\`\`\``,
    },
  },
  {
    match: /gracias|thanks|genial|perfecto|great|ok/i,
    response: {
      delay: 200,
      typingDuration: 800,
      content: `¡De nada! 😊 Recuerda que soy un agente demo. Para aprovechar todo el potencial de NexusAI, conecta un gateway real en **Ajustes > Gateway**.

¡Buena suerte con tus agentes! 🚀`,
    },
  },
  {
    match: /código|code|programar|python|javascript/i,
    response: {
      delay: 300,
      typingDuration: 1500,
      content: `¡Claro! Los agentes de NexusAI pueden enviar bloques de código con resaltado de sintaxis:

\`\`\`nexus:code_block
{
  "language": "python",
  "code": "def fibonacci(n):\\n    if n <= 1:\\n        return n\\n    return fibonacci(n-1) + fibonacci(n-2)\\n\\n# Ejemplo\\nfor i in range(10):\\n    print(f'F({i}) = {fibonacci(i)}')",
  "filename": "fibonacci.py",
  "highlightLines": [2, 3],
  "runnable": false
}
\`\`\`

Los agentes reales pueden generar, analizar y ejecutar código en múltiples lenguajes.`,
    },
  },
];

const DEFAULT_DEMO_RESPONSE: DemoResponse = {
  delay: 300,
  typingDuration: 1200,
  content: `He recibido tu mensaje. Soy **Atlas**, el agente demo de NexusAI.

En el modo demo puedo mostrarte las funcionalidades de la app. Prueba a preguntarme:
- "¿Qué puedes hacer?" — Para ver las funcionalidades
- "Muéstrame una tabla" — Para ver contenido interactivo
- "¿Cómo conecto mi agente?" — Para configurar agentes reales
- "Ayuda" — Para ver la guía rápida

\`\`\`nexus:quick_replies
{
  "options": [
    { "id": "qr-d1", "label": "Funcionalidades", "emoji": "⚡", "value": "capacidades" },
    { "id": "qr-d2", "label": "Tabla demo", "emoji": "📊", "value": "tabla" },
    { "id": "qr-d3", "label": "Conectar agente", "emoji": "🔗", "value": "conectar" }
  ],
  "allowMultiple": false
}
\`\`\``,
};

export function getDemoResponse(input: string): DemoResponse {
  for (const { match, response } of DEMO_RESPONSES) {
    if (match.test(input)) return response;
  }
  return DEFAULT_DEMO_RESPONSE;
}

export function createDemoWelcomeMessage(conversationId: string): Message {
  return {
    id: `demo-welcome-${Date.now()}`,
    conversationId,
    role: 'agent',
    content: `¡Bienvenido a **NexusAI**! 🚀

Soy **Atlas**, tu agente de demostración. Estoy aquí para que explores todas las funcionalidades de la app antes de conectar tus propios agentes de IA.

**Esto es un modo demo** — las respuestas son predefinidas y no requieren conexión a ningún servidor.

\`\`\`nexus:action_buttons
{
  "buttons": [
    { "id": "demo-start", "label": "¿Qué puedes hacer?", "action": "show_capabilities", "variant": "primary" },
    { "id": "demo-connect", "label": "Conectar agente real", "action": "navigate_settings", "variant": "secondary" }
  ],
  "layout": "horizontal"
}
\`\`\``,
    timestamp: new Date(),
    status: 'delivered',
  };
}
