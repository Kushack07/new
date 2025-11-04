'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Check, Loader2, ArrowRight, X } from 'lucide-react';
import { useDatabase, useUser } from '@/firebase';
import { ref, set } from 'firebase/database';
import { getChatHistory, formatChatHistoryForAI } from '@/lib/get-chat-history';
import { generatePersonalizedQuestions } from '@/app/actions';

// Default questions fallback
const defaultQuestions = [
  {
    key: 'goals',
    question: 'What are your main goals?',
    options: ['😊 Feel happier', '😥 Reduce stress', '🧘‍♀️ Improve sleep', '🎯 Focus better'],
    type: 'multiple',
  },
  {
    key: 'currentFeeling',
    question: 'How are you feeling right now?',
    options: ['😊 Calm and content', '😥 A little stressed', '🤯 Overwhelmed and anxious', '😴 Tired and low-energy', '😔 Sad or empty', '🧐 Just browsing'],
    type: 'multiple',
  },
  {
    key: 'whatsOnMind',
    question: "What's on your mind the most?",
    options: ['💼 Work or school pressure', '👥 My relationships', '🩺 My health', '💸 Financial worries', '🌪 I can\'t stop my thoughts'],
    type: 'multiple',
  },
  {
    key: 'sleepDescription',
    question: 'How would you describe your sleep?',
    options: ['🛌 I sleep well', '🕰 I have trouble falling asleep', '👻 I wake up often during the night', '🥱 I feel tired even after sleeping', 'irregular My sleep is very irregular'],
    type: 'single',
  },
  {
    key: 'stressTriggers',
    question: 'What often triggers your stress?',
    options: ['⏳ Tight deadlines', '🗣 Difficult people', '🔮 Future uncertainty', '🏟 Public speaking or social events', '📚 Feeling unprepared'],
    type: 'multiple',
  },
  {
    key: 'anxiousMoments',
    question: 'When do you feel most anxious?',
    options: ['☀ In the morning', '🤝 In social situations', '👤 When I\'m alone', '🌙 At night, when trying to sleep', '🌀 It\'s a constant feeling'],
    type: 'single',
  },
  {
    key: 'happinessObstacle',
    question: 'What is your biggest obstacle to feeling happy?',
    options: ['💬 Negative self-talk', '⏪ Dwelling on the past', '➡ Worrying about the future', '📉 Lack of motivation', '💔 Feeling disconnected from others'],
    type: 'single',
  },
  {
    key: 'learningPreference',
    question: 'How do you prefer to learn?',
    options: ['🔉 By listening (e.g., guided audio)', '🤸 By doing (e.g., interactive exercises)', '📖 By reading (e.g., short articles)', '📺 Visually (e.g., instructional videos)'],
    type: 'single',
  },
  {
    key: 'guidancePreference',
    question: 'What kind of guidance do you prefer?',
    options: ['☁ A gentle, calming voice', '👨‍🏫 A clear, instructional voice', '🌊 Just music and nature sounds', '🤫 Minimal talking, more silence'],
    type: 'single',
  },
  {
    key: 'topicsCuriosity',
    question: 'What topics are you curious about?',
    options: ['🧠 Mindfulness', '🙏 Gratitude', '💪 Building confidence', '😠 Handling difficult emotions', '🎯 Improving focus'],
    type: 'multiple',
  },
  {
    key: 'practiceTime',
    question: 'When would you like to practice?',
    options: ['🌅 First thing in the morning', '☕ During a break in my day', '🌆 In the evening to unwind', '😴 Right before I go to sleep'],
    type: 'single',
  },
  {
    key: 'timeCommitment',
    question: 'How much time can you commit each day?',
    options: ['⏱ Just 2-5 minutes', '🕙 10 minutes', '🕜 15-20 minutes', '♾ Whatever it takes'],
    type: 'single',
  },
  {
    key: 'practiceLocation',
    question: 'Where will you most likely be practicing?',
    options: ['🏠 At home, in a quiet room', '🖥 At my desk', '🚌 While commuting (e.g., on a bus or train)', '🌳 Outside in nature'],
    type: 'single',
  },
  {
    key: 'mainMotivation',
    question: 'What is your main motivation for starting?',
    options: ['📈 I want long-term change', '🩹 I need quick relief from stress', '🧑‍⚕ A doctor or friend recommended it', '🤔 I\'m just curious'],
    type: 'single',
  },
  {
    key: 'whatLookingFor',
    question: 'What are you looking for?',
    options: ['🛠 Quick coping techniques', '📅 A long-term daily habit', '💡 A deep understanding of my mind', '💞 Better relationships'],
    type: 'single',
  },
  {
    key: 'progressTracking',
    question: 'How do you want to track your progress?',
    options: ['😄 By tracking my mood daily', '🔥 By tracking my "streak" (consecutive days)', '😌 I don\'t need to track, I\'ll know if it\'s working'],
    type: 'single',
  },
  {
    key: 'meditationExperience',
    question: 'What is your level of experience with meditation?',
    options: ['Yes, I have experience', 'Yes, but I want to learn more', 'No, I have never tried'],
    type: 'single',
  },
  {
    key: 'contentPreference',
    question: 'Which content would you like to see more of?',
    options: ['Meditation courses', 'Relaxing sounds', 'Breathing exercises', 'Sleep practices'],
    type: 'multiple',
  },
];


