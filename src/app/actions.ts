'use server';

import { z } from 'zod';
import { detectUserEmotion } from '@/ai/flows/detect-user-emotion';
import { generateEmpatheticResponse } from '@/ai/flows/generate-empathetic-response';
import { summarizeProgress } from '@/ai/flows/summarize-progress';
import { transcribeAudio as transcribeAudioFlow, TranscribeAudioInput, TranscribeAudioOutput } from '@/ai/flows/transcribe-audio';
import { getDialogflowResponse as getDialogflowResponseFlow, GetDialogflowResponseInput, GetDialogflowResponseOutput } from '@/ai/flows/get-dialogflow-response';
import { getMoodForecast as getMoodForecastFlow, MoodForecastOutput } from '@/ai/flows/get-mood-forecast';
import { textToSpeech as textToSpeechFlow, TextToSpeechInput, TextToSpeechOutput } from '@/ai/flows/text-to-speech';
import { generateSuggestion as generateSuggestionFlow, GenerateSuggestionInput, GenerateSuggestionOutput } from '@/ai/flows/generate-suggestion';
import { generateDailyPlan as generateDailyPlanFlow, GenerateDailyPlanInput, GenerateDailyPlanOutput } from '@/ai/flows/generate-daily-plan';
import { generatePersonalizedQuestions as generatePersonalizedQuestionsFlow, GeneratePersonalizedQuestionsInput, GeneratePersonalizedQuestionsOutput } from '@/ai/flows/generate-personalized-questions';
import { generateMeditation as generateMeditationFlow, GenerateMeditationInput, GenerateMeditationOutput } from '@/ai/flows/generate-meditation';
import { generatePersonalizedChatResponse, PersonalizedChatInput, PersonalizedChatOutput } from '@/ai/flows/personalized-chat-response';
import { mockPastWeekEntries } from '@/lib/data';
import type { JournalAnalysis } from '@/lib/definitions';
import { getVideoRecommendations } from '@/ai/flows/get-video-recommendations';

const journalSchema = z.object({
  entry: z.string().min(10, { message: 'Your entry should be at least 10 characters long.' }).max(1000, { message: 'Your entry should be no more than 1000 characters.' }),
});

export interface JournalFormState {
  message: string | null;
  analysis: JournalAnalysis | null;
  timestamp: number;
}

/**
 * Placeholder function to simulate sending an SOS alert.
 * In a real application, this would trigger a backend service.
 * @param userId - The ID of the user in crisis.
 * @param entry - The journal entry that triggered the alert.
 */
async function sendSosAlertToCaretakers(userId: string, entry: string) {
  // TODO: Implement actual backend logic here.
  // 1. Fetch the user's location using Google Maps Geolocation API or Find My Device.
  // 2. Fetch the user's designated caretakers from Firestore.
  // 3. For each caretaker, get their FCM token.
  // 4. Construct a notification payload via Firebase Cloud Messaging (FCM) including the user's name, a warning, and their location.
  // 5. Use the Firebase Admin SDK to send the message.
  console.log(`SOS Alert triggered for user ${userId}. Entry: "${entry}". Notifying caretakers with location.`);
  // This is a simulation. In a real app, do not log sensitive entry data.
}

