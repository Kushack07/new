'use client';

import { useState } from 'react';
import { useDatabase, useUser } from '@/firebase';
import { ref, set, get } from 'firebase/database';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export function FirebaseTest() {
  const { user } = useUser();
  const database = useDatabase();
  const [testResult, setTestResult] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);

  const testFirebaseConnection = async () => {
    if (!user || !database) {
      setTestResult('User or database not available');
      return;
    }

    setIsLoading(true);
    setTestResult('Testing...');

    try {
      // Test 1: Read user preferences
      console.log('Test 1: Reading user preferences...');
      const prefsRef = ref(database, `users/${user.uid}/preferences/main`);
      const snapshot = await get(prefsRef);
      setTestResult(prev => prev + '\n✅ Read preferences: Success');

      // Test 2: Write to user preferences
      console.log('Test 2: Writing to user preferences...');
      const testData = {
        testWrite: true,
        timestamp: Date.now(),
        userId: user.uid
      };
      await set(prefsRef, testData);
      setTestResult(prev => prev + '\n✅ Write preferences: Success');

      // Test 3: Write to journal entries
      console.log('Test 3: Writing to journal entries...');
      const testEntryRef = ref(database, `journal_entries/test-entry-${Date.now()}`);
      await set(testEntryRef, {
        userId: user.uid,
        timestamp: Date.now(),
        overallMood: 'Good',
        emotions: [],
        activities: [],
        reflectionText: 'Test entry',
      });
      setTestResult(prev => prev + '\n✅ Write journal entry: Success');

    } catch (error) {
      console.error('Firebase test error:', error);
      setTestResult(prev => prev + `\n❌ Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsLoading(false);
    }
  };

  if (process.env.NODE_ENV !== 'development') {
    return null;
  }

  return (
    <Card className="fixed bottom-20 right-4 w-96 z-50 bg-blue-50 border-blue-200">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm text-blue-800">Firebase Connection Test</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        <Button 
          onClick={testFirebaseConnection} 
          disabled={!user || !database || isLoading}
          size="sm"
          className="w-full"
        >
          {isLoading ? 'Testing...' : 'Test Firebase Connection'}
        </Button>
        {testResult && (
          <pre className="text-xs bg-white p-2 rounded border whitespace-pre-wrap">
            {testResult}
          </pre>
        )}
      </CardContent>
    </Card>
  );
}
