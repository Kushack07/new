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
import { useEffect } from "react";

export default function Home() {
  const router = useRouter();
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();

  const preferencesRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, 'users', user.uid, 'preferences', 'main');
  }, [firestore, user]);

  const { data: preferences, isLoading: isPreferencesLoading } = useDoc(preferencesRef);

  useEffect(() => {
    // Wait for user and preferences to load
    if (isUserLoading || isPreferencesLoading) return;

    if (user && preferences?.dailyPlan) {
      router.push('/my-plan');
      return;
    }

    // If a user exists (anonymous or signed-in) and their preferences haven't been loaded/set, redirect to welcome.
    if (user && !preferences) {
      router.push('/welcome');
    }
  }, [user, isUserLoading, preferences, isPreferencesLoading, router]);

  // Show a loading state while we check for the user and their preferences
  if (isUserLoading || isPreferencesLoading || (user && !preferences)) {
    return (
      <div className="flex flex-col min-h-screen bg-background">
        <AppHeader />
        <main className="flex-1 flex items-center justify-center">
            <Loader2 className="w-10 h-10 animate-spin" />
        </main>
        <Footer />
      </div>
    )
  }

  // If user is loaded and has preferences, show the homepage.
  // This also handles the case where there is no user, so the public homepage is shown.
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
