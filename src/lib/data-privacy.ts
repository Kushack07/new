/**
 * Data Privacy and Security Utilities
 * Handles data anonymization, retention, and user privacy controls
 */

import { Database } from 'firebase/database';
import { ref, remove, get, query, orderByChild, limitToLast } from 'firebase/database';
import { redisCache } from './redis-cache';
import crypto from 'crypto';

export interface PrivacySettings {
  dataRetentionDays: number;
  allowAnalytics: boolean;
  allowPersonalization: boolean;
  shareAnonymizedData: boolean;
  consentDate: number;
  consentVersion: string;
}

export interface DataExportRequest {
  userId: string;
  requestDate: number;
  includeConversations: boolean;
  includeMoodData: boolean;
  includePreferences: boolean;
  format: 'json' | 'csv';
}

export class DataPrivacyManager {
  /**
   * Hash user ID for anonymization
   */
  static hashUserId(userId: string): string {
    return crypto.createHash('sha256').update(userId).digest('hex').substring(0, 16);
  }

  /**
   * Anonymize user data for analytics
   */
  static anonymizeUserData(userData: any): any {
    const anonymized = {
      // Remove all PII
      userId: this.hashUserId(userData.userId || 'anonymous'),
      
      // Keep only necessary analytics data
      mood: userData.mood,
      timestamp: userData.timestamp,
      category: userData.category,
      
      // Anonymize location data
      region: userData.location ? this.anonymizeLocation(userData.location) : undefined,
      
      // Keep aggregated data only
      sessionDuration: userData.sessionDuration,
      interactionCount: userData.interactionCount,
      
      // Remove specific content
      text: undefined,
      note: undefined,
      preferences: undefined,
      conversations: undefined,
    };

    // Remove undefined fields
    Object.keys(anonymized).forEach(key => {
      if (anonymized[key] === undefined) {
        delete anonymized[key];
      }
    });

    return anonymized;
  }

  /**
   * Anonymize location to region level
   */
  static anonymizeLocation(location: string): string {
    // Convert specific location to general region
    const regions: Record<string, string> = {
      'california': 'us-west',
      'new york': 'us-east',
      'texas': 'us-south',
      'london': 'eu-west',
      'paris': 'eu-west',
      'tokyo': 'asia-east',
      'mumbai': 'asia-south',
    };

    const normalized = location.toLowerCase();
    for (const [specific, region] of Object.entries(regions)) {
      if (normalized.includes(specific)) {
        return region;
      }
    }

    return 'unknown';
  }

  /**
   * Clean up expired data based on retention policy
   */
  static async cleanupExpiredData(
    database: Database,
    userId: string,
    retentionDays: number = 365
  ): Promise<void> {
    const cutoffDate = Date.now() - (retentionDays * 24 * 60 * 60 * 1000);

    try {
      // Clean up old conversations
      const conversationsRef = ref(database, `users/${userId}/conversations`);
      const conversationsSnapshot = await get(conversationsRef);
      
      if (conversationsSnapshot.exists()) {
        const conversations = conversationsSnapshot.val();
        const expiredKeys: string[] = [];

        Object.entries(conversations).forEach(([key, conversation]: [string, any]) => {
          if (conversation.timestamp && conversation.timestamp < cutoffDate) {
            expiredKeys.push(key);
          }
        });

        // Remove expired conversations
        for (const key of expiredKeys) {
          await remove(ref(database, `users/${userId}/conversations/${key}`));
        }

        console.log(`Cleaned up ${expiredKeys.length} expired conversations for user ${userId}`);
      }

      // Clean up old journal entries
      const journalRef = ref(database, 'journal_entries');
      const journalQuery = query(journalRef, orderByChild('userId'));
      const journalSnapshot = await get(journalQuery);

      if (journalSnapshot.exists()) {
        const entries = journalSnapshot.val();
        const expiredEntries: string[] = [];

        Object.entries(entries).forEach(([key, entry]: [string, any]) => {
          if (entry.userId === userId && entry.timestamp && entry.timestamp < cutoffDate) {
            expiredEntries.push(key);
          }
        });

        // Remove expired journal entries
        for (const key of expiredEntries) {
          await remove(ref(database, `journal_entries/${key}`));
        }

        console.log(`Cleaned up ${expiredEntries.length} expired journal entries for user ${userId}`);
      }

      // Clean up Redis cache
      await redisCache.invalidateUserCache(userId);

    } catch (error) {
      console.error('Error cleaning up expired data:', error);
      throw error;
    }
  }

