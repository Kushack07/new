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
      // Fallback to direct API call if genkit fails
      const response = await ai.generate({
        model: 'googleai/gemini-2.5-flash',
        prompt: `You are an empathetic assistant helping a user write a journal entry. Based on the beginning of their sentence, provide one thoughtful and encouraging way to complete it. Keep the suggestion concise (under 20 words) and directly related to the user's input.

User's partial entry: "${input.text}"

Your suggested completion (just the completion, no quotes):`,
        config: {
          temperature: 0.7,
          maxOutputTokens: 50,
        }
      });
      
      const suggestion = response.text?.trim() || '';
      return { suggestion };
    } catch (error) {
      console.error("Error generating suggestion:", error);
      
      // Smart fallback based on text analysis
      const text = input.text.toLowerCase();
      let suggestion = '';
      
      if (text.includes('feel') || text.includes('feeling')) {
        suggestion = 'and I want to acknowledge these emotions with kindness.';
      } else if (text.includes('today') || text.includes('this morning')) {
        suggestion = 'and I\'m taking it one moment at a time.';
      } else if (text.includes('work') || text.includes('job')) {
        suggestion = 'and I\'m learning to set healthy boundaries.';
      } else if (text.includes('stress') || text.includes('anxious')) {
        suggestion = 'but I know this feeling will pass.';
      } else if (text.includes('grateful') || text.includes('thankful')) {
        suggestion = 'for the small moments of joy in my day.';
      } else if (text.includes('tired') || text.includes('exhausted')) {
        suggestion = 'and I deserve rest and self-compassion.';
      } else {
        suggestion = 'and I\'m being gentle with myself through this.';
      }
      
      return { suggestion };
    }
  }
);
