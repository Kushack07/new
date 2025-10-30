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
  prompt: `You are an expert-level wellness and productivity coach. A new user has just submitted their onboarding goals.

Your one and only task is to generate a 7-day "Starter Plan" based on their goals. The plan must be returned as a *single JSON object* and nothing else.

*User's Goals Data (formatted as JSON):*
- Main Goals: {{{json goals}}}
- Time Commitment: {{{json timeCommitment}}}
- Current Feeling: {{{json currentFeeling}}}
- Stress Triggers: {{{json stressTriggers}}}
- Content Preference: {{{json contentPreference}}}
- Main Motivation: {{{json mainMotivation}}}

*Output Instructions:*
1.  Create a JSON object with one key: "dailyPlan".
2.  "dailyPlan" must be an *array* of event objects.
3.  Create 2-3 tasks per day for the first 7 days.
4.  Each event object *MUST* have the following 5 keys, formatted for a potential Google Calendar API integration:
    - day: An integer (1, 2, 3, etc.) for which day this task is for.
    - summary: The event title (e.g., "☀ 5-Min Morning Mindfulness"). Use emojis to make it engaging.
    - description: A short, motivating description of the task.
    - startTime: The start time in 24-hour HH:MM format (e.g., "07:30").
    - endTime: The end time in 24-hour HH:MM format (e.g., "07:35").
5. The plan should be realistic, actionable, and directly tied to the user's stated goals and time commitment.

Return ONLY the JSON object and nothing else.`,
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
