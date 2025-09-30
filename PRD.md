 │             1. EXECUTIVE SUMMARY

Product Name: Whispers and Flames

Product Vision: A web application that helps couples and trios discover shared intimate desires through AI-generated questions, operating within user-defined comfort levels in a private, real-time environment.

Core Value Proposition: Move beyond static questionnaires to create a dynamic, AI-powered experience that adapts to users' comfort levels while maintaining privacy and fostering playful exploration.

Development Philosophy: INTEGRATION-FIRST. We build the seams, contracts, and interfaces BEFORE implementing features. All services communicate through well-defined interfaces to prevent integration problems.
2. TECHNICAL ARCHITECTURE OVERVIEW
2.1 System Architecture

┌─────────────────────────────────────────────────────────────┐
│                     ANGULAR FRONTEND                        │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │  Components  │  │   Services   │  │  Interfaces  │     │
│  │  (Dumb UI)   │←→│  (Smart)     │←→│  (Contracts) │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
│         ↕                  ↕                                │
│  ┌─────────────────────────────────────────────┐          │
│  │         SocketService (Abstraction)         │          │
│  └─────────────────────────────────────────────┘          │
└────────────────────────┬────────────────────────────────────┘
│ Socket.IO Protocol
↕
┌─────────────────────────────────────────────────────────────┐
│                   NODE.JS BACKEND (Express)                 │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │   Socket.IO  │  │  Repository  │  │   AI Client  │     │
│  │   Handlers   │←→│   Pattern    │←→│   (Grok)     │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
│                          ↕                                  │
│  ┌─────────────────────────────────────────────┐          │
│  │    SessionRepository Interface               │          │
│  │    ├─ InMemorySessionRepository (v1)        │          │
│  │    └─ RedisSessionRepository (future)       │          │
│  └─────────────────────────────────────────────┘          │
└─────────────────────────────────────────────────────────────┘
2.2 Integration-First Approach

Phase 1: Build the Seams (Week 1)

    Define ALL TypeScript interfaces for data contracts

    Create service skeletons with mock implementations

    Establish Socket.IO event contracts

    Set up dependency injection structure

    Create end-to-end data flow with dummy data

Phase 2: Implement Features (Week 2-3)

    Replace mocks with real implementations

    Connect to actual AI APIs

    Build UI components

    Add business logic

Phase 3: Polish & Deploy (Week 4)

    Error handling

    Loading states

    Deployment configuration

3. CORE USER FLOWS
3.1 Primary User Journey

Landing Page
↓
Create Room OR Join Room (Animal Name Codes)
↓
Wait for All Partners to Join (2 or 3 players)
↓
Each User Sets "Spicy Level" (Mild/Medium/Hot/Extra-Hot)
↓
Each User Selects Categories (e.g., "Hidden Attractions", "Power Play")
↓
System Shows ONLY Mutual Categories (intersection of all selections)
↓
AI Generates Questions for Mutual Categories (operates at LOWEST spicy level)
↓
Users Answer Questions in Real-Time
↓
AI Analyzes Answers → Finds Shared Themes
↓
Display Summary + Option to Generate Images (Grok-2-Image)
↓
Session Ends (auto-expires after 24 hours)
3.2 Room Management System

Room Codes: "Animal Name" Format

    Users create/join rooms using 3 animal names: "Lion-Tiger-Bear"

    Format: {Animal1}-{Animal2}-{Animal3}

    To prevent collisions: Append 2-digit random suffix displayed as: "Lion-Tiger-Bear (42)"

    Room capacity: 2-3 users max

    Room persistence: 24 hours, then auto-delete

    Room states: waiting, category_selection, spicy_level_selection, active, analyzing, complete

4. DETAILED FEATURE REQUIREMENTS
4.1 Session Management

Requirements:

    REQ-SM-001: Users can create a room with a generated animal-name code

    REQ-SM-002: Users can join an existing room by entering the code

    REQ-SM-003: System prevents more than 3 users in a room

    REQ-SM-004: System handles collision detection (same animal combo) with suffix

    REQ-SM-005: Sessions expire 24 hours after creation

    REQ-SM-006: All data is ephemeral (no persistent logs of content)

Data Model:
code TypeScript

    
interface Session {
  id: string;                          // UUID
  roomCode: string;                    // "Lion-Tiger-Bear-42"
  createdAt: Date;
  expiresAt: Date;
  state: SessionState;
  players: Player[];                   // 2-3 players
  mutualCategories: string[];          // Intersection of all player selections
  lowestSpicyLevel: SpicyLevel;        // Lowest level among all players
  questions: Question[];
  answers: Answer[];
}

