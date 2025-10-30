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
  const [isRouting, setIsRouting] = useState(true);

  useEffect(() => {
    // Wait for both user and preferences data to be resolved
    if (isUserLoading || isPreferencesLoading) {
      return;
    }
    
    // If a user is logged in (anonymous or full)
    if (user) {
      // Check if they have a plan. The plan is the last step of onboarding.
      if (preferences?.dailyPlan && preferences.dailyPlan.length > 0) {
        // If they have a plan, go to the plan page.
        router.replace('/my-plan');
      } else {
        // Otherwise, they need to go through onboarding.
        router.replace('/welcome');
      }
    } else {
      // If there is no user at all, stop the routing process and show the public homepage.
      setIsRouting(false);
    }
  }, [user, isUserLoading, preferences, isPreferencesLoading, router]);

  // While we determine where to send the user, show a loading state.
  if (isRouting) {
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

  // This public homepage is only shown when there is no user and routing is complete.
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
