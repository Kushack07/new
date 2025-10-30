'use server';

import { JournalPageClient } from "@/components/features/journal-page-client";
import { AppHeader } from "@/components/layout/app-header";

export default async function JournalPage() {
    return (
        <div className="flex flex-col min-h-screen bg-background">
            <AppHeader />
            <JournalPageClient />
        </div>
    );
}
