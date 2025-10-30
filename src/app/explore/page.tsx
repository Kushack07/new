'use client';

import { AppHeader } from "@/components/layout/app-header";
import { DailyFocus } from "@/components/features/explore/daily-focus";
import { MeditationLibrary } from "@/components/features/explore/meditation-library";
import { MindfulMusic } from "@/components/features/explore/mindful-music";
import { SleepStories } from "@/components/features/explore/sleep-stories";
import { Soundscapes } from "@/components/features/explore/soundscapes";

export default function ExplorePage() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <AppHeader />
      <main className="flex-1 p-4 md:p-6 lg:p-8">
        <div className="space-y-8">
            <DailyFocus />
            <MeditationLibrary />
            <div className="grid gap-8 md:grid-cols-2">
                <MindfulMusic />
                <SleepStories />
            </div>
            <Soundscapes />
        </div>
      </main>
    </div>
  );
}
