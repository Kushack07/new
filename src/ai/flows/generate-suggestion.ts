'use server';
/**
 * @fileOverview A flow to generate a sentence completion suggestion for a journal entry.
 *
 * - generateSuggestion - A function that handles the suggestion generation process.
 * - GenerateSuggestionInput - The input type for the generateSuggestion function.
 * - GenerateSuggestionOutput - The return type for the generateSuggestion function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateSuggestionInputSchema = z.object({
  text: z.string().describe('The partial text input from the user.'),
});
export type GenerateSuggestionInput = z.infer<typeof GenerateSuggestionInputSchema>;

const GenerateSuggestionOutputSchema = z.object({
  suggestion: z.string().describe('A relevant and empathetic sentence completion suggestion.'),
});
export type GenerateSuggestionOutput = z.infer<typeof GenerateSuggestionOutputSchema>;

export async function generateSuggestion(input: GenerateSuggestionInput): Promise<GenerateSuggestionOutput> {
  return generateSuggestionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateSuggestionPrompt',
  input: {schema: GenerateSuggestionInputSchema},
  output: {schema: GenerateSuggestionOutputSchema},
  prompt: `You are an empathetic assistant helping a user write a journal entry. Based on the beginning of their sentence, provide one thoughtful and encouraging way to complete it. Keep the suggestion concise and directly related to the user's input.

User's partial entry: "{{{text}}}"

Your suggested completion:`,
});

const generateSuggestionFlow = ai.defineFlow(
  {
    name: 'generateSuggestionFlow',
    inputSchema: GenerateSuggestionInputSchema,
    outputSchema: GenerateSuggestionOutputSchema,
  },
  async (input) => {
    // If input is very short, don't generate a suggestion.
    if (input.text.trim().length < 10) {
      return { suggestion: '' };
    }
    try {
      const {output} = await prompt(input);
      return output!;
    } catch (error) {
      console.error("Error generating suggestion:", error);
      // Return an empty suggestion on error to prevent crashing
      return { suggestion: '' };
    }
  }
);
