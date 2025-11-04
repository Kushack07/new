'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export function MongoDBTest() {
  const [testResult, setTestResult] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);

  const testMongoConnection = async () => {
    setIsLoading(true);
    setTestResult('🔌 Testing MongoDB/Firestore Enterprise connection...\n');

    try {
      const response = await fetch('/api/mongodb/health', {
        method: 'GET',
      });

      const data = await response.json();

      if (data.connected) {
        setTestResult(prev => prev + `✅ MongoDB Connected\n`);
        setTestResult(prev => prev + `📊 Database: ${data.database}\n`);
        setTestResult(prev => prev + `📁 Collections: ${data.collections?.length || 0}\n`);
        
        if (data.collections && data.collections.length > 0) {
          setTestResult(prev => prev + `📋 Available Collections:\n`);
          data.collections.forEach((col: string) => {
            setTestResult(prev => prev + `  - ${col}\n`);
          });
        }
      } else {
        setTestResult(prev => prev + `❌ Connection Failed: ${data.error}\n`);
      }
    } catch (error) {
      setTestResult(prev => prev + `❌ Test Error: ${error}\n`);
    } finally {
      setIsLoading(false);
    }
  };

  const testUserOperations = async () => {
    setIsLoading(true);
    setTestResult('👤 Testing user operations...\n');

    try {
      // Test saving user preferences
      const saveResponse = await fetch('/api/mongodb/test-user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'save_preferences',
          userId: 'test-user-123',
          data: {
            goals: ['test mongodb integration'],
            currentFeeling: ['excited'],
            testMode: true,
          },
        }),
      });

      const saveData = await saveResponse.json();
      
      if (saveData.success) {
        setTestResult(prev => prev + `✅ User preferences saved\n`);
        
        // Test reading user preferences
        const readResponse = await fetch('/api/mongodb/test-user', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'get_preferences',
            userId: 'test-user-123',
          }),
        });

        const readData = await readResponse.json();
        
        if (readData.success && readData.data) {
          setTestResult(prev => prev + `✅ User preferences retrieved\n`);
          setTestResult(prev => prev + `📄 Data: ${JSON.stringify(readData.data, null, 2)}\n`);
        } else {
          setTestResult(prev => prev + `❌ Failed to retrieve preferences\n`);
        }
      } else {
        setTestResult(prev => prev + `❌ Failed to save preferences: ${saveData.error}\n`);
      }
    } catch (error) {
      setTestResult(prev => prev + `❌ User operations error: ${error}\n`);
    } finally {
      setIsLoading(false);
    }
  };

  const testMoodOperations = async () => {
    setIsLoading(true);
    setTestResult('😊 Testing mood operations...\n');

    try {
      // Test saving mood entry
      const response = await fetch('/api/mongodb/test-user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'save_mood',
          userId: 'test-user-123',
          data: {
            mood: 'happy',
            score: 8,
            note: 'Testing MongoDB integration!',
            activities: ['coding', 'learning'],
          },
        }),
      });

      const data = await response.json();
      
      if (data.success) {
        setTestResult(prev => prev + `✅ Mood entry saved\n`);
        setTestResult(prev => prev + `🆔 Entry ID: ${data.insertedId}\n`);
      } else {
        setTestResult(prev => prev + `❌ Failed to save mood: ${data.error}\n`);
      }
    } catch (error) {
      setTestResult(prev => prev + `❌ Mood operations error: ${error}\n`);
    } finally {
      setIsLoading(false);
    }
  };

  const clearResults = () => {
    setTestResult('');
  };

  if (process.env.NODE_ENV !== 'development') {
    return null;
  }

  return (
    <Card className="fixed top-4 left-4 w-96 z-50 bg-purple-50 border-purple-200 max-h-96 overflow-y-auto">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm text-purple-800">MongoDB/Firestore Test</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid grid-cols-2 gap-2">
          <Button 
            onClick={testMongoConnection} 
            disabled={isLoading}
            size="sm"
            variant="outline"
          >
            Health Check
          </Button>
          
          <Button 
            onClick={testUserOperations} 
            disabled={isLoading}
            size="sm"
            variant="outline"
          >
            Test Users
          </Button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <Button 
            onClick={testMoodOperations} 
            disabled={isLoading}
            size="sm"
            variant="outline"
          >
            Test Moods
          </Button>
          
          <Button 
            onClick={clearResults} 
            size="sm"
            variant="ghost"
          >
            Clear
          </Button>
        </div>
        
        {testResult && (
          <pre className="text-xs bg-white p-2 rounded border whitespace-pre-wrap max-h-48 overflow-y-auto">
            {testResult}
          </pre>
        )}
      </CardContent>
    </Card>
  );
}
