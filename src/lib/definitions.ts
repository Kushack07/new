import { LucideIcon } from "lucide-react";

export type GuidedExercise = {
  id: string;
  title: string;
  description: string;
  Icon: React.ElementType;
  imageId: string;
  steps: string[];
  videoId: string;
};

export type JournalAnalysis = {
  emotion: string;
  sentimentScore: number;
  response: string;
  isCrisis?: boolean;
  recommendations?: VideoRecommendation[];
  originalEntry?: string;
  meditationAudio?: string;
};

export type VideoRecommendation = {
  id: string;
  title: string;
  description: string;
  link: string;
  reason: string;
  videoId?: string;
  tags: string[];
};

export type BlogPost = {
  id: string;
  category: string;
  title: string;
  description: string;
  imageId: string;
  link: string;
};


export type RaccoonEmotion = {
  name: string;
  imagePath: string;
  backgroundColor: string;
};

export type Meditation = {
  id: string;
  title: string;
  duration: string;
  category: 'Anxiety' | 'Sleep' | 'Focus';
  videoId: string;
  imageId: string;
  description: string;
};

export type MusicTrack = {
    id: string;
    title: string;
    artist: string;
    imageId: string;
    videoId: string;
};

export type SleepStory = {
    id: string;
    title: string;
    narrator: string;
    duration: string;
    imageId: string;
};

export type Soundscape = {
    id: string;
    title: string;
    imageId: string;
    audioUrl: string;
    youtubeId?: string;
    fallbackUrl?: string;
    description?: string;
    category?: string;
};

export type DailyPlanEvent = {
    day: number;
    summary: string;
    description: string;
    startTime: string;
    endTime: string;
}

export type UserPreferences = {
    completedOnboarding: boolean;
    goals: string[];
    currentFeeling: string[];
    whatsOnMind: string[];
    sleepDescription: string[];
    stressTriggers: string[];
    anxiousMoments: string[];
    happinessObstacle: string[];
    learningPreference: string[];
    guidancePreference: string[];
    topicsCuriosity: string[];
    practiceTime: string[];
    timeCommitment: string[];
    practiceLocation: string[];
    mainMotivation: string[];
    whatLookingFor: string[];
    progressTracking: string[];
    meditationExperience: string[];
    contentPreference: string[];
    dailyPlan?: DailyPlanEvent[];
    currentStreak?: number;
    lastEntryDate?: string; // YYYY-MM-DD
    hasSeenMoodTrackerIntro?: boolean;
    checkInCount?: number;
    unlockedMoodScore?: boolean;
    moodTrackingReminders?: {
      enabled: boolean;
      days: number[];
      time: string;
    };
    dismissedPromotions?: string[];
}

// For Journal Flow
export type JournalEntryData = {
  userId: string | null;
  timestamp: any;
  overallMood: string;
  emotions: string[];
  activities: string[];
  reflectionText: string;
}

export type EmotionCategory = {
    name: string;
    color: string;
    emotions: string[];
}

export type JournalActivity = {
    name: string;
    icon: LucideIcon;
}

export type BreathingExercise = {
  title: string;
  durationLabel: string;
  durationSeconds: number;
  description: string;
  category: string;
  illustrationUrl: string;
  audioUrl: string;
};
