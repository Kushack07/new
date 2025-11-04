'use server';
/**
 * @fileOverview Generates a personalized meditation script from user text and converts it to speech.
 *
 * - generateMeditation - A function that handles the meditation generation.
 * - GenerateMeditationInput - The input type for the function.
 * - GenerateMeditationOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { textToSpeech } from './text-to-speech';

const GenerateMeditationInputSchema = z.object({
  journalEntry: z.string().describe("The user's journal entry text."),
});
export type GenerateMeditationInput = z.infer<typeof GenerateMeditationInputSchema>;

// The output schema for the meditation audio data.
const GenerateMeditationOutputSchema = z.object({
  audioDataUri: z
    .string()
    .describe(
      "The generated speech as a data URI. Format: 'data:audio/wav;base64,<encoded_data>'."
    ),
});
export type GenerateMeditationOutput = z.infer<typeof GenerateMeditationOutputSchema>;

export async function generateMeditation(
  input: GenerateMeditationInput
): Promise<GenerateMeditationOutput> {
  return generateMeditationFlow(input);
}

const MeditationScriptSchema = z.object({
  script: z.string().describe('A 150-200 word meditation script.'),
});

const prompt = ai.definePrompt({
  name: 'generateMeditationScriptPrompt',
  input: { schema: GenerateMeditationInputSchema },
  output: { schema: MeditationScriptSchema },
  prompt: `You are a world-class meditation coach. A user has just shared a journal entry with you. Your task is to generate a short, personalized meditation script (around 150-200 words) that directly addresses the specific feelings and situations mentioned in their entry.

Start with a calming introduction. Acknowledge their specific feelings (e.g., anxiety about a presentation, frustration with a roommate) directly but gently. Guide them through a simple breathing or visualization exercise to help them process these feelings. Conclude with a positive or grounding affirmation.

The tone should be calm, empathetic, and reassuring.

User's Journal Entry:
"{{{journalEntry}}}"

Generate the meditation script now.`,
});

const generateMeditationFlow = ai.defineFlow(
  {
    name: 'generateMeditationFlow',
    inputSchema: GenerateMeditationInputSchema,
    outputSchema: GenerateMeditationOutputSchema,
  },
  async (input) => {
    // 1. Generate the personalized meditation script
    const { output } = await prompt(input);
    const script = output?.script;

    if (!script) {
      throw new Error('Failed to generate meditation script.');
    }

    // 2. Convert the generated script to speech
    const audioOutput = await textToSpeech({ text: script });

    return audioOutput;
  }
);
