'use server';

import { AppHeader } from "@/components/layout/app-header";
import { Footer } from "@/components/layout/footer";
import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import { getFirebaseAdmin } from '@/firebase/firebase-admin';
import { HomePageClient } from "@/components/features/home-page-client";

// This is a server-side only check for the user's plan.
async function getUserPreferences(uid: string) {
  try {
    const { firestore } = getFirebaseAdmin();
    const prefRef = firestore.collection('users').doc(uid).collection('preferences').doc('main');
    const doc = await prefRef.get();
    if (!doc.exists) {
      return null;
    }
    return doc.data();
  } catch (error) {
    console.error("Error fetching user preferences on server:", error);
    return null;
  }
}

export default async function Home() {
  const cookieStore = cookies();
  const sessionCookie = cookieStore.get('session')?.value;

  if (sessionCookie) {
    try {
      const { auth } = getFirebaseAdmin();
      const decodedToken = await auth.verifySessionCookie(sessionCookie, true);
      
      const preferences = await getUserPreferences(decodedToken.uid);

      if (preferences?.dailyPlan && preferences.dailyPlan.length > 0) {
        // User has completed onboarding and has a plan.
        redirect('/my-plan');
      } else {
        // User exists but has not completed onboarding.
        redirect('/welcome');
      }
    } catch (error) {
      // Cookie is invalid or expired. User is effectively logged out.
      // Fall through to render the public homepage.
    }
  }

  // This public homepage is only shown when there is no valid session cookie.
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <AppHeader />
      <HomePageClient />
      <Footer />
    </div>
  );
}
