'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';

export function VertexAITest() {
  const [prompt, setPrompt] = useState('Hello, how are you today?');
  const [response, setResponse] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const testVertexAI = async () => {
    setIsLoading(true);
    setError('');
    setResponse('');

    try {
      const res = await fetch('/api/test-vertex-ai', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ prompt }),
      });

      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }

      const data = await res.json();
      setResponse(data.response || 'No response received');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  if (process.env.NODE_ENV !== 'development') {
    return null;
  }

  return (
    <Card className="fixed top-4 right-4 w-96 z-50 bg-green-50 border-green-200">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm text-green-800">Vertex AI Test</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <Textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Enter a test prompt..."
          className="text-sm"
          rows={3}
        />
        <Button 
          onClick={testVertexAI} 
          disabled={isLoading || !prompt.trim()}
          size="sm"
          className="w-full"
        >
          {isLoading ? 'Testing...' : 'Test Vertex AI'}
        </Button>
        {error && (
          <div className="text-xs text-red-600 bg-red-50 p-2 rounded border">
            <strong>Error:</strong> {error}
          </div>
        )}
        {response && (
          <div className="text-xs bg-white p-2 rounded border max-h-32 overflow-y-auto">
            <strong>Response:</strong> {response}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
