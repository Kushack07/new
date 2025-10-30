'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Check, Loader2 } from 'lucide-react';
import { useFirestore, useUser, setDocumentNonBlocking } from '@/firebase';
import { doc } from 'firebase/firestore';

const questions = [
  {
    key: 'goals',
    question: 'What are your main goals?',
    options: ['😊 Feel happier', '😥 Reduce stress', '🧘‍♀️ Improve sleep', '🎯 Focus better'],
  },
  {
    key: 'currentFeeling',
    question: 'How are you feeling right now?',
    options: ['😊 Calm and content', '😥 A little stressed', '🤯 Overwhelmed and anxious', '😴 Tired and low-energy', '😔 Sad or empty', '🧐 Just browsing'],
  },
  {
    key: 'stressTriggers',
    question: 'What often triggers your stress?',
    options: ['⏳ Tight deadlines', '🗣 Difficult people', '🔮 Future uncertainty', '🏟 Public speaking', '📚 Feeling unprepared'],
  },
  {
    key: 'contentPreference',
    question: 'Which content would you like to see more of?',
    options: ['🧘 Meditation courses', '🎵 Relaxing sounds', '🌬️ Breathing exercises', '🛌 Sleep practices'],
  },
];

export default function WelcomePage() {
  const router = useRouter();
  const firestore = useFirestore();
  const { user } = useUser();
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string[]>>({});
  const [isLoading, setIsLoading] = useState(false);

  const handleSelect = (key: string, option: string) => {
    setAnswers(prev => {
      const currentSelection = prev[key] || [];
      if (currentSelection.includes(option)) {
        // Deselect if already selected
        return { ...prev, [key]: currentSelection.filter(item => item !== option) };
      } else {
        // Select if not already selected
        return { ...prev, [key]: [...currentSelection, option] };
      }
    });
  };

  const handleNext = () => {
    if (currentStep < questions.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      handleFinish();
    }
  };

  const handleSkip = () => {
    // Create a default preference object to mark onboarding as completed
    const defaultPreferences = {
        completedOnboarding: true,
        goals: [],
        meditationExperience: [],
        contentPreference: [],
        currentFeeling: [],
        stressTriggers: [],
    };
    savePreferences(defaultPreferences);
  }

  const handleFinish = () => {
    const finalAnswers = { ...answers, completedOnboarding: true };
     // Ensure all question keys exist in the final answers, even if empty
    questions.forEach(q => {
        if (!finalAnswers[q.key]) {
            finalAnswers[q.key] = [];
        }
    });
    // Add empty array for the removed question to not break firestore schema
    finalAnswers['meditationExperience'] = [];

    savePreferences(finalAnswers);
  };
  
  const savePreferences = (preferencesToSave: any) => {
    if (!user || !firestore) return;
    setIsLoading(true);

    const preferencesRef = doc(firestore, 'users', user.uid, 'preferences', 'main');
    
    // Non-blocking write
    setDocumentNonBlocking(preferencesRef, preferencesToSave, { merge: true });

    // We can redirect immediately due to optimistic updates
    router.push('/');
  }

  return (
    <div className="relative min-h-screen w-full flex flex-col items-center justify-center gradient-background text-white p-4">
      <div className="relative z-10 w-full max-w-2xl text-center">
        <Button
            variant="ghost"
            className="absolute top-0 right-0 text-white/50 hover:text-white hover:bg-white/10 transition-colors"
            onClick={handleSkip}
            disabled={isLoading}
        >
            Skip
        </Button>

        <div className="mb-12">
          <h1 className="text-3xl md:text-4xl font-bold mb-4">{questions[currentStep].question}</h1>
          <p className="text-white/70">You can select more than one option.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-12">
          {questions[currentStep].options.map(option => {
            const isSelected = answers[questions[currentStep].key]?.includes(option);
            return (
              <button
                key={option}
                onClick={() => handleSelect(questions[currentStep].key, option)}
                className={cn(
                  'w-full p-6 rounded-full border-2 transition-all duration-300 text-lg',
                  isSelected
                    ? 'bg-white/20 border-white font-semibold'
                    : 'bg-white/10 border-transparent hover:bg-white/20'
                )}
              >
                <span className="flex items-center justify-center gap-3">
                    {option}
                    {isSelected && <Check className="w-6 h-6" />}
                </span>
              </button>
            );
          })}
        </div>
        
        <Button
          onClick={handleNext}
          className="w-1/2 h-14 rounded-full bg-white text-[#1a1a2e] text-xl font-bold hover:bg-white/90"
          disabled={!answers[questions[currentStep].key] || answers[questions[currentStep].key]?.length === 0 || isLoading}
        >
          {isLoading ? <Loader2 className="animate-spin" /> : (currentStep === questions.length - 1 ? 'Finish' : 'Next')}
        </Button>
      </div>
    </div>
  );
}
