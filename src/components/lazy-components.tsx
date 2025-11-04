/**
 * Lazy-loaded components for better performance
 * These components are loaded only when needed
 */

import dynamic from 'next/dynamic';
import { Loader2 } from 'lucide-react';

// Loading component
const LoadingSpinner = () => (
  <div className="flex items-center justify-center p-8">
    <Loader2 className="h-8 w-8 animate-spin" />
  </div>
);

// Lazy load heavy components
export const WellnessMusicPlayer = dynamic(
  () => import('./features/wellness-music-player').then(mod => ({ default: mod.WellnessMusicPlayer })),
  {
    loading: () => <LoadingSpinner />,
    ssr: false, // Disable SSR for client-only components
  }
);

export const VoiceJournalRecorder = dynamic(
  () => import('./features/voice-journal-recorder').then(mod => ({ default: mod.VoiceJournalRecorder })),
  {
    loading: () => <LoadingSpinner />,
    ssr: false,
  }
);

export const EnhancedTherapistFinder = dynamic(
  () => import('./features/enhanced-therapist-finder').then(mod => ({ default: mod.EnhancedTherapistFinder })),
  {
    loading: () => <LoadingSpinner />,
    ssr: false,
  }
);

export const CalendarScheduler = dynamic(
  () => import('./features/calendar-scheduler').then(mod => ({ default: mod.CalendarScheduler })),
  {
    loading: () => <LoadingSpinner />,
    ssr: false,
  }
);

export const ConversationalAgent = dynamic(
  () => import('./features/conversational-agent').then(mod => ({ default: mod.ConversationalAgent })),
  {
    loading: () => <LoadingSpinner />,
    ssr: false,
  }
);

export const QuickMoodCheckIn = dynamic(
  () => import('./features/mood-tracker/quick-mood-check-in').then(mod => ({ default: mod.QuickMoodCheckIn })),
  {
    loading: () => <LoadingSpinner />,
  }
);

export const MoodCalendar = dynamic(
  () => import('./features/mood-tracker/mood-calendar').then(mod => ({ default: mod.MoodCalendar })),
  {
    loading: () => <LoadingSpinner />,
  }
);

export const GuidedExercises = dynamic(
  () => import('./features/guided-exercises').then(mod => ({ default: mod.GuidedExercises })),
  {
    loading: () => <LoadingSpinner />,
  }
);

export const MeditationLibrary = dynamic(
  () => import('./features/explore/meditation-library').then(mod => ({ default: mod.MeditationLibrary })),
  {
    loading: () => <LoadingSpinner />,
  }
);

export const SleepStories = dynamic(
  () => import('./features/explore/sleep-stories').then(mod => ({ default: mod.SleepStories })),
  {
    loading: () => <LoadingSpinner />,
  }
);

export const Soundscapes = dynamic(
  () => import('./features/explore/soundscapes').then(mod => ({ default: mod.Soundscapes })),
  {
    loading: () => <LoadingSpinner />,
  }
);

// Heavy chart components - will be created when needed
export const MoodChart = dynamic(
  () => Promise.resolve({ default: () => <div>Mood Chart Component</div> }),
  {
    loading: () => <LoadingSpinner />,
    ssr: false,
  }
);

// Analytics components - placeholder for now
export const ProgressAnalytics = dynamic(
  () => Promise.resolve({ default: () => <div>Progress Analytics Component</div> }),
  {
    loading: () => <LoadingSpinner />,
    ssr: false,
  }
);

// Export all lazy components
export const LazyComponents = {
  WellnessMusicPlayer,
  VoiceJournalRecorder,
  EnhancedTherapistFinder,
  CalendarScheduler,
  ConversationalAgent,
  QuickMoodCheckIn,
  MoodCalendar,
  GuidedExercises,
  MeditationLibrary,
  SleepStories,
  Soundscapes,
  MoodChart,
  ProgressAnalytics,
};
