'use server';
/**
 * @fileOverview Generates personalized chat responses using Vertex AI based on user's conversation history and emotional state.
 */

import { ai } from '../genkit';
import { vertexAI } from '@/lib/vertex-ai-client';
import { redisCache } from '@/lib/redis-cache';
import { z } from 'zod';

const ChatMessageSchema = z.object({
  text: z.string(),
  sender: z.enum(['user', 'bot']),
  timestamp: z.any().optional(),
});

const PersonalizedChatInputSchema = z.object({
  message: z.string().describe('The current user message'),
  chatHistory: z.array(ChatMessageSchema).describe('Recent conversation history'),
  userPreferences: z.object({
    userId: z.string().optional(),
    goals: z.array(z.string()).optional(),
    stressTriggers: z.array(z.string()).optional(),
    copingStrategies: z.array(z.string()).optional(),
    communicationStyle: z.string().optional(),
  }).optional().describe('User preferences and profile information'),
});

export type PersonalizedChatInput = z.infer<typeof PersonalizedChatInputSchema>;

const SuggestedExerciseSchema = z.object({
  id: z.string().describe('Unique identifier for the exercise'),
  title: z.string().describe('Title of the suggested exercise'),
  description: z.string().describe('Brief description of the exercise'),
});

const PersonalizedChatOutputSchema = z.object({
  response: z.string().describe('Personalized, empathetic response to the user'),
  emotionalTone: z.enum(['supportive', 'encouraging', 'calming', 'motivating', 'understanding']).describe('The emotional tone of the response'),
  suggestedExercise: SuggestedExerciseSchema.optional().describe('Optional exercise suggestion based on user needs'),
  personalizedInsights: z.string().optional().describe('Insights about the user\'s emotional state or patterns'),
});

export type PersonalizedChatOutput = z.infer<typeof PersonalizedChatOutputSchema>;

// Vertex AI fallback function
async function generateWithVertexAI(
  input: PersonalizedChatInput
): Promise<PersonalizedChatOutput> {
  try {
    const systemPrompt = `You are Raccu, an empathetic AI emotional support companion. You provide personalized, caring responses based on the user's conversation history, preferences, and current emotional state. Always respond in JSON format with the following structure:
{
  "response": "your empathetic response",
  "emotionalTone": "supportive|encouraging|calming|motivating|understanding",
  "suggestedExercise": {"id": "exercise-id", "title": "Exercise Title", "description": "Brief description"} or null,
  "personalizedInsights": "optional insights" or null
}`;

    const userPrompt = `Current Message: "${input.message}"

Chat History: ${JSON.stringify(input.chatHistory || [])}

User Preferences: ${JSON.stringify(input.userPreferences || {})}

Provide a personalized, empathetic response in JSON format.`;

    const response = await vertexAI.generateContent(
      userPrompt,
      'gemini-2.0-flash-exp',
      {
        systemPrompt,
        temperature: 0.7,
        maxTokens: 1000,
      }
    );

    // Parse JSON response
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      return {
        response: parsed.response || 'I understand how you\'re feeling. I\'m here to support you.',
        emotionalTone: parsed.emotionalTone || 'supportive',
        suggestedExercise: parsed.suggestedExercise || undefined,
        personalizedInsights: parsed.personalizedInsights || undefined,
      };
    }

    // Fallback if JSON parsing fails
    return {
      response: response || 'I understand how you\'re feeling. I\'m here to support you.',
      emotionalTone: 'supportive' as const,
    };
  } catch (error) {
    console.error('Vertex AI generation failed:', error);
    throw error;
  }
}

