'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useDatabase, useUser } from '@/firebase';
import { ref, get, set } from 'firebase/database';
import { generateDailyPlan } from '@/app/actions';
import type { UserPreferences } from '@/lib/definitions';

export default function AnalyzingPage() {
  const router = useRouter();
  const database = useDatabase();
  const { user, isUserLoading } = useUser();
  const [error, setError] = useState<string | null>(null);
  const [preferences, setPreferences] = useState<UserPreferences | null>(null);
  const [isLoadingPrefs, setIsLoadingPrefs] = useState(true);

  // Fetch preferences from RTDB
  useEffect(() => {
    if (!database || !user) return;
    const preferencesRef = ref(database, `users/${user.uid}/preferences/main`);
    get(preferencesRef).then(snapshot => {
      if (snapshot.exists()) {
        setPreferences(snapshot.val());
      }
      setIsLoadingPrefs(false);
    }).catch(err => {
      console.error("Error fetching preferences:", err);
      setIsLoadingPrefs(false);
    });
  }, [database, user]);


  useEffect(() => {
    // Wait until we have all the necessary data: user, database, and their preferences.
    if (isUserLoading || isLoadingPrefs || !preferences || !user || !database) {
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
        
        const preferencesRef = ref(database, `users/${user.uid}/preferences/main`);

        if (planOutput?.dailyPlan) {
          // 2. Save the plan to RTDB. We don't await this for speed.
          set(preferencesRef, { ...preferences, dailyPlan: planOutput.dailyPlan });

          // 3. Pass the plan data directly to the next page via URL query to bypass database latency.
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

  }, [preferences, isUserLoading, isLoadingPrefs, user, database, router]);
  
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
