'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useDatabase } from '@/firebase';
import { AppHeader } from "@/components/layout/app-header";
import { Footer } from "@/components/layout/footer";
import { HomePageClient } from "@/components/features/home-page-client";
import { Loader2 } from 'lucide-react';
import { ref, get } from 'firebase/database';
import type { UserPreferences } from '@/lib/definitions';

// This is now a client component to handle the complex auth/redirect logic.
export default function Home() {
  const router = useRouter();
  const { user, isUserLoading } = useUser();
  const database = useDatabase();
  const [isPreferencesLoading, setIsPreferencesLoading] = useState(true);

  useEffect(() => {
    // Only perform redirects once all user and preference data has finished loading.
    if (isUserLoading) {
      return;
    }
    
    if (user) {
      const preferencesRef = ref(database, `users/${user.uid}/preferences/main`);
      get(preferencesRef).then(snapshot => {
        const preferences = snapshot.exists() ? snapshot.val() as UserPreferences : null;
        setIsPreferencesLoading(false);
        
        // Check if they have completed onboarding.
        if (preferences?.completedOnboarding) {
          // If they have a plan, go to the plan page.
          if (preferences.dailyPlan && preferences.dailyPlan.length > 0) {
            router.replace('/my-plan');
          } else {
            // If they completed onboarding but have no plan (e.g., they skipped), go to the main dashboard.
            router.replace('/my-day');
          }
        } else {
          // If they have not completed onboarding, send them to the start.
          router.replace('/welcome');
        }
      });
    } else {
        setIsPreferencesLoading(false);
    }
    // If there's no user and loading is finished, they are a public visitor.
    // In this case, we do nothing and let the public homepage render.

  }, [user, isUserLoading, database, router]);
  
  // While we determine the user's status, show a full-page loader.
  // This prevents the public homepage from flashing before a redirect.
  if (isUserLoading || (user && isPreferencesLoading)) {
     return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <Loader2 className="h-10 w-10 animate-spin" />
      </div>
    );
  }

  // This public homepage is only shown when there is no user after loading is complete.
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <AppHeader />
      <HomePageClient />
      <Footer />
    </div>
  );
}
