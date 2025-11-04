'use server';

import { AppHeader } from "@/components/layout/app-header";
import { ExplorePageClient } from "@/components/features/explore/explore-page-client";

export default async function ExplorePage() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <AppHeader />
      <ExplorePageClient />
    </div>
  );
}
