'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useDatabase, useUser, useAuth } from '@/firebase';
import { ref, get, set } from 'firebase/database';
import { redisCache } from '@/lib/redis-cache';
import type { UserPreferences } from '@/lib/definitions';
import { getChatHistory, formatChatHistoryForAI } from '@/lib/get-chat-history';
import { withAuth, createUserPath } from '@/lib/firebase-auth-utils';

export default function AnalyzingPage() {
  const router = useRouter();
  const database = useDatabase();
  const auth = useAuth();
  const { user, isUserLoading } = useUser();
  const [error, setError] = useState<string | null>(null);
  const [preferences, setPreferences] = useState<UserPreferences | null>(null);
  const [isLoadingPrefs, setIsLoadingPrefs] = useState(true);
  const [loadingTimeout, setLoadingTimeout] = useState(false);

  // Fetch preferences from RTDB
  useEffect(() => {
    if (isUserLoading) return;
    
    const fetchPreferences = async () => {
      try {
        await withAuth(auth, async (authenticatedUser) => {
          console.log('🔍 Fetching preferences for user:', authenticatedUser.uid);
          const preferencesRef = ref(database, createUserPath(authenticatedUser, 'preferences/main'));
          const snapshot = await get(preferencesRef);
        
          if (snapshot.exists()) {
            setPreferences(snapshot.val());
            console.log('✅ Loaded user preferences');
          } else {
            console.log('⚠️ No preferences found, creating defaults');
            const defaultPreferences: UserPreferences = {
              completedOnboarding: false,
              goals: ['wellness'],
              currentFeeling: ['ready'],
              whatsOnMind: ['getting started'],
              sleepDescription: ['normal'],
              stressTriggers: ['general'],
              anxiousMoments: ['sometimes'],
              happinessObstacle: ['stress'],
              learningPreference: ['breathing'],
              guidancePreference: ['rest'],
              topicsCuriosity: ['friends'],
              practiceTime: ['caring'],
              timeCommitment: ['health'],
              practiceLocation: ['direct'],
              mainMotivation: ['discussion'],
              whatLookingFor: ['planning'],
              progressTracking: ['visual'],
              meditationExperience: ['achievement'],
              contentPreference: ['meditation']
            };
            
            await set(preferencesRef, defaultPreferences);
            setPreferences(defaultPreferences);
            console.log('✅ Created default preferences');
          }
        });
      } catch (error) {
        console.error('❌ Failed to fetch user preferences:', error);
        setError('Failed to load your preferences. Please try again.');
      } finally {
        setIsLoadingPrefs(false);
      }
    };

    fetchPreferences();
  }, [auth, isUserLoading]);

  // Timeout for preferences loading
  useEffect(() => {
    const timeout = setTimeout(() => {
      if (isLoadingPrefs && !preferences) {
        console.log('⏰ Preferences loading timed out, using fallback');
        setLoadingTimeout(true);
        setIsLoadingPrefs(false);
      }
    }, 10000);

    return () => clearTimeout(timeout);
  }, [isLoadingPrefs, preferences]);

  useEffect(() => {
    if (isUserLoading || isLoadingPrefs) {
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
      try {
        const currentPreferences = preferences || {
          completedOnboarding: false,
          goals: ['wellness'],
          currentFeeling: ['ready'],
          whatsOnMind: ['getting started'],
          sleepDescription: ['normal'],
          stressTriggers: ['general'],
          anxiousMoments: ['sometimes'],
          happinessObstacle: ['stress'],
          copingMechanisms: ['breathing'],
          selfCareActivities: ['rest'],
          supportSystems: ['friends'],
          personalityTraits: ['caring'],
          lifeAspects: ['health'],
          communicationStyle: ['direct'],
          conflictResolution: ['discussion'],
          timeManagement: ['planning'],
          learningStyle: ['visual'],
          motivationSources: ['achievement'],
          relaxationTechniques: ['meditation'],
          physicalActivities: ['walking'],
          creativePursuits: ['writing'],
          socialPreferences: ['small groups'],
          environmentalPreferences: ['quiet'],
          technologyComfort: ['moderate'],
          healthPriorities: ['mental wellness'],
          careerAspects: ['balance'],
          relationshipValues: ['trust'],
          spiritualPractices: ['mindfulness'],
          financialGoals: ['stability'],
          travelPreferences: ['local'],
          foodPreferences: ['healthy'],
          entertainmentChoices: ['reading']
        };

        // Check if plan already exists
        if ((currentPreferences as UserPreferences).dailyPlan && (currentPreferences as UserPreferences).dailyPlan!.length > 0) {
          console.log('✅ Daily plan already exists, redirecting to plan page');
          try {
            await redisCache.cacheUserData(user!.uid, 'daily-plan', (currentPreferences as UserPreferences).dailyPlan!);
          } catch (redisError) {
            console.warn('Failed to cache existing plan:', redisError);
          }
          router.replace('/my-plan');
          return;
        }

        // Fetch chat history with authentication
        let formattedChatHistory: any = [];
        try {
          await withAuth(auth, async (authenticatedUser) => {
            console.log('🔍 Fetching chat history for user:', authenticatedUser.uid);
            const chatHistory = await getChatHistory(database, authenticatedUser.uid, 50);
            formattedChatHistory = formatChatHistoryForAI(chatHistory);
            console.log('✅ Chat history fetched successfully');
          });
        } catch (error) {
          console.warn('⚠️ Failed to fetch chat history, proceeding without it:', error);
          formattedChatHistory = [];
        }
        
        // Generate plan via API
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
          throw new Error(`Plan generation failed: ${response.status} ${response.statusText}`);
        }

        const planOutput = await response.json();
        console.log('📋 API Response:', { success: planOutput?.success, hasPlan: !!planOutput?.dailyPlan });
        
        if (planOutput?.success && planOutput?.dailyPlan) {
          console.log('✅ Daily plan generated successfully');
          
          // Save to Firebase with authentication
          try {
            await withAuth(auth, async (authenticatedUser) => {
              console.log('💾 Saving plan to Firebase for user:', authenticatedUser.uid);
              const preferencesRef = ref(database, createUserPath(authenticatedUser, 'preferences/main'));
              await set(preferencesRef, { ...currentPreferences, dailyPlan: planOutput.dailyPlan });
              console.log('✅ Successfully saved plan to Firebase');
            });
          } catch (firebaseError) {
            console.error('❌ Firebase save failed:', firebaseError);
            console.log('⚠️ Continuing without Firebase save...');
          }

          // Cache in Redis with authentication
          try {
            await withAuth(auth, async (authenticatedUser) => {
              await redisCache.cacheUserData(authenticatedUser.uid, 'daily-plan', planOutput.dailyPlan);
              console.log('✅ Cached daily plan in Redis');
            });
          } catch (redisError) {
            console.warn('Failed to cache new plan:', redisError);
          }

          // Redirect with plan data
          const planQueryParam = encodeURIComponent(JSON.stringify(planOutput.dailyPlan));
          console.log('🚀 Redirecting to plan page');
          router.replace(`/my-plan?plan=${planQueryParam}`);

        } else {
          const errorMsg = planOutput?.error || "AI failed to generate a valid plan.";
          throw new Error(errorMsg);
        }

      } catch (err: any) {
        console.error("❌ Failed to generate or save the daily plan:", err);
        console.error("❌ Error details:", {
          message: err.message,
          stack: err.stack,
          user: user?.uid,
          hasDatabase: !!database,
          hasPreferences: !!preferences
        });
        setError("Sorry, we couldn't create your plan right now. Please try again later.");
      }
    };

    createPlanAndRedirect();

  }, [preferences, isUserLoading, isLoadingPrefs, user, database, router, loadingTimeout, auth]);
  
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

  return (
    <div className="relative min-h-screen w-full flex flex-col items-center justify-center gradient-background text-white p-4">
      <div className="relative z-10 w-full max-w-2xl text-center space-y-6">
        <div className="mx-auto w-20 h-20 border-8 border-white/20 border-t-white rounded-full animate-spin"></div>
        <h2 className="text-3xl md:text-4xl font-bold">Analyzing your goals...</h2>
        <p className="text-lg text-white/80">Crafting your personalized plan!</p>
      </div>
    </div>
  );
}
