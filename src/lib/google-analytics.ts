/**
 * Google Analytics 4 Integration for Sentiheal
 * Tracks user interactions and wellness journey metrics
 */

declare global {
  interface Window {
    gtag: (...args: any[]) => void;
    dataLayer: any[];
  }
}

// Google Analytics Configuration
export const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || '';

export const isGoogleAnalyticsAvailable = () => !!GA_MEASUREMENT_ID;

// Initialize Google Analytics
export const initializeGoogleAnalytics = () => {
  if (!isGoogleAnalyticsAvailable()) {
    console.log('Google Analytics not configured');
    return;
  }

  // Load gtag script
  const script = document.createElement('script');
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
  script.async = true;
  document.head.appendChild(script);

  // Initialize dataLayer and gtag
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    window.dataLayer.push(arguments);
  };

  window.gtag('js', new Date());
  window.gtag('config', GA_MEASUREMENT_ID, {
    page_title: 'Sentiheal - Mental Health & Wellness',
    page_location: window.location.href,
  });

  console.log('✅ Google Analytics initialized');
};

// Custom Events for Sentiheal
export const trackEvent = (eventName: string, parameters?: Record<string, any>) => {
  if (!isGoogleAnalyticsAvailable() || typeof window.gtag !== 'function') {
    console.log('Analytics event (not tracked):', eventName, parameters);
    return;
  }

  window.gtag('event', eventName, {
    custom_parameter: true,
    ...parameters,
  });
};

// Wellness Journey Events
export const trackMoodCheckIn = (mood: string, hasNote: boolean) => {
  trackEvent('mood_check_in', {
    mood_type: mood,
    has_journal_note: hasNote,
    event_category: 'wellness',
  });
};

export const trackJournalEntry = (wordCount: number, emotion?: string) => {
  trackEvent('journal_entry_created', {
    word_count: wordCount,
    detected_emotion: emotion,
    event_category: 'wellness',
  });
};

export const trackBreathingExercise = (exerciseType: string, duration: number) => {
  trackEvent('breathing_exercise_completed', {
    exercise_type: exerciseType,
    duration_seconds: duration,
    event_category: 'wellness',
  });
};

export const trackMeditationSession = (sessionType: string, duration: number, completed: boolean) => {
  trackEvent('meditation_session', {
    session_type: sessionType,
    duration_seconds: duration,
    completed: completed,
    event_category: 'wellness',
  });
};

export const trackTherapistSearch = (location: string, resultsCount: number) => {
  trackEvent('therapist_search', {
    search_location: location,
    results_count: resultsCount,
    event_category: 'healthcare',
  });
};

export const trackAppointmentScheduled = (appointmentType: string, method: 'google_calendar' | 'local') => {
  trackEvent('appointment_scheduled', {
    appointment_type: appointmentType,
    scheduling_method: method,
    event_category: 'healthcare',
  });
};

export const trackVoiceJournaling = (transcriptionSuccess: boolean, audioLength: number) => {
  trackEvent('voice_journal_used', {
    transcription_success: transcriptionSuccess,
    audio_length_seconds: audioLength,
    event_category: 'accessibility',
  });
};

export const trackAIInteraction = (interactionType: string, success: boolean) => {
  trackEvent('ai_interaction', {
    interaction_type: interactionType,
    success: success,
    event_category: 'ai',
  });
};

export const trackFeatureUsage = (featureName: string, action: string) => {
  trackEvent('feature_usage', {
    feature_name: featureName,
    action: action,
    event_category: 'engagement',
  });
};

export const trackUserProgress = (metric: string, value: number) => {
  trackEvent('user_progress', {
    metric_name: metric,
    metric_value: value,
    event_category: 'progress',
  });
};

// Page View Tracking
export const trackPageView = (pageName: string, pageTitle?: string) => {
  if (!isGoogleAnalyticsAvailable() || typeof window.gtag !== 'function') {
    return;
  }

  window.gtag('config', GA_MEASUREMENT_ID, {
    page_title: pageTitle || pageName,
    page_location: window.location.href,
  });
};

// Error Tracking
export const trackError = (errorName: string, errorMessage: string, errorCategory: string = 'javascript') => {
  trackEvent('exception', {
    description: `${errorName}: ${errorMessage}`,
    fatal: false,
    error_category: errorCategory,
  });
};

// Conversion Events
export const trackConversion = (conversionType: string, value?: number) => {
  trackEvent('conversion', {
    conversion_type: conversionType,
    value: value,
    currency: 'USD',
    event_category: 'conversion',
  });
};

// User Engagement
export const trackEngagement = (engagementType: string, duration?: number) => {
  trackEvent('user_engagement', {
    engagement_type: engagementType,
    engagement_time_msec: duration,
    event_category: 'engagement',
  });
};

// Export all tracking functions
export const analytics = {
  initialize: initializeGoogleAnalytics,
  trackEvent,
  trackPageView,
  trackError,
  trackMoodCheckIn,
  trackJournalEntry,
  trackBreathingExercise,
  trackMeditationSession,
  trackTherapistSearch,
  trackAppointmentScheduled,
  trackVoiceJournaling,
  trackAIInteraction,
  trackFeatureUsage,
  trackUserProgress,
  trackConversion,
  trackEngagement,
};
