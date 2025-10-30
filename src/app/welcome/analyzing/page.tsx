'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useFirestore, useUser, useDoc, useMemoFirebase, setDocumentNonBlocking } from '@/firebase';
import { doc } from 'firebase/firestore';
import { generateDailyPlan } from '@/app/actions';
import type { UserPreferences } from '@/lib/definitions';

export default function AnalyzingPage() {
  const router = useRouter();
  const firestore = useFirestore();
  const { user } = useUser();

  const preferencesRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, 'users', user.uid, 'preferences', 'main');
  }, [firestore, user]);

  const { data: preferences, isLoading: isPreferencesLoading } = useDoc<UserPreferences>(preferencesRef);

  useEffect(() => {
    if (isPreferencesLoading || !preferences || !user || !firestore) {
      return;
    }

    // If a plan already exists, don't regenerate it.
    if (preferences.dailyPlan) {
        router.replace('/my-plan');
        return;
    }

    const createPlan = async () => {
      try {
        const plan = await generateDailyPlan(preferences);
        
        // Save the generated plan to Firestore without blocking
        if (preferencesRef) {
          setDocumentNonBlocking(preferencesRef, { dailyPlan: plan.dailyPlan }, { merge: true });
        }

        // Redirect to the plan page
        router.replace('/my-plan');
      } catch (error) {
        console.error("Failed to generate or save the daily plan:", error);
        // If there's an error, redirect the user back to the main page
        // so they aren't stuck on the loading screen.
        router.replace('/');
      }
    };

    createPlan();

  }, [preferences, isPreferencesLoading, user, firestore, router, preferencesRef]);

  return (
    <div className="relative min-h-screen w-full flex flex-col items-center justify-center gradient-background text-white p-4">
      <div className="relative z-10 w-full max-w-2xl text-center space-y-6">
        <div className="mx-auto w-20 h-20 border-8 border-white/20 border-t-white rounded-full animate-spin"></div>
        <h2 className="text-3xl md:text-4xl font-bold">Analyzing your goals...</h2>
        <p className="text-lg text-white/80">Crafting your personalized plan!</p>
      </div>
    </div>
  );
}
