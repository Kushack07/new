'use client';

import { DailyFocus } from "./daily-focus";
import { MeditationLibrary } from "./meditation-library";
import { MindfulMusic } from "./mindful-music";
import { SleepStories } from "./sleep-stories";
import { Soundscapes } from "./soundscapes";

export function ExplorePageClient() {
  return (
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
  );
}