  /**
   * Export all user data (GDPR compliance)
   */
  static async exportUserData(
    database: Database,
    exportRequest: DataExportRequest
  ): Promise<any> {
    const { userId, includeConversations, includeMoodData, includePreferences } = exportRequest;
    const exportData: any = {
      exportDate: new Date().toISOString(),
      userId: userId,
      data: {}
    };

    try {
      // Export user preferences
      if (includePreferences) {
        const preferencesRef = ref(database, `users/${userId}/preferences`);
        const preferencesSnapshot = await get(preferencesRef);
        if (preferencesSnapshot.exists()) {
          exportData.data.preferences = preferencesSnapshot.val();
        }
      }

      // Export conversations
      if (includeConversations) {
        const conversationsRef = ref(database, `users/${userId}/conversations`);
        const conversationsSnapshot = await get(conversationsRef);
        if (conversationsSnapshot.exists()) {
          exportData.data.conversations = conversationsSnapshot.val();
        }
      }

      // Export mood data
      if (includeMoodData) {
        const journalRef = ref(database, 'journal_entries');
        const journalQuery = query(journalRef, orderByChild('userId'));
        const journalSnapshot = await get(journalQuery);
        
        if (journalSnapshot.exists()) {
          const allEntries = journalSnapshot.val();
          const userEntries: any = {};
          
          Object.entries(allEntries).forEach(([key, entry]: [string, any]) => {
            if (entry.userId === userId) {
              userEntries[key] = entry;
            }
          });
          
          exportData.data.journalEntries = userEntries;
        }
      }

      return exportData;

    } catch (error) {
      console.error('Error exporting user data:', error);
      throw error;
    }
  }

  /**
   * Delete all user data (Right to be forgotten)
   */
  static async deleteUserData(
    database: Database,
    userId: string,
    keepAnonymizedAnalytics: boolean = false
  ): Promise<void> {
    try {
      // Store anonymized data for analytics if requested
      if (keepAnonymizedAnalytics) {
        const userData = await this.exportUserData(database, {
          userId,
          requestDate: Date.now(),
          includeConversations: true,
          includeMoodData: true,
          includePreferences: true,
          format: 'json'
        });

        // Store anonymized version
        const anonymizedData = this.anonymizeUserData(userData.data);
        const analyticsRef = ref(database, `analytics/anonymous/${this.hashUserId(userId)}`);
        // Note: You would implement this storage logic based on your analytics needs
      }

      // Delete user preferences and data
      await remove(ref(database, `users/${userId}`));

      // Delete journal entries
      const journalRef = ref(database, 'journal_entries');
      const journalQuery = query(journalRef, orderByChild('userId'));
      const journalSnapshot = await get(journalQuery);

      if (journalSnapshot.exists()) {
        const entries = journalSnapshot.val();
        const userEntryKeys: string[] = [];

        Object.entries(entries).forEach(([key, entry]: [string, any]) => {
          if (entry.userId === userId) {
            userEntryKeys.push(key);
          }
        });

        // Remove user's journal entries
        for (const key of userEntryKeys) {
          await remove(ref(database, `journal_entries/${key}`));
        }
      }

      // Clear Redis cache
      await redisCache.invalidateUserCache(userId);

      console.log(`Successfully deleted all data for user ${userId}`);

    } catch (error) {
      console.error('Error deleting user data:', error);
      throw error;
    }
  }

  /**
   * Get user's privacy settings
   */
  static async getPrivacySettings(
    database: Database,
    userId: string
  ): Promise<PrivacySettings | null> {
    try {
      const privacyRef = ref(database, `users/${userId}/privacy`);
      const snapshot = await get(privacyRef);
      
      if (snapshot.exists()) {
        return snapshot.val();
      }

      // Return default privacy settings
      return {
        dataRetentionDays: 365,
        allowAnalytics: false,
        allowPersonalization: true,
        shareAnonymizedData: false,
        consentDate: Date.now(),
        consentVersion: '1.0'
      };

    } catch (error) {
      console.error('Error getting privacy settings:', error);
      return null;
    }
  }

  /**
   * Update user's privacy settings
   */
  static async updatePrivacySettings(
    database: Database,
    userId: string,
    settings: Partial<PrivacySettings>
  ): Promise<boolean> {
    try {
      const privacyRef = ref(database, `users/${userId}/privacy`);
      const currentSettings = await this.getPrivacySettings(database, userId);
      
      const updatedSettings = {
        ...currentSettings,
        ...settings,
        lastUpdated: Date.now()
      };

      // Update in Firebase
      await ref(database, `users/${userId}/privacy`).set(updatedSettings);

      // Invalidate cache
      await redisCache.invalidateUserCache(userId);

      return true;

    } catch (error) {
      console.error('Error updating privacy settings:', error);
      return false;
    }
  }

  /**
   * Check if user has given consent for data processing
   */
  static hasValidConsent(privacySettings: PrivacySettings | null): boolean {
    if (!privacySettings) return false;

    const consentAge = Date.now() - privacySettings.consentDate;
    const oneYear = 365 * 24 * 60 * 60 * 1000;

    // Consent is valid for one year
    return consentAge < oneYear;
  }

  /**
   * Generate audit log entry
   */
  static async logDataAccess(
    database: Database,
    userId: string,
    action: string,
    details?: any
  ): Promise<void> {
    try {
      const auditRef = ref(database, `audit/${userId}/${Date.now()}`);
      await auditRef.set({
        action,
        timestamp: Date.now(),
        details: details || {},
        userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : 'server',
      });
    } catch (error) {
      console.error('Error logging data access:', error);
    }
  }
}

// Export utility functions
export const {
  anonymizeUserData,
  cleanupExpiredData,
  exportUserData,
  deleteUserData,
  getPrivacySettings,
  updatePrivacySettings,
  hasValidConsent,
  logDataAccess
} = DataPrivacyManager;
