'use client';

import { FeaturesSection } from "@/components/features/features-section";
import { Hero } from "@/components/features/hero";
import { FindTherapistSection } from "@/components/features/find-doctor-section";
import { AboutSection } from "@/components/features/about-section";
import { BlogSection } from "@/components/features/blog-section";
import { Button } from "@/components/ui/button";
import { ArrowRight, Mic, Music } from "lucide-react";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import Image from "next/image";
import { PlaceHolderImages } from "@/lib/placeholder-images";

const MagicalUxSection = () => {
    const insightsImage = PlaceHolderImages.find(p => p.id === 'proactive-wellness');
    const calendarImage = PlaceHolderImages.find(p => p.id === 'seamless-integration');

    return (
        <section className="w-full py-16 md:py-24 lg:py-32 bg-gradient-to-b from-background to-secondary/10">
            <div className="container px-4 md:px-6 mx-auto">
                <div className="flex flex-col items-center justify-center space-y-4 text-center mb-16">
                    <div className="inline-block rounded-full bg-primary/10 text-primary px-4 py-1.5 text-sm font-semibold mb-4">
                        Intelligent Support
                    </div>
                    <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight max-w-3xl">
                        An App That Understands Your Mental Wellness Journey
                    </h2>
                    <p className="max-w-2xl text-lg text-muted-foreground mt-4 leading-relaxed">
                        SentiHeal goes beyond simple tracking. It listens, adapts, and integrates into your life with empathy and understanding.
                    </p>
                </div>

                <div className="mx-auto grid max-w-6xl items-center gap-8 md:grid-cols-2 md:gap-12">
                    <div className="flex flex-col space-y-4">
                        <Card className="h-full border-0 shadow-calm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 bg-gradient-to-br from-white to-secondary/30 dark:from-card dark:to-secondary/20 group">
                            <CardHeader className="pb-4">
                                <div className="mb-4 w-fit p-3 rounded-xl bg-primary/10 group-hover:bg-primary/20 transition-colors">
                                    <Mic className="w-6 h-6 text-primary" />
                                </div>
                                <CardTitle className="text-xl mb-2">AI-Powered Voice Journaling</CardTitle>
                                <CardDescription className="text-base">Express your thoughts naturally with our advanced voice-to-text journaling system. Record your reflections, and our AI transcribes and analyzes your emotional patterns, providing personalized insights and mood tracking to support your mental wellness journey.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                {insightsImage && (
                                    <div className="relative rounded-2xl overflow-hidden">
                                        <Image src={insightsImage.imageUrl} alt={insightsImage.description} width={600} height={400} data-ai-hint={insightsImage.imageHint} className="rounded-2xl object-cover transition-transform duration-500 group-hover:scale-105 shadow-calm"/>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                     <div className="flex flex-col space-y-4">
                        <Card className="h-full border-0 shadow-calm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 bg-gradient-to-br from-white to-secondary/30 dark:from-card dark:to-secondary/20 group">
                            <CardHeader className="pb-4">
                                <div className="mb-4 w-fit p-3 rounded-xl bg-primary/10 group-hover:bg-primary/20 transition-colors">
                                    <Music className="w-6 h-6 text-primary" />
                                </div>
                                <CardTitle className="text-xl mb-2">Comprehensive Wellness Music Library</CardTitle>
                                <CardDescription className="text-base">Discover our curated collection of 14+ royalty-free wellness tracks across meditation, ambient, nature sounds, and binaural beats. Each track is scientifically designed to enhance relaxation, focus, and sleep quality with our advanced music player and playlist system.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                 {calendarImage && (
                                    <div className="relative rounded-2xl overflow-hidden">
                                        <Image src={calendarImage.imageUrl} alt={calendarImage.description} width={600} height={400} data-ai-hint={calendarImage.imageHint} className="rounded-2xl object-cover transition-transform duration-500 group-hover:scale-105 shadow-calm"/>
                                    </div>
                                 )}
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
