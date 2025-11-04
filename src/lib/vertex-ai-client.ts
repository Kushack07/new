/**
 * Vertex AI REST API Client
 * Uses the Vertex AI API key for direct REST API calls
 */

interface VertexAIRequest {
  contents: Array<{
    role: 'user' | 'model';
    parts: Array<{
      text: string;
    }>;
  }>;
  generationConfig?: {
    temperature?: number;
    topP?: number;
    topK?: number;
    maxOutputTokens?: number;
  };
}

interface VertexAIResponse {
  candidates: Array<{
    content: {
      parts: Array<{
        text: string;
      }>;
      role: string;
    };
    finishReason: string;
  }>;
}

export class VertexAIClient {
  private apiKey: string;
  private baseUrl = 'https://aiplatform.googleapis.com/v1/publishers/google/models';

  constructor(apiKey?: string) {
    this.apiKey = apiKey || process.env.VERTEX_AI_API_KEY || '';
  }

  async generateContent(
    prompt: string,
    model: string = 'gemini-2.0-flash-exp',
    options?: {
      temperature?: number;
      maxTokens?: number;
      systemPrompt?: string;
    }
  ): Promise<string> {
    if (!this.apiKey) {
      throw new Error('Vertex AI API key is required');
    }
    const contents: VertexAIRequest['contents'] = [];

    // Add system prompt if provided
    if (options?.systemPrompt) {
      contents.push({
        role: 'user',
        parts: [{ text: options.systemPrompt }]
      });
      contents.push({
        role: 'model',
        parts: [{ text: 'I understand. I will follow these instructions.' }]
      });
    }

    // Add user prompt
    contents.push({
      role: 'user',
      parts: [{ text: prompt }]
    });

    const requestBody: VertexAIRequest = {
      contents,
      generationConfig: {
        temperature: options?.temperature || 0.7,
        maxOutputTokens: options?.maxTokens || 1000,
      }
    };

    try {
      const response = await fetch(
        `${this.baseUrl}/${model}:generateContent?key=${this.apiKey}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(requestBody),
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Vertex AI API error: ${response.status} - ${errorText}`);
      }

      const data: VertexAIResponse = await response.json();
      
      if (!data.candidates || data.candidates.length === 0) {
        throw new Error('No response generated from Vertex AI');
      }

      return data.candidates[0].content.parts[0].text;
    } catch (error) {
      console.error('Vertex AI API call failed:', error);
      throw error;
    }
  }

  async streamGenerateContent(
    prompt: string,
    model: string = 'gemini-2.0-flash-exp',
    onChunk?: (chunk: string) => void,
    options?: {
      temperature?: number;
      maxTokens?: number;
      systemPrompt?: string;
    }
  ): Promise<string> {
    const contents: VertexAIRequest['contents'] = [];

    // Add system prompt if provided
    if (options?.systemPrompt) {
      contents.push({
        role: 'user',
        parts: [{ text: options.systemPrompt }]
      });
      contents.push({
        role: 'model',
        parts: [{ text: 'I understand. I will follow these instructions.' }]
      });
    }

    // Add user prompt
    contents.push({
      role: 'user',
      parts: [{ text: prompt }]
    });

    const requestBody: VertexAIRequest = {
      contents,
      generationConfig: {
        temperature: options?.temperature || 0.7,
        maxOutputTokens: options?.maxTokens || 1000,
      }
    };

    try {
      const response = await fetch(
        `${this.baseUrl}/${model}:streamGenerateContent?key=${this.apiKey}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(requestBody),
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Vertex AI API error: ${response.status} - ${errorText}`);
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error('No response body available');
      }

      let fullResponse = '';
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n').filter(line => line.trim());

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const jsonData = JSON.parse(line.slice(6));
              if (jsonData.candidates?.[0]?.content?.parts?.[0]?.text) {
                const text = jsonData.candidates[0].content.parts[0].text;
                fullResponse += text;
                onChunk?.(text);
              }
            } catch (e) {
              // Skip invalid JSON lines
            }
          }
        }
      }

      return fullResponse;
    } catch (error) {
      console.error('Vertex AI streaming API call failed:', error);
      throw error;
    }
  }
}

// Export a default instance
export const vertexAI = new VertexAIClient();
