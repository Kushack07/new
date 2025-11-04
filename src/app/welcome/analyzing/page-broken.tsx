'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useDatabase, useUser, useAuth } from '@/firebase';
import { ref, get, set } from 'firebase/database';
import { signInAnonymously } from 'firebase/auth';
// import { generateDailyPlan } from '@/app/actions'; // Now using API route instead
import { redisCache } from '@/lib/redis-cache';
import type { UserPreferences } from '@/lib/definitions';
import { getChatHistory, formatChatHistoryForAI } from '@/lib/get-chat-history';

export default function AnalyzingPage() {
  const router = useRouter();
  const database = useDatabase();
  const auth = useAuth();
  const { user, isUserLoading } = useUser();
  const [error, setError] = useState<string | null>(null);
  const [preferences, setPreferences] = useState<UserPreferences | null>(null);
  const [isLoadingPrefs, setIsLoadingPrefs] = useState(true);
  const [loadingTimeout, setLoadingTimeout] = useState(false);
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  // Ensure user is authenticated before doing anything
  useEffect(() => {
    const ensureAuthentication = async () => {
      if (isUserLoading) return; // Wait for auth check to complete
      
      if (!user && auth && !isAuthenticating) {
        console.log('🔐 User not authenticated, signing in anonymously...');
        setIsAuthenticating(true);
        
        try {
          const userCredential = await signInAnonymously(auth);
          console.log('✅ Anonymous authentication successful:', userCredential.user.uid);
        } catch (error) {
          console.error('❌ Authentication failed:', error);
          setError('Authentication failed. Please refresh the page.');
        } finally {
          setIsAuthenticating(false);
        }
      }
    };

    ensureAuthentication();
  }, [user, isUserLoading, auth, isAuthenticating]);

  // Fetch preferences from RTDB
  useEffect(() => {
    if (!database || !user) return;
    
    const fetchPreferences = async () => {
      try {
        // Ensure user is authenticated
        if (!user.uid) {
          console.error('❌ User not properly authenticated');
          setError('Authentication required. Please log in.');
          setTimeout(() => router.replace('/'), 3000);
          return;
        }

        console.log('🔍 Fetching preferences for user:', user.uid);
        const preferencesRef = ref(database, `users/${user.uid}/preferences/main`);
        const snapshot = await get(preferencesRef);
        
        if (snapshot.exists()) {
          setPreferences(snapshot.val());
          console.log('✅ Loaded user preferences');
        } else {
          // No preferences found, create default ones
          console.log('⚠️ No preferences found, creating defaults');
          const defaultPreferences: UserPreferences = {
            completedOnboarding: false,
            goals: ['improve mental health'],
            currentFeeling: ['neutral'],
            whatsOnMind: ['getting started'],
            sleepDescription: ['normal'],
            stressTriggers: ['work'],
            anxiousMoments: ['sometimes'],
            happinessObstacle: ['stress'],
            learningPreference: ['visual'],
            guidancePreference: ['supportive'],
            topicsCuriosity: ['mindfulness'],
            practiceTime: ['morning'],
            timeCommitment: ['5-10 minutes'],
            practiceLocation: ['home'],
            mainMotivation: ['better health'],
            whatLookingFor: ['stress relief'],
            progressTracking: ['daily check-ins'],
            meditationExperience: ['beginner'],
            contentPreference: ['guided']
          };
          setPreferences(defaultPreferences);
        }
      } catch (err) {
        console.error("Error fetching preferences:", err);
        // Create minimal preferences to allow plan generation
        const fallbackPreferences: UserPreferences = {
          completedOnboarding: false,
          goals: ['wellness'],
          currentFeeling: ['ready to start'],
          whatsOnMind: ['getting started'],
          sleepDescription: ['normal'],
          stressTriggers: ['general'],
          anxiousMoments: ['sometimes'],
          happinessObstacle: ['stress'],
          learningPreference: ['any'],
          guidancePreference: ['supportive'],
          topicsCuriosity: ['wellness'],
          practiceTime: ['anytime'],
          timeCommitment: ['5 minutes'],
          practiceLocation: ['anywhere'],
          mainMotivation: ['health'],
          whatLookingFor: ['guidance'],
          progressTracking: ['simple'],
          meditationExperience: ['new'],
          contentPreference: ['any']
        };
        setPreferences(fallbackPreferences);
      } finally {
        setIsLoadingPrefs(false);
      }
    };

    fetchPreferences();
  }, [database, user]);


  // Add timeout to prevent infinite loading
  useEffect(() => {
    const timeout = setTimeout(() => {
      if (isLoadingPrefs && !preferences) {
        console.log('⏰ Loading timeout, proceeding with fallback');
        setLoadingTimeout(true);
        setIsLoadingPrefs(false);
      }
    }, 10000); // 10 second timeout

    return () => clearTimeout(timeout);
  }, [isLoadingPrefs, preferences]);

  useEffect(() => {
    // Wait until we have all the necessary data: user, database, and their preferences.
    if (isUserLoading || isLoadingPrefs || isAuthenticating) {
      return;
    }

    if (!user) {
      console.log('❌ No user found, redirecting to login');
      router.replace('/');
      return;
    }

    if (!database) {
      console.log('❌ No database connection, redirecting to home');
      router.replace('/');
      return;
    }

    if (!preferences && !loadingTimeout) {
      console.log('⏳ Still waiting for preferences...');
      return;
    }

    const createPlanAndRedirect = async () => {
      // Add timeout protection
      const timeoutId = setTimeout(() => {
        console.error('⏰ Plan generation timed out after 30 seconds');
        setError('Plan generation is taking too long. Please try again.');
        setTimeout(() => router.replace('/welcome'), 3000);
      }, 30000);

      try {
      // Use preferences or create emergency fallback
      const currentPreferences = preferences || {
        completedOnboarding: false,
        goals: ['wellness'],
        currentFeeling: ['ready'],
        whatsOnMind: ['getting started'],
        sleepDescription: ['normal'],
        stressTriggers: ['general'],
        anxiousMoments: ['sometimes'],
        happinessObstacle: ['stress'],
        learningPreference: ['any'],
        guidancePreference: ['supportive'],
        topicsCuriosity: ['wellness'],
        practiceTime: ['anytime'],
        timeCommitment: ['5 minutes'],
        practiceLocation: ['anywhere'],
        mainMotivation: ['health'],
        whatLookingFor: ['guidance'],
        progressTracking: ['simple'],
        meditationExperience: ['new'],
        contentPreference: ['any']
      };

      try {
        // Try to check rate limiting (optional if Redis fails)
        try {
          const rateLimit = await redisCache.checkRateLimit(user.uid, 'ai', 5);
          if (!rateLimit.allowed) {
            setError(`Please wait ${Math.ceil((rateLimit.resetTime - Date.now()) / 1000)} seconds before generating a new plan.`);
            setTimeout(() => router.replace('/welcome'), 3000);
            return;
          }
        } catch (redisError) {
          console.warn('Redis rate limiting unavailable, proceeding without cache:', redisError);
        }

        // Try to check if a cached plan exists (optional if Redis fails)
        try {
          const cachedPlan = await redisCache.getCachedUserData(user.uid, 'daily-plan');
          if (cachedPlan) {
            console.log('✅ Using cached daily plan');
            const planQueryParam = encodeURIComponent(JSON.stringify(cachedPlan));
            router.replace(`/my-plan?plan=${planQueryParam}`);
            return;
          }
        } catch (redisError) {
          console.warn('Redis cache unavailable, generating fresh plan:', redisError);
        }

        // If a plan already exists in preferences, use it
        if (currentPreferences.dailyPlan && currentPreferences.dailyPlan.length > 0) {
          // Try to cache the existing plan (optional)
          try {
            await redisCache.cacheUserData(user.uid, 'daily-plan', currentPreferences.dailyPlan);
          } catch (redisError) {
            console.warn('Failed to cache existing plan:', redisError);
          }
          router.replace('/my-plan');
          return;
        }

        // 1. Fetch user's chat history to personalize the plan
        let formattedChatHistory: any = [];
        
        try {
          if (!user.uid) {
            throw new Error('User not authenticated');
          }
          console.log('🔍 Fetching chat history for user:', user.uid);
          const chatHistory = await getChatHistory(database, user.uid, 50);
          formattedChatHistory = formatChatHistoryForAI(chatHistory);
          console.log('✅ Chat history fetched successfully');
        } catch (error) {
          console.warn('⚠️ Failed to fetch chat history, proceeding without it:', error);
          formattedChatHistory = [];
        }
        
        // 2. Generate the plan using the API route (avoiding Server Actions issues)
        console.log('🤖 Generating new daily plan with AI...');
        const response = await fetch('/api/generate-plan', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            ...currentPreferences,
            chatHistory: formattedChatHistory,
          }),
        });

        if (!response.ok) {
          throw new Error(`Plan generation failed: ${response.status}`);
        }

        const planOutput = await response.json();
        
        if (planOutput?.success && planOutput?.dailyPlan) {
          console.log('✅ Daily plan generated successfully');
          
          // Save to Firebase
          if (!user.uid) {
            throw new Error('User not authenticated for saving plan');
          }
          
          console.log('💾 Saving plan to Firebase for user:', user.uid);
          
          try {
            const preferencesRef = ref(database, `users/${user.uid}/preferences/main`);
            await set(preferencesRef, { ...currentPreferences, dailyPlan: planOutput.dailyPlan });
            console.log('✅ Successfully saved plan to Firebase');
          } catch (firebaseError) {
            console.error('❌ Firebase save failed:', firebaseError);
            // Continue anyway - we have the plan, just cache it and redirect
            console.log('⚠️ Continuing without Firebase save...');
          }

          // Try to cache the plan in Redis (optional)
          try {
            await redisCache.cacheUserData(user.uid, 'daily-plan', planOutput.dailyPlan);
            console.log('✅ Cached daily plan in Redis');
          } catch (redisError) {
            console.warn('Failed to cache new plan:', redisError);
          }

          // Pass the plan data directly to the next page
          const planQueryParam = encodeURIComponent(JSON.stringify(planOutput.dailyPlan));
          router.replace(`/my-plan?plan=${planQueryParam}`);

        } else {
          const errorMsg = planOutput?.error || "AI failed to generate a valid plan.";
          throw new Error(errorMsg);
        }

      } catch (err) {
        clearTimeout(timeoutId);
        console.error("Failed to generate or save the daily plan:", err);
        setError("Sorry, we couldn't create your plan right now. Please try again later.");
        setTimeout(() => router.replace('/welcome'), 5000);
      } finally {
        clearTimeout(timeoutId);
      }
    };

    createPlanAndRedirect();

  }, [preferences, isUserLoading, isLoadingPrefs, user, database, router, loadingTimeout, isAuthenticating]);
  
  const content = () => {
    if (error) {
      return (
        <div className="relative min-h-screen w-full flex flex-col items-center justify-center gradient-background text-white p-4">
          <div className="relative z-10 w-full max-w-2xl text-center space-y-6">
              <h2 className="text-3xl md:text-4xl font-bold">Something went wrong</h2>
              <p className="text-lg text-white/80">{error}</p>
          </div>
        </div>
      );
    }

    // Show different messages based on state
    let message = "Analyzing your goals...";
    let subMessage = "Crafting your personalized plan!";
    
    if (isUserLoading || isAuthenticating) {
      message = "Connecting...";
      subMessage = "Setting up your session";
    } else if (!user) {
      message = "Authenticating...";
      subMessage = "Please wait while we sign you in";
    } else if (isLoadingPrefs) {
      message = "Loading your preferences...";
      subMessage = "Getting your personalized settings";
    }

    return (
      <div className="relative min-h-screen w-full flex flex-col items-center justify-center gradient-background text-white p-4">
        <div className="relative z-10 w-full max-w-2xl text-center space-y-6">
          <div className="mx-auto w-20 h-20 border-8 border-white/20 border-t-white rounded-full animate-spin"></div>
          <h2 className="text-3xl md:text-4xl font-bold">{message}</h2>
          <p className="text-lg text-white/80">{subMessage}</p>
        </div>
      </div>
    );
  };

  return content();
}
