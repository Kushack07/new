/**
 * Server-only AI functionality wrapper
 * This file should only be imported in server components and API routes
 */

import 'server-only';

// Re-export AI functionality for server-side use only
export { ai } from '@/ai/genkit';

// Server-side AI helper functions
export const getAIInstance = () => {
  // This will only work on the server side
  if (typeof window !== 'undefined') {
    throw new Error('AI functionality is only available on the server side');
  }
  
  const { ai } = require('@/ai/genkit');
  return ai;
};

// Type definitions for AI responses
export interface AIResponse {
  success: boolean;
  data?: any;
  error?: string;
}

// Wrapper function for safe AI calls
export const callAI = async (prompt: string): Promise<AIResponse> => {
  try {
    if (typeof window !== 'undefined') {
      return {
        success: false,
        error: 'AI functionality is only available on the server side'
      };
    }
    
    const ai = getAIInstance();
    const result = await ai.generate(prompt);
    
    return {
      success: true,
      data: result
    };
  } catch (error) {
    console.error('AI call failed:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
};
