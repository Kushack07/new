'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useUser } from '@/firebase';

export function CalendarTest() {
  const { user } = useUser();
  const [result, setResult] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [accessToken, setAccessToken] = useState('');

  const testCalendarAuth = async () => {
    setIsLoading(true);
    setResult('Getting calendar authorization URL...\n');

    try {
      const response = await fetch('/api/calendar/auth');
      const data = await response.json();

      if (data.authUrl) {
        setResult(prev => prev + `✅ Auth URL generated\n`);
        setResult(prev => prev + `🔗 Click to authorize: ${data.authUrl}\n`);
        
        // Open auth URL in new window
        window.open(data.authUrl, '_blank', 'width=500,height=600');
      } else {
        setResult(prev => prev + `❌ Failed to get auth URL: ${data.error}\n`);
      }
    } catch (error) {
      setResult(prev => prev + `❌ Error: ${error}\n`);
    } finally {
      setIsLoading(false);
    }
  };

  const testCreatePlanEvents = async () => {
    if (!accessToken) {
      setResult(prev => prev + `❌ Please set access token first\n`);
      return;
    }

    setIsLoading(true);
    setResult(prev => prev + `📅 Creating calendar events...\n`);

    try {
      // Sample daily plan for testing
      const samplePlan = [
        {
          day: 1,
          summary: "🌅 Morning Mindfulness",
          description: "Start your day with 5 minutes of mindful breathing",
          startTime: "07:00",
          endTime: "07:05"
        },
        {
          day: 1,
          summary: "🚶‍♀️ Mindful Walk",
          description: "Take a 15-minute mindful walk in nature",
          startTime: "12:00",
          endTime: "12:15"
        },
        {
          day: 2,
          summary: "🧘‍♀️ Evening Meditation",
          description: "Wind down with guided meditation",
          startTime: "19:00",
          endTime: "19:10"
        }
      ];

      const response = await fetch('/api/calendar/create-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accessToken,
          dailyPlan: samplePlan,
          startDate: new Date().toISOString(),
        }),
      });

      const data = await response.json();

      if (data.success) {
        setResult(prev => prev + `✅ Success! Created ${data.eventsCreated} events\n`);
        setResult(prev => prev + `📅 View in Google Calendar: ${data.calendarUrl}\n`);
      } else {
        setResult(prev => prev + `❌ Failed: ${data.error}\n`);
        if (data.errors.length > 0) {
          setResult(prev => prev + `Errors: ${data.errors.join(', ')}\n`);
        }
      }
    } catch (error) {
      setResult(prev => prev + `❌ Error: ${error}\n`);
    } finally {
      setIsLoading(false);
    }
  };

  const clearResults = () => {
    setResult('');
  };

  if (process.env.NODE_ENV !== 'development') {
    return null;
  }

  return (
    <Card className="fixed top-4 right-4 w-96 z-50 bg-blue-50 border-blue-200 max-h-96 overflow-y-auto">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm text-blue-800">Google Calendar Test</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="space-y-2">
          <input
            type="text"
            value={accessToken}
            onChange={(e) => setAccessToken(e.target.value)}
            placeholder="Paste access token here"
            className="w-full text-xs p-2 border rounded"
          />
          <div className="text-xs text-gray-600">
            Get access token by clicking "Get Auth URL" and completing OAuth flow
          </div>
        </div>
        
        <div className="flex gap-2">
          <Button 
            onClick={testCalendarAuth} 
            disabled={isLoading}
            size="sm"
            variant="outline"
            className="flex-1"
          >
            Get Auth URL
          </Button>
          
          <Button 
            onClick={testCreatePlanEvents} 
            disabled={!accessToken || isLoading}
            size="sm"
            className="flex-1"
          >
            Create Events
          </Button>
        </div>

        <div className="flex gap-2">
          <Button 
            onClick={clearResults} 
            size="sm"
            variant="ghost"
            className="flex-1"
          >
            Clear
          </Button>
        </div>

        {!user && (
          <div className="text-xs text-red-600 bg-red-50 p-2 rounded">
            ⚠️ Please log in to test calendar integration
          </div>
        )}
        
        {result && (
          <pre className="text-xs bg-white p-2 rounded border whitespace-pre-wrap max-h-48 overflow-y-auto">
            {result}
          </pre>
        )}
      </CardContent>
    </Card>
  );
}