type SessionState = 
  | 'waiting'               // Waiting for all players
  | 'spicy_selection'       // Players setting spicy levels
  | 'category_selection'    // Players selecting categories
  | 'active'                // Answering questions
  | 'analyzing'             // AI analyzing answers
  | 'complete';             // Session finished

interface Player {
  id: string;                          // UUID
  sessionId: string;
  socketId: string;                    // Current socket connection
  joinedAt: Date;
  spicyLevel: SpicyLevel | null;
  selectedCategories: string[];
  isReady: boolean;                    // Ready to proceed to next phase
}

type SpicyLevel = 'mild' | 'medium' | 'hot' | 'extra-hot';
4.2 Category Selection
Available Categories:

Hidden Attractions
Unspoken Desires
Power Play
Sensory Exploration
Fantasy Scenarios
Roleplay Ideas
Boundary Pushing
Romantic Moments
Physical Touch
Verbal Turn-Ons

Requirements:

REQ-CAT-001: Display all 10 categories as selectable cards
REQ-CAT-002: Users can select 1-10 categories
REQ-CAT-003: System calculates intersection of all players' selections
REQ-CAT-004: Only proceed with mutually selected categories
REQ-CAT-005: If no mutual categories exist, display friendly message and allow re-selection

Data Model:
typescriptinterface CategorySelection {
  playerId: string;
  selectedCategories: string[];
  timestamp: Date;
}

interface MutualCategories {
  categories: string[];              // Intersection result
  allPlayersReady: boolean;
}
4.3 Spicy Level Control
Requirements:

REQ-SL-001: Each player independently sets their spicy level
REQ-SL-002: System operates at the LOWEST selected level
REQ-SL-003: Display clear descriptions of each level
REQ-SL-004: Allow users to change level before session starts (not during)
REQ-SL-005: Show all players when everyone has set their level

Level Descriptions:
typescriptconst SPICY_LEVELS = {
  mild: {
    label: 'Mild 🌶️',
    description: 'Flirty, romantic, emotional intimacy. Think: playful tension.',
  },
  medium: {
    label: 'Medium 🌶️🌶️',
    description: 'Sensual scenarios, implied sexuality, building heat.',
  },
  hot: {
    label: 'Hot 🌶️🌶️🌶️',
    description: 'Explicit desires, detailed fantasies, clear sexual content.',
  },
  'extra-hot': {
    label: 'Extra-Hot 🌶️🌶️🌶️🌶️',
    description: 'Boundary-pushing, taboo-adjacent, unfiltered exploration.',
  },
};
4.4 AI Question Generation
Requirements:

REQ-AI-001: Generate unique questions based on selected category
REQ-AI-002: Questions must respect the lowest spicy level
REQ-AI-003: Questions must be about the specific partners (use "your partner" / "Partner A/B")
REQ-AI-004: Never repeat questions within a session
REQ-AI-005: Track question history to maintain context
REQ-AI-006: Fallback to pre-written questions if AI fails (circuit breaker pattern)

AI Integration Contract:
typescriptinterface AIQuestionRequest {
  sessionId: string;
  category: string;
  spicyLevel: SpicyLevel;
  playerCount: 2 | 3;
  previousQuestions: string[];         // For context and avoiding repeats
  previousAnswers?: Answer[];          // Optional: for context-aware questions
}

interface AIQuestionResponse {
  question: string;
  category: string;
  generatedAt: Date;
  modelUsed: string;                   // "grok-4-fast-reasoning"
}

interface Question {
  id: string;
  sessionId: string;
  text: string;
  category: string;
  spicyLevel: SpicyLevel;
  order: number;                       // Question sequence
  generatedAt: Date;
  source: 'ai' | 'fallback';
}
Fallback System:
typescriptinterface FallbackQuestion {
  category: string;
  spicyLevel: SpicyLevel;
  playerCount: 2 | 3;
  text: string;
}

// Pre-written high-quality questions for each category/level/count combination
// Used when AI fails (circuit breaker after 3 consecutive failures)
4.5 Answer Collection
Requirements:

REQ-ANS-001: All players must answer before proceeding to next question
REQ-ANS-002: Answers are visible to all players in real-time
REQ-ANS-003: Players can edit their answer before everyone submits
REQ-ANS-004: Display "waiting for..." indicators for pending answers
REQ-ANS-005: Answers are never stored persistently (only in session memory)

