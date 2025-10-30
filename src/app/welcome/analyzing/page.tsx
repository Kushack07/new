'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useFirestore, useUser, useDoc, useMemoFirebase } from '@/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { generateDailyPlan } from '@/app/actions';
import type { UserPreferences } from '@/lib/definitions';

export default function AnalyzingPage() {
  const router = useRouter();
  const firestore = useFirestore();
  const { user } = useUser();
  const [error, setError] = useState<string | null>(null);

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
    if (preferences.dailyPlan && preferences.dailyPlan.length > 0) {
        router.replace('/my-plan');
        return;
    }

    const createPlan = async () => {
      try {
        const plan = await generateDailyPlan(preferences);
        
        if (preferencesRef) {
          // Use a blocking write here to ensure the plan is saved before redirecting
          await setDoc(preferencesRef, { dailyPlan: plan.dailyPlan }, { merge: true });
        }

        // Redirect to the plan page only after the plan is saved
        router.replace('/my-plan');
      } catch (error) {
        console.error("Failed to generate or save the daily plan:", error);
        setError("Sorry, we couldn't create your plan right now. Please try again later.");
        // Redirect the user back to the main page so they aren't stuck.
        setTimeout(() => router.replace('/'), 3000);
      }
    };

    createPlan();

  }, [preferences, isPreferencesLoading, user, firestore, router, preferencesRef]);
  
  if (error) {
    return (
      <div className="relative min-h-screen w-full flex flex-col items-center justify-center gradient-background text-white p-4">
        <div className="relative z-10 w-full max-w-2xl text-center space-y-6">
            <h2 className="text-3xl md:text-4xl font-bold">Something went wrong</h2>
            <p className="text-lg text-white/80">{error}</p>
        </div>
      </div>
    );
  }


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
