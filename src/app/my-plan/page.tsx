'use client';

import { useFirestore, useUser, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { Loader2 } from 'lucide-react';
import { AppHeader } from '@/components/layout/app-header';
import type { UserPreferences, DailyPlanEvent } from '@/lib/definitions';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { PlanDisplay } from '@/components/features/my-plan/plan-display';

export default function MyPlanPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const firestore = useFirestore();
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
        // Fall through to Firestore fetch if URL parsing fails.
      }
    }
  }, [urlPlanParam]);

  // Fallback to Firestore if no URL plan is found. This is for return visits.
  const preferencesRef = useMemoFirebase(() => {
    if (urlPlanParam || !firestore || !user) return null; // Don't fetch if we got it from URL
    return doc(firestore, 'users', user.uid, 'preferences', 'main');
  }, [firestore, user, urlPlanParam]);

  const { data: preferences, isLoading: isPreferencesLoading } = useDoc<UserPreferences>(preferencesRef);
  
  useEffect(() => {
    // This effect handles the Firestore logic path.
    if (urlPlanParam) return; // Already handled by the other effect.

    if (isUserLoading || isPreferencesLoading) {
      // Still waiting for auth or data.
      return;
    }

    if (preferences?.dailyPlan && preferences.dailyPlan.length > 0) {
      // We found a plan in Firestore.
      setPlan(preferences.dailyPlan);
      setIsLoading(false);
    } else if (!isUserLoading && !isPreferencesLoading) {
      // Loading is finished, and there's definitively no plan. Redirect to onboard.
      router.replace('/welcome');
    }
  }, [isUserLoading, isPreferencesLoading, preferences, router, urlPlanParam]);


  if (isLoading) {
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