Data Model:
typescriptinterface Answer {
  id: string;
  questionId: string;
  playerId: string;
  sessionId: string;
  text: string;
  submittedAt: Date;
  isEditable: boolean;                 // False after all players submit
}

interface AnswerStatus {
  questionId: string;
  answersReceived: number;
  totalPlayers: number;
  pendingPlayers: string[];            // Player IDs who haven't answered
  allAnswered: boolean;
}
4.6 AI Analysis & Summary
Requirements:

REQ-ANA-001: Analyze all answers after session completes
REQ-ANA-002: Identify shared themes and patterns
REQ-ANA-003: Generate personalized suggestions
REQ-ANA-004: Maintain playful, encouraging tone
REQ-ANA-005: Respect privacy (no external storage)

AI Integration Contract:
typescriptinterface AIAnalysisRequest {
  sessionId: string;
  questions: Question[];
  answers: Answer[];
  playerCount: 2 | 3;
  categories: string[];
  spicyLevel: SpicyLevel;
}

interface AIAnalysisResponse {
  summary: string;                     // Overall findings
  sharedThemes: Theme[];
  suggestions: Suggestion[];
  generatedAt: Date;
}

interface Theme {
  title: string;
  description: string;
  relatedAnswers: string[];            // Answer IDs
  category: string;
}

interface Suggestion {
  text: string;
  category: string;
  spicyLevel: SpicyLevel;
}
4.7 Image Generation (Optional Feature)
Requirements:

REQ-IMG-001: Allow users to generate images based on shared themes
REQ-IMG-002: Use Grok-2-Image model
REQ-IMG-003: Provide content-safe prompts (no NSFW violations)
REQ-IMG-004: Display generated images in-session only (no download in v1)
REQ-IMG-005: Rate limit: 3 images per session

AI Integration Contract:
typescriptinterface AIImageRequest {
  sessionId: string;
  prompt: string;                      // User-provided or AI-suggested
  theme: string;
  safetyLevel: 'safe' | 'moderate';    // Based on spicy level
}

interface AIImageResponse {
  imageUrl: string;                    // Temporary URL (expires in 1 hour)
  prompt: string;
  generatedAt: Date;
}

5. INTEGRATION CONTRACTS (BUILD THESE FIRST)
5.1 Frontend-Backend Socket.IO Events
Client → Server Events:
typescript// Session Management
'session:create' → { playerName?: string }
'session:join' → { roomCode: string, playerName?: string }
'session:leave' → { sessionId: string, playerId: string }

// Configuration
'spicy:set' → { sessionId: string, playerId: string, level: SpicyLevel }
'categories:select' → { sessionId: string, playerId: string, categories: string[] }

// Gameplay
'answer:submit' → { sessionId: string, questionId: string, playerId: string, text: string }
'answer:edit' → { sessionId: string, answerId: string, text: string }
'session:next-question' → { sessionId: string }

// Generation
'analysis:request' → { sessionId: string }
'image:generate' → { sessionId: string, prompt: string }
Server → Client Events:
typescript// Session Updates
'session:created' → { sessionId: string, roomCode: string, playerId: string }
'session:joined' → { sessionId: string, playerId: string, players: Player[] }
'session:player-joined' → { player: Player, totalPlayers: number }
'session:player-left' → { playerId: string, remainingPlayers: number }
'session:error' → { code: string, message: string }

// State Changes
'session:state-changed' → { state: SessionState, data?: any }
'session:mutual-categories' → { categories: string[], allReady: boolean }
'session:spicy-level-set' → { lowestLevel: SpicyLevel, allReady: boolean }

// Questions & Answers
'question:new' → { question: Question }
'answer:received' → { answer: Answer, status: AnswerStatus }
'answer:updated' → { answer: Answer }
'question:all-answered' → { questionId: string }

// Results
'analysis:ready' → { analysis: AIAnalysisResponse }
'analysis:error' → { error: string, fallbackSummary?: string }
'image:ready' → { image: AIImageResponse }
'image:error' → { error: string }

