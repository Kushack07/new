'use client';

import { FeaturesSection } from "@/components/features/features-section";
import { Hero } from "@/components/features/hero";
import { FindTherapistSection } from "@/components/features/find-doctor-section";
import { AboutSection } from "@/components/features/about-section";
import { BlogSection } from "@/components/features/blog-section";
import { Button } from "@/components/ui/button";
import { ArrowRight, Bot, CalendarCheck } from "lucide-react";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import Image from "next/image";
import { PlaceHolderImages } from "@/lib/placeholder-images";

const MagicalUxSection = () => {
    const insightsImage = PlaceHolderImages.find(p => p.id === 'proactive-insights-ui');
    const calendarImage = PlaceHolderImages.find(p => p.id === 'google-calendar-ui');

    return (
        <section className="w-full py-12 md:py-24 lg:py-32 bg-background">
            <div className="container px-4 md:px-6">
                <div className="flex flex-col items-center justify-center space-y-4 text-center mb-12">
                    <div className="space-y-2">
                        <div className="inline-block rounded-lg bg-primary/10 text-primary px-3 py-1 text-sm font-semibold">
                            Magical User Experience
                        </div>
                        <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl">An App That Truly Understands</h2>
                        <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                            SentiHeal goes beyond simple tracking. It listens, adapts, and integrates into your life.
                        </p>
                    </div>
                </div>

                <div className="mx-auto grid max-w-5xl items-center gap-8 md:grid-cols-2 md:gap-12 lg:max-w-none">
                    <div className="flex flex-col space-y-4">
                        <Card className="h-full">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2"><Bot /> Proactive AI Insights</CardTitle>
                                <CardDescription>The app feels like it's listening. After a journal entry, SentiHeal understands the nuance of your feelings and suggests the exact wellness tool you need in that moment—whether it's a breathing exercise for anxiety or an article on handling professional conflict.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                {insightsImage && <Image src={insightsImage.imageUrl} alt={insightsImage.description} width={600} height={400} data-ai-hint={insightsImage.imageHint} className="rounded-lg border shadow-sm"/>}
                            </CardContent>
                        </Card>
                    </div>
                     <div className="flex flex-col space-y-4">
                        <Card className="h-full">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2"><CalendarCheck /> Seamless Life Integration</CardTitle>
                                <CardDescription>Your personalized wellness plan isn't confined to the app. With a single click, you can add your daily mindfulness tasks and meditation sessions directly to your Google Calendar, seamlessly blending your mental wellness journey into your real-life schedule.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                 {calendarImage && <Image src={calendarImage.imageUrl} alt={calendarImage.description} width={600} height={400} data-ai-hint={calendarImage.imageHint} className="rounded-lg border shadow-sm"/>}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </section>
    );
};


export function HomePageClient() {
    return (
      <main className="flex-1">
        <Hero />
        <AboutSection />
        <FeaturesSection />
        <MagicalUxSection />
        <BlogSection />
        <FindTherapistSection />
      </main>
    );
}
