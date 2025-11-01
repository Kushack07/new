'use client';

import { useEffect, useState } from 'react';
import { useDatabase, useUser } from '@/firebase';
import { ref, query, orderByChild, get } from 'firebase/database';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Smile } from 'lucide-react';
import Link from 'next/link';
import type { JournalEntryData } from '@/lib/definitions';

export function MoodTrackerCard() {
  const { user } = useUser();
  const database = useDatabase();
  const [currentMood, setCurrentMood] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user || !database) {
      setIsLoading(false);
      return;
    }

    const entriesRef = ref(database, 'journal_entries');
    
    get(query(entriesRef, orderByChild('userId'))).then((snapshot) => {
      if (snapshot.exists()) {
        const entries = snapshot.val();
        // Convert to array and filter by user, then get latest
        const allEntries = Object.entries(entries)
          .map(([key, value]) => ({
            id: key,
            ...(value as JournalEntryData),
          }))
          .filter((entry) => entry.userId === user.uid)
          .sort((a, b) => {
            const dateA = a.timestamp ? new Date(a.timestamp).getTime() : 0;
            const dateB = b.timestamp ? new Date(b.timestamp).getTime() : 0;
            return dateB - dateA; // Most recent first
          });

        // Check if entry is from today
        if (allEntries.length > 0) {
          const latestEntry = allEntries[0];
          if (latestEntry && latestEntry.timestamp) {
            const entryDate = new Date(latestEntry.timestamp);
            const today = new Date();
            const isToday = 
              entryDate.getDate() === today.getDate() &&
              entryDate.getMonth() === today.getMonth() &&
              entryDate.getFullYear() === today.getFullYear();

            if (isToday) {
              setCurrentMood(latestEntry.overallMood);
            }
          }
        }
      }
      setIsLoading(false);
    }).catch(() => {
      setIsLoading(false);
    });
  }, [user, database]);

  const moodEmoji = currentMood ? getMoodEmoji(currentMood) : '😊';
  const moodText = currentMood ? `You're feeling ${currentMood.toLowerCase()}` : "How are you feeling today?";

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Smile className="w-5 h-5 text-primary" />
          Mood Tracker
        </CardTitle>
        <CardDescription>Track your daily mood and emotions</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="text-center py-4">
          {!isLoading && (
            <>
              <div className="text-5xl mb-3">{moodEmoji}</div>
              <p className="text-lg font-medium mb-4">{moodText}</p>
            </>
          )}
          <Button asChild className="w-full">
            <Link href="/mood-tracker">
              {currentMood ? 'Update Mood' : 'Check In'}
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function getMoodEmoji(mood: string): string {
  const moodMap: Record<string, string> = {
    'Awesome': '😄',
    'Good': '😊',
    'Meh': '😐',
    'Bad': '😕',
    'Awful': '😩',
  };
  return moodMap[mood] || '😊';
}