// System
'error' → { code: string, message: string, details?: any }
'heartbeat' → { timestamp: Date }
5.2 Backend Service Interfaces
ISessionRepository (Build this interface first, implement later):
typescriptinterface ISessionRepository {
  // Session CRUD
  create(roomCode: string): Promise<Session>;
  findById(sessionId: string): Promise<Session | null>;
  findByRoomCode(roomCode: string): Promise<Session | null>;
  update(sessionId: string, updates: Partial<Session>): Promise<Session>;
  delete(sessionId: string): Promise<boolean>;
  
  // Player Management
  addPlayer(sessionId: string, player: Player): Promise<Session>;
  removePlayer(sessionId: string, playerId: string): Promise<Session>;
  updatePlayer(sessionId: string, playerId: string, updates: Partial<Player>): Promise<Player>;
  
  // Question & Answer Management
  addQuestion(sessionId: string, question: Question): Promise<Session>;
  addAnswer(sessionId: string, answer: Answer): Promise<Session>;
  updateAnswer(sessionId: string, answerId: string, text: string): Promise<Answer>;
  
  // Query Methods
  getAllAnswersForQuestion(questionId: string): Promise<Answer[]>;
  getPlayerAnswers(sessionId: string, playerId: string): Promise<Answer[]>;
  
  // Cleanup
  deleteExpiredSessions(): Promise<number>;
}
IAIService (Build this interface first, implement later):
typescriptinterface IAIService {
  generateQuestion(request: AIQuestionRequest): Promise<AIQuestionResponse>;
  analyzeSession(request: AIAnalysisRequest): Promise<AIAnalysisResponse>;
  generateImage(request: AIImageRequest): Promise<AIImageResponse>;
  
  // Health & Fallback
  healthCheck(): Promise<boolean>;
  shouldUseFallback(): boolean;
  recordFailure(): void;
  recordSuccess(): void;
}
IRoomCodeGenerator:
typescriptinterface IRoomCodeGenerator {
  generate(): string;                  // Returns "Lion-Tiger-Bear-42"
  validate(code: string): boolean;
  parseCode(code: string): { animals: string[], suffix: string };
}
5.3 Frontend Service Interfaces (Angular)
SocketService (Abstraction Layer):
typescript@Injectable({ providedIn: 'root' })
export abstract class SocketService {
  // Connection
  abstract connect(): void;
  abstract disconnect(): void;
  abstract isConnected(): boolean;
  
  // Event Emission
  abstract emit(event: string, data: any): void;
  
  // Event Subscription (returns Observable)
  abstract on<T>(event: string): Observable<T>;
  abstract once<T>(event: string): Observable<T>;
  
  // Convenience Methods
  abstract createSession(): Observable<SessionCreatedEvent>;
  abstract joinSession(roomCode: string): Observable<SessionJoinedEvent>;
  abstract setSpicyLevel(level: SpicyLevel): Observable<void>;
  abstract selectCategories(categories: string[]): Observable<void>;
  abstract submitAnswer(questionId: string, text: string): Observable<void>;
  abstract requestAnalysis(): Observable<AIAnalysisResponse>;
}
SessionStateService (State Management):
typescript@Injectable({ providedIn: 'root' })
export class SessionStateService {
  // State Streams
  readonly session$: Observable<Session | null>;
  readonly currentPlayer$: Observable<Player | null>;
  readonly players$: Observable<Player[]>;
  readonly currentQuestion$: Observable<Question | null>;
  readonly answers$: Observable<Answer[]>;
  readonly analysis$: Observable<AIAnalysisResponse | null>;
  
  // Computed Streams
  readonly allPlayersReady$: Observable<boolean>;
  readonly mutualCategories$: Observable<string[]>;
  readonly lowestSpicyLevel$: Observable<SpicyLevel | null>;
  readonly answerStatus$: Observable<AnswerStatus>;
  
  // State Updates (called by SocketService)
  updateSession(session: Partial<Session>): void;
  updatePlayer(playerId: string, updates: Partial<Player>): void;
  addQuestion(question: Question): void;
  addAnswer(answer: Answer): void;
  setAnalysis(analysis: AIAnalysisResponse): void;
  
  // State Queries
  getSession(): Session | null;
  getCurrentPlayer(): Player | null;
  hasAnsweredQuestion(questionId: string): boolean;
}
FallbackQuestionService:
typescript@Injectable({ providedIn: 'root' })
export class FallbackQuestionService {
  getQuestion(
    category: string,
    spicyLevel: SpicyLevel,
    playerCount: 2 | 3,
    usedQuestions: string[]
  ): string | null;
  
  hasAvailableQuestions(
    category: string,
    spicyLevel: SpicyLevel,
    playerCount: 2 | 3
  ): boolean;
}

6. UI/UX REQUIREMENTS
6.1 Screen Breakdown
Screen 1: Landing Page

