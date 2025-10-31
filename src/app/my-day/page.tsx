'use client';

import React, { useState, lazy, Suspense } from 'react';
import { AppHeader } from "@/components/layout/app-header";
import { Button } from '@/components/ui/button';
import { Card, CardDescription, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Loader2, Sparkles, Wind } from 'lucide-react';
import Link from 'next/link';

const JournalFlow = lazy(() => import('@/components/features/journal/journal-flow').then(module => ({ default: module.JournalFlow })));

function JournalFlowLoader() {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
        </div>
    );
}

export default function MyDayPage() {
    const [isJournalFlowOpen, setIsJournalFlowOpen] = useState(false);

    if (isJournalFlowOpen) {
        return (
            <Suspense fallback={<JournalFlowLoader />}>
                <JournalFlow onClose={() => setIsJournalFlowOpen(false)} />
            </Suspense>
        );
    }

    return (
        <div className="flex flex-col min-h-screen bg-background">
            <AppHeader />
            <main className="flex-1 p-4 md:p-6 lg:p-8">
                <div className="max-w-4xl mx-auto space-y-8">
                    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary to-purple-400 text-white p-8 text-center shadow-lg">
                        <div className="absolute top-0 left-0 w-full h-full bg-black/20"></div>
                        <div className="relative z-10">
                            <h1 className="text-3xl font-bold">Hello there!</h1>
                            <p className="text-primary-foreground/80 mt-2 mb-6">Ready to check in with yourself?</p>
                            <Button
                                onClick={() => setIsJournalFlowOpen(true)}
                                className="w-full md:w-auto text-lg bg-white text-primary hover:bg-gray-100"
                                style={{
                                    borderRadius: '9999px',
                                    padding: '1rem 2.5rem',
                                    boxShadow: '0 4px 14px 0 rgb(0 0 0 / 10%)'
                                }}
                            >
                                Check in your mood
                            </Button>
                        </div>
                    </div>

                    <Card className="shadow-md">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Sparkles className="text-primary"/>
                                Your daily growth routines
                            </CardTitle>
                            <CardDescription>Based on your goals, here are some suggested activities.</CardDescription>
                        </CardHeader>
                        <CardContent>
                             <div className="p-6 text-center text-muted-foreground border-2 border-dashed rounded-lg">
                                <p>Your personalized plan will appear here after onboarding.</p>
                                <Button asChild variant="link" className="mt-2">
                                    <Link href="/my-plan">View Suggested Plan</Link>
                                </Button>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="shadow-md">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Wind className="text-primary" />
                                Quick Exercise
                            </CardTitle>
                            <CardDescription>Take a quick break to recenter yourself.</CardDescription>
                        </CardHeader>
                        <CardContent className="text-center">
                            <p className="text-muted-foreground">Try a 2-minute breathing exercise to find your calm.</p>
                            <Button variant="secondary" className="mt-4">Start Breathing</Button>
                        </CardContent>
                    </Card>
                </div>
            </main>
        </div>
    );
}
