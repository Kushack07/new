'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { AppHeader } from "@/components/layout/app-header";
import { Footer } from "@/components/layout/footer";
import { HomePageClient } from "@/components/features/home-page-client";
import { Loader2 } from 'lucide-react';
import { doc } from 'firebase/firestore';
import type { UserPreferences } from '@/lib/definitions';

// This is now a client component to handle the complex auth/redirect logic.
export default function Home() {
  const router = useRouter();
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();

  const preferencesRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, 'users', user.uid, 'preferences', 'main');
  }, [firestore, user]);

  const { data: preferences, isLoading: isPreferencesLoading } = useDoc<UserPreferences>(preferencesRef);

  useEffect(() => {
    // Only perform redirects once all user and preference data has finished loading.
    if (isUserLoading || isPreferencesLoading) {
      return;
    }
    
    // If we have a user (even an anonymous one)
    if (user) {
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
    } 
    // If there's no user and loading is finished, they are a public visitor.
    // In this case, we do nothing and let the public homepage render.

  }, [user, isUserLoading, preferences, isPreferencesLoading, router]);
  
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
