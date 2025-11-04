/**
 * Utility function to fetch user preferences from Firebase Realtime Database
 */

import { DatabaseReference, get, ref } from 'firebase/database';
import type { Database } from 'firebase/database';
import { redisCache } from './redis-cache';

export interface UserPreferences {
  goals?: string[];
  stressTriggers?: string[];
  copingStrategies?: string[];
  communicationStyle?: string;
  currentFeeling?: string[];
  whatsOnMind?: string[];
  sleepDescription?: string[];
  anxiousMoments?: string[];
  happinessObstacle?: string[];
  learningPreference?: string[];
  guidancePreference?: string[];
  topicsCuriosity?: string[];
  practiceTime?: string[];
  timeCommitment?: string[];
  practiceLocation?: string[];
  mainMotivation?: string[];
  whatLookingFor?: string[];
  progressTracking?: string[];
  meditationExperience?: string[];
  contentPreference?: string[];
}

/**
 * Fetches the user's preferences from Firebase Realtime Database
 * @param database - Firebase Realtime Database instance
 * @param userId - User ID
 * @returns User preferences object
 */
export async function getUserPreferences(
  database: Database | null,
  userId: string | null
): Promise<UserPreferences | null> {
  if (!database || !userId) {
    return null;
  }

  try {
    // Check Redis cache first
    const cachedPreferences = await redisCache.getCachedUserPreferences(userId);
    if (cachedPreferences) {
      console.log('✅ Using cached user preferences');
      return cachedPreferences;
    }

    const preferencesRef = ref(database, `users/${userId}/preferences/main`);
    const snapshot = await get(preferencesRef);

    if (!snapshot.exists()) {
      return null;
    }

    const preferences = snapshot.val();
    
    // Extract relevant fields for chat personalization
    const userPreferences = {
      goals: preferences.goals,
      stressTriggers: preferences.stressTriggers,
      copingStrategies: preferences.copingStrategies || [],
      communicationStyle: preferences.guidancePreference?.[0] || 'supportive',
      currentFeeling: preferences.currentFeeling,
      whatsOnMind: preferences.whatsOnMind,
      sleepDescription: preferences.sleepDescription,
      anxiousMoments: preferences.anxiousMoments,
      happinessObstacle: preferences.happinessObstacle,
      learningPreference: preferences.learningPreference,
      guidancePreference: preferences.guidancePreference,
      topicsCuriosity: preferences.topicsCuriosity,
      practiceTime: preferences.practiceTime,
      timeCommitment: preferences.timeCommitment,
      practiceLocation: preferences.practiceLocation,
      mainMotivation: preferences.mainMotivation,
      whatLookingFor: preferences.whatLookingFor,
      progressTracking: preferences.progressTracking,
      meditationExperience: preferences.meditationExperience,
      contentPreference: preferences.contentPreference,
    };

    // Cache the preferences in Redis
    await redisCache.cacheUserPreferences(userId, userPreferences);
    console.log('✅ Cached user preferences in Redis');

    return userPreferences;
  } catch (error) {
    console.error('Error fetching user preferences:', error);
    return null;
  }
}

/**
 * Formats user preferences for AI processing
 */
export function formatPreferencesForAI(preferences: UserPreferences | null) {
  if (!preferences) {
    return {
      goals: [],
      stressTriggers: [],
      copingStrategies: [],
      communicationStyle: 'supportive',
    };
  }

  return {
    goals: preferences.goals || [],
    stressTriggers: [
      ...(preferences.stressTriggers || []),
      ...(preferences.anxiousMoments || []),
      ...(preferences.happinessObstacle || []),
    ],
    copingStrategies: [
      ...(preferences.copingStrategies || []),
      ...(preferences.learningPreference || []),
      ...(preferences.contentPreference || []),
    ],
    communicationStyle: preferences.communicationStyle || preferences.guidancePreference?.[0] || 'supportive',
  };
}