export async function analyzeJournalEntry(
  prevState: JournalFormState,
  formData: FormData
): Promise<JournalFormState> {
  const validatedFields = journalSchema.safeParse({
    entry: formData.get('entry'),
  });

  if (!validatedFields.success) {
    return {
      message: validatedFields.error.flatten().fieldErrors.entry?.[0] || 'Invalid input.',
      analysis: null,
      timestamp: Date.now(),
    };
  }

  const userInput = validatedFields.data.entry;

  try {
    const { emotion, sentimentScore, isCrisis } = await detectUserEmotion({ text: userInput });
    const { response } = await generateEmpatheticResponse({ emotionalState: emotion, userInput });

    if (isCrisis) {
      // In a real app, you would get the authenticated user's ID here.
      const mockUserId = 'user-123-mock'; 
      await sendSosAlertToCaretakers(mockUserId, userInput);
    }

    const { recommendations } = await getVideoRecommendations({ emotion, userInput });

    return {
      message: 'Analysis complete.',
      analysis: {
        emotion,
        sentimentScore,
        response,
        isCrisis,
        recommendations,
        originalEntry: userInput,
      },
      timestamp: Date.now(),
    };
  } catch (error) {
    console.error(error);
    // Fallback: provide a minimal, supportive analysis to avoid blocking the UI
    const raw = formData.get('entry');
    const text = typeof raw === 'string' ? raw : '';
    const t = text.toLowerCase();
    let emotion = 'Neutral';
    if (/(anx|worry|panic|overwhelm|stress|nervous)/.test(t)) emotion = 'Anxious';
    else if (/(sad|down|cry|depress|lonely|tired)/.test(t)) emotion = 'Sad';
    else if (/(angry|frustrat|irritat|mad)/.test(t)) emotion = 'Angry';
    else if (/(happy|grateful|joy|excited|proud|hope)/.test(t)) emotion = 'Joyful';

    let response = "I'm here with you. Take a gentle breath and be kind to yourself.";
    if (emotion === 'Anxious') response = "I hear the anxiety. Try a 4-7-8 breath or a short body scan to calm your system.";
    else if (emotion === 'Sad') response = "That sounds heavy. A brief gratitude note or listening to a soothing track may help.";
    else if (emotion === 'Angry') response = "Strong feelings are valid. Try box breathing or a brisk mindful walk to reset.";
    else if (emotion === 'Joyful') response = "Wonderful to hear. Capture this in a quick note and keep the momentum going.";

    return {
      message: 'Analysis complete (fallback).',
      analysis: {
        emotion,
        sentimentScore: 0,
        response,
        isCrisis: false,
        recommendations: [],
        originalEntry: text || undefined,
      },
      timestamp: Date.now(),
    };
  }
}


export interface SummaryFormState {
  message: string | null;
  summary: string | null;
  timestamp: number;
}

export async function generateWeeklySummary(
  prevState: SummaryFormState,
  formData: FormData
): Promise<SummaryFormState> {
  try {
    const { summary } = await summarizeProgress({ pastWeekEntries: mockPastWeekEntries });
    return {
      message: 'Summary generated.',
      summary,
      timestamp: Date.now(),
    };
  } catch (error) {
    console.error(error);
    return {
      message: 'Sorry, I had trouble generating the summary. Please try again.',
      summary: null,
      timestamp: Date.now(),
    };
  }
}

export async function transcribeAudio(input: TranscribeAudioInput): Promise<TranscribeAudioOutput> {
  return await transcribeAudioFlow(input);
}

export async function getDialogflowResponse(input: GetDialogflowResponseInput): Promise<GetDialogflowResponseOutput> {
    if (input.history && input.history.length === 0) {
      return { response: "Hey there! I'm Raccu, your emotional support buddy. How are you feeling today?", suggestedExercise: undefined };
    }
    return await getDialogflowResponseFlow(input);
}

export async function getMoodForecast(): Promise<MoodForecastOutput> {
    return await getMoodForecastFlow();
}

export async function textToSpeech(input: TextToSpeechInput): Promise<TextToSpeechOutput> {
  return await textToSpeechFlow(input);
}

export async function generateSuggestion(input: GenerateSuggestionInput): Promise<GenerateSuggestionOutput> {
  return await generateSuggestionFlow(input);
}

export async function generateDailyPlan(input: GenerateDailyPlanInput): Promise<GenerateDailyPlanOutput> {
  return await generateDailyPlanFlow(input);
}

export async function generatePersonalizedQuestions(input: GeneratePersonalizedQuestionsInput): Promise<GeneratePersonalizedQuestionsOutput> {
  return await generatePersonalizedQuestionsFlow(input);
}

export async function generateMeditation(input: GenerateMeditationInput): Promise<GenerateMeditationOutput> {
    return await generateMeditationFlow(input);
}

export async function getPersonalizedChatResponse(input: PersonalizedChatInput): Promise<PersonalizedChatOutput> {
    return await generatePersonalizedChatResponse(input);
}

export interface AuthFormState {
  message: string | null;
  success: boolean;
}
