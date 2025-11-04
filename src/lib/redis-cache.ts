/**
 * Redis Caching Utilities for GenAI App
 * Specialized caching for AI responses, user data, and mood tracking
 */

import { redis } from './redis';
import { PersonalizedChatOutput } from '@/ai/flows/personalized-chat-response';

// Cache key generators
const CACHE_KEYS = {
  // AI Response caching
  chatResponse: (userId: string, messageHash: string) => `chat:${userId}:${messageHash}`,
  moodAnalysis: (userId: string, date: string) => `mood:${userId}:${date}`,
  userPreferences: (userId: string) => `prefs:${userId}`,
  
  // Rate limiting
  rateLimitAI: (userId: string) => `rate:ai:${userId}`,
  rateLimitChat: (userId: string) => `rate:chat:${userId}`,
  
  // Session management
  userSession: (userId: string) => `session:${userId}`,
  
  // Mood tracking
  moodStreak: (userId: string) => `streak:${userId}`,
  moodHistory: (userId: string) => `history:${userId}`,
  
  // AI model responses
  vertexAIResponse: (prompt: string) => `vertex:${Buffer.from(prompt).toString('base64').slice(0, 50)}`,
};

// Cache TTL (Time To Live) in seconds
const CACHE_TTL = {
  chatResponse: 3600, // 1 hour
  moodAnalysis: 86400, // 24 hours
  userPreferences: 1800, // 30 minutes
  rateLimitAI: 3600, // 1 hour
  rateLimitChat: 60, // 1 minute
  userSession: 86400, // 24 hours
  moodStreak: 3600, // 1 hour
  vertexAIResponse: 7200, // 2 hours
};

export class RedisCacheManager {
  // AI Response Caching
  async cacheAIResponse(
    userId: string,
    prompt: string,
    response: PersonalizedChatOutput
  ): Promise<boolean> {
    const messageHash = this.hashMessage(prompt);
    const key = CACHE_KEYS.chatResponse(userId, messageHash);
    return await redis.setJSON(key, response, CACHE_TTL.chatResponse);
  }

  async getCachedAIResponse(
    userId: string,
    prompt: string
  ): Promise<PersonalizedChatOutput | null> {
    const messageHash = this.hashMessage(prompt);
    const key = CACHE_KEYS.chatResponse(userId, messageHash);
    return await redis.getJSON<PersonalizedChatOutput>(key);
  }

  // User Preferences Caching
  async cacheUserPreferences(userId: string, preferences: any): Promise<boolean> {
    const key = CACHE_KEYS.userPreferences(userId);
    return await redis.setJSON(key, preferences, CACHE_TTL.userPreferences);
  }

  async getCachedUserPreferences(userId: string): Promise<any | null> {
    const key = CACHE_KEYS.userPreferences(userId);
    return await redis.getJSON(key);
  }

  // Mood Data Caching
  async cacheMoodAnalysis(
    userId: string,
    date: string,
    analysis: any
  ): Promise<boolean> {
    const key = CACHE_KEYS.moodAnalysis(userId, date);
    return await redis.setJSON(key, analysis, CACHE_TTL.moodAnalysis);
  }

  async getCachedMoodAnalysis(userId: string, date: string): Promise<any | null> {
    const key = CACHE_KEYS.moodAnalysis(userId, date);
    return await redis.getJSON(key);
  }

  // Mood Streak Caching
  async cacheMoodStreak(userId: string, streak: number): Promise<boolean> {
    const key = CACHE_KEYS.moodStreak(userId);
    return await redis.set(key, streak.toString(), CACHE_TTL.moodStreak);
  }

  async getCachedMoodStreak(userId: string): Promise<number | null> {
    const key = CACHE_KEYS.moodStreak(userId);
    const value = await redis.get(key);
    return value ? parseInt(value) : null;
  }

  // Rate Limiting
  async checkRateLimit(
    userId: string,
    type: 'ai' | 'chat',
    limit: number = 10
  ): Promise<{ allowed: boolean; remaining: number; resetTime: number }> {
    const key = type === 'ai' ? CACHE_KEYS.rateLimitAI(userId) : CACHE_KEYS.rateLimitChat(userId);
    const ttl = type === 'ai' ? CACHE_TTL.rateLimitAI : CACHE_TTL.rateLimitChat;
    
    const current = await redis.get(key);
    const count = current ? parseInt(current) : 0;
    
    if (count >= limit) {
      return {
        allowed: false,
        remaining: 0,
        resetTime: Date.now() + (ttl * 1000),
      };
    }
    
    // Increment counter
    await redis.set(key, (count + 1).toString(), ttl);
    
    return {
      allowed: true,
      remaining: limit - count - 1,
      resetTime: Date.now() + (ttl * 1000),
    };
  }

