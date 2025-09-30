# AI Integration Guide (Whispers and Flames App)

## Overview
"Whispers and Flames" uses Grok AI models via an external API to analyze partner inputs, generate dynamic questions, and create images. All AI output must be valid JSON (where applicable) and group-focused to maintain privacy.

## Setup
- **API Key**: Set `XAI_API_KEY` in the `.env.local` file.
- **Install Dependencies**: `npm install`
- **Service Location**: See `src/app/services/ai.service.ts` for all AI model logic.

## Usage Patterns

### 1. Fantasy Analysis & Question Generation
- **Model**: `grok-4-fast-reasoning`
- **Prompt Construction**: Prompts are constructed dynamically to include partner inputs, selected categories, and the lowest "spicy level" chosen by the group. The AI is instructed to act as a "cheeky, fun-loving matchmaker."
- **Response Schema**: The model must return a JSON object with `summary` (string) and `suggestions` (array of `{title, description}` objects) for analysis, or a JSON object with a `questions` (array of strings) for question generation.

### 2. Image Generation
- **Model**: `grok-2-image`
- **Prompt Construction**: The user provides a text prompt for image generation.
- **Response Schema**: The model returns a URL to the generated image.

## System Instructions
- The `systemInstruction` in `ai.service.ts` sets the tone and rules for the AI. It emphasizes a playful, witty, and spicy tone, and instructs the AI to "show, don't tell."

## References
- [src/app/services/ai.service.ts](src/app/services/ai.service.ts)
- [.env.local](.env.local)

---
For model API changes, update `ai.service.ts` and document schema changes here.