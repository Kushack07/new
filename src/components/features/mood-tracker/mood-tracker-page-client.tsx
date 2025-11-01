'use client';

import { useState, useEffect } from 'react';
import { useDatabase, useUser, useAuth } from '@/firebase';
import { ref, get } from 'firebase/database';
import { withAuth, createUserPath } from '@/lib/firebase-auth-utils';
import { MoodTrackerIntro } from './mood-tracker-intro';
import { QuickMoodCheckIn } from './quick-mood-check-in';
import { MoodCalendar } from './mood-calendar';
import { MoodScoreGate } from './mood-score-gate';
import { HabitReminderModal } from './habit-reminder-modal';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Bell } from 'lucide-react';
import { AuthDebug } from '@/components/debug/auth-debug';
import { FirebaseTest } from '@/components/debug/firebase-test';
import { FirebaseConnectionTest } from '@/components/debug/firebase-connection-test';
import { MongoDBTest } from '@/components/debug/mongodb-test';
import { VertexAITest } from '@/components/debug/vertex-ai-test';
import { RedisTest } from '@/components/debug/redis-test';
import { StorageTest } from '@/components/debug/storage-test';
import { CalendarTest } from '@/components/debug/calendar-test';
import type { UserPreferences } from '@/lib/definitions';

export function MoodTrackerPageClient() {
  const { user, isUserLoading } = useUser();
  const database = useDatabase();
  const auth = useAuth();
  const [showIntro, setShowIntro] = useState<boolean | null>(null);
  const [showQuickCheckIn, setShowQuickCheckIn] = useState(false);
  const [showReminderModal, setShowReminderModal] = useState(false);
  const [checkInCount, setCheckInCount] = useState(0);

  useEffect(() => {
    if (isUserLoading) return;

    const loadPreferences = async () => {
      try {
        await withAuth(auth, async (authenticatedUser) => {
          const preferencesRef = ref(database, createUserPath(authenticatedUser, 'preferences/main'));
          const snapshot = await get(preferencesRef);
          
          if (snapshot.exists()) {
            const preferences = snapshot.val() as UserPreferences;
            setShowIntro(!preferences.hasSeenMoodTrackerIntro);
            setCheckInCount(preferences.checkInCount ?? 0);
          } else {
            setShowIntro(true);
            setCheckInCount(0);
          }
        });
      } catch (error) {
        console.error('Failed to load mood tracker preferences:', error);
        setShowIntro(false);
        setCheckInCount(0);
      }
    };

    loadPreferences();
  }, [auth, isUserLoading]);

  if (showIntro === null) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  if (showIntro) {
    return <MoodTrackerIntro onContinue={() => setShowIntro(false)} />;
  }

  if (showQuickCheckIn) {
    return (
      <QuickMoodCheckIn
        onComplete={() => setShowQuickCheckIn(false)}
        onSkip={() => setShowQuickCheckIn(false)}
      />
    );
  }

  return (
    <main className="flex-1 p-3 sm:p-4 md:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto space-y-4 sm:space-y-6 lg:space-y-8">
        <div className="text-center sm:text-left">
          <h1 className="text-2xl sm:text-3xl font-bold mb-2">Mood Tracker</h1>
          <p className="text-sm sm:text-base text-muted-foreground">Track your daily mood and emotions</p>
        </div>

        <Card>
          <CardHeader className="pb-3 sm:pb-6">
            <CardTitle className="text-lg sm:text-xl">Quick Check-In</CardTitle>
            <CardDescription className="text-sm sm:text-base">How are you feeling today?</CardDescription>
          </CardHeader>
          <CardContent>
            <button
              onClick={() => setShowQuickCheckIn(true)}
              className="w-full py-8 sm:py-12 text-center border-2 border-dashed rounded-lg hover:bg-accent transition-colors"
            >
              <div className="text-4xl sm:text-6xl mb-2 sm:mb-4">😊</div>
              <p className="text-base sm:text-lg font-medium">Tap to check in</p>
            </button>
          </CardContent>
        </Card>

        <MoodCalendar />

        <MoodScoreGate checkInCount={checkInCount} targetCheckIns={7} />

        <Card>
          <CardHeader>
            <CardTitle className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <span className="text-lg sm:text-xl">Habit Reminders</span>
              <Button
                onClick={() => setShowReminderModal(true)}
                variant="outline"
                size="sm"
                className="gap-2 w-full sm:w-auto"
              >
                <Bell className="w-4 h-4" />
                <span className="sm:inline">Set Reminders</span>
              </Button>
            </CardTitle>
            <CardDescription className="text-sm sm:text-base">
              Set daily reminders to build a consistent mood tracking habit
            </CardDescription>
          </CardHeader>
        </Card>
      </div>

      <HabitReminderModal
        open={showReminderModal}
        onOpenChange={setShowReminderModal}
      />
      
      <AuthDebug />
      <FirebaseTest />
      <FirebaseConnectionTest />
      <MongoDBTest />
      <VertexAITest />
      <RedisTest />
      <StorageTest />
      <CalendarTest />
    </main>
  );
}

