'use server';

/**
 * @fileOverview A flow to detect the user's emotion from their text input.
 *
 * - detectUserEmotion - A function that handles the emotion detection process.
 * - DetectUserEmotionInput - The input type for the detectUserEmotion function.
 * - DetectUserEmotionOutput - The return type for the detectUserEmotion function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DetectUserEmotionInputSchema = z.object({
  text: z.string().describe('The text input from the user.'),
});
export type DetectUserEmotionInput = z.infer<typeof DetectUserEmotionInputSchema>;

const DetectUserEmotionOutputSchema = z.object({
  emotion: z.string().describe('The detected emotion from the user input.'),
  sentimentScore: z.number().describe('The sentiment score of the user input. Range from -1 to 1'),
});
export type DetectUserEmotionOutput = z.infer<typeof DetectUserEmotionOutputSchema>;

export async function detectUserEmotion(input: DetectUserEmotionInput): Promise<DetectUserEmotionOutput> {
  return detectUserEmotionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'detectUserEmotionPrompt',
  input: {schema: DetectUserEmotionInputSchema},
  output: {schema: DetectUserEmotionOutputSchema},
  prompt: `You are an AI that detects the emotion of the user from their text input.

  Analyze the following text and determine the user's emotion and sentiment score. Sentiment score range from -1 to 1.

  Text: {{{text}}}`,
  config: {
    model: 'googleCloud/language-v1-analyzeSentiment',
  },
});

const detectUserEmotionFlow = ai.defineFlow(
  {
    name: 'detectUserEmotionFlow',
    inputSchema: DetectUserEmotionInputSchema,
    outputSchema: DetectUserEmotionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
