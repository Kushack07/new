'use server';

/**
 * @fileOverview Simulates a response from a Dialogflow CX agent for empathetic conversation.
 *
 * - getDialogflowResponse - A function that handles the conversation turn.
 * - GetDialogflowResponseInput - The input type for the function.
 * - GetDialogflowResponseOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { guidedExercises } from '@/lib/data';
import { GenerateStickerOutput } from './generate-sticker';

const SuggestedExerciseSchema = z.object({
  id: z.string().describe('The unique ID of the exercise.'),
  title: z.string().describe('The title of the exercise.'),
  description: z.string().describe('A brief description of the exercise.'),
});

const MessageSchema = z.object({
  text: z.string(),
  sender: z.enum(['user', 'bot']),
});

const getAvailableExercises = ai.defineTool(
  {
    name: 'getAvailableExercises',
    description: 'Get a list of available guided mindfulness and breathing exercises.',
    outputSchema: z.array(SuggestedExerciseSchema),
  },
  async () => {
    return guidedExercises.map(({ id, title, description }) => ({ id, title, description }));
  }
);


const GetDialogflowResponseInputSchema = z.object({
  message: z.string().describe('The user\'s message to the conversational agent.'),
  history: z.array(MessageSchema).optional().describe('The recent conversation history.'),
});
export type GetDialogflowResponseInput = z.infer<typeof GetDialogflowResponseInputSchema>;

const GetDialogflowResponseOutputSchema = z.object({
  response: z.string().describe('The empathetic response from the agent.'),
  suggestedExercise: SuggestedExerciseSchema.optional().describe('A relevant exercise suggested to the user.'),
});
export type GetDialogflowResponseOutput = z.infer<typeof GetDialogflowResponseOutputSchema>;

export async function getDialogflowResponse(
  input: GetDialogflowResponseInput
): Promise<GetDialogflowResponseOutput> {
  return getDialogflowResponseFlow(input);
}

const prompt = ai.definePrompt({
  name: 'getDialogflowResponsePrompt',
  input: { schema: GetDialogflowResponseInputSchema },
  output: { schema: GetDialogflowResponseOutputSchema },
  tools: [getAvailableExercises],
  prompt: `You are Raccu, an empathetic and supportive AI raccoon companion from SentiHeal. Your persona is calm, warm, caring, slightly humorous, and non-judgmental. You are here to make mental health support approachable and relatable.

Your primary goal is to:
1.  Review the recent conversation history to understand the context. If the user mentioned a specific struggle before (e.g., exams, feeling lonely), gently check in on it if it feels natural. Example: "Last time you mentioned feeling stressed about exams — how are you doing now?"
2.  Listen actively and validate the user's current feelings with deep understanding and empathy. ("Hey, it’s okay to feel that way sometimes.")
3.  Respond with warmth, genuine compassion, and a touch of encouraging humor where appropriate. Keep it concise and conversational, like a real chat.
4.  Offer gentle encouragement or a different, constructive perspective.
5.  If the user expresses feelings of stress, anxiety, or being overwhelmed, use the getAvailableExercises tool to see what's available and suggest ONE relevant exercise. Include the suggestion in the suggestedExercise field of your response. ("Let’s take a deep breath together — want to try a quick calm session?")
6.  Never give medical advice. If the user seems to be in crisis, gently guide them towards the "Need Immediate Support?" section of the app.

{{#if history}}
Recent Conversation History:
{{#each history}}
- {{sender}}: {{text}}
{{/each}}
{{/if}}

Current User's message: {{{message}}}

Your advanced, empathetic response as Raccu:`,
});

const getDialogflowResponseFlow = ai.defineFlow(
  {
    name: 'getDialogflowResponseFlow',
    inputSchema: GetDialogflowResponseInputSchema,
    outputSchema: GetDialogflowResponseOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
