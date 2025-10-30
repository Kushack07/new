'use client';

import { AppHeader } from "@/components/layout/app-header";
import { FeaturesSection } from "@/components/features/features-section";
import { Hero } from "@/components/features/hero";
import { FindDoctorSection } from "@/components/features/find-doctor-section";
import { Footer } from "@/components/layout/footer";
import { AboutSection } from "@/components/features/about-section";
import { BlogSection } from "@/components/features/blog-section";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

export default function Home() {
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
