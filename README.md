# NexusAI

[![License: BUSL-1.1](https://img.shields.io/badge/License-BUSL--1.1-blue.svg)](LICENSE)

Your AI command center. Connect with AI providers and chat with your AI agents in real-time with streaming responses.

> **Note:** This project is source-available under the [Business Source License 1.1](LICENSE), **not** open source. See [License](#license) for details.

## Features

- **3 native AI providers** — OpenAI, Groq (free), OpenRouter (free) with SSE streaming
- **Custom agents** — Create agents with unique personalities, models, and capabilities
- **Atlas** — Built-in assistant that works out of the box, auto-upgrades to real AI when a provider is configured
- **Rich content** — 14 interactive block types (buttons, forms, tables, carousels, polls, code, maps...)
- **Group chats** — Talk to multiple agents simultaneously
- **Voice** — Speech-to-text and text-to-speech with multiple providers
- **Tasks** — Agent-managed tasks with priorities, subtasks, and due dates
- **Security** — PIN (PBKDF2), AES-256-GCM encryption, biometric auth, obfuscated API keys
- **30 languages** — Auto-detected from browser
- **3 themes** — Dark, Light, OLED Black with full color customization
- **Offline-first** — All data stored locally (localStorage + IndexedDB)
- **Cross-platform** — Web (PWA), Android (Google Play), iOS (App Store) via Capacitor

## Tech Stack

| | |
|---|---|
| **Frontend** | React 19 + TypeScript 5.9 + Vite 8 |
| **Styling** | Tailwind CSS 4.2 |
| **State** | Zustand with persist middleware |
| **Storage** | localStorage + IndexedDB (Dexie.js) |
| **Animations** | Framer Motion |
| **Icons** | Lucide React (600+) |
| **Native** | Capacitor 8.3 (Android + iOS) |

## Getting Started

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Build for production
npm run build

# Build for Android
npm run build:android
```

## Project Structure

```
src/
  components/     # UI components (auth, chat, common, layout, rich, voice, settings)
  config/         # i18n, themes, constants
  hooks/          # Custom hooks
  pages/          # Route pages (Home, Agent, Group, Tasks, Settings, Onboarding)
  services/       # Business logic (providers, demo, backup, gateway, media, voice)
  stores/         # Zustand stores (agents, messages, providers, settings, auth...)
  types/          # TypeScript definitions
  utils/          # Encryption, formatting, validation
```

## Android Production Build

Requires JDK 21 and Android SDK (platform 36).

```bash
npm run build:android
cd android
JAVA_HOME="$HOME/jdk-21/jdk-21.0.10+7" ./gradlew bundleRelease
```

Output: `android/app/build/outputs/bundle/release/app-release.aab`

## Privacy

NexusAI does **not** collect any personal data. All data stays on your device.

- [Privacy Policy (ES/EN)](https://salvatds.github.io/nexusai-privacy)
- Contact: nexusai.app@proton.me

## License

This project is **source-available**, not open source. It is licensed under the [Business Source License 1.1](LICENSE) (SPDX: `BUSL-1.1`).

- **Permitted**: Non-production use. Production use that does not offer the Licensed Work as a hosted or managed service to third parties.
- **Not permitted**: Offering NexusAI (or a substantially similar derivative) as a competing hosted/managed service.
- **Change Date**: 2030-04-03 — on this date the code automatically becomes available under [Apache License 2.0](https://www.apache.org/licenses/LICENSE-2.0).
- **Commercial licensing**: Contact nexusai.app@proton.me for alternative arrangements.

See the [LICENSE](LICENSE) file for full terms.
