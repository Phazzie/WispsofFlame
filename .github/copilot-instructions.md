# Copilot Instructions for FantasyMatch

## Project Overview
FantasyMatch is a privacy-focused AI-powered app for discovering shared intimate desires between partners. It uses Google Gemini AI to analyze individual inputs and generate actionable, group-focused suggestions. The UI is built with Angular (standalone components, signals, native control flow) and styled with TailwindCSS.

## Architecture & Key Files
- **src/app.component.ts**: Main UI logic. Uses Angular signals and native control flow (`@if`, `@for`). Handles partner input, match analysis, error states, and UI toggling for a third partner.
- **src/services/gemini.service.ts**: Core service for AI integration. Constructs prompts, enforces privacy, and parses Gemini API responses. All AI output must be valid JSON (see schema in service).
- **angular.json**: Custom build/serve config. Entry point is `index.tsx` (not the Angular default). Uses `@angular/build` builder.
- **package.json**: Scripts: `npm run dev` (local dev), `npm run build` (production build), `npm run preview` (prod preview). Requires Node.js and a valid Gemini API key in `.env.local`.
- **tsconfig.json**: Uses ES2022, experimental decorators, and React JSX for entry file. Module resolution is set to `bundler`.

## Developer Workflows
- **Local Development**: `npm install` then `npm run dev` (serves on port 3000 by default).
- **Production Build**: `npm run build` outputs to `/dist`.
- **Preview Production**: `npm run preview` (serves with production config).
- **Environment Variables**: Set `GEMINI_API_KEY` in `.env.local` (required for Gemini API calls).

## Project-Specific Patterns
- **Angular Standalone**: No NgModules; use signals and native control flow. Avoid legacy Angular patterns.
- **Privacy Enforcement**: AI prompt construction must never reveal individual partner inputs directly. All suggestions are group-focused.
- **AI Output Schema**: All Gemini responses must be valid JSON with `summary` and `suggestions` (see `gemini.service.ts`).
- **Third Partner Support**: UI and service logic support an optional third partner (toggleable in UI).
- **TailwindCSS**: All UI styling uses Tailwind utility classes.

## AI Prompt/Question Generation Guidelines (for Copilot)

Inspired by the "Ember" persona's successful approach to generating engaging and specific content, Copilot should adhere to the following principles when assisting with prompt construction, code generation involving user interaction, or any task requiring specific textual output:

1.  **Prioritize Specificity**: Always aim for highly specific and detailed prompts, questions, or code suggestions. Avoid generic or ambiguous phrasing. If a user input is required, guide them towards providing precise information.
    *   *Example (for UI text/prompts)*: Instead of "Ask for user preferences," consider "Prompt the user with: 'Exactly where on your partner's body do your eyes go first when they walk into a room?'"
    *   *Example (for `gemini.service.ts` prompt construction)*: When building the prompt for Gemini, ensure it includes directives like "Force precision: exact moments, exact body parts, exact words, exact scenarios."

2.  **Contextual Awareness (Spicy Level & Partners)**: Be acutely aware of the project's core domain (intimate desires, partner interactions) and the concept of "spicy levels." When generating example prompts for `gemini.service.ts` or suggesting UI text, ensure it aligns with the intended intensity and always refers to "your partner" or "Partner A/B/C."
    *   *Example (for `gemini.service.ts` prompt construction)*: If the `spicy_level` is 'Medium', ensure the generated prompt includes elements like "Sensual scenarios, specific attractions, implied sexuality, building heat," and could ask, "What's one specific thing you want to do to your partner's neck? Be detailed."
    *   *Example (for UI text)*: When suggesting UI elements for a 'Hot' level question, ensure the text is suggestive of "Explicit desires, detailed fantasies, power dynamics, clear sexual content," such as "What's one filthy thing you've imagined doing to your partner but worried was too much?"

3.  **Structured Output**: When generating code that involves user-facing text or AI prompts, consider using structured patterns to ensure clarity and effectiveness. For instance, if generating a prompt for the Gemini AI, think about how to incorporate "exactly," "one specific," or "sensory constraint" type phrasing to elicit rich responses.
    *   *Example (for `gemini.service.ts` prompt construction)*: When constructing a prompt for Gemini, use patterns like "The 'Completion' Pattern": "Complete this: 'I want to [blank] you until you [blank].'"
    *   *Example (for UI text)*: When suggesting UI text for a question, ensure it follows a pattern like "The 'Observation-Based Question'": "What's one completely non-sexual thing your partner does that somehow makes you think sexual thoughts?"

4.  **Appropriate Tone & Privacy**: Maintain a tone that is playful and suggestive but never crude or explicit. Always uphold the privacy enforcement rule: never reveal individual partner inputs directly in any generated output or prompt construction. Focus on group-focused suggestions or questions.
    *   *Example (for code comments/documentation)*: Add comments to `gemini.service.ts` explaining that prompts must be "Playful, not porny: Wit before explicit. Suggestion before description. Implication over declaration."
    *   *Example (for UI text)*: Ensure any generated UI text for suggestions maintains the "raised eyebrow" tone rather than being overtly graphic.

5.  **Single, Focused Interaction**: When generating a prompt or a question for the user or the AI, ensure it is a single, focused item that encourages a thoughtful, detailed response, rather than a simple yes/no or multiple-choice answer. This applies to both code comments and user-facing strings.
    *   *Example (for `gemini.service.ts` prompt construction)*: Ensure the prompt sent to Gemini requests "ONE QUESTION AT A TIME" and avoids "compound questions" or "A or B" choices unless the choice itself is meaningful.
    *   *Example (for UI text)*: When generating a question for the UI, ensure it's a single, clear question like "If you could re-live one kiss with your partner, which one and why that one specifically?"

## Integration Points
- **Google Gemini AI**: Integrated via `@google/genai`. API key required. See `gemini.service.ts` for prompt and schema details.
- **Environment Variables**: Managed via `.env.local` (not committed).

## Example Patterns
- **Signal Usage**: `partnerA = signal('')`, `analysis = signal<ParsedAnalysis | null>(null)`
- **Native Control Flow**: `@if`, `@for` in templates (see `app.component.ts`)
- **GeminiService Call**: `await geminiService.getAnalysis(partnerA(), partnerB(), partnerC())`

## References
- [src/app.component.ts](../src/app.component.ts)
- [src/services/gemini.service.ts](../src/services/gemini.service.ts)
- [README.md](../README.md)

---
For questions or unclear conventions, review the referenced files or ask for clarification.

