'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/firebase';
import { AppHeader } from "@/components/layout/app-header";
import { Footer } from "@/components/layout/footer";
import { HomePageClient } from "@/components/features/home-page-client";
import { Loader2 } from 'lucide-react';

// This is now a client component to handle the auth/redirect logic.
export default function Home() {
  const router = useRouter();
  const { user, isUserLoading } = useUser();

  useEffect(() => {
    // Once we know the user's auth status
    if (!isUserLoading) {
      // If there is a logged-in (non-anonymous) user, they shouldn't see the public homepage.
      // Redirect them to their main dashboard. The logic to check for onboarding
      // is now handled on the /my-day page itself.
      if (user && !user.isAnonymous) {
        router.replace('/my-day');
      }
      // If there's no user, or they are anonymous, do nothing and let the public homepage render.
    }
  }, [user, isUserLoading, router]);
  
  // While we determine the user's auth status, show a full-page loader.
  // This prevents the public homepage from flashing before a potential redirect for a logged-in user.
  if (isUserLoading || (user && !user.isAnonymous)) {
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
