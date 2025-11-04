'use server';
/**
 * @fileOverview Generates personalized onboarding questions based on user's chat history.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const ChatMessageSchema = z.object({
  text: z.string(),
  sender: z.enum(['user', 'bot']),
  timestamp: z.any().optional(),
});

const GeneratePersonalizedQuestionsInputSchema = z.object({
  chatHistory: z.array(ChatMessageSchema).describe('The user\'s conversation history with the AI assistant.'),
});

export type GeneratePersonalizedQuestionsInput = z.infer<typeof GeneratePersonalizedQuestionsInputSchema>;

const QuestionSchema = z.object({
  key: z.string().describe('Unique identifier for the question'),
  question: z.string().describe('The question text'),
  options: z.array(z.string()).describe('Array of answer options'),
  type: z.enum(['single', 'multiple']).describe('Whether user can select one or multiple options'),
});

const GeneratePersonalizedQuestionsOutputSchema = z.object({
  questions: z.array(QuestionSchema).describe('Array of personalized questions based on chat history'),
  insights: z.string().optional().describe('Key insights extracted from chat history'),
});

export type GeneratePersonalizedQuestionsOutput = z.infer<typeof GeneratePersonalizedQuestionsOutputSchema>;

export async function generatePersonalizedQuestions(
  input: GeneratePersonalizedQuestionsInput
): Promise<GeneratePersonalizedQuestionsOutput> {
  return generatePersonalizedQuestionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generatePersonalizedQuestionsPrompt',
  input: { schema: GeneratePersonalizedQuestionsInputSchema },
  output: { schema: GeneratePersonalizedQuestionsOutputSchema },
  prompt: `You are an expert mental health assessment AI. Analyze the user's conversation history and generate personalized onboarding questions that are specifically tailored to their needs, struggles, and interests mentioned in the chat.

User's Chat History:
{{#each chatHistory}}
- {{sender}}: {{text}}
{{/each}}

Instructions:
1. Analyze the chat history to identify:
   - Main concerns or struggles mentioned
   - Emotional states expressed
   - Specific triggers or stressors
   - Interests or topics discussed
   - Goals or aspirations
   - Any patterns in their mental health journey

2. Generate 8-12 personalized questions that:
   - Are directly relevant to what the user has discussed
   - Dive deeper into topics they've mentioned
   - Address specific concerns they've expressed
   - Help us better understand their unique situation
   - Are more specific than generic questions

3. Include questions about:
   - Their specific stressors (based on what they mentioned)
   - How they cope with their unique challenges
   - What works best for them personally
   - Their preferred support style (based on how they interact)
   - Specific goals related to their expressed needs

4. Format each question with:
   - A unique "key" (e.g., "personalized_stress_work", "coping_strategy_social")
   - The question text
   - 3-5 relevant answer options
   - "type": "single" for one answer or "multiple" for multiple answers

5. Extract key insights about the user from their chat history.

Example structure:
{
  "questions": [
    {
      "key": "personalized_work_stress",
      "question": "You mentioned feeling overwhelmed by work deadlines. How do you typically handle tight deadlines?",
      "options": ["I push through and work longer hours", "I get anxious and procrastinate", "I break it down into smaller tasks", "I ask for help or extensions"],
      "type": "single"
    }
  ],
  "insights": "User experiences work-related stress, mentions feeling lonely, interested in mindfulness"
}

Generate personalized questions now:`,
});

const generatePersonalizedQuestionsFlow = ai.defineFlow(
  {
    name: 'generatePersonalizedQuestionsFlow',
    inputSchema: GeneratePersonalizedQuestionsInputSchema,
    outputSchema: GeneratePersonalizedQuestionsOutputSchema,
  },
  async (input) => {
    // If no chat history, return empty (will use default questions)
    if (!input.chatHistory || input.chatHistory.length === 0) {
      return {
        questions: [],
        insights: 'No chat history available',
      };
    }

    const { output } = await prompt(input);
    return output!;
  }
);

