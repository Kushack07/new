'use client';

import { useFirestore, useUser, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { Loader2 } from 'lucide-react';
import { AppHeader } from '@/components/layout/app-header';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { UserPreferences, DailyPlanEvent } from '@/lib/definitions';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Button } from '@/components/ui/button';

export default function MyPlanPage() {
  const router = useRouter();
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();

  const preferencesRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, 'users', user.uid, 'preferences', 'main');
  }, [firestore, user]);

  const { data: preferences, isLoading: isPreferencesLoading } = useDoc<UserPreferences>(preferencesRef);
  
  useEffect(() => {
      // If still loading, do nothing.
      if (isUserLoading || isPreferencesLoading) {
          return;
      }
      // If loading is finished and there's no plan, redirect to home.
      // The home page will then redirect to /welcome if needed.
      if (!preferences?.dailyPlan) {
          router.replace('/');
      }
  }, [isUserLoading, isPreferencesLoading, preferences, router]);


  if (isUserLoading || isPreferencesLoading) {
    return (
      <div className="flex flex-col min-h-screen bg-background">
        <AppHeader />
        <main className="flex-1 flex items-center justify-center">
            <Loader2 className="w-10 h-10 animate-spin" />
        </main>
      </div>
    );
  }

  if (!preferences?.dailyPlan) {
    return (
       <div className="flex flex-col min-h-screen bg-background">
        <AppHeader />
        <main className="flex-1 flex flex-col items-center justify-center text-center p-8">
            <h1 className="text-2xl font-bold mb-4">No Plan Found</h1>
            <p className="text-muted-foreground mb-6">Complete the onboarding questionnaire to generate your personalized wellness plan.</p>
            <Button onClick={() => router.push('/welcome')}>Start Onboarding</Button>
        </main>
      </div>
    )
  }

  const planByDay = preferences.dailyPlan.reduce((acc, event) => {
    (acc[event.day] = acc[event.day] || []).push(event);
    return acc;
  }, {} as Record<number, DailyPlanEvent[]>);

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <AppHeader />
      <main className="flex-1 p-4 md:p-6 lg:p-8">
        <div className="max-w-4xl mx-auto">
            <Card className="mb-8">
                <CardHeader>
                    <CardTitle>Your Personalized 7-Day Starter Plan</CardTitle>
                    <CardDescription>
                        Here is a weekly wellness plan crafted by your AI companion based on your goals.
                    </CardDescription>
                </CardHeader>
            </Card>

          <div className="space-y-8">
            {Object.entries(planByDay).map(([day, events]) => (
              <div key={day}>
                <h2 className="text-2xl font-bold mb-4 ml-2">Day {day}</h2>
                <div className="space-y-4">
                  {events.map((event, index) => (
                    <Card key={index}>
                      <CardContent className="p-4 flex items-start gap-4">
                        <div className="flex flex-col items-center justify-center text-center w-20 pt-1">
                          <p className="text-sm font-semibold text-primary">{event.startTime}</p>
                          <div className="h-4 border-l-2 border-dotted border-border my-1"></div>
                          <p className="text-xs text-muted-foreground">{event.endTime}</p>
                        </div>
                         <div className="flex-1">
                            <h3 className="font-semibold">{event.summary}</h3>
                            <p className="text-muted-foreground text-sm">{event.description}</p>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
