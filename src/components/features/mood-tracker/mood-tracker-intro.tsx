'use client';

import { useDatabase, useUser } from '@/firebase';
import { ref, get, set } from 'firebase/database';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Smile, BookOpen, BarChart3 } from 'lucide-react';
import type { UserPreferences } from '@/lib/definitions';

interface MoodTrackerIntroProps {
  onContinue: () => void;
}

export function MoodTrackerIntro({ onContinue }: MoodTrackerIntroProps) {
  const { user } = useUser();
  const database = useDatabase();

  const handleContinue = async () => {
    if (user && database) {
      const preferencesRef = ref(database, `users/${user.uid}/preferences/main`);
      try {
        const snapshot = await get(preferencesRef);
        const preferences = snapshot.exists() ? (snapshot.val() as UserPreferences) : {};
        await set(preferencesRef, {
          ...preferences,
          hasSeenMoodTrackerIntro: true,
        });
      } catch (error) {
        console.error('Failed to update preferences:', error);
      }
    }
    onContinue();
  };

  const benefits = [
    {
      icon: <Smile className="w-8 h-8 text-primary" />,
      title: 'Happiness tracker',
      description: 'Quickly capture your daily highs and lows.',
    },
    {
      icon: <BookOpen className="w-8 h-8 text-primary" />,
      title: 'Mood journaling',
      description: 'Reflect on your day in your personal diary.',
    },
    {
      icon: <BarChart3 className="w-8 h-8 text-primary" />,
      title: 'Mood stats',
      description: 'Learn to understand and improve your mood patterns.',
    },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-background p-3 sm:p-4 md:p-6 lg:p-8">
      <div className="max-w-2xl mx-auto flex flex-col justify-center min-h-screen space-y-6 sm:space-y-8">
        <div className="text-center space-y-3 sm:space-y-4">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold">Meet the Mood tracker</h1>
          <p className="text-base sm:text-lg text-muted-foreground px-2">
            A simple way to track your daily mood and understand your emotional patterns
          </p>
        </div>

        <div className="space-y-3 sm:space-y-4">
          {benefits.map((benefit, index) => (
            <Card key={index} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4 sm:p-6">
                <div className="flex items-start gap-3 sm:gap-4">
                  <div className="flex-shrink-0">{benefit.icon}</div>
                  <div>
                    <h3 className="text-lg sm:text-xl font-semibold mb-1 sm:mb-2">{benefit.title}</h3>
                    <p className="text-sm sm:text-base text-muted-foreground">{benefit.description}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="flex gap-4 px-2">
          <Button onClick={handleContinue} className="flex-1 h-12 sm:h-11" size="lg">
            Get Started
          </Button>
        </div>
      </div>
    </div>
  );
}