  // Session Management
  async cacheUserSession(userId: string, sessionData: any): Promise<boolean> {
    const key = CACHE_KEYS.userSession(userId);
    return await redis.setJSON(key, {
      ...sessionData,
      lastActive: Date.now(),
    }, CACHE_TTL.userSession);
  }

  async getCachedUserSession(userId: string): Promise<any | null> {
    const key = CACHE_KEYS.userSession(userId);
    return await redis.getJSON(key);
  }

  // Vertex AI Response Caching
  async cacheVertexAIResponse(prompt: string, response: string): Promise<boolean> {
    const key = CACHE_KEYS.vertexAIResponse(prompt);
    return await redis.set(key, response, CACHE_TTL.vertexAIResponse);
  }

  async getCachedVertexAIResponse(prompt: string): Promise<string | null> {
    const key = CACHE_KEYS.vertexAIResponse(prompt);
    return await redis.get(key);
  }

  // Mood History (using Redis Lists)
  async addMoodEntry(userId: string, moodEntry: any): Promise<boolean> {
    const key = CACHE_KEYS.moodHistory(userId);
    const entryString = JSON.stringify({
      ...moodEntry,
      timestamp: Date.now(),
    });
    
    // Add to beginning of list and keep only last 30 entries
    await redis.lpush(key, entryString);
    
    // Trim to keep only recent entries
    const entries = await redis.lrange(key, 0, 29);
    if (entries.length > 30) {
      await redis.del(key);
      for (const entry of entries.slice(0, 30)) {
        await redis.lpush(key, entry);
      }
    }
    
    return true;
  }

  async getMoodHistory(userId: string, limit: number = 10): Promise<any[]> {
    const key = CACHE_KEYS.moodHistory(userId);
    const entries = await redis.lrange(key, 0, limit - 1);
    
    return entries.map(entry => {
      try {
        return JSON.parse(entry);
      } catch {
        return null;
      }
    }).filter(Boolean);
  }

  // Utility methods
  private hashMessage(message: string): string {
    // Simple hash function for message caching
    let hash = 0;
    for (let i = 0; i < message.length; i++) {
      const char = message.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash).toString(36);
  }

  // Cache invalidation
  async invalidateUserCache(userId: string): Promise<void> {
    const patterns = [
      CACHE_KEYS.userPreferences(userId),
      CACHE_KEYS.userSession(userId),
      CACHE_KEYS.moodStreak(userId),
      CACHE_KEYS.moodHistory(userId),
    ];
    
    for (const pattern of patterns) {
      await redis.del(pattern);
    }
  }

  async invalidateMoodCache(userId: string, date?: string): Promise<void> {
    if (date) {
      await redis.del(CACHE_KEYS.moodAnalysis(userId, date));
    }
    await redis.del(CACHE_KEYS.moodStreak(userId));
    await redis.del(CACHE_KEYS.moodHistory(userId));
  }

  /**
   * Cache generic user data
   */
  async cacheUserData(userId: string, dataType: string, data: any, ttl: number = 3600): Promise<void> {
    try {
      const key = `user:${userId}:${dataType}`;
      await redis.setJSON(key, data, ttl);
      console.log(`✅ Cached user data: ${dataType} for user ${userId}`);
    } catch (error) {
      console.error('Error caching user data:', error);
    }
  }

  /**
   * Get cached user data
   */
  async getCachedUserData(userId: string, dataType: string): Promise<any | null> {
    try {
      const key = `user:${userId}:${dataType}`;
      return await redis.getJSON(key);
    } catch (error) {
      console.error('Error getting cached user data:', error);
      return null;
    }
  }

  /**
   * Health check for Redis connection
   */
  async healthCheck(): Promise<{
    connected: boolean;
    error?: string;
  }> {
    try {
      await redis.ping();
      return { connected: true };
    } catch (error) {
      return {
        connected: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }
}

// Export singleton instance
export const redisCache = new RedisCacheManager();
