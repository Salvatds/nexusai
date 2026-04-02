# NexusAI - Documentacion Completa

## Indice

1. [Que es NexusAI](#1-que-es-nexusai)
2. [Stack Tecnologico](#2-stack-tecnologico)
3. [Arquitectura de la Aplicacion](#3-arquitectura-de-la-aplicacion)
4. [Pantallas y Navegacion](#4-pantallas-y-navegacion)
5. [Sistema de Agentes](#5-sistema-de-agentes)
6. [Conversaciones y Mensajes](#6-conversaciones-y-mensajes)
7. [Contenido Rico (Protocolo nexus:)](#7-contenido-rico-protocolo-nexus)
8. [Chats de Grupo](#8-chats-de-grupo)
9. [Sistema de Voz (STT/TTS)](#9-sistema-de-voz-stttts)
10. [Manejo de Media](#10-manejo-de-media)
11. [Gateway y WebSocket](#11-gateway-y-websocket)
12. [Seguridad y Autenticacion](#12-seguridad-y-autenticacion)
13. [Ajustes y Personalizacion](#13-ajustes-y-personalizacion)
14. [Temas y Apariencia](#14-temas-y-apariencia)
15. [Notificaciones](#15-notificaciones)
16. [Almacenamiento de Datos](#16-almacenamiento-de-datos)
17. [Copia de Seguridad y Restauracion](#17-copia-de-seguridad-y-restauracion)
18. [Sistema de Migracion de Datos](#18-sistema-de-migracion-de-datos)
19. [Gestion de Tareas](#19-gestion-de-tareas)
20. [Atajos de Teclado y Paleta de Comandos](#20-atajos-de-teclado-y-paleta-de-comandos)
21. [Internacionalizacion (i18n)](#21-internacionalizacion-i18n)
22. [Capacitor y Funciones Nativas](#22-capacitor-y-funciones-nativas)
23. [Rendimiento y Optimizacion](#23-rendimiento-y-optimizacion)
24. [Flujos de Uso](#24-flujos-de-uso)
25. [Modo Demo](#25-modo-demo)
26. [Accesibilidad](#26-accesibilidad)
27. [Posibilidades y Extensiones Futuras](#27-posibilidades-y-extensiones-futuras)

---

## 1. Que es NexusAI

NexusAI es una aplicacion de mensajeria inteligente de nivel empresarial disenada para comunicarse con agentes de inteligencia artificial. Funciona como un WhatsApp o Telegram, pero en lugar de hablar con personas, el usuario interactua con agentes IA configurables y conectados a traves de un gateway WebSocket en tiempo real.

### Filosofia de diseno

- **Seguridad primero**: PIN con PBKDF2 (100.000 iteraciones), cifrado AES-256-GCM, tokens ofuscados, autenticacion biometrica.
- **Simplicidad**: Interfaz limpia e intuitiva inspirada en aplicaciones de mensajeria modernas.
- **Offline-first**: Todos los datos se almacenan localmente (localStorage + IndexedDB). No se requiere servidor para mantener el estado.
- **Multiplataforma**: Funciona en web (PWA), Android e iOS gracias a Capacitor.

### Que puede hacer el usuario

- Crear y configurar agentes IA con personalidades, modelos y capacidades personalizadas.
- Mantener conversaciones en tiempo real con uno o varios agentes simultaneamente.
- Enviar texto, imagenes, archivos, notas de voz y recibir respuestas ricas e interactivas.
- Gestionar tareas creadas por los agentes.
- Personalizar completamente la apariencia, idioma y comportamiento de la app.
- Exportar e importar copias de seguridad completas de todos sus datos.
- Usar la app de forma segura con PIN, bloqueo automatico y cifrado.

---

## 2. Stack Tecnologico

### Frontend y Build

| Tecnologia | Version | Proposito |
|---|---|---|
| React | 19.2.4 | Framework de UI |
| React Router DOM | 7.13.2 | Navegacion SPA |
| TypeScript | 5.9.3 | Tipado estatico |
| Vite | 8.0.1 | Bundler y dev server |
| Tailwind CSS | 4.2.2 | Estilos utility-first |
| vite-plugin-pwa | - | Soporte PWA |
| Workbox | 7.4.0 | Service Worker |

### Estado y Datos

| Tecnologia | Version | Proposito |
|---|---|---|
| Zustand | 5.0.12 | Estado global con persistencia |
| Dexie.js | 4.3.0 | ORM para IndexedDB |

### UI y Animaciones

| Tecnologia | Version | Proposito |
|---|---|---|
| Framer Motion | 12.38.0 | Animaciones y transiciones |
| Lucide React | 1.7.0 | Libreria de iconos (600+) |
| React Markdown | 10.1.0 | Renderizado de markdown |
| Rehype Highlight | 7.0.2 | Resaltado de sintaxis |
| Rehype Sanitize | 6.0.0 | Proteccion contra XSS |

### Nativo/Movil

| Tecnologia | Version | Proposito |
|---|---|---|
| Capacitor | 8.3.0 | Wrapper web-a-nativo |
| @capacitor/android | 8.3.0 | Soporte Android |
| @capacitor/ios | 8.3.0 | Soporte iOS |
| @capacitor/app | 8.1.0 | Ciclo de vida nativo |
| @capacitor/keyboard | 8.0.2 | Gestion del teclado |
| @capacitor/haptics | 8.0.2 | Vibracion haptica |
| @capacitor/status-bar | 8.0.2 | Barra de estado |
| @capacitor/splash-screen | 8.0.1 | Pantalla de carga |

### APIs Web Utilizadas

- **Web Speech API**: Reconocimiento y sintesis de voz
- **Web Crypto API**: PBKDF2, AES-256-GCM, generacion de tokens
- **MediaDevices API**: Captura de camara
- **WebSocket API**: Comunicacion con el gateway
- **Web Notifications API**: Notificaciones del sistema
- **IndexedDB**: Almacenamiento estructurado
- **Canvas API**: Procesamiento de imagenes
- **File API**: Manejo de archivos

---

## 3. Arquitectura de la Aplicacion

### Estructura de carpetas

```
src/
  components/       # Componentes reutilizables de UI
    auth/           # Pantalla de bloqueo, PIN
    chat/           # Burbuja de mensaje, header, input, acciones
    common/         # Modal, Dropdown, Toggle, etc.
    layout/         # Sidebar, CommandPalette, TopBar
    rich/           # Renderizadores de contenido rico
    voice/          # Boton de voz, grabador
  config/           # Configuracion (i18n, temas, constantes)
  hooks/            # Hooks personalizados (useGateway, useKeyboard, etc.)
  pages/            # Paginas principales (Home, Agent, Group, Tasks, Settings)
  services/         # Servicios (backup, gateway, media, voice, storage, migration)
  stores/           # Stores Zustand (agents, messages, conversations, settings, auth, etc.)
  types/            # Definiciones TypeScript
  utils/            # Utilidades (encryption, formatting)
```

### Flujo de datos

```
Usuario -> UI (React) -> Store (Zustand) -> Persistencia (localStorage/IndexedDB)
                |                                    |
                v                                    v
         WebSocket Client  <------>  Gateway Server (externo)
                |
                v
         MessageRouter -> Stores (actualiza estado)
```

### Patron de estado

Cada dominio tiene su propio store Zustand con middleware `persist`:

- **useAgentStore**: Agentes y su configuracion
- **useConversationStore**: Metadatos de conversaciones
- **useMessageStore**: Mensajes por conversacion
- **useGroupStore**: Grupos de agentes
- **useSettingsStore**: Preferencias del usuario, disclaimer IA aceptado
- **useAuthStore**: PIN, biometria, sesiones
- **useGatewayStore**: Configuracion de conexion
- **useVoiceStore**: Estado de sesion de voz
- **useTaskStore**: Tareas de agentes

---

## 4. Pantallas y Navegacion

### Rutas disponibles

| Ruta | Pagina | Descripcion |
|---|---|---|
| `/` | HomePage | Lista de agentes, pantalla principal |
| `/chat/:agentId` | AgentPage | Chat individual con un agente |
| `/group/:groupId` | GroupPage | Chat grupal con multiples agentes |
| `/tasks` | TasksPage | Gestion de tareas |
| `/settings` | SettingsPage | Configuracion completa |
| `/onboarding` | OnboardingPage | Configuracion inicial |
| `*` | NotFoundPage | Pagina 404 |

### Code Splitting

Todas las paginas se cargan bajo demanda con `React.lazy()` y `Suspense`, lo que reduce el bundle principal de ~1009KB a ~385KB (reduccion del 62%).

### HomePage

- Muestra la lista de agentes conectados con su estado (online, offline, pensando, hablando, error).
- Previsualizacion del ultimo mensaje de cada agente.
- Contador de mensajes no leidos.
- Boton para crear/conectar nuevos agentes.
- Pantalla de bienvenida "Get Started" si no hay agentes.

### AgentPage (Chat Individual)

- Interfaz de chat completa con burbujas de mensaje.
- Header con nombre del agente, avatar, estado y menu de opciones.
- Input de texto con soporte para:
  - Envio de texto (Enter o boton)
  - Adjuntar imagenes y archivos
  - Notas de voz
  - Activar modo de voz continuo
- Renderizado de contenido rico interactivo.
- Indicador de "escribiendo..." cuando el agente esta pensando.
- Streaming de respuestas en tiempo real.

### GroupPage (Chat Grupal)

- Similar al chat individual pero con multiples agentes.
- Cada mensaje muestra que agente lo envio.
- El usuario envia un mensaje y todos los agentes del grupo pueden responder.
- Respuestas escalonadas para evitar colisiones.

### TasksPage

- Lista de tareas con filtrado por estado y prioridad.
- Vista de timeline.
- Subtareas con checkbox.
- Colores por prioridad (urgente, alta, media, baja).

### SettingsPage

Dividida en secciones:
- **Gateway**: URL del servidor, token de autenticacion, estado de conexion. Incluye banner informativo sobre el uso de servicios externos de IA.
- **Apariencia**: Tema, fondo del chat, tamano de fuente, densidad, fuente.
- **Notificaciones**: Activar/desactivar, sonidos, modo No Molestar.
- **Voz**: Proveedores TTS/STT, idioma, velocidad, tono, claves API.
- **Idioma**: Selector de 30 idiomas.
- **Seguridad**: PIN, biometria, bloqueo automatico, historial de sesiones, borrar todos los datos.
- **Copia de seguridad**: Exportar/importar datos completos. Incluye acceso directo a "Eliminar todos mis datos".
- **Ayuda**: FAQ, seccion "Acerca de NexusAI" (version, descripcion, email de contacto, politica de privacidad).

### OnboardingPage

- Flujo guiado de primera configuracion en 7 pasos: bienvenida, disclaimer IA, seguridad, gateway, tema, voz y listo.
- **Disclaimer de IA**: Paso obligatorio donde el usuario acepta que NexusAI se conecta a servicios externos de IA. Incluye enlace a la politica de privacidad. La fecha de aceptacion se registra en el store.
- Presentacion de funcionalidades principales.
- Configuracion inicial del gateway.
- Aviso de privacidad con enlace a la politica de privacidad en el paso final.

---

## 5. Sistema de Agentes

### Que es un agente

Un agente es una entidad de inteligencia artificial con la que el usuario puede comunicarse. Cada agente tiene su propia personalidad, capacidades, modelo de IA y configuracion.

### Modelo de datos del agente

```typescript
interface Agent {
  id: string;                    // Identificador unico
  name: string;                  // Nombre visible
  avatar: string;                // URL de imagen o data-URI
  profileImage?: string;         // Foto de perfil personalizada
  predefinedAvatar?: string;     // Avatar SVG predefinido (12 opciones)
  role: string;                  // Rol (ej: "Asistente", "Programador")
  description: string;           // Descripcion del agente
  status: AgentStatus;           // online | offline | thinking | speaking | error
  capabilities: AgentCapability[]; // Lista de capacidades
  skills: string[];              // Habilidades personalizadas
  quickTools: QuickTool[];       // Acciones rapidas
  model: string;                 // Modelo IA (ej: "claude-3-opus", "gpt-4")
  personality: string;           // Descripcion de personalidad
  color: string;                 // Color de marca (hex)
  systemPrompt?: string;         // Instrucciones del sistema personalizadas
  memory?: string;               // Memoria persistente para contexto
  responseLanguage?: string;     // Idioma de respuesta
  maxContextMessages?: number;   // Limite de ventana de contexto
  muted: boolean;                // Notificaciones silenciadas
  blocked: boolean;              // Bloqueado
  installedPlugins: AgentPlugin[]; // Plugins instalados
  endpoint?: string;             // Endpoint WebSocket propio (opcional)
  endpointToken?: string;        // Token de autenticacion propio (opcional)
  config: AgentConfig;           // Configuracion avanzada
}
```

### Capacidades disponibles

| Capacidad | Descripcion |
|---|---|
| `text` | Procesamiento de texto y conversacion |
| `voice` | Entrada y salida de voz |
| `vision` | Analisis de imagenes |
| `image-gen` | Generacion de imagenes |
| `web-search` | Busqueda en internet |
| `code` | Generacion y analisis de codigo |
| `files` | Manejo de archivos |
| `tasks` | Gestion de tareas |
| `calendar` | Acceso a calendario |
| `email` | Envio/lectura de emails |
| `browser` | Navegacion web automatizada |

### Avatares predefinidos (12 SVG)

bot-classic, bot-sphere, bot-hex, bot-crystal, bot-wave, bot-star, bot-circuit, bot-eye, bot-atom, bot-prism, bot-nexus, bot-pulse

### Sistema de plugins

Cada agente puede tener plugins instalados con permisos granulares:

```typescript
interface AgentPlugin {
  id: string;
  name: string;
  description: string;
  version: string;
  permissions: PluginPermission[];
  enabled: boolean;
  installedAt: Date;
}

// Permisos disponibles:
// read_messages, send_messages, access_files, web_access, execute_tools
```

### Configuracion avanzada del agente

```typescript
interface AgentConfig {
  temperature: number;     // 0-2, creatividad del modelo
  maxTokens: number;       // Limite de tokens de respuesta
  voiceId?: string;        // ID de voz especifico
  ttsProvider: 'web' | 'elevenlabs' | 'openai';
  sttProvider: 'web' | 'whisper';
  autoVoiceReply: boolean; // Respuesta de voz automatica
  richResponses: boolean;  // Habilitar contenido rico
}
```

### Acciones disponibles sobre agentes

- Crear, editar, eliminar agentes
- Cambiar estado (online/offline)
- Silenciar/bloquear
- Cambiar foto de perfil
- Instalar/desinstalar/activar plugins
- Configurar endpoint propio por agente
- Personalizar prompt del sistema y memoria

---

## 6. Conversaciones y Mensajes

### Modelo de conversacion

```typescript
interface Conversation {
  id: string;
  agentId: string;
  title?: string;
  lastMessage?: string;
  lastMessageAt?: Date;
  createdAt: Date;
  updatedAt: Date;
  messageCount: number;
  pinned: boolean;       // Fijar arriba
  archived: boolean;     // Archivar
}
```

### Modelo de mensaje

```typescript
interface Message {
  id: string;
  conversationId: string;
  role: 'user' | 'agent' | 'system';
  content: string;              // Contenido de texto
  richContent?: RichContent[];  // Componentes interactivos
  media?: MediaAttachment[];    // Archivos adjuntos
  voiceNote?: VoiceNote;        // Nota de voz
  timestamp: Date;
  status: MessageStatus;        // sending | sent | delivered | read | error
  metadata?: MessageMetadata;   // Info del modelo, latencia, herramientas
}
```

### Metadatos del mensaje

```typescript
interface MessageMetadata {
  model?: string;          // Modelo que genero la respuesta
  tokensUsed?: number;     // Tokens consumidos
  latencyMs?: number;      // Tiempo de respuesta
  toolCalls?: ToolCall[];  // Herramientas ejecutadas
}

interface ToolCall {
  name: string;
  status: 'running' | 'completed' | 'error';
  duration?: number;
}
```

### Streaming de respuestas

- Los agentes pueden enviar respuestas en streaming (token a token).
- El mensaje se muestra progresivamente mientras se recibe.
- Buffer de 50ms para rendimiento optimo.
- Al finalizar, el mensaje streaming se convierte en mensaje permanente.

### Limites

- Maximo 10.000 caracteres por mensaje.
- Maximo 5 archivos adjuntos por mensaje.
- Maximo 25 MB por archivo.
- Maximo 500 mensajes por conversacion (los mas antiguos se eliminan automaticamente).

### Acciones sobre conversaciones

- Fijar/desfijar
- Archivar
- Limpiar mensajes
- Eliminar conversacion
- Exportar chat

---

## 7. Contenido Rico (Protocolo nexus:)

NexusAI tiene un sistema unico de contenido interactivo. Los agentes pueden enviar bloques especiales dentro del markdown que se renderizan como componentes UI interactivos.

### Formato

Los bloques se embeben en el markdown del mensaje usando la sintaxis:

````
```nexus:tipo_de_bloque
{
  "propiedad": "valor",
  ...
}
```
````

### Tipos de bloques disponibles

#### 1. action_buttons - Botones de accion

Muestra un grupo de botones que el usuario puede pulsar para ejecutar acciones.

```json
{
  "layout": "horizontal",
  "buttons": [
    {
      "id": "btn1",
      "label": "Aprobar",
      "icon": "check",
      "variant": "primary",
      "action": "approve_request"
    },
    {
      "id": "btn2",
      "label": "Rechazar",
      "variant": "danger",
      "action": "reject_request"
    }
  ]
}
```

Variantes: `primary`, `secondary`, `danger`, `ghost`
Layouts: `horizontal`, `vertical`, `grid`

#### 2. quick_replies - Respuestas rapidas

Opciones de respuesta rapida como chips seleccionables.

```json
{
  "options": [
    { "id": "opt1", "label": "Si", "emoji": "👍", "value": "yes" },
    { "id": "opt2", "label": "No", "emoji": "👎", "value": "no" },
    { "id": "opt3", "label": "Quiza", "emoji": "🤔", "value": "maybe" }
  ],
  "allowMultiple": false
}
```

#### 3. multi_select - Seleccion multiple

Dropdown de seleccion multiple con descripcion.

```json
{
  "options": [
    { "id": "1", "label": "Python", "description": "Lenguaje versatil", "selected": true },
    { "id": "2", "label": "JavaScript", "description": "Web y backend" },
    { "id": "3", "label": "Rust", "description": "Rendimiento y seguridad" }
  ],
  "minSelect": 1,
  "maxSelect": 3
}
```

#### 4. card_carousel - Carrusel de tarjetas

Tarjetas deslizables con imagenes, badges y acciones.

```json
{
  "cards": [
    {
      "id": "card1",
      "title": "Producto A",
      "subtitle": "$29.99",
      "description": "Descripcion del producto",
      "imageUrl": "https://...",
      "badges": ["Nuevo", "Popular"],
      "actions": [
        { "id": "buy", "label": "Comprar", "action": "purchase_a" }
      ]
    }
  ]
}
```

#### 5. info_card - Tarjeta informativa

Muestra informacion con variante visual y estadisticas opcionales.

```json
{
  "title": "Estado del Sistema",
  "content": "Todos los servicios operativos",
  "variant": "success",
  "stats": [
    { "label": "Uptime", "value": "99.9%" },
    { "label": "Latencia", "value": "45ms" }
  ]
}
```

Variantes: `default`, `success`, `warning`, `error`, `info`

#### 6. progress_tracker - Seguimiento de progreso

Muestra un flujo de pasos con estado.

```json
{
  "steps": [
    { "label": "Pedido recibido", "status": "completed" },
    { "label": "En preparacion", "status": "active" },
    { "label": "Enviado", "status": "pending" },
    { "label": "Entregado", "status": "pending" }
  ],
  "currentStep": 1
}
```

Estados: `pending`, `active`, `completed`, `error`

#### 7. data_table - Tabla de datos

Tabla sorteable con columnas y filas.

```json
{
  "columns": [
    { "key": "name", "label": "Nombre" },
    { "key": "status", "label": "Estado" },
    { "key": "sales", "label": "Ventas", "align": "right" }
  ],
  "rows": [
    { "name": "Producto A", "status": "Activo", "sales": 1250 },
    { "name": "Producto B", "status": "Pausado", "sales": 830 }
  ],
  "sortable": true
}
```

#### 8. form_widget - Formulario interactivo

Formulario completo con multiples tipos de campo.

```json
{
  "fields": [
    { "id": "name", "type": "text", "label": "Nombre", "required": true },
    { "id": "email", "type": "email", "label": "Email" },
    { "id": "message", "type": "textarea", "label": "Mensaje" },
    { "id": "priority", "type": "select", "label": "Prioridad",
      "options": ["Baja", "Media", "Alta"] },
    { "id": "notify", "type": "toggle", "label": "Notificarme" },
    { "id": "date", "type": "date", "label": "Fecha" }
  ],
  "submitLabel": "Enviar",
  "cancelLabel": "Cancelar"
}
```

Tipos de campo: `text`, `number`, `email`, `textarea`, `select`, `toggle`, `date`, `time`

#### 9. code_block - Bloque de codigo

Codigo con resaltado de sintaxis y opcion de ejecutar.

```json
{
  "language": "python",
  "code": "def hello():\n    print('Hello, World!')",
  "filename": "main.py",
  "highlightLines": [2],
  "runnable": true
}
```

#### 10. file_preview - Vista previa de archivo

Vista previa y descarga de archivos.

```json
{
  "filename": "reporte-q4.pdf",
  "url": "https://...",
  "mimeType": "application/pdf",
  "size": 2457600
}
```

#### 11. poll - Encuesta

Encuesta interactiva con votacion.

```json
{
  "question": "Cual es tu lenguaje favorito?",
  "options": [
    { "id": "py", "label": "Python", "votes": 42 },
    { "id": "js", "label": "JavaScript", "votes": 38 },
    { "id": "rs", "label": "Rust", "votes": 25 }
  ],
  "multiVote": false,
  "showResults": true
}
```

#### 12. confirm_dialog - Dialogo de confirmacion

Modal de confirmacion para acciones criticas.

```json
{
  "title": "Eliminar cuenta",
  "message": "Esta accion no se puede deshacer. Todos tus datos seran eliminados.",
  "confirmLabel": "Eliminar",
  "cancelLabel": "Cancelar",
  "variant": "danger",
  "action": "delete_account"
}
```

#### 13. step_wizard - Asistente por pasos

Wizard multi-paso con campos y acciones por paso.

```json
{
  "steps": [
    {
      "title": "Datos personales",
      "content": "Introduce tu informacion basica",
      "fields": [
        { "id": "name", "type": "text", "label": "Nombre" }
      ]
    },
    {
      "title": "Preferencias",
      "content": "Configura tus preferencias",
      "actions": [
        { "id": "save", "label": "Guardar" }
      ]
    }
  ],
  "currentStep": 0
}
```

#### 14. map - Mapa

Mapa con marcadores de ubicacion. Incluye un componente de fallback (`MapFallback`) que se muestra cuando no hay un proveedor de mapas integrado:
- Muestra las coordenadas del centro y de cada marcador.
- Boton "Abrir en Google Maps" que abre la ubicacion en una nueva pestana.
- Manejo graceful de datos incompletos o malformados.

```json
{
  "center": { "lat": 40.4168, "lng": -3.7038 },
  "markers": [
    { "lat": 40.4168, "lng": -3.7038, "label": "Madrid" }
  ],
  "zoom": 12
}
```

### Interaccion con bloques ricos

Cuando el usuario interactua con un bloque rico (pulsa un boton, envia un formulario, vota en una encuesta), la accion se envia al agente a traves del gateway como un `richAction`:

```typescript
{
  type: 'chat.send',
  session: 'conversation-id',
  content: {
    richAction: {
      actionId: 'approve_request',
      value: 'approved'
    }
  }
}
```

---

## 8. Chats de Grupo

### Que son los grupos

Los grupos permiten al usuario hablar con multiples agentes simultaneamente en una sola conversacion. Es como un grupo de WhatsApp donde los participantes son agentes IA.

### Modelo de datos

```typescript
interface AgentGroup {
  id: string;
  name: string;
  avatar: string;
  agentIds: string[];     // IDs de los agentes del grupo
  createdAt: Date;
  lastMessageAt?: Date;
}
```

### Funcionamiento

1. El usuario crea un grupo y anade agentes.
2. Al enviar un mensaje, todos los agentes del grupo lo reciben.
3. Cada agente responde de forma independiente.
4. Las respuestas se escalonan temporalmente (800ms + indice * 1200ms) para evitar colisiones.
5. Cada mensaje muestra claramente que agente lo envio.

### Acciones sobre grupos

- Crear grupo con nombre y seleccion de agentes.
- Editar nombre y avatar del grupo.
- Anadir o eliminar agentes del grupo.
- Eliminar el grupo completo.

---

## 9. Sistema de Voz (STT/TTS)

### Reconocimiento de voz (Speech-to-Text)

**Proveedor Web (por defecto):**
- Usa la Web Speech API nativa del navegador.
- Reconocimiento continuo con resultados intermedios.
- Soporta cualquier idioma que soporte el navegador.
- Sin coste ni API key necesaria.

**Proveedor Whisper (preparado para futuro):**
- Integracion con OpenAI Whisper API.
- Requiere API key de OpenAI.
- Mayor precision en entornos ruidosos.

### Sintesis de voz (Text-to-Speech)

**Proveedor Web (por defecto):**
- Usa `window.speechSynthesis` nativo.
- Cola de procesamiento (un fragmento a la vez).
- Seleccion de voces del sistema.
- Configurable: idioma, velocidad (0.1-3.0), tono (0-2.0).

**Proveedor ElevenLabs (preparado para futuro):**
- Voces hiperrealistas.
- Requiere API key de ElevenLabs.

**Proveedor OpenAI TTS (preparado para futuro):**
- Voces de alta calidad.
- Requiere API key de OpenAI.

### Modo de voz

- **Boton de voz**: Pulsacion para grabar, soltar para enviar.
- **Modo continuo**: Conversacion manos libres, el agente responde por voz automaticamente.
- **Notas de voz**: Se graban y se envian como adjunto con transcripcion.
- **Duracion maxima de grabacion**: 120 segundos.
- **Timeout de silencio**: 2 segundos.

### Configuracion de voz

| Parametro | Valor por defecto | Rango |
|---|---|---|
| Idioma | es-ES | Cualquier codigo BCP47 |
| Velocidad | 1.0 | 0.1 - 3.0 |
| Tono | 1.0 | 0 - 2.0 |
| Respuesta automatica por voz | Desactivado | On/Off |

---

## 10. Manejo de Media

### Imagenes

- **Captura de camara**: Acceso a camara frontal/trasera via `getUserMedia()`.
- **Redimensionado**: Mantiene proporcion, ajusta a dimensiones maximas.
- **Compresion**: Calidad configurable (por defecto 0.7 = 70%).
- **Vista previa**: URLs de objeto para previsualizacion instantanea.
- **Espejo**: La camara frontal se refleja automaticamente.

### Archivos soportados

| Tipo | Formatos |
|---|---|
| Imagenes | image/* (JPEG, PNG, GIF, WebP, SVG...) |
| Video | video/* (MP4, WebM, etc.) |
| Audio | audio/* (MP3, WAV, OGG, etc.) |
| Documentos | PDF, DOC, DOCX, XLS, XLSX, PPT, PPTX |
| Archivos | ZIP, RAR, 7Z, TAR, GZ |

### Validacion

- Tamano maximo por archivo: 25 MB.
- Maximo 5 archivos por mensaje.
- Validacion de tipo MIME con soporte de wildcards.
- Generacion automatica de miniaturas para imagenes y videos.

### Iconos por tipo

Cada tipo de archivo muestra un icono apropiado: Image, Video, Music, FileText, Sheet, Presentation, Archive, File.

---

## 11. Gateway y WebSocket

### Que es el Gateway

El Gateway es un servidor WebSocket externo que conecta NexusAI con los agentes de IA. Es el puente entre la aplicacion del usuario y los modelos de inteligencia artificial.

### Configuracion

```typescript
interface GatewayConfig {
  url: string;                    // URL del WebSocket (ej: wss://mi-gateway.com)
  token: string;                  // Token de autenticacion
  reconnectInterval: number;      // 3000ms por defecto
  maxReconnectAttempts: number;   // 10 intentos maximo
  heartbeatInterval: number;      // 30000ms (ping cada 30s)
}
```

### Protocolo de comunicacion

#### Conexion

1. Se establece la conexion WebSocket.
2. El token se envia como **primer mensaje** (nunca en la URL por seguridad).
3. Se inicia el heartbeat (ping/pong cada 30s).

```json
{
  "type": "auth",
  "token": "tu-token-aqui",
  "timestamp": 1711929600000
}
```

#### Mensajes salientes (usuario -> gateway)

```json
{
  "type": "chat.send",
  "session": "conversation-id",
  "content": {
    "text": "Hola, como estas?",
    "media": [{ "url": "...", "type": "image" }],
    "audio": { "base64": "...", "mimeType": "audio/webm" },
    "richAction": { "actionId": "...", "value": "..." }
  }
}
```

#### Mensajes entrantes (gateway -> usuario)

| Tipo | Descripcion |
|---|---|
| `chat.message` | Mensaje completo de un agente |
| `chat.stream` | Delta de streaming (token a token) |
| `chat.status` | Estado del agente (pensando, idle) |
| `agent.status` | Cambio de estado del agente |
| `task.update` | Actualizacion de tarea |

#### Ejemplo de mensaje entrante

```json
{
  "type": "chat.message",
  "session": "conv-123",
  "payload": {
    "agentId": "agent-1",
    "conversationId": "conv-123",
    "content": "Aqui tienes el informe solicitado...",
    "timestamp": 1711929600000
  }
}
```

### Reconexion automatica

- **Backoff exponencial**: `delay * 2^(intentos - 1)`
- Ejemplo: 3s, 6s, 12s, 24s, 48s...
- **Maximo 10 intentos**, despues entra en estado de error.
- **Heartbeat**: ping/pong cada 30 segundos para detectar desconexiones silenciosas.

### Estados de conexion

| Estado | Descripcion |
|---|---|
| `disconnected` | No conectado |
| `connecting` | Estableciendo conexion |
| `connected` | Conectado y autenticado |
| `reconnecting` | Intentando reconectar |
| `error` | Error de conexion |

### Endpoints por agente

Ademas del gateway global, cada agente puede tener su propio endpoint y token de autenticacion, permitiendo conectar agentes a diferentes servidores.

---

## 12. Seguridad y Autenticacion

### PIN de acceso

- **Hashing**: PBKDF2 con SHA-256, 100.000 iteraciones.
- **Salt**: 16 bytes aleatorios por PIN.
- **Resultado**: Hash de 256 bits.
- El PIN nunca se almacena en texto plano.

### Biometria

- Soporte para huella dactilar y reconocimiento facial.
- Usa las APIs nativas del dispositivo a traves de Capacitor.
- Configurable: activar/desactivar independientemente del PIN.

### Bloqueo automatico

| Opcion | Descripcion |
|---|---|
| Inmediato | Se bloquea al cerrar la app |
| 1 minuto | Bloqueo tras 1 minuto de inactividad |
| 5 minutos | Bloqueo tras 5 minutos de inactividad |
| 15 minutos | Bloqueo tras 15 minutos de inactividad |
| 30 minutos | Bloqueo tras 30 minutos de inactividad |
| Nunca | Sin bloqueo automatico |

### Proteccion contra fuerza bruta

- **Maximo 5 intentos fallidos** antes del bloqueo.
- **Bloqueo de 15 minutos** tras agotar intentos.
- Registro en historial de sesiones.

### Cifrado de datos

- **AES-256-GCM** para cifrado de copias de seguridad.
- **IV aleatorio** de 12 bytes por operacion.
- **Autenticacion integrada** via GCM.

### Ofuscacion de tokens

- Las API keys (ElevenLabs, OpenAI, Whisper) se ofuscan con XOR antes de guardar en localStorage.
- El token del gateway tambien se ofusca.
- No es cifrado militar, pero previene lectura casual en DevTools.

### Historial de sesiones

Se registran todos los eventos de seguridad:
- Desbloqueos exitosos
- Intentos fallidos
- Cambios de PIN
- Bloqueos por exceso de intentos
- Borrado de datos

### Eliminar todos los datos

- Accesible desde **Ajustes > Seguridad** y desde **Ajustes > Copia de seguridad**.
- Requiere confirmacion del usuario antes de ejecutar.
- Borra todas las claves de localStorage (incluido PIN, agentes, mensajes, configuracion).
- Recarga la aplicacion, lo que redirige automaticamente al flujo de onboarding.

---

## 13. Ajustes y Personalizacion

### Gateway

- URL del servidor WebSocket
- Token de autenticacion
- Estado de conexion en tiempo real
- Boton de conectar/desconectar
- Banner informativo sobre servicios externos de IA: informa al usuario que los mensajes se procesan en servidores externos y que no se deben compartir datos sensibles

### Apariencia

- **Tema**: Oscuro, Claro, OLED Negro
- **Fondo del chat**: Color solido, degradado, patron
- **Tamano de fuente**: Pequeno, Mediano, Grande
- **Densidad de mensajes**: Compacto, Comodo, Espacioso
- **Fuente**: System, Geist, Inter, Roboto, Mono
- **Colores personalizados**: Acento primario, texto, fondo, burbujas

### Notificaciones

- Activar/desactivar notificaciones globalmente
- Sonidos de notificacion
- Notificar en mensajes nuevos
- Notificar en actualizaciones de tareas
- Notificar en cambios de estado de agentes
- Modo No Molestar con horario configurable

### Voz

- Proveedor de texto a voz (Web, ElevenLabs, OpenAI)
- Proveedor de voz a texto (Web, Whisper)
- Idioma de voz
- Velocidad de habla
- Tono de voz
- Respuesta automatica por voz
- Claves API para servicios externos

### Idioma

- Selector de 30 idiomas
- Deteccion automatica del idioma del navegador
- Cambio instantaneo sin recargar

### Seguridad

- Configurar/cambiar PIN
- Activar biometria
- Tiempo de bloqueo automatico
- Historial de sesiones de seguridad
- Borrar todos los datos

### Copia de seguridad

- Exportar todos los datos como archivo JSON
- Importar copia de seguridad desde archivo
- Confirmacion antes de importar (sobreescribe datos actuales)
- Feedback de exito/error
- Acceso directo a "Eliminar todos mis datos" (redirige a Seguridad con confirmacion)

---

## 14. Temas y Apariencia

### Temas disponibles

| Tema | Fondo | Meta Color |
|---|---|---|
| Dark | Gris oscuro | #0a0a0f |
| Light | Blanco suave | #f8f8fc |
| OLED | Negro puro | #000000 |

### Variables CSS (tematicas)

```css
--accent-primary     /* Color de acento principal */
--accent-secondary   /* Color de acento secundario */
--accent-success     /* Color de exito */
--text-primary       /* Texto principal */
--text-secondary     /* Texto secundario */
--text-muted         /* Texto atenuado */
--bg-primary         /* Fondo principal */
--bg-secondary       /* Fondo secundario */
--bg-tertiary        /* Fondo terciario */
--surface-user       /* Burbuja del usuario */
--surface-agent      /* Burbuja del agente */
--surface-hover      /* Hover sobre superficies */
--border-default     /* Bordes por defecto */
--border-subtle      /* Bordes sutiles */
```

### Personalizacion de colores

El usuario puede sobreescribir cualquier color del tema:
- Acento primario
- Texto principal y secundario
- Fondos principal y secundario
- Color de burbuja del usuario
- Color de burbuja del agente

---

## 15. Notificaciones

### Funcionamiento

- Usa la **Web Notifications API** nativa del navegador.
- Solicita permiso al usuario en la primera activacion.
- Respeta la configuracion de No Molestar.

### Tipos de notificacion

| Tipo | Disparador |
|---|---|
| Mensaje | Nuevo mensaje de un agente |
| Tarea | Actualizacion de estado de tarea |
| Estado | Cambio de estado de un agente |

### Sonidos

- Archivo de sonido: `/sounds/message.mp3` y `/sounds/notification.mp3`
- Volumen: 30%
- Configurable: activar/desactivar

### No Molestar (DND)

- Horario configurable (ej: 23:00 - 07:00)
- Soporta horarios que cruzan medianoche
- Durante DND: sin notificaciones visuales ni sonoras

### Caracteristicas

- Auto-cierre despues de 5 segundos
- Click en notificacion: enfoca la ventana de la app
- Tags unicos para evitar duplicados

---

## 16. Almacenamiento de Datos

### localStorage (Zustand Stores)

| Clave | Contenido |
|---|---|
| `nexus-agents` | Lista de agentes y su configuracion |
| `nexus-conversations` | Metadatos de conversaciones |
| `nexus-messages` | Mensajes (tambien en IndexedDB) |
| `nexus-groups` | Definiciones de grupos |
| `nexus-settings` | Preferencias del usuario y API keys (ofuscadas) |
| `nexus-auth` | Hash del PIN, salt, biometria, historial |
| `nexus-gateway` | Configuracion del gateway y token (ofuscado) |
| `nexus-data-version` | Version de migracion de datos |
| `nexus-recent-commands` | Historial de paleta de comandos |

### IndexedDB (Dexie.js)

- **Base de datos**: `nexus-ai-db`
- **Tabla `messages`**: id (PK), conversationId, role, timestamp
- **Tabla `conversations`**: id (PK), agentId, updatedAt
- Indices optimizados para consultas rapidas

### Versionado de stores

Cada store tiene un numero de version y una funcion `migrate` que se ejecuta automaticamente al detectar cambios de esquema, garantizando la compatibilidad con actualizaciones.

---

## 17. Copia de Seguridad y Restauracion

### Exportar

1. Se recopilan todos los stores de localStorage.
2. Se exportan todas las tablas de IndexedDB.
3. Se genera un JSON con manifiesto (version, fecha, plataforma).
4. Se descarga como archivo: `nexus-ai-backup-AAAA-MM-DD.json`

### Formato del backup

```typescript
interface BackupPayload {
  manifest: {
    formatVersion: 1;
    appDataVersion: 2;
    createdAt: string;       // Fecha ISO
    appVersion: '1.0.0';
    platform: string;        // User agent
  };
  stores: {                  // Todos los stores
    'nexus-agents': {...},
    'nexus-conversations': {...},
    'nexus-messages': {...},
    'nexus-groups': {...},
    'nexus-settings': {...},
    'nexus-auth': {...},
    'nexus-gateway': {...}
  };
  indexedDB: {
    messages: [...],
    conversations: [...]
  };
}
```

### Importar

1. El usuario selecciona un archivo de backup.
2. Se valida la estructura del archivo.
3. Se muestra confirmacion (la importacion sobreescribe datos actuales).
4. Se restauran todos los stores y tablas de IndexedDB.
5. Se recarga la aplicacion.

### Seguridad del backup

- El archivo incluye datos sensibles (hash del PIN, tokens ofuscados).
- Se recomienda almacenar las copias de seguridad en un lugar seguro.

---

## 18. Sistema de Migracion de Datos

### Proposito

Garantizar que las actualizaciones de la aplicacion no pierdan ni corrompan los datos del usuario.

### Funcionamiento

1. Al iniciar la app, `DataMigrationService.runMigrations()` se ejecuta.
2. Lee la version actual desde `nexus-data-version` en localStorage.
3. Si es una instalacion existente sin version, asume version 1.
4. Si es una instalacion nueva, establece la ultima version.
5. Ejecuta todas las migraciones pendientes en secuencia (v1->v2, v2->v3, etc.).
6. Actualiza la version almacenada.

### Migraciones implementadas

**Version 2:**
- Asegura que todos los agentes tengan los campos `muted`, `blocked` e `installedPlugins`.
- Anade valores por defecto si faltan.

### Anadir nuevas migraciones

Para futuras actualizaciones, simplemente se anade una nueva funcion al mapa de migraciones:

```typescript
const migrations = {
  2: () => { /* migrar a v2 */ },
  3: () => { /* migrar a v3 */ },
  // ... etc
};
```

---

## 19. Gestion de Tareas

### Modelo de tarea

```typescript
interface Task {
  id: string;
  title: string;
  description?: string;
  agentId: string;              // Agente que creo/gestiona la tarea
  status: TaskStatus;           // pending | in_progress | waiting | completed | cancelled
  priority: TaskPriority;       // low | medium | high | urgent
  dueDate?: Date;               // Fecha limite
  createdAt: Date;
  updatedAt: Date;
  completedAt?: Date;
  tags: string[];               // Etiquetas
  subtasks?: SubTask[];         // Subtareas
  conversationId?: string;      // Vinculo a conversacion
}

interface SubTask {
  id: string;
  title: string;
  completed: boolean;
}
```

### Estados de tarea

| Estado | Descripcion | Color |
|---|---|---|
| `pending` | Pendiente de inicio | Gris |
| `in_progress` | En progreso | Azul |
| `waiting` | Esperando respuesta/recurso | Amarillo |
| `completed` | Completada | Verde |
| `cancelled` | Cancelada | Rojo |

### Prioridades

| Prioridad | Descripcion |
|---|---|
| `low` | Baja prioridad |
| `medium` | Prioridad media |
| `high` | Alta prioridad |
| `urgent` | Urgente |

### Funcionalidades

- Vista de lista con filtros por estado y prioridad.
- Subtareas con checkbox individual.
- Estadisticas: total, completadas, pendientes, en progreso.
- Deteccion de tareas vencidas.
- Sincronizacion via WebSocket (los agentes pueden crear/actualizar tareas).

---

## 20. Atajos de Teclado y Paleta de Comandos

### Atajos globales

| Atajo | Accion |
|---|---|
| `Ctrl/Cmd + K` | Abrir paleta de comandos |
| `Escape` | Cerrar overlay/modal |
| `Ctrl + Shift + V` | Activar modo de voz |
| `Ctrl + N` | Nueva conversacion |
| `Ctrl + ,` | Abrir ajustes |
| `Ctrl + Enter` | Enviar mensaje |

### Paleta de comandos

- **Busqueda fuzzy**: Encuentra comandos mientras escribes.
- **Historial reciente**: Ultimos 5 comandos usados.
- **Navegacion con teclado**: Flechas arriba/abajo, Enter para ejecutar, Escape para cerrar.

### Categorias de comandos

| Categoria | Ejemplos |
|---|---|
| Navegacion | Ir a Chats, Ir a Tareas, Ir a Ajustes |
| Agentes | Abrir agente X (uno por cada agente) |
| Chat | Conectar nuevo agente, Limpiar conversacion, Exportar chat |
| Tema | Establecer tema Oscuro/Claro/OLED |
| Herramientas | Verificar estado del gateway |

---

## 21. Internacionalizacion (i18n)

### Idiomas soportados (30)

| Codigo | Idioma | Codigo | Idioma |
|---|---|---|---|
| es | Espanol | ja | Japones |
| en | Ingles | zh | Chino |
| fr | Frances | ko | Coreano |
| de | Aleman | ar | Arabe |
| it | Italiano | hi | Hindi |
| pt | Portugues | ru | Ruso |
| tr | Turco | nl | Holandes |
| pl | Polaco | sv | Sueco |
| no | Noruego | da | Danes |
| fi | Finlandes | el | Griego |
| cs | Checo | ro | Rumano |
| hu | Hungaro | uk | Ucraniano |
| vi | Vietnamita | th | Tailandes |
| id | Indonesio | ms | Malayo |
| fil | Filipino | he | Hebreo |

### Deteccion automatica

- Lee `navigator.language` del navegador.
- Si el idioma esta soportado, lo usa.
- Si no, usa ingles por defecto.

### Namespaces de traduccion

| Namespace | Contenido |
|---|---|
| `app.*` | Nombre, slogan, version |
| `nav.*` | Navegacion |
| `chat.*` | Interfaz de chat |
| `common.*` | Textos comunes (guardar, cancelar, etc.) |
| `lock.*` | Pantalla de bloqueo |
| `security.*` | Ajustes de seguridad |
| `backup.*` | Copia de seguridad |
| `settings.*` | Ajustes generales |
| `message.*` | Mensajes y acciones |
| `task.*` | Tareas |
| `agent.*` | Agentes |
| `cmd.*` | Paleta de comandos |
| `faq.*` | Preguntas frecuentes |
| `home.*` | Pantalla de inicio |

---

## 22. Capacitor y Funciones Nativas

### Plataformas

| Plataforma | Version minima |
|---|---|
| Android | 8.0+ (API 26) |
| iOS | 12.0+ |
| Web | Cualquier navegador moderno |

### Plugins nativos configurados

**StatusBar:**
- Estilo oscuro
- Fondo: #0a0a0f (coincide con el tema)

**SplashScreen:**
- Duracion: 2 segundos
- Fondo negro
- Sin spinner
- Pantalla completa inmersiva

**Keyboard:**
- Redimensiona el body al aparecer
- Funciona en pantalla completa

**App:**
- Boton atras: navega atras o minimiza
- Listeners de ciclo de vida

### Configuracion de la app

- **ID**: `com.nexusai.app`
- **Nombre**: `NexusAI`
- **Esquema**: HTTPS en iOS y Android

### Funciones nativas disponibles

| Funcion | Estado |
|---|---|
| Camara | Funcional (via getUserMedia) |
| Microfono | Funcional (via Web Speech API) |
| Vibracion haptica | Importado, listo para usar |
| Sistema de archivos | Via File API |
| Notificaciones push | Web Notifications API |

---

## 23. Rendimiento y Optimizacion

### Code Splitting

- Todas las paginas se cargan bajo demanda con `React.lazy()`.
- Bundle principal reducido de ~1009KB a ~385KB (62% de reduccion).
- Componente `PageLoader` como fallback durante la carga.

### Gestion de memoria

- Maximo 500 mensajes por conversacion (auto-trim).
- `revokeObjectURL()` para liberar URLs de blob.
- Limpieza de listeners y timers en `destroy()`.

### Optimizaciones de estado

- Stores Zustand independientes por dominio (evita re-renders innecesarios).
- `EMPTY_MESSAGES` como referencia estable para conversaciones vacias.
- `partialize` en persist: solo se persisten los campos necesarios.

### Rendimiento de red

- Heartbeat WebSocket cada 30s.
- Reconexion con backoff exponencial.
- Buffer de streaming de 50ms.

### PWA

- Service Worker via Workbox para cache offline.
- Manifest.json para instalacion como app.
- Precache de assets estaticos.

---

## 24. Flujos de Uso

### Flujo 1: Primera vez del usuario

1. Abre la app -> OnboardingPage.
2. Bienvenida y presentacion.
3. **Disclaimer de IA**: El usuario acepta que la app se conecta a servicios externos de IA.
4. Configuracion de seguridad (PIN opcional).
5. Configuracion del gateway (URL + token).
6. Seleccion de tema.
7. Configuracion de voz.
8. Pantalla de "Listo" con aviso de privacidad.
9. Redireccion a HomePage con el **agente demo Atlas** precargado.
10. Si no hay agentes reales, Atlas muestra las funcionalidades con contenido rico interactivo.

### Flujo 2: Crear y chatear con un agente

1. Desde HomePage, pulsar "+" para crear agente.
2. Configurar: nombre, rol, avatar, modelo, capacidades, personalidad.
3. Guardar -> El agente aparece en la lista.
4. Pulsar el agente -> AgentPage.
5. Escribir un mensaje -> Se envia via WebSocket al gateway.
6. El agente responde -> El mensaje aparece en el chat.
7. Si el agente envia contenido rico, se renderiza interactivamente.

### Flujo 3: Chat de grupo

1. Desde el menu lateral, crear grupo.
2. Seleccionar agentes para el grupo.
3. Abrir el grupo -> GroupPage.
4. Enviar mensaje -> Todos los agentes responden.
5. Cada respuesta muestra que agente la envio.

### Flujo 4: Usar voz

1. En el chat, pulsar el boton de microfono.
2. Hablar -> El texto aparece en tiempo real (STT).
3. Soltar -> El mensaje se envia como texto (con nota de voz adjunta).
4. Si autoVoiceReply esta activado, la respuesta del agente se lee en voz alta (TTS).

### Flujo 5: Backup y restauracion

1. Ajustes -> Copia de seguridad -> Exportar.
2. Se descarga `nexus-ai-backup-AAAA-MM-DD.json`.
3. En otro dispositivo o tras reinstalar: Ajustes -> Copia de seguridad -> Importar.
4. Seleccionar archivo -> Confirmar -> Datos restaurados.

### Flujo 6: Seguridad

1. Ajustes -> Seguridad -> Configurar PIN.
2. Introducir PIN de 4-6 digitos.
3. Activar biometria (si el dispositivo lo soporta).
4. Configurar bloqueo automatico (ej: 5 minutos).
5. Al salir de la app y volver -> Pantalla de bloqueo.
6. Desbloquear con PIN o huella.

### Flujo 7: Tareas

1. Un agente crea una tarea via WebSocket.
2. La tarea aparece en TasksPage.
3. El usuario puede filtrar por estado/prioridad.
4. Marcar subtareas como completadas.
5. Cambiar estado de la tarea.

---

## 25. Modo Demo

### Proposito

El modo demo permite que los revisores de Google Play Store y App Store prueben la aplicacion sin necesidad de configurar un servidor gateway real. Tambien sirve como tutorial interactivo para nuevos usuarios.

### Agente Atlas

Al iniciar la app por primera vez (sin agentes existentes), se crea automaticamente un agente demo llamado **Atlas**:

- **Nombre**: Atlas
- **Rol**: Asistente General
- **Modelo**: demo (sin conexion a servidor)
- **Avatar**: bot-nexus (SVG predefinido)
- **Color**: #6366f1 (indigo)
- **Capacidades**: text, voice, code, tasks, files
- **Skills**: Respuestas ricas, Tablas, Formularios, Progreso

### Servicio de demo (`DemoService.ts`)

- `createDemoAgent()`: Crea el agente Atlas con configuracion completa.
- `createDemoTasks()`: Crea 2 tareas demo (configurar gateway y explorar funcionalidades).
- `getDemoResponse(input)`: Motor de respuestas basado en patrones regex que devuelve contenido rico.
- `createDemoWelcomeMessage()`: Mensaje de bienvenida con botones de accion.
- `isDemoAgent(id)`: Comprueba si un agente es el demo.

### Respuestas demo disponibles

| Patron | Contenido |
|---|---|
| hola, hey, hi, hello... | Saludo con quick_replies |
| capacidades, funciones... | info_card con estadisticas + lista de funciones |
| tabla, datos, estadisticas... | data_table interactiva y sorteable |
| conectar, gateway, agente real... | progress_tracker + action_buttons |
| ayuda, help, como... | Guia rapida con quick_replies |
| codigo, code, programar... | code_block con ejemplo Python |
| gracias, thanks, genial... | Despedida con recordatorio de gateway |
| (cualquier otro) | Respuesta por defecto con quick_replies |

### Comportamiento en el chat

- **Banner demo**: Barra amarilla en la parte superior del chat que indica "Modo Demo" con boton "Conectar" que lleva a Ajustes.
- **Streaming simulado**: Las respuestas se muestran palabra a palabra (25-50ms por palabra) imitando el streaming real.
- **Typing simulado**: Antes de cada respuesta hay un delay (200-400ms) y un indicador de "escribiendo" (800-1800ms).
- **Contenido rico**: Las respuestas incluyen bloques `nexus:` que se renderizan como componentes interactivos.

### Auto-desactivacion

Cuando el usuario conecta un gateway real (estado `connected` en `useGateway`):
- El agente Atlas se elimina automaticamente del store de agentes.
- Las tareas demo (2 tareas) se eliminan del store de tareas.
- El usuario pasa a usar agentes reales sin residuos del modo demo.

### Tareas demo

Se crean 2 tareas asociadas a Atlas:

1. **Configurar gateway de produccion** (prioridad alta, pendiente): Con 3 subtareas sobre obtener URL, configurar token y verificar conexion.
2. **Explorar funcionalidades de NexusAI** (prioridad media, en progreso): Con 4 subtareas sobre enviar mensajes, probar contenido interactivo, explorar ajustes y revisar tareas.

---

## 26. Accesibilidad

### Mejoras implementadas

- **aria-labels en botones de icono**: Todos los botones que solo contienen un icono tienen `aria-label` descriptivo (voz, adjuntar, enviar, notificaciones, crear agente, crear grupo, ayuda).
- **Navegacion semantica**: El sidebar usa `<nav aria-label="Sidebar navigation">` en lugar de `<div>`.
- **Elemento principal**: El area de contenido usa `role="main"` para lectores de pantalla.
- **Avatares accesibles**: Los iconos SVG de avatar tienen `role="img"` y `aria-label="Avatar of {nombre}"`.
- **Botones de agente**: Cada tarjeta de agente tiene `aria-label="Open chat with {nombre}"`.

### Buenas practicas seguidas

- Contraste de texto adecuado gracias a las variables CSS tematicas.
- Estructura de encabezados jerarquica (h1, h2, h3).
- Botones interactivos con `cursor-pointer` y estados hover/focus visibles.
- Textos alternativos en elementos visuales.

---

## 27. Posibilidades y Extensiones Futuras

### Integraciones listas para implementar

- **ElevenLabs**: Voces hiperrealistas para TTS (infraestructura ya preparada).
- **OpenAI Whisper**: STT de alta precision (infraestructura ya preparada).
- **OpenAI TTS**: Sintesis de voz de alta calidad (infraestructura ya preparada).

### Extensiones del sistema de plugins

- Marketplace de plugins para agentes.
- Permisos granulares ya definidos: read_messages, send_messages, access_files, web_access, execute_tools.
- Los agentes pueden tener plugins con diferentes niveles de acceso.

### Capacidades de agentes expandibles

- El sistema de capacidades es extensible: solo requiere anadir nuevos valores al tipo `AgentCapability`.
- Cada agente puede tener su propio endpoint, lo que permite conectar diferentes backends de IA.

### Contenido rico

- 14 tipos de bloques interactivos ya implementados.
- Anadir nuevos tipos es tan simple como crear un nuevo componente renderer y registrar el tipo.
- Posibilidades: graficos, calendarios interactivos, reproductores de audio avanzados, editores de texto enriquecido.

### Plataformas

- **Web**: Funcional como PWA (instalable desde el navegador).
- **Android**: Listo para Google Play Store via Capacitor.
- **iOS**: Listo para App Store via Capacitor.
- **Desktop**: Posible via Electron o Tauri en el futuro.

### Almacenamiento

- El sistema de migracion permite evolucionar el esquema de datos sin perder informacion.
- Backup/restore permite portabilidad entre dispositivos.
- Posibilidad futura de sincronizacion en la nube.

### Seguridad

- Infraestructura de cifrado AES-256-GCM lista para cifrar datos en reposo.
- Posibilidad de cifrado end-to-end con el gateway.
- Sistema de sesiones para auditoria de seguridad.

---

## Resumen

NexusAI es una aplicacion completa y robusta de mensajeria con agentes de IA que ofrece:

- **Modo demo integrado** con agente Atlas para explorar la app sin servidor
- **Comunicacion en tiempo real** via WebSocket con reconexion automatica
- **14 tipos de contenido interactivo** mediante el protocolo nexus: (con fallback para mapas)
- **Sistema de voz completo** con STT/TTS y multiples proveedores
- **Seguridad avanzada** con PIN (PBKDF2), cifrado AES-256-GCM y biometria
- **Disclaimer de IA** con consentimiento explicito en onboarding
- **Politica de privacidad** accesible desde Ajustes y Onboarding
- **30 idiomas** con deteccion automatica
- **3 temas visuales** con personalizacion completa de colores
- **Gestion de tareas** con prioridades, subtareas y sincronizacion
- **Chats de grupo** con multiples agentes
- **Backup completo** exportar/importar todos los datos
- **Eliminacion completa de datos** accesible desde multiples puntos
- **Migracion de datos** automatica entre versiones
- **Accesibilidad** con aria-labels, navegacion semantica y roles ARIA
- **Seccion "Acerca de"** con version, contacto y politica de privacidad
- **Soporte nativo** para Android e iOS via Capacitor
- **PWA** instalable desde el navegador
- **Paleta de comandos** y atajos de teclado
- **Arquitectura offline-first** con almacenamiento local completo
