'use server';

import { MoodTrackerPageClient } from '@/components/features/mood-tracker/mood-tracker-page-client';
import { AppHeader } from '@/components/layout/app-header';

export default async function MoodTrackerPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <AppHeader />
      <MoodTrackerPageClient />
    </div>
  );
}

