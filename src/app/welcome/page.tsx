'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Check, Loader2 } from 'lucide-react';
import { useFirestore, useUser, setDocumentNonBlocking } from '@/firebase';
import { doc } from 'firebase/firestore';

const questions = [
  {
    key: 'goals',
    question: 'What are your main goals?',
    options: ['Improve sleep', 'Reduce stress', 'Focus better', 'Feel happier'],
  },
  {
    key: 'meditationExperience',
    question: 'Have you ever tried meditation?',
    options: ['Yes, I have experience', 'Yes, but I want to learn more', 'No, I have never tried'],
  },
  {
    key: 'contentPreference',
    question: 'Which content would you like to see more of?',
    options: ['Meditation courses', 'Relaxing sounds', 'Breathing exercises', 'Sleep practices'],
  },
];

export default function WelcomePage() {
  const router = useRouter();
  const firestore = useFirestore();
  const { user } = useUser();
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);

  const onboardingBg = PlaceHolderImages.find(p => p.id === 'onboarding-background');

  const handleSelect = (key: string, option: string) => {
    setAnswers(prev => ({ ...prev, [key]: option }));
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
        goals: 'Not specified',
        meditationExperience: 'Not specified',
        contentPreference: 'Not specified',
    };
    savePreferences(defaultPreferences);
  }

  const handleFinish = () => {
    const finalAnswers = { ...answers, completedOnboarding: true };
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
    <div className="relative min-h-screen w-full flex flex-col items-center justify-center bg-[#1a1a2e] text-white p-4">
      {onboardingBg && (
        <Image
          src={onboardingBg.imageUrl}
          alt={onboardingBg.description}
          fill
          className="object-cover opacity-20"
          style={{ filter: 'blur(8px)' }}
          data-ai-hint={onboardingBg.imageHint}
        />
      )}
      <div className="relative z-10 w-full max-w-2xl text-center">
        <Button
            variant="ghost"
            className="absolute top-0 right-0 text-white/70 hover:text-white"
            onClick={handleSkip}
            disabled={isLoading}
        >
            Skip
        </Button>

        <div className="mb-12">
          <h1 className="text-3xl md:text-4xl font-bold mb-4">{questions[currentStep].question}</h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-12">
          {questions[currentStep].options.map(option => {
            const isSelected = answers[questions[currentStep].key] === option;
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
          disabled={!answers[questions[currentStep].key] || isLoading}
        >
          {isLoading ? <Loader2 className="animate-spin" /> : (currentStep === questions.length - 1 ? 'Finish' : 'Next')}
        </Button>
      </div>
    </div>
  );
}