Branding: "Whispers and Flames" logo with tagline
Two large buttons: "Create Room" | "Join Room"
Brief description of what the app does
Privacy assurance: "All sessions expire in 24hrs. Nothing is stored."

Screen 2: Create/Join Room

CREATE: Click generates room code, displays as "Lion-Tiger-Bear (42)"
JOIN: Text input for room code with validation
Copy-to-clipboard button for room code
"Waiting for partners..." indicator with count (1/3, 2/3)
List of joined players (anonymous or with optional names)

Screen 3: Spicy Level Selection

Header: "How spicy do you want this session?"
4 cards (Mild, Medium, Hot, Extra-Hot) with:

Emoji indicators (🌶️)
Clear descriptions
Selection state (selected/not selected)


"Ready" button (disabled until selection made)
Status: "Waiting for other players to set their level..."
Display: "Operating at: [Lowest Level] (based on everyone's comfort)"

Screen 4: Category Selection

Header: "What do you want to explore?"
Grid of 10 category cards:

Category name
Brief description
Checkboxes


"Ready" button (disabled until at least 1 selected)
Status: "Waiting for other players to select categories..."
After all ready: "Mutual categories: [List]"

Screen 5: Question & Answer

Progress indicator: "Question 3 of 8"
Category badge: Current category
Question text (large, prominent)
Multi-line text input for answer
"Submit Answer" button
Real-time status:

"✓ You answered"
"⏳ Waiting for [Partner A], [Partner B]"


After all submit: "Next Question" button (or auto-advance)

Screen 6: Analysis & Results

Header: "Here's what we found..."
AI-generated summary (formatted nicely)
Shared themes section:

Theme cards with descriptions
Related answers shown


Suggestions section:

Actionable ideas
Categorized by type


Optional: "Generate Image" button

Opens modal with prompt input
Displays generated image


"Start New Session" button

6.2 Design Requirements
Visual Style:

REQ-UI-001: Dark mode with warm accent colors (ember orange, deep red)
REQ-UI-002: Playful but not juvenile (sophisticated fun)
REQ-UI-003: Clear typography (readable questions and answers)
REQ-UI-004: Smooth transitions between states
REQ-UI-005: Mobile-responsive (works on phones, tablets, desktop)

Interaction Patterns:

REQ-UI-006: Loading states for all async operations
REQ-UI-007: Error messages are friendly and actionable
REQ-UI-008: Real-time updates feel instant (optimistic UI where safe)
REQ-UI-009: Disabled states are obvious (grayed out, with tooltip)
REQ-UI-010: Success feedback (subtle animations, checkmarks)

Accessibility:

REQ-UI-011: Keyboard navigation for all interactions
REQ-UI-012: Screen reader friendly labels
REQ-UI-013: Sufficient color contrast (WCAG AA minimum)
REQ-UI-014: Focus indicators on interactive elements


7. ERROR HANDLING & EDGE CASES
7.1 Network Errors
Requirements:

REQ-ERR-001: Display "Connection lost" banner with reconnect button
REQ-ERR-002: Auto-reconnect with exponential backoff
REQ-ERR-003: Preserve session state on reconnect (rejoin room)
REQ-ERR-004: Show "Reconnecting..." indicator during attempts

7.2 AI Failures
Requirements:

REQ-ERR-005: Circuit breaker: After 3 consecutive AI failures, use fallback questions
REQ-ERR-006: Display "Using backup questions" message to users (friendly tone)
REQ-ERR-007: Log AI failures for monitoring
REQ-ERR-008: Retry with exponential backoff before falling back

Circuit Breaker States:
typescripttype CircuitState = 'closed' | 'open' | 'half-open';

interface CircuitBreaker {
  state: CircuitState;
  failureCount: number;
  lastFailureTime: Date | null;
  nextAttemptTime: Date | null;
  
  recordSuccess(): void;
  recordFailure(): void;
  shouldAttempt(): boolean;
  reset(): void;
}
7.3 Session Edge Cases
REQ-ERR-009: Room Code Collision

If exact room code exists, append next available suffix
Display warning: "Another group is using this name. Your room: Lion-Tiger-Bear (43)"

REQ-ERR-010: Room Full

Display: "This room is full (3/3). Create a new room?"
Offer "Create New Room" button

REQ-ERR-011: Player Disconnect Mid-Session

Pause session, display: "[Player] disconnected. Waiting for reconnect..."
After 5 minutes: "Session ended due to inactivity"
Offer: "Save Progress & Share Link" (for reconnection)

