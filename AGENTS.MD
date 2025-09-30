# AI Agent Instructions for Whispers and Flames App

## Purpose
This guide enables AI coding agents to be immediately productive in the "Whispers and Flames" app, focusing on its architecture, workflows, and project-specific conventions.

## Architecture
- **Frontend:** An Angular application using standalone components, signals, and native control flow (`@if`, `@for`).
  - **Main UI:** `src/app/app.component.ts` handles the main UI logic.
  - **AI Service:** `src/app/services/ai.service.ts` manages all interactions with the Grok AI models.
- **Backend:** A Node.js server using Express and Socket.IO for real-time communication and session management.
  - **Server Logic:** `server/server.ts` (or similar) will handle WebSocket connections, room management, and calls to the AI service.

## Developer Workflows
- **Local Dev:**
  1. Run the backend server: `npm run server` (this script needs to be added to `package.json`)
  2. Run the frontend dev server: `npm run dev` (port 3000)
- **Build:** `npm run build` (outputs to `/dist`)
- **Deployment:** The app is designed to be deployed with Docker. See `Dockerfile` and `docker-compose.yml`.
- **Environment:** Set `XAI_API_KEY` in `.env.local`.

## Project-Specific Patterns
- **Session Management:** Users join rooms using "Animal Name Room Codes." Sessions are non-persistent and managed in-memory on the backend.
- **Dynamic Content:** The app uses AI to dynamically generate questions based on user-selected categories and a "spicy level."
- **Privacy:** The backend only sends the AI a summary of shared interests, never individual inputs. All AI output is group-focused.
- **Styling:** All UI styling uses Tailwind CSS.

## Integration Points
- **Grok AI Models:** See `ai.service.ts` for prompt and schema details for `grok-4-fast-reasoning` and `grok-2-image`.
- **WebSockets:** The frontend communicates with the backend via a `SocketService` that abstracts the `socket.io-client` library.

## References
- [src/app/app.component.ts](src/app/app.component.ts)
- [src/app/services/ai.service.ts](src/app/services/ai.service.ts)
- [README.md](README.md)
- [AI_INTEGRATION.md](AI_INTEGRATION.md)

---
For unclear conventions, review referenced files or request clarification.