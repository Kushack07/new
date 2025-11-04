# Vertex AI Setup Guide

## Overview
The application now uses Vertex AI (via Genkit) to personalize user plans and questionnaires based on their chat history.

## Current Implementation

### Features Implemented:
1. **Personalized Questionnaires**: The welcome page now fetches user chat history and generates personalized questions using Vertex AI
2. **Personalized Plans**: Daily wellness plans are now generated using chat history context for better personalization
3. **Chat History Integration**: User conversations with the AI assistant are stored and used to understand their unique needs

### To Enable Full Vertex AI Support:

1. **Install Vertex AI Package**:
```bash
npm install @genkit-ai/vertexai
```

2. **Update `src/ai/genkit.ts`**:
```typescript
import {vertexAI} from '@genkit-ai/vertexai';

export const ai = genkit({
  plugins: [
    vertexAI({
      location: 'us-central1', // Your Vertex AI location
      projectId: process.env.GOOGLE_CLOUD_PROJECT || 'studio-3079792767-5ecbe',
    })
  ],
  model: 'vertexai/gemini-2.0-flash-exp',
});
```

3. **Set Environment Variables**:
```bash
GOOGLE_CLOUD_PROJECT=your-project-id
GOOGLE_APPLICATION_CREDENTIALS=/path/to/service-account-key.json
```

## How It Works

### Personalized Questions Flow:
1. User visits welcome page
2. System fetches their chat history from Firebase Realtime Database
3. Chat history is sent to Vertex AI to analyze user's needs, struggles, and preferences
4. Vertex AI generates 8-12 personalized questions based on chat context
5. Personalized questions are merged with default questions and shown to user

### Personalized Plan Flow:
1. User completes questionnaire
2. System fetches their chat history
3. Chat history + questionnaire answers are sent to Vertex AI
4. Vertex AI generates a 7-day plan that:
   - Addresses specific challenges mentioned in chats
   - Incorporates user's communication style
   - Schedules activities at times relevant to their lifestyle
   - Includes exercises that address their unique triggers

## Data Flow

```
User Chat → Firebase RTDB → Vertex AI Analysis → Personalized Questions/Plan
```

## Files Modified:
- `src/ai/genkit.ts` - AI configuration
- `src/ai/flows/generate-daily-plan.ts` - Now uses chat history
- `src/ai/flows/generate-personalized-questions.ts` - New flow for personalized questions
- `src/lib/get-chat-history.ts` - Utility to fetch chat history
- `src/app/welcome/page.tsx` - Uses personalized questions
- `src/app/welcome/analyzing/page.tsx` - Uses chat history for plan generation

## Notes:
- Currently using `googleai/gemini-2.0-flash-exp` which works similarly to Vertex AI
- Chat history is limited to last 50 messages for context
- If no chat history exists, default questions are used
- System gracefully handles errors and falls back to defaults

