'use client';

import { useEffect, useState } from 'react';
import { useDatabase, useUser } from '@/firebase';
import { ref, query, orderByChild, get } from 'firebase/database';
import { redisCache } from '@/lib/redis-cache';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import type { JournalEntryData } from '@/lib/definitions';

interface DayMood {
  date: string; // YYYY-MM-DD
  mood: string | null;
  emoji: string | null;
}

export function MoodCalendar() {
  const { user } = useUser();
  const database = useDatabase();
  const [moodDays, setMoodDays] = useState<DayMood[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user || !database) {
      setIsLoading(false);
      return;
    }

    // Get last 7 days
    const today = new Date();
    const days: DayMood[] = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateString = date.toISOString().split('T')[0];
      days.push({
        date: dateString,
        mood: null,
        emoji: null,
      });
    }

    // Fetch journal entries
    const entriesRef = ref(database, 'journal_entries');
    get(query(entriesRef, orderByChild('userId'))).then((snapshot) => {
      if (snapshot.exists()) {
        const entries = snapshot.val();
        // Convert object to array and filter by user
        const allEntries = Object.entries(entries).map(([key, value]) => ({
          id: key,
          ...(value as JournalEntryData),
        }));
        
        const userEntries = allEntries.filter((entry) => entry.userId === user.uid);

        // Filter entries for last 7 days
        const dayEntries = userEntries
          .filter((entry) => {
            if (!entry.timestamp) return false;
            const entryDate = new Date(entry.timestamp);
            const entryDateString = entryDate.toISOString().split('T')[0];
            return days.some((day) => day.date === entryDateString);
          })
          .sort((a, b) => {
            const dateA = a.timestamp ? new Date(a.timestamp).getTime() : 0;
            const dateB = b.timestamp ? new Date(b.timestamp).getTime() : 0;
            return dateA - dateB;
          });

        // Map entries to days
        days.forEach((day) => {
          const entry = dayEntries.find((e) => {
            if (!e.timestamp) return false;
            const entryDate = new Date(e.timestamp);
            const entryDateString = entryDate.toISOString().split('T')[0];
            return entryDateString === day.date;
          });

          if (entry && entry.overallMood) {
            day.mood = entry.overallMood;
            day.emoji = getMoodEmoji(entry.overallMood);
          }
        });
      }

      setMoodDays(days);
      setIsLoading(false);
    }).catch(() => {
      setIsLoading(false);
    });
  }, [user, database]);

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg sm:text-xl">Last 7 check-ins</CardTitle>
          <CardDescription className="text-sm sm:text-base">Loading...</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-7 gap-1 sm:gap-2">
            {Array.from({ length: 7 }).map((_, index) => (
              <div
                key={index}
                className="flex flex-col items-center gap-1 sm:gap-2 p-2 sm:p-3 rounded-lg border min-h-[80px] sm:min-h-[100px] animate-pulse bg-muted/50"
              />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg sm:text-xl">Last 7 check-ins</CardTitle>
        <CardDescription className="text-sm sm:text-base">Track your mood over the past week</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-7 gap-1 sm:gap-2">
          {moodDays.map((day, index) => {
            const date = new Date(day.date);
            const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
            const dayNumber = date.getDate();

            return (
              <div
                key={day.date}
                className="flex flex-col items-center gap-1 sm:gap-2 p-2 sm:p-3 rounded-lg border min-h-[80px] sm:min-h-[100px]"
              >
                <div className="text-xs text-muted-foreground font-medium">{dayName}</div>
                <div className="text-sm sm:text-base font-medium">{dayNumber}</div>
                <div className="text-xl sm:text-2xl flex-1 flex items-center">
                  {day.emoji || <span className="text-muted-foreground text-lg sm:text-xl">—</span>}
                </div>
              </div>
            );
          })}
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

