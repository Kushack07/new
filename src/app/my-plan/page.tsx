'use client';

import { useDatabase, useUser } from '@/firebase';
import { ref, get } from 'firebase/database';
import { Loader2 } from 'lucide-react';
import { AppHeader } from '@/components/layout/app-header';
import type { UserPreferences, DailyPlanEvent } from '@/lib/definitions';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { PlanDisplay } from '@/components/features/my-plan/plan-display';

export default function MyPlanPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const database = useDatabase();
  const { user, isUserLoading } = useUser();

  const [plan, setPlan] = useState<DailyPlanEvent[] | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Attempt to get plan from URL first. This is the "instant" path.
  const urlPlanParam = searchParams.get('plan');
  useEffect(() => {
    if (urlPlanParam) {
      try {
        const decodedPlan = JSON.parse(decodeURIComponent(urlPlanParam));
        if (Array.isArray(decodedPlan)) {
          setPlan(decodedPlan);
          setIsLoading(false);
          // We have the plan, no need to do anything else.
          return;
        }
      } catch (e) {
        console.error("Failed to parse plan from URL", e);
        // Fall through to database fetch if URL parsing fails.
      }
    }
  }, [urlPlanParam]);

  // Fallback to RTDB if no URL plan is found. This is for return visits.
  useEffect(() => {
    if (urlPlanParam || !database || !user) return; // Don't fetch if we got it from URL

    const preferencesRef = ref(database, `users/${user.uid}/preferences/main`);
    get(preferencesRef).then(snapshot => {
        if (snapshot.exists()) {
            const preferences = snapshot.val() as UserPreferences;
             if (preferences?.dailyPlan && preferences.dailyPlan.length > 0) {
                setPlan(preferences.dailyPlan);
            } else {
                router.replace('/welcome');
            }
        } else {
            router.replace('/welcome');
        }
        setIsLoading(false);
    }).catch(err => {
        console.error("Error fetching plan from RTDB", err);
        setIsLoading(false);
        router.replace('/welcome');
    });

  }, [database, user, urlPlanParam, router]);


  if (isLoading || isUserLoading) {
    return (
      <div className="flex flex-col min-h-screen bg-background">
        <AppHeader />
        <main className="flex-1 flex items-center justify-center">
            <Loader2 className="w-10 h-10 animate-spin" />
        </main>
      </div>
    );
  }

  if (!plan || plan.length === 0) {
    // This state should ideally not be reached due to the redirect, but it's a safe fallback.
    return (
       <div className="flex flex-col min-h-screen bg-background">
        <AppHeader />
        <main className="flex-1 flex items-center justify-center">
            <p>No plan found. Redirecting...</p>
        </main>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <AppHeader />
      <PlanDisplay plan={plan} />
    </div>
  );
}
