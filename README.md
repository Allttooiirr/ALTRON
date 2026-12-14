# ALTRON

**Personal AI Operating System — One Intelligence. Every System.**

ALTRON is an experimental, modular AI workspace combining a conversational core, voice interaction, tool orchestration, research workflows, and an interactive 3D scientific workspace.

## Product direction

- **CORE** — conversation, intent routing, and tool orchestration.
- **VOICE** — browser speech input and speech output.
- **CONTROL** — permission-gated integrations and actions.
- **STUDIO** — interactive 3D workspace.
- **RESEARCH** — source-aware research workflows.
- **MEMORY** — user-approved persistent context (planned).
- **SPATIAL** — future XR and gesture interfaces.

## Current MVP

The first web prototype includes a command-center interface, a working 3D molecular scene, browser speech recognition where supported, speech synthesis, and an optional OpenAI-compatible chat endpoint.

The AI does not silently execute arbitrary computer or device actions. Integrations must be explicitly implemented, scoped, and permission-gated.

## Run locally

Requirements: Node.js 20.9+.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000.

Set `OPENAI_API_KEY` and optionally `OPENAI_MODEL` in `.env.local` to enable server-side AI responses. Without a key, the interface runs in demo mode with local command handling.

## Stack

Next.js, React, TypeScript, Three.js / React Three Fiber, Tailwind CSS, and an optional server-side LLM API.

## Roadmap

1. Stabilize CORE + VOICE + STUDIO.
2. Add source-grounded RESEARCH.
3. Add explicit, auditable CONTROL integrations.
4. Add approved project memory.
5. Build XR support with OpenXR.

## Security

Never commit API keys, access tokens, private credentials, or personal data. Keep secrets server-side in environment variables. Review every third-party repository's license before reusing its code.
