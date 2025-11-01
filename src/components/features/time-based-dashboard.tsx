'use client';

import { TimeBasedSection, getCurrentTimeOfDay } from './time-based-section';
import { ContentCard, ContentCardType } from './content-card';
import { MoodTrackerCard } from './mood-tracker-card';
import { allMeditations } from '@/lib/data';
import { breathingExercises } from '@/lib/breath-data';

export function TimeBasedDashboard() {
  const currentTime = getCurrentTimeOfDay();

  // Content mapping based on time of day
  const morningContent: Array<{ type: ContentCardType; title: string; duration?: string; href: string; description?: string; imageId?: string }> = [
    {
      type: 'breath',
      title: 'Anxiety',
      duration: '2 min',
      href: '/breath',
      description: 'Start your day with a calming breath',
      imageId: 'breathing-exercise',
    },
    {
      type: 'meditation',
      title: 'Daily Affirmation',
      duration: '10 min',
      href: '/explore',
      description: allMeditations.find(m => m.title.includes('Affirmation'))?.description || 'Set positive intentions for your day',
      imageId: 'meditation-focus-1',
    },
    {
      type: 'article',
      title: '5 Types of Self-Love Language',
      duration: '2 min',
      href: '/content/articles/self-love-languages',
      description: 'Discover how to practice self-love',
      imageId: 'blog-mindfulness',
    },
  ];

  const dayContent: Array<{ type: ContentCardType; title: string; duration?: string; href: string; description?: string; imageId?: string }> = [
    {
      type: 'breath',
      title: 'Stress Relief',
      duration: '3 min',
      href: '/breath',
      description: 'Take a moment to breathe',
      imageId: 'breathing-exercise',
    },
    {
      type: 'meditation',
      title: 'Mindful Focus',
      duration: '5 min',
      href: '/explore',
      description: 'Sharpen your concentration',
      imageId: 'meditation-focus-1',
    },
  ];

  const eveningContent: Array<{ type: ContentCardType; title: string; duration?: string; href: string; description?: string; imageId?: string; isLocked?: boolean }> = [
    {
      type: 'sleep-story',
      title: 'Adventures of Huckleberry Finn',
      duration: '16 min',
      href: '/explore',
      description: 'Drift off to a soothing story',
      imageId: 'sleep-story-woods',
    },
    {
      type: 'sleep-sound',
      title: 'Relax Music',
      duration: '∞',
      href: '/explore',
      description: 'Unwind and relax',
      imageId: 'soundscape-rain',
    },
    {
      type: 'meditation',
      title: 'Walking Meditation',
      duration: '20 min',
      href: '/explore',
      description: 'Mindful movement practice',
      imageId: 'meditation-focus-1',
      isLocked: true,
    },
    {
      type: 'meditation',
      title: 'Sleep Meditation',
      duration: '15 min',
      href: '/explore',
      description: 'Deep sleep guidance',
      imageId: 'meditation-sleep-1',
      isLocked: true,
    },
    {
      type: 'meditation',
      title: 'Running Meditation',
      duration: '10 min',
      href: '/explore',
      description: 'Mindful running practice',
      imageId: 'meditation-focus-2',
      isLocked: true,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Mood Tracker Card - Always visible */}
      <MoodTrackerCard />

      {/* Time-based sections */}
      {currentTime === 'morning' && (
        <TimeBasedSection timeOfDay="morning">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {morningContent.map((content, index) => (
              <ContentCard key={index} {...content} />
            ))}
          </div>
        </TimeBasedSection>
      )}

      {currentTime === 'day' && (
        <TimeBasedSection timeOfDay="day">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {dayContent.map((content, index) => (
              <ContentCard key={index} {...content} />
            ))}
          </div>
        </TimeBasedSection>
      )}

      {currentTime === 'evening' && (
        <TimeBasedSection timeOfDay="evening">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {eveningContent.map((content, index) => (
              <ContentCard key={index} {...content} />
            ))}
          </div>
        </TimeBasedSection>
      )}

      {/* Show other time sections collapsed or in a different view */}
      {(currentTime !== 'morning' || true) && (
        <TimeBasedSection timeOfDay={currentTime === 'morning' ? 'day' : currentTime === 'day' ? 'evening' : 'morning'}>
          <div className="text-center text-muted-foreground py-4">
            <p>Content for {currentTime === 'morning' ? 'later today' : currentTime === 'day' ? 'evening' : 'tomorrow morning'} will appear here</p>
          </div>
        </TimeBasedSection>
      )}
    </div>
  );
}

