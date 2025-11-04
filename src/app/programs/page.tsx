'use server';

import { AppHeader } from '@/components/layout/app-header';
import { ProgramsPageClient } from '@/components/features/programs/programs-page-client';

export default async function ProgramsPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <AppHeader />
      <ProgramsPageClient />
    </div>
  );
}

