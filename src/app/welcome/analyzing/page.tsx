'use client';

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { useFirestore, useUser, useDoc, useMemoFirebase } from '@/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { generateDailyPlan } from '@/app/actions';
import type { UserPreferences } from '@/lib/definitions';

export default function AnalyzingPage() {
  const router = useRouter();
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();
  const [error, setError] = useState<string | null>(null);

  const preferencesRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, 'users', user.uid, 'preferences', 'main');
  }, [firestore, user]);

  const { data: preferences, isLoading: isPreferencesLoading } = useDoc<UserPreferences>(preferencesRef);

  useEffect(() => {
    // Wait until we have all the necessary data: user, firestore, and their preferences.
    if (isUserLoading || isPreferencesLoading || !preferences || !user || !firestore) {
      return;
    }

    const createPlanAndRedirect = async () => {
      // If a plan already exists, don't regenerate it. Redirect immediately.
      if (preferences.dailyPlan && preferences.dailyPlan.length > 0) {
        router.replace('/my-plan');
        return;
      }

      try {
        // 1. Generate the plan using the AI flow.
        const planOutput = await generateDailyPlan(preferences);
        
        if (preferencesRef && planOutput?.dailyPlan) {
          // 2. Save the plan to Firestore in the background. We don't await this anymore.
          setDoc(preferencesRef, { dailyPlan: planOutput.dailyPlan }, { merge: true });

          // 3. Pass the plan data directly to the next page via URL query to bypass Firestore latency.
          const planQueryParam = encodeURIComponent(JSON.stringify(planOutput.dailyPlan));
          router.replace(`/my-plan?plan=${planQueryParam}`);

        } else {
            throw new Error("AI failed to generate a valid plan.");
        }

      } catch (err) {
        console.error("Failed to generate or save the daily plan:", err);
        setError("Sorry, we couldn't create your plan right now. Please try again later.");
        // Optional: Redirect the user back to a safe page after showing the error.
        setTimeout(() => router.replace('/welcome'), 5000);
      }
    };

    createPlanAndRedirect();

  }, [preferences, isUserLoading, isPreferencesLoading, user, firestore, router, preferencesRef]);
  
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
