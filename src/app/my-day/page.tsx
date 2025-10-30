'use client';

import { useState } from 'react';
import { AppHeader } from "@/components/layout/app-header";
import { Button } from '@/components/ui/button';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { JournalFlow } from '@/components/features/journal/journal-flow';

export default function MyDayPage() {
    const [isJournalFlowOpen, setIsJournalFlowOpen] = useState(false);

    if (isJournalFlowOpen) {
        return <JournalFlow onClose={() => setIsJournalFlowOpen(false)} />;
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
                            style={{
                                backgroundColor: 'hsl(var(--primary-action))',
                                color: 'hsl(var(--primary-action-foreground))',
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