REQ-ERR-012: No Mutual Categories

Display friendly message: "No overlap in categories! Go back and try selecting more."
"Go Back to Selection" button

REQ-ERR-013: Session Expired

Display: "This session expired. Start a new one?"
Clear all local state
Offer "New Session" button


8. SECURITY & PRIVACY REQUIREMENTS
8.1 Data Privacy
REQ-SEC-001: Ephemeral Data

No answers, questions, or personal content stored persistently
Session data stored in-memory (v1) or Redis with TTL (v2)
Auto-delete sessions after 24 hours

REQ-SEC-002: No User Accounts

No registration, no login, no user profiles
Anonymous sessions only

REQ-SEC-003: API Key Security

All AI API keys stored server-side only
Never expose keys to frontend
Use environment variables for configuration

REQ-SEC-004: Content Safety

AI prompts include safety guidelines
Image generation uses content filters
No storage of generated images (temporary URLs only)

8.2 Input Validation
REQ-SEC-005: Sanitize User Inputs

Escape HTML in answers and room codes
Validate room code format (regex: ^[A-Za-z]+-[A-Za-z]+-[A-Za-z]+(-\d{2})?$)
Limit answer length (max 2000 characters)
Rate limit socket events (prevent spam)

REQ-SEC-006: Session Validation

Verify player belongs to session before accepting events
Validate session state transitions (can't answer before categories selected)
Check room capacity before joining


9. DEPLOYMENT REQUIREMENTS
9.1 Environment Configuration
Required Environment Variables:
bash# Server
NODE_ENV=production|development
PORT=3000
FRONTEND_URL=https://yourdomain.com

# AI APIs
GROK_API_KEY=your_grok_key
GROK_API_URL=https://api.x.ai/v1

# Session Storage (Future)
REDIS_URL=redis://localhost:6379
SESSION_TTL_HOURS=24

# Security
ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX_REQUESTS=100
9.2 Docker Configuration
Requirements:

REQ-DEP-001: Dockerfile for multi-stage build (build Angular, run Node)
REQ-DEP-002: Docker Compose for local development (frontend + backend)
REQ-DEP-003: Health check endpoint: GET /health
REQ-DEP-004: Graceful shutdown handling (close Socket.IO connections)

Dockerfile Structure:
dockerfile# Stage 1: Build Angular
FROM node:20-alpine AS frontend-build
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build -- --configuration production

# Stage 2: Backend
FROM node:20-alpine
WORKDIR /app
COPY backend/package*.json ./
RUN npm ci --only=production
COPY backend/ ./
COPY --from=frontend-build /app/frontend/dist ./public

EXPOSE 3000
CMD ["node", "server.js"]
9.3 Monitoring & Logging
REQ-DEP-005: Logging

Structured logs (JSON format)
Log levels: ERROR, WARN, INFO, DEBUG
Log all AI API failures with context
Log session lifecycle events

REQ-DEP-006: Metrics

Track active sessions count
Track AI API response times
Track circuit breaker state changes
Track socket connections count


10. IMPLEMENTATION PHASES (INTEGRATION-FIRST)
Phase 0: Project Setup (Day 1)
✓ Initialize Angular workspace with standalone components
✓ Set up strict TypeScript configuration
✓ Create project structure:
  /frontend
    /src
      /app
        /core (services, interfaces)
        /features (feature modules)
        /shared (shared components)
  /backend
    /src
      /services
      /repositories
      /controllers
      /interfaces
✓ Install dependencies:
  - Frontend: Angular, Socket.IO client, RxJS
  - Backend: Express, Socket.IO, Axios (for AI calls)
Phase 1: Define ALL Interfaces (Day 2-3)
✓ Create TypeScript interfaces for:
  - Session, Player, Question, Answer (data models)
  - Socket.IO events (client & server)
  - Service contracts (ISessionRepository, IAIService, etc.)
  - Component inputs/outputs

✓ Create service SKELETONS with MOCK implementations:
  - SocketService → returns mock Observables
  - SessionStateService → manages mock state
  - AIService → returns canned responses
  - SessionRepository → uses in-memory Map

✓ Create Angular components (UI only, no logic):
  - LandingComponent
  - RoomSetupComponent
  - SpicyLevelComponent
  - CategorySelectionComponent
  - QuestionComponent
  - ResultsComponent

✓ Wire everything with DUMMY DATA:
  - User can click through entire flow
  - All screens render with mock data
  - All buttons work (even if backend doesn't exist)

  

                                                                                                                                                                         