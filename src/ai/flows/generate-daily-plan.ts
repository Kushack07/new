'use server';
/**
 * @fileOverview Generates a personalized 7-day wellness plan based on user onboarding goals.
 *
 * - generateDailyPlan - A function that handles the plan generation.
 * - GenerateDailyPlanInput - The input type for the function.
 * - GenerateDailyPlanOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const ChatMessageSchema = z.object({
  text: z.string(),
  sender: z.enum(['user', 'bot']),
  timestamp: z.any().optional(),
});

const OnboardingAnswersSchema = z.object({
  goals: z.array(z.string()).optional(),
  currentFeeling: z.array(z.string()).optional(),
  whatsOnMind: z.array(z.string()).optional(),
  sleepDescription: z.array(z.string()).optional(),
  stressTriggers: z.array(z.string()).optional(),
  anxiousMoments: z.array(z.string()).optional(),
  happinessObstacle: z.array(z.string()).optional(),
  learningPreference: z.array(z.string()).optional(),
  guidancePreference: z.array(z.string()).optional(),
  topicsCuriosity: z.array(z.string()).optional(),
  practiceTime: z.array(z.string()).optional(),
  timeCommitment: z.array(z.string()).optional(),
  practiceLocation: z.array(z.string()).optional(),
  mainMotivation: z.array(z.string()).optional(),
  whatLookingFor: z.array(z.string()).optional(),
  progressTracking: z.array(z.string()).optional(),
  meditationExperience: z.array(z.string()).optional(),
  contentPreference: z.array(z.string()).optional(),
  chatHistory: z.array(ChatMessageSchema).optional().describe('User\'s conversation history with the AI assistant'),
});

export type GenerateDailyPlanInput = z.infer<typeof OnboardingAnswersSchema>;

const DailyPlanEventSchema = z.object({
  day: z.number().describe('An integer (1, 2, 3, etc.) for which day this task is for.'),
  summary: z.string().describe('The event title (e.g., "☀ 5-Min Morning Mindfulness").'),
  description: z.string().describe('A short, motivating description of the task.'),
  startTime: z.string().describe('The start time in 24-hour HH:MM format (e.g., "07:30").'),
  endTime: z.string().describe('The end time in 24-hour HH:MM format (e.g., "07:35").'),
});

const DailyPlanSchema = z.object({
  dailyPlan: z.array(DailyPlanEventSchema),
});

export type GenerateDailyPlanOutput = z.infer<typeof DailyPlanSchema>;

export async function generateDailyPlan(
  input: GenerateDailyPlanInput
): Promise<GenerateDailyPlanOutput> {
  return generateDailyPlanFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateDailyPlanPrompt',
  input: { schema: OnboardingAnswersSchema },
  output: { schema: DailyPlanSchema },
  prompt: `You are an expert wellness coach. Generate a highly personalized 7-day wellness plan based on the user's goals, preferences, AND their conversation history with the AI assistant.

User's Goals & Preferences:
- Main Goals: {{{json goals}}}
- Time Commitment: {{{json timeCommitment}}}
- Current Feeling: {{{json currentFeeling}}}
- Stress Triggers: {{{json stressTriggers}}}
- Content Preference: {{{json contentPreference}}}
- Practice Time: {{{json practiceTime}}}
- Learning Preference: {{{json learningPreference}}}

{{#if chatHistory}}
User's Conversation History (CRITICAL - Use this to personalize the plan):
{{#each chatHistory}}
- {{sender}}: {{text}}
{{/each}}

Analyze the conversation history to understand:
1. Specific struggles, challenges, or pain points the user has mentioned
2. Their emotional patterns and triggers (e.g., work stress, relationships, health concerns)
3. What coping strategies they've tried or mentioned
4. Their communication style and preferences
5. Any specific goals, aspirations, or needs they've expressed
6. Times when they're most stressed or when they need support
7. What kind of support they respond well to

Use these insights to create a plan that is specifically tailored to their unique situation and needs.
{{/if}}

Output Instructions:
1. Create a JSON object with one key: "dailyPlan".
2. "dailyPlan" must be an array of event objects.
3. Create 2-3 tasks per day for 7 days.
4. Each event object must have these 5 keys: day, summary, description, startTime, endTime.
5. Times must be in 24-hour HH:MM format.
6. The plan should be highly personalized based on their chat history - address their specific challenges, incorporate their mentioned preferences, and align with their expressed goals.
7. Include activities that directly address what they've discussed in conversations.
8. Schedule activities at times that make sense for their lifestyle and mentioned availability.

Return ONLY the JSON object.`,
});

const generateDailyPlanFlow = ai.defineFlow(
  {
    name: 'generateDailyPlanFlow',
    inputSchema: OnboardingAnswersSchema,
    outputSchema: DailyPlanSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
