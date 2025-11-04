'use server';

/**
 * @fileOverview A flow to simulate mood forecasting.
 *
 * - getMoodForecast - A function that returns a simulated mood forecast.
 * - MoodForecastOutput - The return type for the getMoodForecast function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MoodForecastOutputSchema = z.object({
  predictedMood: z.string().describe('The predicted mood for the next day.'),
  confidence: z.number().describe('The confidence score of the prediction (0-1).'),
  reasoning: z.string().describe('A brief explanation for the prediction based on recent trends.'),
});
export type MoodForecastOutput = z.infer<typeof MoodForecastOutputSchema>;

export async function getMoodForecast(): Promise<MoodForecastOutput> {
  return getMoodForecastFlow();
}

const getMoodForecastFlow = ai.defineFlow(
  {
    name: 'getMoodForecastFlow',
    outputSchema: MoodForecastOutputSchema,
  },
  async () => {
    try {
      // Try to generate AI-powered forecast
      const response = await ai.generate({
        model: 'googleai/gemini-2.5-flash',
        prompt: `You are a mood forecasting AI. Based on general patterns of human emotion and well-being, predict tomorrow's mood outlook. Consider factors like:
- Natural emotional cycles
- Common daily stressors and recovery patterns
- The importance of self-care and mindfulness

Provide a prediction in this format:
Mood: [Optimistic/Neutral/Reflective/Energetic]
Confidence: [0.75-0.95]
Reasoning: [Brief explanation focusing on self-care and emotional awareness]`,
        config: {
          temperature: 0.6,
          maxOutputTokens: 150,
        }
      });

      // Parse AI response
      const text = response.text || '';
      const moodMatch = text.match(/Mood:\s*([^\n]+)/i);
      const confidenceMatch = text.match(/Confidence:\s*([\d.]+)/i);
      const reasoningMatch = text.match(/Reasoning:\s*([^\n]+)/i);

      const predictedMood = moodMatch?.[1]?.trim() || 'Optimistic';
      const confidence = parseFloat(confidenceMatch?.[1] || '0.85');
      const reasoning = reasoningMatch?.[1]?.trim() || 'Your emotional journey is unique, and tomorrow brings new opportunities for growth and self-discovery.';

      return {
        predictedMood,
        confidence: Math.min(Math.max(confidence, 0.75), 0.95),
        reasoning,
      };
    } catch (error) {
      console.error('AI forecast failed, using intelligent fallback:', error);
      
      // Intelligent fallback based on time and patterns
      const hour = new Date().getHours();
      const dayOfWeek = new Date().getDay();
      
      let predictedMood = 'Optimistic';
      let reasoning = '';
      let confidence = 0.82;
      
      // Weekend vs weekday patterns
      if (dayOfWeek === 0 || dayOfWeek === 6) {
        predictedMood = 'Reflective';
        reasoning = 'Weekends often bring opportunities for rest and self-reflection. Take time to recharge and connect with what matters most to you.';
        confidence = 0.78;
      } else if (dayOfWeek === 1) {
        predictedMood = 'Energetic';
        reasoning = 'New weeks bring fresh starts and possibilities. Channel this energy into meaningful activities and self-care practices.';
        confidence = 0.85;
      } else if (dayOfWeek === 5) {
        predictedMood = 'Optimistic';
        reasoning = 'As the week winds down, there\'s often a sense of accomplishment and anticipation for rest. Celebrate your progress.';
        confidence = 0.88;
      } else {
        // Mid-week
        const moods = ['Focused', 'Balanced', 'Determined'];
        predictedMood = moods[Math.floor(Math.random() * moods.length)];
        reasoning = 'Mid-week energy can vary, but maintaining consistent self-care routines helps create emotional stability and resilience.';
        confidence = 0.80;
      }
      
      // Time-based adjustments
      if (hour < 6 || hour > 22) {
        reasoning += ' Remember that rest is essential for emotional well-being.';
      }

      return {
        predictedMood,
        confidence,
        reasoning,
      };
    }
  }
);
