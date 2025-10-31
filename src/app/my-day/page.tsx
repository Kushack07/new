'use client';

import React, { useState, lazy, Suspense } from 'react';
import { AppHeader } from "@/components/layout/app-header";
import { Button } from '@/components/ui/button';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';

const JournalFlow = lazy(() => import('@/components/features/journal/journal-flow').then(module => ({ default: module.JournalFlow })));

function JournalFlowLoader() {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
            <Loader2 className="h-10 w-10 animate-spin" />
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
                    <Card className="text-center p-6 bg-white shadow-lg" style={{ borderRadius: '16px' }}>
                        <CardHeader>
                            <CardTitle className="text-2xl font-bold">Hello there!</CardTitle>
                            <CardDescription className="text-muted-foreground">Ready to check in with yourself?</CardDescription>
                        </CardHeader>
                        <Button
                            onClick={() => setIsJournalFlowOpen(true)}
                            className="w-full md:w-auto text-lg"
                            variant="action"
                            style={{
                                borderRadius: '9999px',
                                padding: '1rem 2.5rem',
                            }}
                        >
                            Check in your mood
                        </Button>
                    </Card>

                    <Card className="bg-white shadow-lg" style={{ borderRadius: '16px' }}>
                        <CardHeader>
                            <CardTitle>Your daily growth routines</CardTitle>
                            <CardDescription>Based on your goals, here are some suggested activities.</CardDescription>
                        </CardHeader>
                        {/* Placeholder for routines */}
                        <div className="p-6 text-center text-muted-foreground">
                            <p>Your suggested plan will appear here.</p>
                            <Button variant="link" className="mt-2">View Suggested Plan</Button>
                        </div>
                    </Card>
                </div>
            </main>
        </div>
    );
}