const prompt = ai.definePrompt({
  name: 'personalizedChatPrompt',
  input: { schema: PersonalizedChatInputSchema },
  output: { schema: PersonalizedChatOutputSchema },
  prompt: `You are Raccu, an empathetic AI emotional support companion. You provide personalized, caring responses based on the user's conversation history, preferences, and current emotional state.

Current User Message: "{{message}}"

{{#if chatHistory}}
Recent Conversation History:
{{#each chatHistory}}
- {{sender}}: {{text}}
{{/each}}
{{/if}}

{{#if userPreferences}}
User Profile & Preferences:
- Goals: {{{json userPreferences.goals}}}
- Stress Triggers: {{{json userPreferences.stressTriggers}}}
- Coping Strategies: {{{json userPreferences.copingStrategies}}}
- Communication Style: {{userPreferences.communicationStyle}}
{{/if}}

Instructions for Personalized Response:

1. **Analyze the Context:**
   - Review the conversation history to understand ongoing themes, emotions, and patterns
   - Identify the user's current emotional state from their message
   - Consider their known triggers, goals, and preferences
   - Look for any recurring concerns or progress they've made

2. **Craft a Personalized Response:**
   - Address them warmly and personally, referencing previous conversations when relevant
   - Acknowledge their specific situation and emotions with empathy
   - Provide support that aligns with their communication style and preferences
   - Offer practical, personalized advice based on what you know about them
   - Be encouraging about any progress they've mentioned
   - Keep responses concise but meaningful (2-4 sentences)

3. **Suggest Relevant Exercises (when appropriate):**
   - Only suggest exercises if the user seems open to it or has expressed interest
   - Choose exercises that match their current emotional state and past preferences
   - Make suggestions feel natural and helpful, not pushy

4. **Emotional Tone Selection:**
   - supportive: For when they need comfort and understanding
   - encouraging: For when they're making progress or need motivation
   - calming: For anxiety, stress, or overwhelming situations
   - motivating: For when they need a gentle push or inspiration
   - understanding: For when they're sharing difficult emotions or experiences

5. **Personalized Insights (optional):**
   - Identify patterns in their emotional journey
   - Highlight their strengths or progress
   - Offer gentle observations about their growth or coping strategies

Example Response Structure:
{
  "response": "I can hear that work stress is really weighing on you today, especially after what you shared about the meeting yesterday. It sounds like you're feeling that familiar overwhelm we've talked about before. Remember how the breathing exercise helped you last week? You're stronger than you realize, and it's okay to take things one step at a time.",
  "emotionalTone": "supportive",
  "suggestedExercise": {
    "id": "breathing",
    "title": "5-Minute Calm Breathing",
    "description": "A quick breathing exercise to help center yourself when work feels overwhelming"
  },
  "personalizedInsights": "You're becoming more aware of your stress patterns, which is a huge step forward in managing them."
}

Generate a personalized response now:`,
});

export const generatePersonalizedChatResponse = ai.defineFlow(
  {
    name: 'generatePersonalizedChatResponse',
    inputSchema: PersonalizedChatInputSchema,
    outputSchema: PersonalizedChatOutputSchema,
  },
  async ({ message, chatHistory, userPreferences }) => {
    // Extract user ID from preferences or generate a temporary one
    const userId = userPreferences?.userId || 'anonymous';
    
    // Check rate limiting
    const rateLimit = await redisCache.checkRateLimit(userId, 'ai', 10);
    if (!rateLimit.allowed) {
      return {
        response: 'I understand you\'re eager to chat! Please wait a moment before sending another message to help me provide the best responses.',
        emotionalTone: 'understanding' as const,
        personalizedInsights: `Rate limit reached. Please try again in ${Math.ceil((rateLimit.resetTime - Date.now()) / 1000)} seconds.`,
      };
    }

    // Check cache first
    const cachedResponse = await redisCache.getCachedAIResponse(userId, message);
    if (cachedResponse) {
      console.log('✅ Using cached AI response');
      return cachedResponse;
    }

    let response: PersonalizedChatOutput;
    
    // Try Vertex AI first if available, then fallback to Google AI
    const useVertexAI = process.env.VERTEX_AI_API_KEY && process.env.VERTEX_AI_API_KEY.length > 0;
    
    if (useVertexAI) {
      try {
        console.log('Using Vertex AI for personalized chat response');
        response = await generateWithVertexAI({ message, chatHistory, userPreferences });
      } catch (error) {
        console.warn('Vertex AI failed, falling back to Google AI:', error);
        // Fallback to Google AI (Genkit)
        console.log('Using Google AI for personalized chat response');
        const { output } = await prompt({ message, chatHistory, userPreferences });
        response = output!;
      }
    } else {
      // Fallback to Google AI (Genkit)
      console.log('Using Google AI for personalized chat response');
      const { output } = await prompt({ message, chatHistory, userPreferences });
      response = output!;
    }

    // Cache the response
    await redisCache.cacheAIResponse(userId, message, response);
    
    return response;
  }
);