export default function WelcomePage() {
  const router = useRouter();
  const database = useDatabase();
  const { user } = useUser();
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string[]>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [questions, setQuestions] = useState(defaultQuestions);
  const [isLoadingQuestions, setIsLoadingQuestions] = useState(true);
  const [personalizedInsights, setPersonalizedInsights] = useState<string | null>(null);

  // Fetch chat history and generate personalized questions on mount
  useEffect(() => {
    const loadPersonalizedQuestions = async () => {
      if (!database || !user) {
        setIsLoadingQuestions(false);
        return;
      }

      try {
        // Fetch chat history
        const chatHistory = await getChatHistory(database, user.uid, 50);
        
        // If user has chat history, generate personalized questions
        if (chatHistory.length > 0) {
          const formattedChatHistory = formatChatHistoryForAI(chatHistory);
          
          try {
            const { questions: personalizedQuestions, insights } = await generatePersonalizedQuestions({
              chatHistory: formattedChatHistory,
            });

            if (personalizedQuestions && personalizedQuestions.length > 0) {
              // Merge personalized questions with default questions (personalized first)
              const mergedQuestions = [
                ...personalizedQuestions.map(q => ({
                  key: q.key,
                  question: q.question,
                  options: q.options,
                  type: q.type as 'single' | 'multiple',
                })),
                // Keep some essential default questions
                ...defaultQuestions.slice(5), // Keep last few default questions
              ];
              setQuestions(mergedQuestions);
              if (insights) {
                setPersonalizedInsights(insights);
              }
            }
          } catch (error) {
            console.error('Error generating personalized questions:', error);
            // Fall back to default questions
          }
        }
      } catch (error) {
        console.error('Error loading chat history:', error);
      } finally {
        setIsLoadingQuestions(false);
      }
    };

    loadPersonalizedQuestions();
  }, [database, user]);

  const handleSelect = (key: string, option: string, type: 'single' | 'multiple' = 'multiple') => {
    setAnswers(prev => {
      const currentSelection = prev[key] || [];
      if (type === 'single') {
        return { ...prev, [key]: [option] };
      }
      // For multiple
      if (currentSelection.includes(option)) {
        return { ...prev, [key]: currentSelection.filter(item => item !== option) };
      } else {
        return { ...prev, [key]: [...currentSelection, option] };
      }
    });
  };

  const savePreferences = async (preferencesToSave: any) => {
    if (!user || !database) return Promise.resolve();
    try {
      const preferencesRef = ref(database, `users/${user.uid}/preferences/main`);
      await set(preferencesRef, preferencesToSave);
    } catch (error: any) {
      // Handle permission errors gracefully
      if (error?.code === 'PERMISSION_DENIED' || error?.message?.includes('Permission denied')) {
        console.warn('Database permission denied - continuing without saving preferences');
        return Promise.resolve();
      }
      // Re-throw other errors
      throw error;
    }
  };
  
  const handleFinish = async () => {
    setIsLoading(true);
    try {
      const finalAnswers: Record<string, any> = { ...answers, completedOnboarding: true };
      questions.forEach(q => {
        if (!finalAnswers[q.key]) {
          finalAnswers[q.key] = [];
        }
      });
      
      if (!user || !database) {
        router.push('/my-day');
        return;
      }
      
      // Try to save preferences, but continue even if it fails
      try {
        await savePreferences(finalAnswers);
      } catch (error) {
        console.error('Error saving preferences:', error);
        // Continue to analyzing page even if save fails
      }
      
      router.push('/welcome/analyzing');
    } catch (error) {
      console.error('Error in handleFinish:', error);
      // Still redirect even on error
      router.push('/my-day');
    } finally {
      setIsLoading(false);
    }
  };

  const handleNext = () => {
    if (currentStep < questions.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleFinish();
    }
  };

  const handleSkip = async () => {
    if (isLoading) return;
    setIsLoading(true);
    try {
      // Try to save preferences with timeout, but don't block navigation
      const savePromise = savePreferences({ completedOnboarding: true }).catch(err => {
        // Silently handle permission errors
        if (err?.code === 'PERMISSION_DENIED' || err?.message?.includes('Permission denied')) {
          console.warn('Permission denied - continuing without saving');
        }
      });
      const timeoutPromise = new Promise((resolve) => setTimeout(resolve, 2000));
      
      // Don't wait for save to complete - proceed with navigation
      Promise.race([savePromise, timeoutPromise]).catch(() => {});
      
      // Navigate immediately
      router.push('/my-day');
    } catch (error: any) {
      console.error('Error in handleSkip:', error);
      // Always redirect even on error
      router.push('/my-day');
    } finally {
      // Reset loading after a short delay to allow navigation
      setTimeout(() => setIsLoading(false), 500);
    }
  }

  const progress = questions.length > 0 ? ((currentStep + 1) / questions.length) * 100 : 0;
  const hasSelection = questions[currentStep] && answers[questions[currentStep]?.key] && answers[questions[currentStep].key].length > 0;

  return (
    <div className="relative min-h-screen w-full flex flex-col items-center justify-center overflow-hidden">
      {/* Ambient Background with animated gradients */}
      <div className="absolute inset-0 gradient-background-calm opacity-90"></div>
      <div className="absolute inset-0 bg-gradient-to-br from-blue-500/20 via-teal-500/20 to-green-500/20 animate-pulse"></div>
      
      {/* Floating ambient particles */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 left-20 w-72 h-72 bg-white/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-40 right-32 w-96 h-96 bg-teal-400/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
        <div className="absolute top-1/2 left-1/4 w-64 h-64 bg-blue-400/15 rounded-full blur-2xl animate-pulse" style={{ animationDelay: '2s' }}></div>
      </div>

      {/* Ambient audio */}
      <audio 
        src={'https://storage.googleapis.com/static.aiforge.studio/dev/sentiheal/forest.mp3'} 
        loop 
        autoPlay 
        playsInline
        className="hidden" 
      />

      {/* Progress indicator at top */}
      <div className="absolute top-4 left-0 right-0 px-4 z-20">
        <div className="max-w-md mx-auto">
          <div className="flex items-center justify-between mb-2 text-white/80 text-sm">
            <span>Question {currentStep + 1} of {questions.length}</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="w-full h-2 bg-white/20 rounded-full overflow-hidden">
            <div 
              className="h-full bg-white rounded-full transition-all duration-500 ease-out"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Skip button */}
      <Button
        variant="ghost"
        className="absolute top-4 right-4 z-20 text-white/70 hover:text-white hover:bg-white/20 transition-all rounded-full px-4"
        onClick={handleSkip}
        disabled={isLoading}
      >
        {isLoading ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <>
            <X className="w-4 h-4 mr-2" />
            Skip
          </>
        )}
      </Button>

      {/* Main content */}
      <div className="relative z-10 w-full max-w-3xl px-4 pb-32 md:pb-40">
        {isLoadingQuestions ? (
          <div className="text-center space-y-4">
            <Loader2 className="w-8 h-8 animate-spin mx-auto text-white" />
            <p className="text-white/80 text-lg">Getting to know you better...</p>
          </div>
        ) : (
          <>
            {personalizedInsights && currentStep === 0 && (
              <div className="mb-6 p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20">
                <p className="text-white/90 text-sm italic">✨ Based on our conversations: {personalizedInsights}</p>
              </div>
            )}
            <div className="mb-8">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-4 text-white drop-shadow-lg">
                {questions[currentStep]?.question || 'Loading...'}
              </h1>
              <p className="text-white/80 text-lg md:text-xl">
                {questions[currentStep]?.type === 'multiple' 
                  ? 'You can select one or more options' 
                  : 'Please select one option'}
              </p>
            </div>
          </>
        )}

        {/* Options grid */}
        {!isLoadingQuestions && questions[currentStep] && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            {questions[currentStep].options.map((option, index) => {
            const isSelected = answers[questions[currentStep].key]?.includes(option);
            return (
              <button
                key={option}
                onClick={() => handleSelect(questions[currentStep].key, option, questions[currentStep].type)}
                className={cn(
                  'group relative w-full p-6 rounded-2xl border-2 transition-all duration-300 text-left',
                  'hover:scale-105 hover:shadow-2xl',
                  isSelected
                    ? 'bg-white/30 border-white backdrop-blur-md shadow-lg scale-105'
                    : 'bg-white/10 border-white/30 backdrop-blur-sm hover:bg-white/20'
                )}
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="flex items-center justify-between gap-4">
                  <span className="text-lg md:text-xl font-medium text-white flex-1">
                    {option}
                  </span>
                  {isSelected && (
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-white flex items-center justify-center">
                      <Check className="w-5 h-5 text-primary" />
                    </div>
                  )}
                </div>
                {isSelected && (
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-white/20 to-transparent pointer-events-none"></div>
                )}
              </button>
            );
          })}
          </div>
        )}
      </div>

      {/* Fixed bottom navigation with glassmorphism */}
      <div className="fixed bottom-0 left-0 right-0 z-20 p-4 md:p-6 bg-gradient-to-t from-black/40 via-black/20 to-transparent backdrop-blur-md">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center gap-4">
            {/* Previous button (if not first step) */}
            {currentStep > 0 && (
              <Button
                variant="outline"
                onClick={() => setCurrentStep(currentStep - 1)}
                className="rounded-full px-6 py-6 glass-card text-white border-white/30 hover:bg-white/20 backdrop-blur-md flex-1 transition-all hover:scale-105"
                disabled={isLoading}
              >
                ← Previous
              </Button>
            )}
            
            {/* Next/Finish button - Always visible and prominent */}
            <Button
              onClick={handleNext}
              disabled={!hasSelection || isLoading || isLoadingQuestions || questions.length === 0}
              className={cn(
                "rounded-full px-8 py-6 text-lg md:text-xl font-bold transition-all duration-300 flex items-center justify-center gap-2",
                hasSelection && !isLoading && !isLoadingQuestions && questions.length > 0
                  ? "bg-white text-primary hover:bg-white/90 hover:scale-105 shadow-2xl"
                  : "bg-white/30 text-white/50 cursor-not-allowed"
              )}
              style={{ flex: currentStep > 0 ? '1' : '100%', minWidth: '140px' }}
            >
              {isLoading || isLoadingQuestions ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <span>{questions.length > 0 && currentStep === questions.length - 1 ? 'Finish' : 'Next'}</span>
                  {questions.length > 0 && currentStep < questions.length - 1 && hasSelection && (
                    <ArrowRight className="w-5 h-5 animate-pulse" />
                  )}
                </>
              )}
            </Button>
          </div>
          
          {/* Helpful hint when no selection */}
          {!hasSelection && !isLoading && !isLoadingQuestions && questions.length > 0 && (
            <p className="text-white/60 text-sm text-center mt-3 animate-pulse">
              Select an option to continue
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
