/**
 * Utility function to fetch user's chat history from Firebase Realtime Database
 */

import { DatabaseReference, get, ref, orderByKey, limitToLast, query, DataSnapshot } from 'firebase/database';
import type { Database } from 'firebase/database';

export interface ChatMessage {
  text: string;
  sender: 'user' | 'bot';
  timestamp?: any;
  suggestedExercise?: any;
}

/**
 * Fetches the user's conversation history from Firebase Realtime Database
 * @param database - Firebase Realtime Database instance
 * @param userId - User ID
 * @param limit - Maximum number of messages to retrieve (default: 50)
 * @returns Array of chat messages
 */
export async function getChatHistory(
  database: Database | null,
  userId: string | null,
  limit: number = 50
): Promise<ChatMessage[]> {
  if (!database || !userId) {
    console.warn('getChatHistory: Missing database or userId');
    return [];
  }

  try {
    const conversationsRef = ref(database, `users/${userId}/conversations`);
    const conversationsQuery = query(conversationsRef, orderByKey(), limitToLast(limit));
    const snapshot: DataSnapshot = await get(conversationsQuery);

    if (!snapshot.exists()) {
      console.log('getChatHistory: No conversations found for user');
      return [];
    }

    const messages: ChatMessage[] = [];
    snapshot.forEach((childSnapshot) => {
      const message = childSnapshot.val();
      if (message && message.text && message.sender) {
        messages.push({
          text: message.text,
          sender: message.sender,
          timestamp: message.timestamp,
          suggestedExercise: message.suggestedExercise,
        });
      }
    });

    // Sort by timestamp if available, otherwise by key order
    messages.sort((a, b) => {
      if (a.timestamp && b.timestamp) {
        return a.timestamp - b.timestamp;
      }
      return 0;
    });

    console.log(`getChatHistory: Retrieved ${messages.length} messages`);
    return messages;
  } catch (error) {
    console.error('Error fetching chat history:', error);
    // Return empty array instead of throwing to prevent breaking the flow
    return [];
  }
}

/**
 * Formats chat history for AI processing (removes timestamps and keeps only relevant fields)
 */
export function formatChatHistoryForAI(messages: ChatMessage[]): Array<{ text: string; sender: 'user' | 'bot' }> {
  return messages.map(msg => ({
    text: msg.text,
    sender: msg.sender,
  }));
}

