'use server';

import { JournalPageClient } from "@/components/features/journal-page-client";

export default async function JournalPage() {
    return (
        <div className="flex flex-col min-h-screen bg-background">
            <JournalPageClient />
        </div>
    );
}
