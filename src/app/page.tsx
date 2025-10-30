'use client';

import { AppHeader } from "@/components/layout/app-header";
import { FeaturesSection } from "@/components/features/features-section";
import { Hero } from "@/components/features/hero";
import { FindDoctorSection } from "@/components/features/find-doctor-section";
import { Footer } from "@/components/layout/footer";
import { AboutSection } from "@/components/features/about-section";
import { BlogSection } from "@/components/features/blog-section";
import { Button } from "@/components/ui/button";
import { ArrowRight, Loader2 } from "lucide-react";
import Link from "next/link";
import { useFirestore, useUser, useDoc, useMemoFirebase } from "@/firebase";
import { doc } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { UserPreferences } from "@/lib/definitions";

export default function Home() {
  const router = useRouter();
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();

  const preferencesRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, 'users', user.uid, 'preferences', 'main');
  }, [firestore, user]);

  const { data: preferences, isLoading: isPreferencesLoading } = useDoc<UserPreferences>(preferencesRef);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    // CRITICAL: Do not make any routing decisions until auth and preferences have finished loading.
    if (isUserLoading || isPreferencesLoading) {
      return;
    }

    // Now that we have a definitive user state, decide where to go.
    if (user) {
      // User exists (anonymous or full account)
      if (preferences?.dailyPlan && preferences.dailyPlan.length > 0) {
        // User has completed onboarding and has a plan.
        router.replace('/my-plan');
      } else {
        // User exists but has not completed onboarding.
        router.replace('/welcome');
      }
    } else {
      // No user is signed in at all. They are a public visitor.
      // The page is ready to be shown.
      setIsReady(true);
    }
  }, [user, isUserLoading, preferences, isPreferencesLoading, router]);

  // While waiting for the initial auth/data check, show a loading screen.
  if (!isReady) {
    return (
      <div className="flex flex-col min-h-screen bg-background">
        <AppHeader />
        <main className="flex-1 flex items-center justify-center">
            <Loader2 className="w-10 h-10 animate-spin" />
        </main>
        <Footer />
      </div>
    );
  }

  // This public homepage is only shown when there is no user and the initial checks are complete.
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <AppHeader />
      <main className="flex-1">
        <Hero />
        <AboutSection />
        <FeaturesSection />

        <section className="py-20 bg-secondary/10 text-center">
            <div className="container mx-auto px-6">
                <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl mb-4">Ready to Explore?</h2>
                <p className="max-w-2xl mx-auto text-muted-foreground md:text-xl/relaxed mb-8">
                    Dive into our library of guided meditations, calming music, and sleep stories.
                </p>
                <Button asChild size="lg">
                    <Link href="/explore">
                        Go to Explore <ArrowRight className="ml-2 h-5 w-5" />
                    </Link>
                </Button>
            </div>
        </section>

        <BlogSection />
        <FindDoctorSection />
      </main>
      <Footer />
    </div>
  );
}
