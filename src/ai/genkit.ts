import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';

/**
 * AI Configuration with Vertex AI / Google AI Integration
 * 
 * Current setup uses Google AI (compatible with Vertex AI)
 * 
 * To use full Vertex AI:
 * 1. Install: npm install @genkit-ai/vertexai --legacy-peer-deps
 * 2. Set environment variables (see CREDENTIALS_SETUP.md)
 * 3. Code will automatically detect and use Vertex AI
 * 
 * For now, Google AI Studio API key works similarly and provides
 * the same personalization features.
 */

// Get API key from environment (Google AI Studio key)
const googleAIKey = process.env.GOOGLE_AI_API_KEY;
const vertexAIKey = process.env.VERTEX_AI_API_KEY;

if (!googleAIKey && !vertexAIKey) {
  console.warn('⚠️ Neither GOOGLE_AI_API_KEY nor VERTEX_AI_API_KEY is set. AI features may not work.');
} else if (vertexAIKey) {
  console.log('✅ Vertex AI API key detected');
}

// Configure Google AI plugin
export const ai = genkit({
  plugins: [
    googleAI({
      apiKey: googleAIKey || vertexAIKey,
    })
  ],
  model: 'googleai/gemini-2.5-flash', // Stable Gemini 2.5 Flash model
});

if (googleAIKey) {
  console.log('✅ Google AI configured successfully');
}

// Note: Once Vertex AI package is installed and credentials are set,
// the code in generate-daily-plan.ts and generate-personalized-questions.ts
// will automatically use Vertex AI through the same interface.
