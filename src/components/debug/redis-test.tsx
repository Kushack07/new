'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

export function RedisTest() {
  const [testKey, setTestKey] = useState('test:key');
  const [testValue, setTestValue] = useState('Hello Redis!');
  const [result, setResult] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const testRedisOperations = async () => {
    setIsLoading(true);
    setResult('Testing Redis operations...\n');

    try {
      // Test Redis health
      const healthRes = await fetch('/api/redis/health');
      const health = await healthRes.json();
      setResult(prev => prev + `✅ Redis Health: ${JSON.stringify(health)}\n`);

      // Test SET operation
      const setRes = await fetch('/api/redis/set', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: testKey, value: testValue, ttl: 300 }),
      });
      const setData = await setRes.json();
      setResult(prev => prev + `✅ SET: ${JSON.stringify(setData)}\n`);

      // Test GET operation
      const getRes = await fetch(`/api/redis/get?key=${testKey}`);
      const getData = await getRes.json();
      setResult(prev => prev + `✅ GET: ${JSON.stringify(getData)}\n`);

      // Test rate limiting
      const rateLimitRes = await fetch('/api/redis/rate-limit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: 'test-user', type: 'chat' }),
      });
      const rateLimitData = await rateLimitRes.json();
      setResult(prev => prev + `✅ Rate Limit: ${JSON.stringify(rateLimitData)}\n`);

    } catch (error) {
      setResult(prev => prev + `❌ Error: ${error instanceof Error ? error.message : 'Unknown error'}\n`);
    } finally {
      setIsLoading(false);
    }
  };

  if (process.env.NODE_ENV !== 'development') {
    return null;
  }

  return (
    <Card className="fixed top-4 left-4 w-96 z-50 bg-purple-50 border-purple-200 max-h-96 overflow-y-auto">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm text-purple-800">Redis Test</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="space-y-2">
          <Input
            value={testKey}
            onChange={(e) => setTestKey(e.target.value)}
            placeholder="Test key"
            className="text-sm"
          />
          <Input
            value={testValue}
            onChange={(e) => setTestValue(e.target.value)}
            placeholder="Test value"
            className="text-sm"
          />
        </div>
        
        <Button 
          onClick={testRedisOperations} 
          disabled={isLoading}
          size="sm"
          className="w-full"
        >
          {isLoading ? 'Testing...' : 'Test Redis Operations'}
        </Button>
        
        {result && (
          <pre className="text-xs bg-white p-2 rounded border whitespace-pre-wrap max-h-48 overflow-y-auto">
            {result}
          </pre>
        )}
      </CardContent>
    </Card>
  );
}
