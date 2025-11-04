'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Heart, Moon, Brain, Sparkles, Music, Waves, BookOpen, Mic, MapPin, Calendar } from "lucide-react";
import Link from "next/link";
import { BandageIcon, MoonZzzIcon, RaccoonIcon } from "../icons/misc";

const features = [
    {
        icon: <Mic className="w-10 h-10 text-primary" />,
        title: 'Voice Journaling',
        description: 'Express your thoughts naturally with AI-powered voice-to-text journaling. Record reflections and get personalized emotional insights.',
        gradient: 'from-blue-500/10 to-teal-500/10',
    },
    {
        icon: <Music className="w-10 h-10 text-primary" />,
        title: 'Wellness Music Library',
        description: '14+ royalty-free tracks across meditation, ambient, nature sounds, and binaural beats with advanced playlist management.',
        gradient: 'from-purple-500/10 to-indigo-500/10',
    },
    {
        icon: <Waves className="w-10 h-10 text-primary" />,
        title: 'Breathing Exercises',
        description: 'Interactive breathing animations with visual guides to help you manage stress and find instant calm.',
        gradient: 'from-green-500/10 to-emerald-500/10',
    },
    {
        icon: <MapPin className="w-10 h-10 text-primary" />,
        title: 'Therapist Finder',
        description: 'Advanced therapist search with Google Maps integration, ratings, and direct contact options to find the right mental health professional.',
        gradient: 'from-pink-500/10 to-rose-500/10',
    },
    {
        icon: <BookOpen className="w-10 h-10 text-primary" />,
        title: 'Smart Journaling',
        description: 'Multi-step guided journaling with mood tracking, reflection prompts, and AI-powered emotional pattern analysis.',
        gradient: 'from-amber-500/10 to-orange-500/10',
    },
    {
        icon: <Calendar className="w-10 h-10 text-primary" />,
        title: 'Calendar Integration',
        description: 'Schedule appointments, set wellness reminders, and integrate your mental health routine with Google Calendar.',
        gradient: 'from-cyan-500/10 to-blue-500/10',
    },
];

export function FeaturesSection() {
    return (
        <section className="w-full py-16 md:py-24 lg:py-32 bg-background">
            <div className="container px-4 md:px-6 mx-auto">
                <div className="flex flex-col items-center justify-center space-y-4 text-center mb-16">
                    <div className="inline-block rounded-full bg-primary/10 text-primary px-4 py-1.5 text-sm font-semibold mb-4">
                        Features
                    </div>
                    <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight max-w-3xl">
                        Everything You Need for Better Mental Health
                    </h2>
                    <p className="max-w-2xl text-lg text-muted-foreground mt-4 leading-relaxed">
                        A comprehensive toolkit designed to support your mental wellness journey, whenever and wherever you need it.
                    </p>
                </div>
                <div className="mx-auto grid max-w-6xl items-start gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {features.map((feature) => (
                        <Card 
                            key={feature.title} 
                            className="group relative overflow-hidden border-0 shadow-calm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 bg-gradient-to-br from-white to-secondary/30 dark:from-card dark:to-secondary/20"
                        >
                            <div className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-300`}></div>
                            <CardHeader className="p-6 pb-4 relative z-10">
                                <div className="mb-4 w-fit p-3 rounded-xl bg-primary/10 group-hover:bg-primary/20 transition-colors">
                                    {feature.icon}
                                </div>
                                <CardTitle className="text-xl mb-2">{feature.title}</CardTitle>
                            </CardHeader>
                            <CardContent className="p-6 pt-0 relative z-10">
                                <p className="text-muted-foreground leading-relaxed">{feature.description}</p>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>
        </section>
    );
}
